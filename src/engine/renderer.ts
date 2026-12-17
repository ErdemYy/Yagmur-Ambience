import { CanvasTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, TextureLoader, Vector2, VideoTexture, WebGLRenderer } from 'three';
import { hasHearth, imageUrl, scenes, type Settings } from '../model';
import { RainSimulationEngine } from './rain';
import { WeatherEngine } from './weather';
import { SceneMotion } from './motion';
import windowShader from './window.frag?raw';
import sceneEffects from './scene-effects.glsl?raw';

const fragmentShader=windowShader.replace('/* scene effects */',sceneEffects);

const scales=[.66,.82,1,1.13];
const dprCaps=[1,1.15,1.42,1.65];
const easing=(x:number)=>x*x*(3-2*x);
type Options = {
  getSettings:()=>Settings; isVisible:()=>boolean;
  onReady:(ready:boolean)=>void; onError:(error:boolean)=>void;
  thunder:(delay:number,gain:number,pan:number)=>void;
  getHearthVideo:()=>HTMLVideoElement|null;
  sceneSound:(gust:number,rail:number)=>void;
};

export function installWindow(canvas:HTMLCanvasElement, options:Options) {
  const renderer=new WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const scene=new Scene();
  const camera=new OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z=1;
  const rain=new RainSimulationEngine();
  const weather=new WeatherEngine();
  const effects=new SceneMotion();
  const mask=document.createElement('canvas');
  mask.width=640;mask.height=360;
  const ink=mask.getContext('2d')!;
  const wiped=new CanvasTexture(mask);
  wiped.minFilter=LinearFilter;
  wiped.generateMipmaps=false;
  const placeholder=new Texture();
  const pointer={x:.5,y:.5,down:false};
  const lastPoint=new Vector2();
  const cover=new Vector2(1,1),oldCover=new Vector2(1,1),resolution=new Vector2(1,1),motion=new Vector2();
  const uniforms={
    plate:{value:placeholder},previous:{value:placeholder},water:{value:rain.texture},wiped:{value:wiped},
    stationArt:{value:placeholder},stationReady:{value:0},
    fireArt:{value:placeholder},fireReady:{value:0},
    cover:{value:cover},oldCover:{value:oldCover},resolution:{value:resolution},motion:{value:motion},
    time:{value:0},blend:{value:1},scenario:{value:0},oldScenario:{value:0},rain:{value:0},wind:{value:0},
    fog:{value:0},mist:{value:0},insideLight:{value:0},day:{value:0},warm:{value:0},blue:{value:0},flash:{value:0},
    zoom:{value:0},nearFocus:{value:0},level:{value:2},brightness:{value:1},
    gust:{value:0},runoff:{value:0},beam:{value:0},swell:{value:0},
    clearing:{value:0},snow:{value:0},hearth:{value:0},railDistance:{value:0},
    station:{value:0},stationOffset:{value:0},tunnel:{value:0},trainSpeed:{value:0}
  };
  const material=new ShaderMaterial({uniforms,fragmentShader,vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'});
  const plane=new PlaneGeometry(2,2);
  scene.add(new Mesh(plane,material));
  const loader=new TextureLoader();
  let alive=true, lost=false, frame=0, last=0, time=0, request=-1, active=-1, transition=1, quality=-1;
  let retryAt=0;
  let maskActive=0;
  let width=0,height=0;
  const props:Texture[]=[];
  let stationRequested=false;
  let firePoster:Texture|null=null;
  let fireVideo:VideoTexture|null=null;
  let firePosterRequested=false;
  let previousTexture:Texture|null=null;
  let currentTexture:Texture|null=null;
  const fit=(target:Vector2,texture:Texture|null)=>{
    const image = texture?.image as HTMLImageElement | undefined;
    if(!image) return;
    const aspect=width/Math.max(1,height),native=image.width/image.height;
    target.set(Math.min(1,aspect/native),Math.min(1,native/aspect));
  };
  const resize=()=>{
    width=canvas.clientWidth;height=canvas.clientHeight;
    if (!width||!height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,dprCaps[quality]??1)*(scales[quality]??1));
    renderer.setSize(width,height,false);
    renderer.getDrawingBufferSize(resolution);
    fit(cover,currentTexture);fit(oldCover,previousTexture);
  };
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  function loadProp(url:string,onLoad:(texture:Texture)=>void){
    loader.load(url,texture=>{
      if(!alive){texture.dispose();return;}
      texture.minFilter=LinearFilter;texture.generateMipmaps=false;
      props.push(texture);onLoad(texture);
    });
  }
  function load(index:number) {
    request=index;
    if(index===4&&!stationRequested){
      stationRequested=true;
      loadProp('/assets/motion/station.webp',texture=>{
        uniforms.stationArt.value=texture;uniforms.stationReady.value=1;
      });
    }
    if(index===5&&!firePosterRequested){
      firePosterRequested=true;
      loadProp('/assets/motion/hearth.webp',texture=>{firePoster=texture;});
    }
    loader.load(imageUrl(scenes[index].id),texture=>{
      if(!alive || request!==index){texture.dispose();return;}
      texture.minFilter=LinearFilter;texture.generateMipmaps=false;
      previousTexture?.dispose();
      previousTexture=currentTexture;
      currentTexture=texture;
      uniforms.oldScenario.value=active;
      active=index;
      effects.select(index);
      uniforms.scenario.value=index;
      uniforms.previous.value=previousTexture??texture;
      uniforms.plate.value=texture;
      transition=previousTexture ? 0 : 1;
      uniforms.blend.value=transition;
      fit(cover,currentTexture);fit(oldCover,previousTexture);
      options.onError(false);
      options.onReady(true);
    },undefined,()=>{
      if(!alive||request!==index)return;
      request=-1;retryAt=performance.now()+5000;options.onError(true);
    });
  }
  const contextLost=(event:Event)=>{event.preventDefault();lost=true;options.onReady(false);options.onError(true);};
  const contextRestored=()=>{lost=false;resize();options.onError(false);options.onReady(Boolean(currentTexture));};
  canvas.addEventListener('webglcontextlost',contextLost);
  canvas.addEventListener('webglcontextrestored',contextRestored);
  function point(event:PointerEvent) {
    const rect=canvas.getBoundingClientRect();
    pointer.x=(event.clientX-rect.left)/Math.max(1,rect.width);
    pointer.y=1-(event.clientY-rect.top)/Math.max(1,rect.height);
  }
  function mark(start:boolean) {
    if(!pointer.down) return;
    const x=pointer.x*mask.width,y=(1-pointer.y)*mask.height;
    if(start)lastPoint.set(x,y);
    ink.lineCap='round';ink.lineJoin='round';
    ink.strokeStyle='rgba(255,255,255,.28)';ink.lineWidth=31;
    ink.beginPath();ink.moveTo(lastPoint.x,lastPoint.y);ink.lineTo(x+.01,y);ink.stroke();
    ink.strokeStyle='rgba(255,255,255,.84)';ink.lineWidth=19;
    ink.beginPath();ink.moveTo(lastPoint.x,lastPoint.y);ink.lineTo(x+.01,y);ink.stroke();
    lastPoint.set(x,y);maskActive=10;
  }
  function down(event:PointerEvent) {
    if(event.button!==0 || !options.getSettings().drawing) return;
    point(event);pointer.down=true;canvas.setPointerCapture(event.pointerId);mark(true);
  }
  function move(event:PointerEvent){point(event);mark(false);}
  function up(){pointer.down=false;}
  window.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('lostpointercapture',up);window.addEventListener('pointerup',up);
  function tick(now:number) {
    frame=requestAnimationFrame(tick);
    if(lost || document.hidden || !options.isVisible()){last=0;return;}
    const s=options.getSettings();
    if(last && now-last<1000/s.fps-1.05)return;
    const dt=last ? Math.min(.065,(now-last)/1000) : 1/s.fps;
    last=now;time+=dt;
    if(s.quality!==quality){quality=s.quality;resize();}
    if(s.scene!==request && now>=retryAt) load(s.scene);
    if(!currentTexture)return;
    effects.update(dt);
    weather.update(s,time,dt,options.thunder);
    const snowing=s.snow&&active===3;
    const gustWind=Math.min(1,weather.wind+effects.gust*.66);
    rain.update(dt,weather.rain*(snowing?.22:1),gustWind,s.quality,pointer);
    options.sceneSound(effects.gust,effects.speed);
    if(maskActive>0) {
      maskActive-=dt;
      ink.globalCompositeOperation='destination-out';
      ink.fillStyle='rgba(0,0,0,'+(1-Math.exp(-dt*.35))+')';
      ink.fillRect(0,0,mask.width,mask.height);ink.globalCompositeOperation='source-over';
      if(maskActive<=0)ink.clearRect(0,0,mask.width,mask.height);
      wiped.needsUpdate=true;
    }
    const smooth=1-Math.exp(-3*dt);
    const auto=s.cinematic && !s.fixed;
    const x=s.fixed?0:(pointer.x-.5)*.033*s.sensitivity+(auto?Math.sin(time*.16)*.014:0);
    const y=s.fixed?0:(pointer.y-.5)*.026*s.sensitivity+(auto?Math.cos(time*.13)*.011:0);
    motion.x+=(x-motion.x)*smooth;motion.y+=(y-motion.y)*smooth;
    transition=Math.min(1,transition+dt*.78);
    uniforms.blend.value=easing(transition);
    if(transition>=1 && previousTexture){
      previousTexture.dispose();previousTexture=null;uniforms.previous.value=currentTexture;
    }
    uniforms.time.value=time;uniforms.rain.value=weather.rain;uniforms.wind.value=gustWind;
    uniforms.fog.value=weather.fog;uniforms.mist.value=weather.mist;
    uniforms.insideLight.value=weather.indoor;uniforms.day.value=weather.day;uniforms.warm.value=weather.warmth;
    uniforms.blue.value=weather.blue;uniforms.flash.value=weather.flash;uniforms.level.value=s.quality;
    uniforms.nearFocus.value+=(Number(s.focusGlass)-uniforms.nearFocus.value)*smooth;
    uniforms.zoom.value+=(s.zoom-uniforms.zoom.value)*smooth;
    uniforms.brightness.value+=(s.brightness-uniforms.brightness.value)*smooth;
    uniforms.gust.value=effects.gust;uniforms.runoff.value=effects.runoff;
    uniforms.beam.value=effects.beam;uniforms.swell.value=effects.swell;uniforms.clearing.value=effects.clearing;
    uniforms.snow.value+=(Number(snowing)-uniforms.snow.value)*smooth;
    uniforms.hearth.value+=(Number(hasHearth(active))-uniforms.hearth.value)*smooth;
    const video=options.getHearthVideo();
    if(fireVideo&&fireVideo.image!==video){fireVideo.dispose();fireVideo=null;}
    if(video&&video.readyState>=2&&!fireVideo)fireVideo=new VideoTexture(video);
    uniforms.fireArt.value=fireVideo??firePoster??placeholder;
    uniforms.fireReady.value=Number(Boolean(fireVideo||firePoster));
    uniforms.station.value=effects.station;uniforms.stationOffset.value=effects.stationOffset;
    uniforms.tunnel.value=effects.tunnel;uniforms.trainSpeed.value=effects.speed;uniforms.railDistance.value=effects.railDistance;
    renderer.render(scene,camera);
  }
  frame=requestAnimationFrame(tick);
  return ()=>{
    alive=false;cancelAnimationFrame(frame);observer.disconnect();
    window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);
    canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('lostpointercapture',up);
    canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',contextRestored);
    plane.dispose();material.dispose();rain.dispose();wiped.dispose();placeholder.dispose();
    previousTexture?.dispose();currentTexture?.dispose();fireVideo?.dispose();props.forEach(texture=>texture.dispose());renderer.dispose();
  };
}



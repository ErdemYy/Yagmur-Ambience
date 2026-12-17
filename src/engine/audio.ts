import { mixKey, type Settings } from '../model';
type Layer = Exclude<keyof typeof mixKey,'thunder'>;
const files: Record<Layer,string>={glass:'glass.ogg',roof:'roof.wav',rain:'rain.ogg',wind:'wind.ogg',gust:'wind.ogg',traffic:'traffic.oga',forest:'forest.ogg',sea:'sea.ogg',rail:'rail.ogg',fire:'fire.ogg'};
const sceneGains=[
  [.59,.02,.49,.19,.13,.42,0,0,0,0],
  [.35,.50,.46,.28,.13,0,.32,0,0,0],
  [.49,.08,.54,.46,.42,0,0,.61,0,0],
  [.32,.14,.38,.44,.23,0,.09,0,0,0],
  [.62,.04,.29,.11,.02,0,0,0,.67,0],
  [0,0,0,0,0,0,0,0,0,.65],
];
const keys=Object.keys(files) as Layer[];

export class AudioAtmosphereEngine {
  private context?: AudioContext;
  private master?: GainNode;
  private readonly nodes=new Map<Layer,GainNode>();
  private readonly buffers=new Map<string,Promise<AudioBuffer>>();
  private thunderBuffer?: AudioBuffer;
  private readonly loops=new WeakMap<AudioBuffer,AudioBuffer>();
  private disposed=false;
  private starting?: Promise<void>;

  private load(file:string) {
    const cached=this.buffers.get(file);
    if(cached)return cached;
    const result=fetch('/assets/audio/'+file).then(res=>{
      if(!res.ok)throw Error('Audio unavailable: '+file);
      return res.arrayBuffer();
    }).then(bytes=>this.context!.decodeAudioData(bytes));
    this.buffers.set(file,result);
    return result;
  }

  unlock() {
    if(this.disposed)return Promise.resolve();
    if(!this.starting) {
      const context=new AudioContext();
      this.context=context;
      const compressor=context.createDynamicsCompressor();
      compressor.threshold.value=-15;
      const master=context.createGain();this.master=master;master.gain.value=0;
      this.master.connect(compressor).connect(context.destination);
      this.starting=context.resume().catch(()=>{});
      const loads=keys.map((key,i)=>{
        const gain=context.createGain();gain.gain.value=0;
        const filter=context.createBiquadFilter();
        filter.type='lowpass';filter.frequency.value=[5700,1950,4700,630,1250,790,3700,3400,1050,5200][i];
        const pan=context.createStereoPanner();
        pan.pan.value=[.05,-.20,0,-.22,.25,.07,-.12,0,0,.42][i];
        gain.connect(filter);
        if(key==='fire'){
          const crackle=context.createDynamicsCompressor();
          crackle.threshold.value=-28;
          crackle.knee.value=12;
          crackle.ratio.value=5;
          crackle.attack.value=.004;
          crackle.release.value=.13;
          const makeup=context.createGain();
          makeup.gain.value=5.2;
          filter.connect(crackle).connect(makeup).connect(pan);
        }else{
          filter.connect(pan);
        }
        pan.connect(master);
        this.nodes.set(key,gain);
        return this.load(files[key]).then(buffer=>this.playLoop(context,gain,buffer,key==='gust'?.83:1))
          .catch(()=>{ if(key==='rain')this.rainFallback(context,gain); });
      });
      void Promise.allSettled(loads).then(()=>this.buffers.clear());
      void this.load('thunder.ogg').then(buffer=>{this.thunderBuffer=buffer;}).catch(()=>{});
    }
    if(this.context?.state==='suspended') void this.context.resume().catch(()=>{});
    return this.starting;
  }

  private playLoop(context:AudioContext, gain:GainNode, buffer:AudioBuffer, rate:number) {
    if(this.disposed)return;
    let loop=this.loops.get(buffer);
    if(!loop){
      loop=this.seamless(context,buffer);
      this.loops.set(buffer,loop);
    }
    const source=context.createBufferSource();
    source.buffer=loop;source.playbackRate.value=rate;source.loop=true;
    source.connect(gain);
    source.start(context.currentTime,Math.random()*loop.duration);
  }

  private seamless(context:AudioContext,buffer:AudioBuffer){
    const overlap=Math.min(3,buffer.duration*.08);
    const length=buffer.length;
    const tail=Math.floor(overlap*buffer.sampleRate);
    const loop=context.createBuffer(buffer.numberOfChannels,length-tail,buffer.sampleRate);
    for(let channel=0;channel<buffer.numberOfChannels;channel++){
      const input=buffer.getChannelData(channel), output=loop.getChannelData(channel);
      output.set(input.subarray(0,output.length));
      for(let i=0;i<tail;i++){
        const t=i/Math.max(1,tail-1);
        output[i]=input[output.length+i]*(1-t)+input[i]*t;
      }
    }
    return loop;
  }

  private rainFallback(context:AudioContext,gain:GainNode) {
    if(this.disposed)return;
    const buffer=context.createBuffer(2,context.sampleRate*9,context.sampleRate);
    for(let n=0;n<2;n++){
      const output=buffer.getChannelData(n);
      let mist=0, tap=0;
      for(let i=0;i<output.length;i++){
        const sample=Math.random()*2-1;
        mist=.82*mist+sample*.18;
        if(Math.random()<.002)tap=Math.random()*.34;
        tap*=.956;
        output[i]=mist*.21+sample*tap;
      }
    }
    this.playLoop(context,gain,buffer,1);
  }

  update(s:Settings, visible:boolean, elapsedGain:number, motion:{gust:number;rail:number}) {
    if(!this.context||!this.master)return;
    const now=this.context.currentTime;
    this.master.gain.setTargetAtTime(s.muted||(!visible&&!s.backgroundAudio)?0:s.volume*elapsedGain,now,.26);
    keys.forEach((key,i)=>{
      const rainLevel=s.scene===3&&s.snow?s.rain*.12:s.rain;
      const wind=Math.min(1,s.wind+motion.gust*.7);
      const activity=i<3?Math.pow(rainLevel,.62)*(key==='roof'?1+motion.gust*.38:1):i===3?wind:i===4?wind**2:
        key==='rail'?.06+motion.rail*.94:1;
      this.nodes.get(key)?.gain.setTargetAtTime(sceneGains[s.scene][i]*s[mixKey[key]]*activity,now,1.35);
    });
  }

  thunder(delay:number,gain:number,pan:number,level:number) {
    if(!this.context||!this.master||!this.thunderBuffer||level<=0)return;
    const ctx=this.context;
    const source=ctx.createBufferSource(),volume=ctx.createGain(),position=ctx.createStereoPanner();
    source.buffer=this.thunderBuffer;source.playbackRate.value=.79+Math.random()*.16;
    volume.gain.value=Math.min(.68,gain*.55)*level;
    position.pan.value=pan;
    source.connect(volume).connect(position).connect(this.master);
    source.onended=()=>{source.disconnect();volume.disconnect();position.disconnect();};
    source.start(ctx.currentTime+delay);
  }

  dispose(){this.disposed=true;void this.context?.close();}
}





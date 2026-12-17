varying vec2 vUv;
uniform sampler2D plate, previous, water, wiped;
uniform vec2 cover, oldCover, resolution, motion;
uniform float time, blend, scenario, oldScenario, rain, wind, fog, mist, insideLight, day, warm, blue, flash, zoom, nearFocus, level, brightness;
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 cell=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
}
float clouds(vec2 p){
  return .58*noise(p)+.28*noise(p*2.17+1.3)+.14*noise(p*4.37+8.);
}
/* scene effects */
vec2 plateUV(vec2 p, vec2 ratio, float scene) {
  float lower=(1.-smoothstep(.08,.73,p.y));
  vec2 position=(p-.5)*ratio*(.945-zoom*.15)+.5+motion*(.25+lower*.75);
  if (scene==1.) {
    float sides=smoothstep(.23,.66,abs(p.x-.5)*1.6);
    float branch=sides*(.37+.63*lower);
    position.x+=sin(p.y*10.+time*.82)*branch*(.001+.007*wind);
    position.x+=branch*gust*(.013+.007*sin(time*3.8+p.y*10.));
    position.y+=sin(time*.74+p.x*15.)*branch*(.0019*wind+.0056*gust);
  }
  if (scene==2.) {
    float sea=(1.-smoothstep(.12,.49,p.y));
    position.y+=sin(p.y*65.+p.x*13.+time*.96)*sea*.0053;
    position.x+=sin(p.y*31.+time*.73)*sea*.004;
  }
  if (scene==0.) position.y+=sin(p.y*120.+p.x*35.+time*3.)*.0012*rain*lower*exp(-pow((p.x-.53)*4.,2.));
  return clamp(position,.002,.998);
}
vec3 outsideColor(sampler2D tex,vec2 p,vec2 ratio,float scene){
  vec2 q=plateUV(p,ratio,scene);
  if(scene==5.)return fireplaceView(tex,q);
  vec3 c=scene==4. ? carriageView(tex,q,p) : texture2D(tex,q).rgb;
  if(scene!=4.&&(nearFocus>.001 || level>1.)) {
    vec2 offset=vec2(.004+nearFocus*.013,.005+nearFocus*.017)*ratio;
    vec3 around=(texture2D(tex,q+offset).rgb+texture2D(tex,q-offset).rgb+
      texture2D(tex,q+vec2(-offset.x,offset.y)).rgb+texture2D(tex,q+vec2(offset.x,-offset.y)).rgb)*.25;
    c=mix(c,around,nearFocus*.72)+max(around-vec3(.59),0.)*.105;
  }
  float lum=dot(c,vec3(.2126,.7152,.0722));
  float sky=smoothstep(.53,.94,p.y)*(1.-smoothstep(.50,.88,lum)*.28)*(scene==4.?(.35*(1.-station)*(1.-tunnel)):1.);
  float city=float(scene==0.);
  float daylight=mix(.55,1.13,day);
  c=pow(max(c,0.),vec3(mix(1.32,.82,day)))*daylight+vec3(.028,.038,.047)*day;
  c += city*smoothstep(.52,.90,lum)*vec3(.26,.20,.12)*(1.-day);
  vec3 skyTint=mix(vec3(.075,.135,.185),vec3(.45,.57,.60),day);
  skyTint=mix(skyTint,vec3(.65,.37,.27),warm*.54);
  skyTint=mix(skyTint,vec3(.17,.27,.43),blue*.58);
  float vapor=clouds(p*vec2(4.6,9.5)+vec2(-time*(.021+.087*wind),time*.009));
  c=mix(c,skyTint*(.65+.65*vapor),sky*(.30+rain*.18));
  c *= vec3(1.+warm*.17,1.+warm*.01,1.-warm*.17);
  float valley=exp(-pow((p.y-(scene==3.?.42:.51))*4.1,2.));
  float haze=(fog*.42+rain*.10)*(.26+.74*valley)*(.4+.87*vapor);
  float addedFog=scene==3.?mix(1.50,.52,clearing):1.;
  c=mix(c,mix(vec3(.25,.36,.41),vec3(.54,.61,.61),day),haze*addedFog*(scene==4.?1.-tunnel*.87:1.));
  if(scene==2.){
    float phase=p.y*68.+p.x*9.+time*.99;
    float crest=pow(max(sin(phase+vapor*2.),0.),20.);
    c+=vec3(.17,.25,.27)*crest*(1.-smoothstep(.14,.49,p.y))*smoothstep(.47,.78,vapor)*(.55+wind*.55);
    c=coastMotion(c,q,vapor);
  }
  if(scene==0.){
    float road=exp(-pow((p.x-(.506+(.30-p.y)*.28))*23.,2.))*(1.-smoothstep(.1,.39,p.y));
    float travel=pow(max(sin(p.y*85.-time*2.8),0.),28.);
    c+=vec3(.30,.12,.039)*road*travel*rain*(1.-day);
    c+=vec3(.15,.24,.29)*road*(.15+.16*sin(time*2.+p.y*45.))*rain;
    c=cityWindows(c,q);
  }
  if(scene==3.)c=villages(c,q,vapor);
  if(scene==4.)c=mix(c,pow(max(c,0.),vec3(.80)),nearFocus*.35);
  return c;
}
float rainLayer(vec2 p,float depth){
  float scale=mix(79.,25.,depth);
  vec2 q=p*vec2(scale,scale*.63);
  q.x+=q.y*(.05+.29*wind);
  q.y+=time*(12.+depth*17.)*(.65+rain*.65);
  vec2 id=floor(q),f=fract(q);
  float seed=hash(id+depth);
  float presence=smoothstep(1.-rain*.45,1.-rain*.38,seed)*step(.005,rain);
  float x=.13+.74*hash(id+7.);
  float len=.20+seed*.7;
  float streak=exp(-pow((f.x-x)*mix(66.,31.,depth),2.))*smoothstep(.02,.32,f.y)*(1.-smoothstep(len,len+.13,f.y));
  return presence*streak*mix(.034,.070,depth);
}
float pearls(vec2 p,float scale, float limit){
  vec2 q=p*scale;
  vec2 id=floor(q);
  float seed=hash(id+scale);
  vec2 f=fract(q)-vec2(.20+.60*seed,.20+.60*hash(id+11.));
  f.x+=f.y*f.y*(seed-.5)*4.;
  f.y*=.91+.25*seed;
  float radius=(.030+.065*seed*seed)*limit;
  return (1.-smoothstep(radius*.22,radius,length(f)))*smoothstep(1.-rain*.60,1.-rain*.47,seed)*step(.006,rain);
}
float heightAt(vec2 p){
  vec2 span=vec2(1.,resolution.y/resolution.x);
  vec4 bead = texture2D(water,p);
  return max(bead.r*bead.a,pearls(p*span,94.,1.)*.56 + (level>0.?pearls(p*span,149.,1.)*.38:0.));
}
void main(){
  vec2 p=vUv;
  if(scenario==5. && blend>.999){
    vec3 room=fireplaceView(plate,plateUV(p,cover,scenario));
    gl_FragColor=vec4(room*brightness,1.);
    return;
  }
  vec2 offset=vec2(1.6)/resolution;
  float h=heightAt(p);
  vec2 normal=vec2(heightAt(p+vec2(offset.x,0.))-h,heightAt(p+vec2(0.,offset.y))-h);
  float outdoor=mix(float(oldScenario!=5.),float(scenario!=5.),blend);
  vec2 projected=p+normal*(.011+.003*level)*outdoor;
  vec3 c=outsideColor(plate,projected,cover,scenario);
  if(blend<.999) c=mix(outsideColor(previous,projected,oldCover,oldScenario),c,blend);
  float streak=rainLayer(p,0.)+rainLayer(p,.47);
  if(level>0.) streak+=rainLayer(p,.9);
  c+=vec3(.64,.75,.77)*streak*(1.-snow)*outdoor;
  if(snow>.002){
    float flakes=snowfall(p,0.)+snowfall(p,.55);
    if(level>0.)flakes+=snowfall(p,1.);
    c=mix(c,vec3(.77,.86,.89),min(.78,flakes)*snow);
  }
  if(runoff>.002)c+=vec3(.36,.48,.51)*roofWater(p)*(.16+.24*h);
  float rim=clamp(dot(normal,vec2(-.55,.85)),0.,1.);
  float edge=length(normal);
  c*=1.-h*.13;
  c+=rim*vec3(.24,.29,.29)*(1.+flash)+edge*vec3(.04,.055,.054);
  float reflection=pow(abs(p.x-.5)*2.,4.)*.085 + exp(-pow((p.x-.18)*4.,2.)-pow((p.y-.21)*7.,2.))*.10;
  float fresnel=.04+.58*pow(abs(p.x-.5)*2.,4.)+.18*pow(abs(p.y-.5)*2.,4.);
  c+=vec3(.41,.19,.073)*reflection*insideLight*(.5+fresnel)*(1.-day*.70);
  if(scenario==4.){
    float warmGlass=station*(.5+.5*softSpot(p,vec2(.52,.66),vec2(.31,.34)));
    c+=vec3(.32,.147,.047)*warmGlass*(rim*.71+edge*.32+fresnel*.22);
  }
  float drawing=texture2D(wiped,p).a;
  float vapor=clouds(p*vec2(4.,3.)+vec2(time*.009,0.));
  float condensation=mist*(1.-drawing)*(.27+.46*vapor+.30*abs(p.x-.5));
  c=mix(c,mix(vec3(.32,.40,.43),vec3(.48,.54,.53),day),condensation*.75);
  c+=(vec3(.52,.62,.73)*(.28+.72*smoothstep(.22,.95,p.y))+c*.16)*flash;
  float vignette=1.-.28*pow(length((p-.5)*vec2(1.17,.91)),1.49);
  float grain=(hash(p*resolution+floor(time*20.))-.5)*.021*step(1.,level);
  c=max(vec3(0.),c*vignette*brightness+grain);
  c=c/(1.+max(vec3(0.),c-.68)*.62);
  gl_FragColor=vec4(c,1.);
}




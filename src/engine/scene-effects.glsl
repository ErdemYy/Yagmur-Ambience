uniform sampler2D stationArt, fireArt;
uniform float gust, runoff, beam, swell, clearing, snow, hearth;
uniform float railDistance, station, stationOffset, stationReady, tunnel, trainSpeed;
uniform float fireReady;

float softSpot(vec2 p,vec2 center,vec2 size){
  vec2 v=(p-center)/size;
  return exp(-dot(v,v));
}
float mirrored(float x){return 1.-abs(mod(x,2.)-1.);}

vec3 carriageView(sampler2D tex,vec2 q,vec2 p) {
  float lower=1.-smoothstep(.09,.68,q.y);
  vec2 exterior=q;
  exterior.x=mirrored(q.x+railDistance*(.62+.48*lower));
  exterior.y+=sin(time*6.6)*.0022*trainSpeed;
  vec3 c=texture2D(tex,exterior).rgb;
  float cross=abs(fract(p.x*5.7+railDistance*11.5)-.48);
  float pole=1.-smoothstep(.017,.055,cross);
  float passing=smoothstep(.48,.72,hash(vec2(floor(p.x*5.7+railDistance*11.5),9.)));
  c*=1.-pole*passing*.46*trainSpeed*(1.-station);
  float lamps=pow(max(0.,1.-2.*cross),5.)*softSpot(p,vec2(p.x,.74),vec2(1.,.20));
  vec3 tube=vec3(.014,.020,.023)+lamps*vec3(.32,.22,.11);
  tube+=vec3(.08,.10,.10)*noise(vec2(p.x*84.+railDistance*100.,p.y*13.))*.22;
  c=mix(c,tube,tunnel);
  if(station>0. && stationReady>.5){
    vec2 stop=vec2(mirrored(q.x+stationOffset),clamp(q.y,.002,.998));
    c=mix(c,texture2D(stationArt,stop).rgb,station);
  }
  return c;
}
vec3 cityWindows(vec3 c,vec2 q) {
  vec2 tile=floor(q*vec2(194.,145.));
  float chosen=hash(tile);
  float turn=sin(time*.17+chosen*89.+tile.x*.65+tile.y*.31);
  float warmPixel=smoothstep(.025,.11,c.r-c.b)*smoothstep(.17,.50,c.r);
  float upper=step(.39,q.y)*(1.-smoothstep(.7,.78,q.y));
  return c*(1.-step(.986,chosen)*smoothstep(.46,.71,turn)*warmPixel*upper*.67);
}
vec3 coastMotion(vec3 c,vec2 q,float vapour){
  vec2 origin=vec2(.895,.657);
  vec2 d=(q-origin)*vec2(1.69,1.);
  float lampHeight=d.y+.002;
  float tower=(1.-smoothstep(mix(.003,.007,clamp(-lampHeight/.044,0.,1.)),.0095,abs(d.x)))*
    step(-.044,lampHeight)*step(lampHeight,-.001);
  float towerTone=smoothstep(-.004,.002,d.x);
  c=mix(c,mix(vec3(.086,.110,.12),vec3(.23,.241,.222),towerTone),tower*.88);
  float lens=softSpot(d,vec2(0),vec2(.009,.006));
  float azimuth=cos(beam);
  float optical=pow(max(azimuth,0.),5.);
  float direction=-.018+.23*sin(beam);
  float lengthToLamp=max(0.,-d.x);
  float heightOnBeam=abs(d.y-lengthToLamp*direction);
  float ray=exp(-pow(heightOnBeam/(.006+lengthToLamp*.041),2.))*smoothstep(0.,.025,lengthToLamp)*
    exp(-lengthToLamp*1.85)*optical;
  c+=vec3(.86,.73,.49)*(lens*(.33+.40*optical)+ray*(.12+.23*vapour));
  float front=.43-swell*.16 + .052*sin(q.x*12.+time*.7);
  float waterMask=(1.-smoothstep(.29,.52,q.y))*smoothstep(.32,.81,q.x);
  float foam=exp(-pow((q.y-front)*49.,2.))*waterMask*swell;
  c+=vec3(.25,.38,.39)*foam*smoothstep(.35,.76,noise(q*vec2(129.,84.)+time*.27))*1.44;
  return c;
}
vec3 villages(vec3 c,vec2 q,float vapour){
  vec2 village=q-vec2(.712,.426);
  vec2 lattice=village*vec2(142.,145.);
  vec2 tile=floor(lattice);
  float seed=hash(tile+13.);
  vec2 house=fract(lattice)-vec2(.48,.46);
  float settlement=softSpot(village,vec2(0),vec2(.062,.018));
  float position=step(.72,seed)*settlement*smoothstep(.1,.78,clearing);
  float body=(1.-step(.27,abs(house.x)))*step(-.19,house.y)*step(house.y,.11);
  float roof=step(.08,house.y)*step(house.y,.34-abs(house.x)*.73);
  float lit=softSpot(house,vec2(.09,-.05),vec2(.17,.12));
  c=mix(c,vec3(.109,.135,.135),max(body,roof)*position*.72);
  return c+lit*position*vec3(.76,.43,.15)*(.53+.28*vapour);
}
float snowfall(vec2 p,float depth){
  float grid=mix(112.,37.,depth);
  float gustDrift=sin(time*.63+p.y*8.+depth*4.)*(.16+depth*.31);
  vec2 q=p*vec2(grid,grid*.67);
  q.x+=time*(.8+wind)*(.58+depth)+gustDrift;
  q.y+=time*mix(1.3,5.2,depth);
  vec2 id=floor(q),f=fract(q);
  float seed=hash(id+depth*12.);
  vec2 flake=f-vec2(.16+.68*hash(id+7.),.16+.68*hash(id+21.));
  float radius=(.036+.085*seed)*mix(.75,1.33,depth);
  float shape=1.-smoothstep(radius*.27,radius,length(flake*vec2(1.1,.88)));
  return shape*step(1.-(.13+rain*.63),seed)*mix(.29,.59,depth);
}
float roofWater(vec2 p){
  vec2 q=p*vec2(53.,9.5);
  q.x+=p.y*2.1;
  q.y+=time*19.;
  vec2 cell=floor(q);
  float seed=hash(vec2(cell.x,cell.y+7.));
  vec2 f=fract(q);
  float drop=exp(-pow((f.x-.46)*7.6,2.))*smoothstep(.04,.35,f.y)*(1.-smoothstep(.62,.98,f.y));
  float eaves=step(.7,hash(vec2(cell.x,39.)))*smoothstep(.55,.94,p.y);
  return drop*eaves*step(.48,seed)*runoff;
}
float fireLight(){
  return hearth*(.84+.26*noise(vec2(time*3.4,12.))+.11*noise(vec2(time*7.1,36.)));
}
float risingEmbers(vec2 uv){
  float sparks=0.;
  for(int i=0;i<5;i++){
    float strand=float(i);
    float clock=time*(.20+.058*strand)+strand*.673;
    float age=fract(clock);
    float seed=hash(vec2(strand,floor(clock)));
    vec2 point=vec2(.27+.46*seed+(seed-.48)*age*.17+sin(age*6.+strand)*.026,
      .12+.13*seed+age*(.39+.26*seed));
    vec2 delta=(uv-point)*vec2(1.18,1.);
    float fade=smoothstep(.035,.14,age)*(1.-smoothstep(.54,.85,age));
    sparks+=exp(-dot(delta,delta)*25600.)*fade*smoothstep(.34,.66,seed);
  }
  return sparks;
}
vec3 fireplaceView(sampler2D room,vec2 q){
  vec3 c=texture2D(room,q).rgb;
  vec2 base=vec2(.522,.235);
  vec2 bounds=vec2(.287,.348);
  vec2 uv=(q-base)/bounds;
  float mask=smoothstep(.006,.028,uv.x)*smoothstep(.005,.023,uv.y)*
    (1.-smoothstep(.956,.996,uv.x))*(1.-smoothstep(.81,.997,uv.y));
  if(mask>.001&&fireReady>.5){
    vec3 clip=texture2D(fireArt,vec2(.105+.79*uv.x,.053+.91*uv.y)).rgb;
    float luma=dot(clip,vec3(.29,.57,.14));
    float flame=smoothstep(.15,.69,clip.g+.23*clip.r);
    vec3 stone=vec3(.83,.78,.72)*pow(luma,1.37)*.81;
    vec3 amber=mix(vec3(1.,.68,.33),vec3(1.,.92,.71),smoothstep(.32,.82,luma));
    amber*=pow(luma,.66)*1.45;
    float ember=smoothstep(.24,.68,clip.r)*smoothstep(.055,.24,clip.g)*(1.-flame);
    vec3 toned=mix(stone,amber,flame)+vec3(.31,.136,.036)*ember;
    toned=mix(toned,vec3(1.0,.953,.811),smoothstep(.72,1.02,luma));
    toned+=vec3(1.,.7,.35)*risingEmbers(uv)*.72;
    c=mix(c,toned,mask*hearth);
  }
  vec2 coal=base+vec2(bounds.x*.5,.033);
  float spill=softSpot(q,coal,vec2(.19,.16))*fireLight();
  c+=vec3(.159,.112,.062)*spill*(1.-mask)*(.38+.36*c.r);
  return c;
}


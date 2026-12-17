const bound=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(a:number,b:number,value:number)=>{
  const x=bound((value-a)/(b-a));
  return x*x*(3-2*x);
};
const envelope=(t:number,inTime:number,outTime:number,duration:number)=>
  smooth(0,inTime,t)*(1-smooth(outTime,duration,t));

/** The foreground clock is shared by lighting, scenery and the sound mix. */
export class SceneMotion {
  private scene=-1;
  private elapsed=0;
  private nextEvent=0;
  private eventAge=100;
  private distance=0;
  gust=0;
  runoff=0;
  beam=0;
  swell=0;
  clearing=0;
  station=0;
  tunnel=0;
  speed=0;
  stationOffset=0;

  get railDistance(){return this.distance;}

  select(scene:number){
    this.scene=scene;
    this.elapsed=0;
    this.eventAge=100;
    this.nextEvent=[Infinity,7,6,8,Infinity,Infinity][scene];
    this.distance=0;
  }

  update(dt:number) {
    this.elapsed+=dt;
    this.eventAge+=dt;
    if(this.elapsed>=this.nextEvent){
      this.eventAge=0;
      const interval=[0,23,21,33][this.scene];
      this.nextEvent=this.elapsed+interval+Math.random()*interval*.72;
    }
    const age=this.eventAge;
    this.gust=this.scene===1?envelope(age,.8,3.1,6.9):0;
    this.runoff=this.scene===1?envelope(age-1.15,.65,2.1,4.7):0;
    this.swell=this.scene===2?envelope(age-1.45,1.3,3,6.6):0;
    this.beam=this.scene===2 ? this.elapsed*.38 + Math.sin(this.elapsed*.27)*.10 : 0;
    this.clearing=this.scene===3?envelope(age,2.5,7.2,12):0;
    const phase=this.elapsed%53;
    this.station=this.scene===4?envelope(phase-14,3.2,23.8,29.5):0;
    this.tunnel=this.scene===4?envelope(phase-9.3,1.35,5.35,8.7):0;
    this.speed=this.scene===4?1-smooth(14.1,23.1,phase)+smooth(33,43,phase):0;
    this.stationOffset=.26*(1-smooth(14,23.1,phase))-.30*smooth(33,43,phase);
    this.distance=(this.distance+dt*this.speed*.105)%20;
  }
}

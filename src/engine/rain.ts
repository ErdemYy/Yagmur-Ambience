import { CanvasTexture, LinearFilter } from 'three';

interface Bead { x:number; y:number; r:number; v:number; seed:number; }
export class RainSimulationEngine {
  private readonly canvas = document.createElement('canvas');
  private readonly context;
  readonly texture;
  private readonly beads: Bead[] = [];
  private sprites = new Map<number,HTMLCanvasElement>();
  private phase = 0;
  private cleanup = 0;

  constructor() {
    this.canvas.width = 850;
    this.canvas.height = 480;
    this.context = this.canvas.getContext('2d')!;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.minFilter = LinearFilter;
    this.texture.generateMipmaps = false;
  }

  private sprite(seed:number) {
    const index = Math.floor(seed*12);
    const cached = this.sprites.get(index);
    if (cached) return cached;
    const canvas=document.createElement('canvas');
    canvas.width=48; canvas.height=56;
    const ctx=canvas.getContext('2d')!;
    ctx.translate(24,28);
    ctx.rotate((seed-.5)*.5);
    ctx.scale(.79+seed*.17,1.04);
    const g=ctx.createRadialGradient(-1,2,1,0,0,21);
    g.addColorStop(0,'#ffffff');
    g.addColorStop(.46,'#ebebeb');
    g.addColorStop(.83,'#999999');
    g.addColorStop(1,'#00000000');
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(-19,3);
    ctx.bezierCurveTo(-21,-9,-5,-21,0,-21);
    ctx.bezierCurveTo(7,-19,21,-8,20,4);
    ctx.bezierCurveTo(19,27,-18,26,-19,3);
    ctx.fill();
    this.sprites.set(index,canvas);
    return canvas;
  }

  update(dt:number, rain:number, wind:number, quality:number, pointer:{x:number;y:number;down:boolean}) {
    this.phase += dt;
    this.cleanup += dt;
    const ctx = this.context;
    const {width,height}=this.canvas;
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle='rgba(0,0,0,'+Math.min(1,1-Math.exp(-dt*(rain>.03?2.8:4)))+')';
    ctx.fillRect(0,0,width,height);
    ctx.globalCompositeOperation='source-over';
    const target=Math.round(rain*(38+quality*27));
    for (let i=this.beads.length;i<target;i++) {
      const seed=Math.random();
      this.beads.push({x:Math.random()*width,y:Math.random()*height,r:1.7+seed**3*7,v:seed>.81?10+seed*27:0,seed});
    }
    if (this.beads.length > target && this.cleanup > .1) this.beads.splice(0, Math.ceil((this.beads.length-target)*.17));
    const merge = this.cleanup > .17;
    if (merge) this.cleanup = 0;
    for (let i=0;i<this.beads.length;i++) {
      const bead=this.beads[i];
      if (pointer.down && Math.hypot(bead.x-pointer.x*width,bead.y-(1-pointer.y)*height)<19) bead.v=Math.max(20,bead.v);
      if (bead.v) {
        bead.v = Math.min(100,bead.v+dt*bead.r*1.2);
        const step=dt*bead.v*(.5+rain);
        const x=bead.x,y=bead.y;
        bead.x += (Math.sin(bead.y*.089+bead.seed*99)*.19+wind*.11)*step;
        bead.y += step;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bead.x,bead.y);
        ctx.lineWidth=bead.r*.52;ctx.lineCap='round';ctx.strokeStyle='rgba(184,184,184,.48)';ctx.stroke();
        if (merge) {
          const other=this.beads.find((b,j)=>j!==i && b.v===0 && Math.abs(b.x-bead.x)<bead.r*.65 && Math.abs(b.y-bead.y)<bead.r);
          if (other) {
            bead.r=Math.min(12,Math.hypot(bead.r,other.r));
            other.y=-15; other.x=Math.random()*width;
          }
        }
      }
      if(bead.y>height+16 || bead.x>width+16) {
        bead.y=-8-Math.random()*height*.3;bead.x=Math.random()*width;
        bead.r=3+bead.seed**3*6;bead.v=8+bead.seed*25;
      }
      const stretch = bead.v ? 1.28+Math.sin(this.phase*4+bead.seed*93)*.12 : 1;
      ctx.drawImage(this.sprite(bead.seed),bead.x-bead.r,bead.y-bead.r*stretch,bead.r*2,bead.r*2*stretch);
    }
    this.texture.needsUpdate=true;
  }

  dispose(){this.texture.dispose();}
}

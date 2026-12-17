import { Check, X } from 'lucide-react';
import type { ReactNode, CSSProperties } from 'react';
export type Translator=(tr:string,en:string)=>string;
export function Range({name,value,onChange,min=0,max=1,step=.01,display}:{
  name:string; value:number;onChange:(v:number)=>void;min?:number;max?:number;step?:number;display?:string;
}){
  return <label className="range"><span>{name}<output>{display??Math.round(value*100)+'%'}</output></span>
    <input type="range" aria-label={name} aria-valuetext={display??Math.round(value*100)+"%"} min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}
      style={{'--fill':100*(value-min)/(max-min)+'%'} as CSSProperties}/></label>;
}
export function Toggle({name,value,onChange}:{name:string;value:boolean;onChange:(v:boolean)=>void}){
  return <button className="toggle" role="switch" aria-checked={value} onClick={()=>onChange(!value)}><span>{name}</span><i>{value&&<Check size={12}/>}</i></button>;
}
export function Choices({items,active,onPick}:{items:readonly string[];active:number;onPick:(i:number)=>void}){
  return <div className="choices">{items.map((name,i)=><button key={name} aria-pressed={i===active} onClick={()=>onPick(i)}>{name}</button>)}</div>;
}
export function Panel({title,close,children,wide=false}:{title:string;close:()=>void;children:ReactNode;wide?:boolean}){
  return <section className={'panel'+(wide?' panel-wide':'')} aria-label={title}>
    <div className="panel-header"><h2>{title}</h2><button className="icon" title="Esc" aria-label="Esc" onClick={close}><X size={17}/></button></div>
    {children}
  </section>;
}


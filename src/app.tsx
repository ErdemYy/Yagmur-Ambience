import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Aperture, ChevronDown, CloudRain, Clock3, Droplet, EyeOff, Focus, Maximize, Minimize, Minus, Settings2, Square, Volume2, VolumeX, X } from 'lucide-react';
import { Panels, type PanelId } from './components/panels';
import { hasHearth, readSettings, scenes, weather, profiles, formatHour, clockHour, weatherIndex, type Patch } from './model';
import { Hearth } from './components/hearth';
import { AudioAtmosphereEngine } from './engine/audio';
import { installWindow } from './engine/renderer';
import { desktop, native, win } from './desktop';

function Icon({children, label, onClick, pressed}:{children:ReactNode;label:string;onClick:()=>void;pressed?:boolean}){
  return <button className="icon" title={label} aria-label={label} onClick={onClick} aria-pressed={pressed}>{children}</button>;
}

export function App(){
  const [s,setSettings]=useState(readSettings);
  const [panel,setPanel]=useState<PanelId|null>(null);
  const [immersive,setImmersive]=useState(false);
  const [idle,setIdle]=useState(false);
  const [fullscreen,setFullscreen]=useState(false);
  const [autoStart,setAutoStart]=useState(false);
  const [ready,setReady]=useState(false);
  const [renderError,setRenderError]=useState(false);
  const [windowShown,setWindowShown]=useState(true);
  const [toast,setToast]=useState('');
  const [systemHour,setSystemHour]=useState(clockHour);
  const [timerLeft,setTimerLeft]=useState(0);
  const [endAt,setEndAt]=useState(0);
  const canvas=useRef<HTMLCanvasElement>(null);
  const hearthPlayer=useRef<HTMLVideoElement>(null);
  const state=useRef(s);state.current=s;
  const visible=useRef(true);
  const sceneSound=useRef({gust:0,rail:0});
  const sleepingGain=useRef(1);
  const audio=useRef<AudioAtmosphereEngine|null>(null);
  const t=(tr:string,en:string)=>s.language==='tr'?tr:en;
  const patch:Patch=useCallback(next=>setSettings(current=>({...current,...next})),[]);
  const error=()=>setToast(state.current.language==='tr'?'İşlem tamamlanamadı.':'The action could not be completed.');
  const toggleSound=useCallback(()=>{
    const muted=!state.current.muted;
    if(!muted)void audio.current?.unlock();
    patch({muted});
  },[patch]);
  const toggleFullscreen=()=>void desktop.fullscreen().then(setFullscreen).catch(error);
  const setMode=(profile:number)=>{
    patch({...profiles[profile][2],profile});
    if(profile===1){setPanel(null);setImmersive(true);}
  };
  const startTimer=()=>{
    sleepingGain.current=1;
    setTimerLeft(s.sleepMinutes*60);
    setEndAt(Date.now()+s.sleepMinutes*60000);
  };
  const cancelTimer=()=>{setEndAt(0);setTimerLeft(0);sleepingGain.current=1;};
  const togglePanel=(page:PanelId)=>setPanel(current=>current===page?null:page);

  useEffect(()=>{
    const engine=new AudioAtmosphereEngine();
    audio.current=engine;
    const unlock=()=>{if(!state.current.muted)void engine.unlock();};
    window.addEventListener('pointerdown',unlock,{once:true});
    window.addEventListener('keydown',unlock,{once:true});
    let dispose:(()=>void)|undefined;
    try {
      if(canvas.current)dispose=installWindow(canvas.current,{
        getSettings:()=>state.current,isVisible:()=>visible.current,onReady:setReady,onError:setRenderError,
        thunder:(delay,gain,pan)=>engine.thunder(delay,gain,pan,state.current.thunder),
        getHearthVideo:()=>hearthPlayer.current,
        sceneSound:(gust,rail)=>{sceneSound.current.gust=gust;sceneSound.current.rail=rail;}
      });
    } catch(e) {console.error(e);setRenderError(true);}
    const update=()=>engine.update(state.current,visible.current&&!document.hidden,sleepingGain.current,sceneSound.current);
    const tick=setInterval(update,125);
    document.addEventListener('visibilitychange',update);
    const handles=native?[
      desktop.onMute(muted=>{if(!muted)void engine.unlock();patch({muted});}),
      desktop.onVisible(next=>{visible.current=next;setWindowShown(next);update();}),
    ]:[];
    if(native)void desktop.autostart().then(setAutoStart).catch(error);
    const show=()=>{visible.current=true;setWindowShown(true);};
    window.addEventListener('focus',show);
    return ()=>{
      handles.forEach(handle=>void handle.then(unlisten=>unlisten()).catch(()=>{}));
      clearInterval(tick);dispose?.();engine.dispose();audio.current=null;
      document.removeEventListener('visibilitychange',update);
      window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock);window.removeEventListener('focus',show);
    };
  },[patch]);

  useEffect(()=>{
    try{localStorage.setItem('yagmur.settings.v1',JSON.stringify(s));}catch{/* storage may be unavailable */}
    document.documentElement.lang=s.language;
  },[s]);
  const {alwaysOnTop,closeToTray,muted,language}=s;
  useEffect(()=>{if(win)void desktop.sync(state.current).catch(error);},[alwaysOnTop,closeToTray,muted,language]);
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),4000);return()=>clearTimeout(id);},[toast]);
  useEffect(()=>{
    if(!s.systemTime)return;
    const id=setInterval(()=>setSystemHour(clockHour()),1000);
    return()=>clearInterval(id);
  },[s.systemTime]);
  useEffect(()=>{
    if(!endAt)return;
    const id=setInterval(()=>{
      const left=Math.max(0,endAt-Date.now())/1000;
      sleepingGain.current=Math.min(1,left/30);
      setTimerLeft(Math.ceil(left));
      if(left===0){
        setEndAt(0);patch({muted:true});sleepingGain.current=1;
        if(state.current.sleepQuit)void desktop.close(true).catch(error);
      }
    },250);
    return()=>clearInterval(id);
  },[endAt,patch]);

  useEffect(()=>{
    if(!s.autoHide||panel||immersive){setIdle(false);return;}
    let id:number;
    const wake=()=>{
      setIdle(false);window.clearTimeout(id);
      id=window.setTimeout(()=>setIdle(!document.activeElement?.closest('button:focus-visible,input:focus-visible')),7500);
    };
    wake();
    window.addEventListener('pointermove',wake);
    window.addEventListener('keydown',wake);
    return()=>{window.clearTimeout(id);window.removeEventListener('pointermove',wake);window.removeEventListener('keydown',wake);};
  },[s.autoHide,panel,immersive]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){
        if(panel)setPanel(null);
        else if(immersive)setImmersive(false);
        else if(fullscreen)toggleFullscreen();
        return;
      }
      if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||(e.target instanceof HTMLElement && e.target.closest('input,textarea,select')))return;
      if(e.key.toLowerCase()==='h'){setPanel(null);setImmersive(value=>!value);}
      if(e.key.toLowerCase()==='m')toggleSound();
      if(e.key==='F11'){e.preventDefault();toggleFullscreen();}
    };
    window.addEventListener('keydown',key);
    return()=>window.removeEventListener('keydown',key);
  },[panel,immersive,fullscreen,toggleSound]);

  const entry=scenes[s.scene];
  const hearthScene=hasHearth(s.scene);
  const hour=s.systemTime?systemHour:s.daylight;
  const weatherName=s.scene===3&&s.snow&&s.rain>0?t('Kar yağışı','Snowfall'):t(weather[weatherIndex(s.rain)][0],weather[weatherIndex(s.rain)][1]);
  const dock=[
    {id:'scene',icon:Aperture,label:t('Ortam','Scene'),value:t(entry.tr,entry.en)},
    {id:'weather',icon:CloudRain,label:t('Hava','Weather'),value:weatherName},
    {id:'rain',icon:Droplet,label:s.scene===3&&s.snow?t('Kar','Snow'):t('Yağmur','Rain'),value:Math.round(s.rain*100)+'%'},
    {id:'time',icon:Clock3,label:t('Saat','Time'),value:formatHour(hour)},
    {id:'audio',icon:s.muted?VolumeX:Volume2,label:t('Ses','Sound'),value:s.muted?t('Kapalı','Off'):Math.round(s.volume*100)+'%'},
    {id:'profile',icon:Focus,label:t('Profil','Profile'),value:t(profiles[s.profile][0],profiles[s.profile][1])},
  ] as const;
  const quiet=immersive||idle;
  return <main className="app" style={{'--interior':s.indoor} as CSSProperties}>
    <div className="fallback" style={{backgroundImage:'url(/assets/environments/'+entry.id+'.webp)'}}/>
    <canvas className={'view '+(ready?'ready':'')} ref={canvas} aria-label={t('Pencereden dışarı manzara','The view through the window')}/>
    <div className={'window-frame '+entry.frame} aria-hidden="true"><i className="jamb left"/><i className="jamb right"/><i className="mullion"/><i className="lintel"/><i className="sill"/><i className="warm-light"/></div>
    {hearthScene&&<Hearth visible={windowShown} player={hearthPlayer}/>}
    {renderError&&<p className="render-notice" role="status">{t('Canlı görüntü açılamadı. Sabit manzara gösteriliyor.','Live graphics unavailable. Showing the still scene.')}</p>}
    <div className={'interface'+(quiet?' quiet':'')} inert={quiet}>
      <header className="header" onDoubleClick={e=>{if(e.target===e.currentTarget)void desktop.maximize()?.catch(error);}}
        onPointerDown={e=>{if(e.button===0&&e.target===e.currentTarget)void desktop.drag()?.catch(error);}}>
        <div className="brand"><img src="/assets/branding/app-icon.png" alt=""/><div><strong>Yağmur</strong><span>A Window to Somewhere Else</span></div></div>
        <div className="utilities">
          <Icon label={t('Ayarlar','Settings')} onClick={()=>togglePanel('settings')} pressed={panel==='settings'}><Settings2/></Icon>
          <Icon label={s.muted?t('Sesi aç (M)','Unmute (M)'):t('Sesi kapat (M)','Mute (M)')} onClick={toggleSound} pressed={!s.muted}>{s.muted?<VolumeX/>:<Volume2/>}</Icon>
          <Icon label={t('Tam ekran (F11)','Fullscreen (F11)')} onClick={toggleFullscreen} pressed={fullscreen}>{fullscreen?<Minimize/>:<Maximize/>}</Icon>
          <Icon label={t('Arayüzü gizle (H)','Hide controls (H)')} onClick={()=>{setPanel(null);setImmersive(true);}}><EyeOff/></Icon>
          {native&&<div className="system">
            <Icon label={t('Simge durumuna küçült','Minimize')} onClick={()=>{visible.current=false;setWindowShown(false);void desktop.minimize()?.catch(()=>{visible.current=true;setWindowShown(true);error();});}}><Minus/></Icon>
            <Icon label={t('Pencereyi büyüt veya geri yükle','Maximize or restore')} onClick={()=>void desktop.maximize()?.catch(error)}><Square/></Icon>
            <Icon label={t('Kapat','Close')} onClick={()=>void desktop.close().catch(error)}><X/></Icon>
          </div>}
        </div>
      </header>
      <div className="scene-label" key={entry.id}>
        <div className="scene-eyebrow"><i/>{hearthScene?t('Dağ evi','Mountain lodge'):weatherName}<span>·</span>{formatHour(hour)}</div>
        <h1>{t(entry.tr,entry.en)}</h1>
        <p>{t(entry.intro[0],entry.intro[1])}</p>
        <button className="text-button" onClick={()=>togglePanel('scene')}>{t('Ortamı değiştir','Change scene')}<ChevronDown size={15}/></button>
      </div>
      {panel&&<Panels key={panel} page={panel} s={s} patch={patch} t={t} close={()=>setPanel(null)} hour={hour}
        toggleSound={toggleSound} applyProfile={setMode} timerLeft={timerLeft} startTimer={startTimer} cancelTimer={cancelTimer}
        autoStart={autoStart} setAutoStart={value=>void desktop.setAutostart(value).then(()=>setAutoStart(value)).catch(error)}/>}
      <nav className="dock" aria-label={t('Atmosfer kontrolleri','Atmosphere controls')}>
        {dock.filter(item=>!hearthScene||item.id==='scene'||item.id==='audio'||item.id==='profile').map(item=><button key={item.id} onClick={()=>togglePanel(item.id)} aria-label={item.label+" "+item.value} aria-expanded={panel===item.id} className={panel===item.id?'active':''}>
          <item.icon size={19}/><span><small>{item.label}</small><strong>{item.value}</strong></span>
        </button>)}
      </nav>
      {toast&&<div className="toast" role="status">{toast}</div>}
    </div>
    {immersive&&<button className="exit-immersive" onClick={()=>setImmersive(false)} aria-label={t('Arayüzü geri getir','Show controls')}>{t('Arayüzü geri getir','Show controls')} · Esc</button>}
  </main>;
}



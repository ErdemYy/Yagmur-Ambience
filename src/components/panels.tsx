import credits from '../../ASSET_LICENSES.md?raw';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import { useState } from 'react';
import { imageUrl, scenes, weather, times, profiles, layers, mixKey, formatHour, weatherIndex, chooseScene, type Settings, type Patch } from '../model';
import { native } from '../desktop';
import { Range, Toggle, Choices, Panel, type Translator } from './controls';

export type PanelId='scene'|'weather'|'rain'|'time'|'audio'|'profile'|'settings';
type Props={page:PanelId; s:Settings; patch:Patch;t:Translator; close:()=>void; hour:number; toggleSound:()=>void;
  applyProfile:(id:number)=>void; timerLeft:number; startTimer:()=>void; cancelTimer:()=>void; autoStart:boolean; setAutoStart:(v:boolean)=>void};

export function Panels({page,s,patch,t,close,hour,toggleSound,applyProfile,timerLeft,startTimer,cancelTimer,autoStart,setAutoStart}:Props){
  const [tab,setTab]=useState(0);
  const [mixer,setMixer]=useState(false);
  const slide=(key:keyof Settings,tr:string,en:string)=><Range name={t(tr,en)} value={s[key] as number} onChange={v=>patch({[key]:v})}/>;
  const toggle=(key:keyof Settings,tr:string,en:string)=><Toggle name={t(tr,en)} value={Boolean(s[key])} onChange={v=>patch({[key]:v})}/>;
  if(page==='scene')return <Panel title={t('Ortam seç','Choose a scene')} close={close} wide>
    <div className="scene-grid">{scenes.map((entry,i)=><button className={'scene-card'+(s.scene===i?' selected':'')} key={entry.id} aria-pressed={s.scene===i} onClick={()=>{patch(chooseScene(i));close();}}>
      <img src={imageUrl(entry.id,true)} alt=""/><span>{t(entry.tr,entry.en)}</span>{s.scene===i?<BadgeCheck size={18}/>:<ArrowRight size={16}/>}
    </button>)}</div>
  </Panel>;
  if(page==='weather'||page==='rain')return <Panel title={page==='weather'?t('Hava durumu','Weather'):s.scene===3&&s.snow?t('Kar yoğunluğu','Snow intensity'):t('Yağmur yoğunluğu','Rain intensity')} close={close}>
    {page==='weather'&&<Choices items={weather.map(item=>t(item[0],item[1]))} active={s.scene===3&&s.snow&&s.rain>0?-1:weatherIndex(s.rain)} onPick={i=>patch({rain:weather[i][2],wind:weather[i][3],fog:weather[i][4],...(s.scene===3?{snow:false}:{})})}/>}
    {s.scene===3&&<Toggle name={t('Kar yağışı','Snowfall')} value={s.snow&&s.rain>0} onChange={v=>patch({snow:v,...(v&&s.rain===0?{rain:.28}:{})})}/>}
    {s.scene===3&&s.snow?slide('rain','Kar yoğunluğu','Snow intensity'):slide('rain','Yağmur','Rain')}
    {slide('wind','Rüzgâr','Wind')}{slide('fog','Sis','Fog')}{slide('mist','Cam buğusu','Condensation')}
    {page==='weather'&&<>{slide('lightning','Şimşek','Lightning')}{toggle('reducedFlash','Azaltılmış parlama','Reduced flashes')}</>}
  </Panel>;
  if(page==='time')return <Panel title={t('Günün saati','Time of day')} close={close}>
    <div className="panel-clock">{formatHour(hour)}</div>
    <Range name={t('Yerel sahne saati','Scene time')} value={hour} max={23.99} step={1/60} display={formatHour(hour)} onChange={v=>patch({daylight:v,systemTime:false})}/>
    <Choices items={times.map(v=>t(v[0],v[1]))} active={times.findIndex(v=>Math.abs(v[2]-hour)<.02)} onPick={i=>patch({daylight:times[i][2],systemTime:false})}/>
    {toggle('systemTime','Sistem saatiyle eşle','Sync with system clock')}{slide('indoor','İç mekân ışığı','Interior light')}
  </Panel>;
  if(page==='audio')return <Panel title={t('Ses atmosferi','Sound atmosphere')} close={close}>
    <Toggle name={t('Ortam sesleri','Atmosphere sound')} value={!s.muted} onChange={toggleSound}/>
    {slide('volume','Ana ses','Master volume')}
    <Toggle name={t('Ses katmanları','Sound layers')} value={mixer} onChange={setMixer}/>
    {mixer&&<div className="mix">{layers.map(([id,tr,en])=><div key={id}>{slide(mixKey[id],tr,en)}</div>)}</div>}
    {toggle('backgroundAudio','Arka planda çal','Play in background')}
  </Panel>;
  if(page==='profile')return <Panel title={t('Deneyim profili','Experience profile')} close={close}>
    <Choices items={profiles.map(v=>t(v[0],v[1]))} active={s.profile} onPick={applyProfile}/>
    <div className="separator"/>
    <Range name={t('Uyku zamanlayıcısı','Sleep timer')} min={1} max={180} step={1} value={s.sleepMinutes} display={s.sleepMinutes+' '+t('dk','min')} onChange={v=>patch({sleepMinutes:v})}/>
    {toggle('sleepQuit','Süre dolunca kapat','Quit when timer ends')}
    <button className="action" onClick={timerLeft>0?cancelTimer:startTimer}>{timerLeft>0?t('Zamanlayıcıyı durdur','Cancel timer')+' · '+Math.floor(timerLeft/60)+':'+String(timerLeft%60).padStart(2,'0'):t('Zamanlayıcıyı başlat','Start timer')}</button>
  </Panel>;
  return <Panel title={t('Ayarlar','Settings')} close={close}>
    <Choices items={[t('Görüntü','Display'),t('Kamera','Camera'),t('Genel','General')]} active={tab} onPick={setTab}/>
    {tab===0&&<>
      <h3>{t('Grafik kalitesi','Graphics quality')}</h3>
      <Choices items={[t('Düşük','Low'),t('Orta','Medium'),t('Yüksek','High'),'Ultra']} active={s.quality} onPick={i=>patch({quality:i})}/>
      <h3>{t('Kare hızı sınırı','Frame rate limit')}</h3>
      <Choices items={['30 FPS','60 FPS']} active={s.fps===60?1:0} onPick={i=>patch({fps:i?60:30})}/>
      {slide('brightness','Parlaklık','Brightness')}{toggle('reducedFlash','Azaltılmış parlama','Reduced flashes')}
    </>}
    {tab===1&&<>
      {toggle('fixed','Sabit kamera','Fixed camera')}{toggle('cinematic','Sinematik hareket','Cinematic drift')}{toggle('focusGlass','Cama odaklan','Focus on glass')}
      {slide('sensitivity','Hareket hassasiyeti','Movement sensitivity')}{slide('zoom','Yakınlaştırma','Zoom')}
      <button className="action" onClick={()=>patch({fixed:false,cinematic:false,focusGlass:false,sensitivity:.54,zoom:.10})}>{t('Kamerayı sıfırla','Reset camera')}</button>
    </>}
    {tab===2&&<>
      <h3>{t('Dil','Language')}</h3>
      <Choices items={['Türkçe','English']} active={s.language==='en'?1:0} onPick={i=>patch({language:i?'en':'tr'})}/>
      {toggle('autoHide','Arayüzü otomatik gizle','Auto-hide controls')}{toggle('drawing','Buğulu cama çiz','Draw on fogged glass')}
      <details className="credits"><summary>{t('Varlık lisansları','Asset licenses')}</summary><pre>{credits}</pre></details>
      {native&&<>{toggle('alwaysOnTop','Her zaman üstte','Always on top')}{toggle('closeToTray','Kapatırken sistem tepsisine al','Close to system tray')}<Toggle name={t('Windows ile başlat','Launch with Windows')} value={autoStart} onChange={setAutoStart}/></>}
    </>}
  </Panel>;
}


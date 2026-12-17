export const scenes = [
  { id:'city', tr:'Gece Şehri', en:'City at Night', intro:['Yağmurun altında şehir ışıkları.','City lights beneath the rain.'], hour:21.5, rain:.62, wind:.27, fog:.24, mist:.11, frame:'metal' },
  { id:'forest', tr:'Orman Kulübesi', en:'Forest Cabin', intro:['Çamların arasında, yağmurun sesi.','The sound of rain among the pines.'], hour:10, rain:.56, wind:.38, fog:.48, mist:.20, frame:'wood' },
  { id:'coast', tr:'Fırtınalı Sahil', en:'Storm Coast', intro:['Karanlık dalgaların kıyısında.','At the edge of the dark waves.'], hour:17.5, rain:.83, wind:.83, fog:.40, mist:.17, frame:'metal' },
  { id:'mountain', tr:'Sisli Dağ Evi', en:'Mountain Retreat', intro:['Vadi boyunca sürüklenen sis.','Mist drifting through the valley.'], hour:7, rain:.28, wind:.28, fog:.67, mist:.24, frame:'wood' },
  { id:'train', tr:'Son Tren', en:'Last Train', intro:['Gece boyunca, istasyondan istasyona.','Through the night, from station to station.'], hour:21.2, rain:.49, wind:.21, fog:.21, mist:.15, frame:'carriage' },
  { id:'hearth', tr:'Şömine', en:'Fireplace', intro:['Ateşin başında bir mola.','A quiet moment by the fire.'], hour:20, rain:0, wind:0, fog:0, mist:0, frame:'room' },
] as const;
export const hasHearth=(scene:number)=>scenes[scene]?.id==='hearth';
export const weather = [
  ['Hafif yağmur','Light rain',.25,.23,.18], ['Normal yağmur','Steady rain',.56,.32,.26],
  ['Yoğun yağmur','Heavy rain',.73,.48,.35], ['Sağanak','Downpour',.89,.66,.49],
  ['Fırtına','Storm',1,.89,.58], ['Sis','Fog',0,.13,.78]
] as const;
export const times = [
  ['Gün doğumu','Sunrise',6.2], ['Sabah','Morning',9], ['Öğle','Midday',12], ['Gün batımı','Sunset',17.6], ['Mavi saat','Blue hour',19], ['Gece','Night',22]
] as const;
export const layers = [
  ['glass','Cam','Window'], ['roof','Çatı','Roof'], ['rain','Dış yağmur','Outdoor rain'], ['wind','Hafif rüzgâr','Light wind'],
  ['gust','Kuvvetli rüzgâr','Strong wind'], ['traffic','Trafik','Traffic'], ['forest','Orman','Forest'], ['sea','Dalgalar','Waves'],
  ['rail','Tren','Train'], ['fire','Şömine','Fireplace'], ['thunder','Gök gürültüsü','Thunder']
] as const;
export const defaultSettings = {
  scene: 0, rain:.62, wind:.27, fog:.24, mist:.11, daylight:21.5, indoor:.62, lightning:0, reducedFlash:true, systemTime:false,
  volume:.58, muted:true, quality:2, fps:60, fixed:false, cinematic:false, sensitivity:.54, zoom:.10, focusGlass:false, drawing:true,
  language:'tr' as 'tr'|'en', autoHide:true, alwaysOnTop:false, closeToTray:true, backgroundAudio:true, brightness:1, profile:0,
  glass:1, roof:1, rainMix:1, windMix:1, gust:1, traffic:1, forest:1, sea:1, rail:1, fire:.73, thunder:1, sleepMinutes:30, sleepQuit:false,
  snow:true,
};
export type Settings = typeof defaultSettings;
export type Patch = (next: Partial<Settings>) => void;
export const mixKey = {glass:'glass',roof:'roof',rain:'rainMix',wind:'windMix',gust:'gust',traffic:'traffic', forest:'forest',sea:'sea', rail:'rail',fire:'fire',thunder:'thunder'} as const;
export const profiles: readonly [string,string,Partial<Settings>][] = [
  ['Sinema','Cinema',{quality:3,brightness:1,fixed:false,cinematic:true,sensitivity:.54}],
  ['Odaklanma','Focus',{fixed:true,cinematic:false,lightning:0,rain:.53,volume:.44,brightness:.87}],
  ['Dinlenme','Rest',{fixed:false,cinematic:false,sensitivity:.21,lightning:0,rain:.35,brightness:.77,indoor:.72}],
  ['Uyku','Sleep',{fixed:true,cinematic:false,lightning:0,brightness:.30,rain:.34,volume:.28}],
];
export const clamp = (n:number, min=0, max=1) => Math.max(min, Math.min(max,n));
const numericLimits: Partial<Record<keyof Settings,readonly [number,number]>> = {scene:[0,scenes.length-1], daylight:[0,23.99], quality:[0,3], profile:[0,3], sleepMinutes:[1,180], fps:[30,60]};
export function readSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem('yagmur.settings.v1') ?? '{}') as Record<string, unknown>;
    const saved = {...defaultSettings};
    for (const key of Object.keys(saved) as (keyof Settings)[]) {
      const value = raw[key];
      if (typeof value === 'number' && typeof saved[key] === 'number' && Number.isFinite(value)) {
        const [min,max] = numericLimits[key] ?? [0,1];
        Object.assign(saved,{[key]:clamp(value,min,max)});
      } else if (typeof value === 'boolean' && typeof saved[key] === 'boolean') {
        Object.assign(saved,{[key]:value});
      }
    }
    saved.scene = Math.round(saved.scene);
    saved.quality = Math.round(saved.quality);
    saved.profile = Math.round(saved.profile);
    saved.fps = saved.fps === 30 ? 30 : 60;
    saved.language = raw.language === 'en' ? 'en' : 'tr';
    return saved;
  } catch { return {...defaultSettings}; }
}
export const imageUrl = (id:string, preview=false) => '/assets/'+(preview?'previews':'environments')+'/'+id+'.webp';
export function clockHour() { const now = new Date(); return now.getHours()+now.getMinutes()/60; }
export function formatHour(hour:number) { const m=Math.round(hour*60)%1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); }
export function chooseScene(i:number): Partial<Settings> {
  const {rain,wind,fog,mist,hour} = scenes[i];
  return {scene:i,rain,wind,fog,mist,daylight:hour};
}
export function weatherIndex(rain:number) { return rain === 0 ? 5 : rain<.36 ? 0 : rain<.68 ? 1 : rain<.80 ? 2 : rain<.95 ? 3 : 4; }



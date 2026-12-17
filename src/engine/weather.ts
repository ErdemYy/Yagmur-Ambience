import { clockHour, type Settings } from '../model';

export class WeatherEngine {
  rain = 0; wind = 0; fog = 0; mist = 0; indoor = 0;
  day = 0; warmth = 0; blue = 0; flash = 0;
  private strikeAt = 12;
  private flashAge = 2;
  private distance = 1;
  private initialized = false;

  update(settings: Settings, time: number, dt: number, thunder: (delay:number, gain:number, pan:number)=>void) {
    const mix = this.initialized ? 1-Math.exp(-dt*1.65) : 1;
    this.initialized = true;
    for (const name of ['rain','wind','fog','mist','indoor'] as const)
      this[name] += (settings[name]-this[name])*mix;
    const hour = settings.systemTime ? clockHour() : settings.daylight;
    const elevation = Math.sin((hour-6)*Math.PI/12);
    this.day += (Math.max(0,elevation)**.45-this.day)*mix;
    this.warmth += (Math.exp(-((hour-6.3)**2)/2.6)+Math.exp(-((hour-17.5)**2)/2.3)-this.warmth)*mix;
    this.blue += (Math.exp(-((hour-19.1)**2)/2.9)-this.blue)*mix;
    this.flashAge += dt;
    if (time >= this.strikeAt) {
      this.strikeAt = time + 11 + Math.random()*32;
      if (settings.lightning > 0 && this.rain > .38) {
        this.flashAge = 0;
        this.distance = .65 + Math.random()*2.45;
        thunder(.5+this.distance*2.9,settings.lightning/Math.sqrt(this.distance),(Math.random()-.5)*1.2);
      }
    }
    this.flash = Math.exp(-this.flashAge*8) * settings.lightning * (settings.reducedFlash ? .13 : .62)/this.distance;
  }
}

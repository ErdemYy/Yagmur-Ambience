import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const endpoint = process.env.YAGMUR_CDP;
const browser = endpoint
  ? await chromium.connectOverCDP(endpoint)
  : await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
const page = endpoint ? browser.contexts()[0].pages()[0] : await browser.newPage({viewport:{width:1440,height:900}});
const errors = [];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
const root = process.env.YAGMUR_URL ?? 'http://127.0.0.1:4173';
try {
  await page.addInitScript(() => {
    window.yagmurDraws = 0;
    for (const method of ['drawElements','drawArrays']) {
      const original=WebGL2RenderingContext.prototype[method];
      WebGL2RenderingContext.prototype[method]=function(...args){
        window.yagmurDraws++;
        return original.apply(this,args);
      };
    }
  });
  if(!endpoint) await page.goto(root);
  await page.evaluate(()=>localStorage.removeItem('yagmur.settings.v1'));
  await page.reload();
  const view=page.locator('canvas.ready');
  await view.waitFor();
  await page.getByRole('heading',{name:'Gece Şehri'}).waitFor();
  const gl=await view.evaluate(canvas=>{const ctx=canvas.getContext('webgl2');const ext=ctx?.getExtension('WEBGL_debug_renderer_info');return {resolution:[canvas.width,canvas.height],renderer:ext&&ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL)};});
  await mkdir('docs/screenshots',{recursive:true});
  await page.waitForTimeout(900);
  const renderRate=await page.evaluate(async()=>{
    const before=window.yagmurDraws;
    const start=performance.now();
    await new Promise(resolve=>setTimeout(resolve,1600));
    return Math.round(10000*(window.yagmurDraws-before)/(performance.now()-start))/10;
  });
  await page.screenshot({path:endpoint?'docs/screenshots/01-gece-sehri.png':'docs/screenshots/web-gece-sehri.png'});
  await page.getByRole('button',{name:'Ortamı değiştir'}).click();
  await page.screenshot({path:endpoint?'docs/screenshots/02-ortam-secici.png':'docs/screenshots/web-ortam-secici.png'});
  for(const [name, file] of [['Orman Kulübesi','03-orman-kulubesi'],['Fırtınalı Sahil','04-firtinali-sahil'],['Sisli Dağ Evi','05-sisli-dag-evi']]){
    if(!(await page.getByRole('region',{name:'Ortam seç'}).count()))await page.getByRole('button',{name:'Ortamı değiştir'}).click();
    await page.getByRole('button',{name,exact:true}).click();
    await page.getByRole('heading',{name,exact:true}).waitFor();
    await page.waitForTimeout(1400);
    assert.equal(await page.locator('video.media-source').count(),0);
    if(name==='Sisli Dağ Evi'){
      await page.getByRole('button',{name:/^Kar 28%/}).waitFor();
    }
    if(endpoint)await page.screenshot({path:'docs/screenshots/'+file+'.png'});
  }
  await page.getByRole('button',{name:/^Hava /}).click();
  await page.getByRole('button',{name:'Sis',exact:true}).click();
  assert.equal(await page.getByRole('slider',{name:'Yağmur'}).inputValue(),'0');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:/^Saat /}).click();
  await page.getByRole('button',{name:'Öğle'}).click();
  assert.equal(await page.getByRole('slider',{name:'Yerel sahne saati'}).inputValue(),'12');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Sesi aç (M)'}).click();
  await page.getByRole('button',{name:'Sesi kapat (M)'}).waitFor();
  await page.waitForTimeout(1300);
  await page.getByRole('button',{name:'Sesi kapat (M)'}).click();
  await page.getByRole('button',{name:'Ayarlar',exact:true}).click();
  await page.getByRole('button',{name:'Genel',exact:true}).click();
  await page.getByRole('button',{name:'English',exact:true}).click();
  await page.getByRole('heading',{name:'Mountain Retreat'}).waitFor();
  await page.reload();
  await view.waitFor();
  await page.getByRole('heading',{name:'Mountain Retreat'}).waitFor();
  await page.getByRole('button',{name:'Hide controls (H)'}).click();
  assert.equal(await page.locator('.interface').getAttribute('inert'),'');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Settings',exact:true}).waitFor();
  await page.getByRole('button',{name:'Change scene'}).click();
  const stationAsset=page.waitForResponse(res=>res.url().endsWith('/assets/motion/station.webp')&&res.ok());
  await page.getByRole('button',{name:'Last Train',exact:true}).click();
  await stationAsset;
  await page.getByRole('heading',{name:'Last Train'}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Approach the station'}).count(),0);
  await page.getByRole('button',{name:'Change scene'}).click();
  await page.getByRole('button',{name:'Fireplace',exact:true}).click();
  await page.getByRole('heading',{name:'Fireplace',exact:true}).waitFor();
  await page.waitForFunction(()=>{const v=document.querySelector('video.media-source');return v&&v.currentTime>.25&&!v.paused;});
  await page.waitForTimeout(750);
  if(!endpoint)await page.screenshot({path:'docs/screenshots/web-11-somine.png'});
  assert.equal(await page.getByRole('button',{name:'Extinguish the fire'}).count(),0);
  if(endpoint){
    await page.getByRole('button',{name:'Fullscreen (F11)'}).click();
    await page.waitForFunction(()=>document.querySelector('[aria-label="Fullscreen (F11)"]').getAttribute('aria-pressed')==='true');
    await page.keyboard.press('F11');
    await page.waitForFunction(()=>document.querySelector('[aria-label="Fullscreen (F11)"]').getAttribute('aria-pressed')==='false');
  }
  const decoded=await page.evaluate(async()=>{
    const audio=new OfflineAudioContext(2,48000,48000);
    const names=['glass.ogg','roof.wav','rain.ogg','wind.ogg','traffic.oga','forest.ogg','sea.ogg','thunder.ogg','fire.ogg','rail.ogg'];
    return (await Promise.all(names.map(async name=>{
      const response=await fetch('/assets/audio/'+name);
      if(!response.ok) throw Error(name+' '+response.status);
      const buffer=await audio.decodeAudioData(await response.arrayBuffer());
      return {name,seconds:Math.round(buffer.duration)};
    })));
  });
  if(errors.length) throw Error(errors.join('\n'));
  console.log(JSON.stringify({mode:endpoint?'WebView2':'Edge',...gl,observedDrawsPerSecond:renderRate,decoded,checks:'six scenes, dedicated fireplace playback, automatic motion, snow, station asset, weather, time, sound, language, persistence, hide and restore'},null,2));
  await page.evaluate(()=>localStorage.removeItem('yagmur.settings.v1'));
  await page.reload();
} finally {
  if(!endpoint)await browser.close();
  if(endpoint)await browser.close();
}




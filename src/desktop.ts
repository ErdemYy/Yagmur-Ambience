import { invoke, isTauri } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import type { Settings } from './model';

export const native=isTauri();
export const win=native?getCurrentWindow():null;
export const desktop={
  sync: (s:Settings)=>win?Promise.all([win.setAlwaysOnTop(s.alwaysOnTop),invoke('desktop_preferences',{closeToTray:s.closeToTray,muted:s.muted,english:s.language==='en'})]):Promise.resolve(),
  close: (force=false)=>win?invoke('dismiss',{force}):Promise.resolve(),
  minimize:()=>win?.minimize(),
  maximize:()=>win?.toggleMaximize(),
  drag:()=>win?.startDragging(),
  async fullscreen(){
    if(win){const next=!(await win.isFullscreen());await win.setFullscreen(next);return next;}
    if(document.fullscreenElement){await document.exitFullscreen();return false;}
    await document.documentElement.requestFullscreen();return true;
  },
  autostart:()=>win?invoke<boolean>('plugin:autostart|is_enabled'):Promise.resolve(false),
  setAutostart:(next:boolean)=>win?invoke('plugin:autostart|'+(next?'enable':'disable')):Promise.resolve(),
  onMute:(set:(value:boolean)=>void)=>listen<boolean>('desktop-muted',event=>set(event.payload)),
  onVisible:(set:(value:boolean)=>void)=>listen<boolean>('desktop-visible',event=>set(event.payload)),
};

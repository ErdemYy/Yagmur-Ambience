import { useEffect, type RefObject } from 'react';

export function Hearth({visible,player}:{visible:boolean;player:RefObject<HTMLVideoElement|null>}){
  useEffect(()=>{
    const video=player.current;
    if(!video)return;
    function sync(){
      if(!video)return;
      if(visible&&!document.hidden)void video.play().catch(()=>{});
      else video.pause();
    }
    sync();
    document.addEventListener('visibilitychange',sync);
    return()=>{document.removeEventListener('visibilitychange',sync);video.pause();};
  },[visible,player]);
  return <video className="media-source" aria-hidden="true" ref={player} src="/assets/motion/hearth.webm"
    preload="auto" muted playsInline loop/>;
}

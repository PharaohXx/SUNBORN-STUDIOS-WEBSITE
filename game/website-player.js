// Website-only integration: request fullscreen from the actual user click.
function sunbornHost(){
 try{
  if(window.parent!==window&&window.frameElement?.id==='game-frame'&&typeof window.parent.enterSunbornFullscreen==='function')return window.parent;
 }catch{}
 return null;
}
const websiteNativeFullscreen=nativeFullscreen;
nativeFullscreen=function(){
 const own=websiteNativeFullscreen();
 if(own)return own;
 const host=sunbornHost();
 if(!host)return null;
 try{return host.document.fullscreenElement||host.document.webkitFullscreenElement||null}catch{return null}
};
const websiteEnterEmulator=enterEmulator;
enterEmulator=function(){
 const host=sunbornHost();
 if(!host)return websiteEnterEmulator();
 if(nativeFullscreen())return Promise.resolve();
 // The parent already takes up the whole viewport even if native fullscreen is denied.
 return Promise.resolve(host.enterSunbornFullscreen()).then(()=>refreshFullscreenUI()).catch(()=>refreshFullscreenUI());
};
const websiteExitEmulator=exitEmulator;
exitEmulator=async function(){
 const host=sunbornHost();
 if(!host)return websiteExitEmulator();
 if(mode==='play')pause();
 await host.exitSunbornFullscreen();
 refreshFullscreenUI();
};
$('enterStory').addEventListener('click',()=>{if(!nativeFullscreen())enterEmulator()});
function exitWebsiteGame(){
 try{saveProgress()}catch{}
 try{music.pause();stopReleaseAudio()}catch{}
 const host=sunbornHost();
 if(host){host.postMessage({type:'sunborn-exit-game'},location.origin);return}
 location.href='../entertainment.html';
}
$('exitWebsiteIntro').onclick=exitWebsiteGame;
$('exitWebsiteGame').onclick=exitWebsiteGame;
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||event.source!==sunbornHost()||event.data?.type!=='sunborn-fullscreen-state')return;
 onNativeFullscreenChange();
});

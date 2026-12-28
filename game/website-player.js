// Standalone game launcher. Browser fullscreen is requested only on a user gesture.
(function(){
 const root=$('gameShell'),stage=$('gameStage'),rotate=$('rotatePrompt'),help=$('installHelp');
 const n=navigator,ua=n.userAgent||'';
 const handheld=()=>Boolean(n.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(ua)||(n.maxTouchPoints>1&&/Macintosh/i.test(ua))||(n.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=1024));
 const appleMobile=/iPhone|iPad|iPod/i.test(ua)||(n.maxTouchPoints>1&&/Macintosh/i.test(ua));
 const installed=()=>n.standalone===true||matchMedia('(display-mode: standalone)').matches||(matchMedia('(display-mode: fullscreen)').matches&&!nativeFullscreen());
 const canFullscreen=()=>Boolean(root.requestFullscreen&&document.fullscreenEnabled!==false||root.webkitRequestFullscreen&&document.webkitFullscreenEnabled!==false);
 const orientation=screen.orientation;
 let lockPending=false,lockEpoch=0,blocked=false,installEvent=null,helpFocus=null;
 const portrait=matchMedia('(orientation: portrait)');
 const fullCapability=$('landscapeFullscreen');
 function updateInstalled(){
  const standalone=installed();
  document.body.classList.toggle('game-installed',standalone);
  $('installGame').hidden=standalone;
  $('installFromRotate').hidden=standalone;
  fullCapability.hidden=standalone||!canFullscreen();
  refreshFullscreenUI();
 }
 function lockLandscape(){
  if(!handheld()||(!nativeFullscreen()&&!installed())||lockPending||typeof orientation?.lock!=='function')return;
  const epoch=lockEpoch;lockPending=true;
  try{
   Promise.resolve(orientation.lock('landscape')).catch(()=>{}).finally(()=>{
    lockPending=false;
    if(epoch!==lockEpoch&&!nativeFullscreen()&&!installed())try{orientation.unlock?.()}catch{}
    syncOrientation();
   });
  }catch{lockPending=false}
 }
 function unlockLandscape(){lockEpoch++;if(handheld()&&!installed())try{orientation?.unlock?.()}catch{}}
 function releaseInputs(){
  resetJoystick();releaseAllTouchActions();clearXboxCombat(true);keys={};
 }
 function syncOrientation(){
  const shouldBlock=handheld()&&portrait.matches;
  if(shouldBlock!==blocked){
   blocked=shouldBlock;
   if(blocked){
    releaseInputs();
    if(mode==='play')pause();
   }
   document.body.classList.toggle('orientation-blocked',blocked);
   rotate.hidden=!blocked;
   stage.inert=blocked||!help.hidden;
   if(blocked&&help.hidden)rotate.querySelector('button:not([hidden]),a')?.focus({preventScroll:true});
   else if(!blocked&&help.hidden&&rotate.contains(document.activeElement)){
    const target=openingEntered?$('start'):$('enterStory');
    target.focus({preventScroll:true});
   }
  }
  sizeEmulator();
 }
 const previousEnter=enterEmulator;
 enterEmulator=async function(){
  // Installed web apps already lack browser chrome; no extra request is necessary.
  if(installed()){lockLandscape();syncOrientation();return}
  const result=previousEnter();
  await result;
  lockLandscape();syncOrientation();
 };
 const previousExit=exitEmulator;
 exitEmulator=async function(){unlockLandscape();await previousExit();syncOrientation()};
 fullCapability.onclick=()=>enterEmulator();
 $('enterStory').addEventListener('click',()=>{if(!nativeFullscreen()&&!installed()&&canFullscreen())enterEmulator();else lockLandscape()});
 const fullscreenChanged=()=>{
  if(nativeFullscreen())lockLandscape();else unlockLandscape();
  updateInstalled();syncOrientation();
 };
 document.addEventListener('fullscreenchange',fullscreenChanged);
 document.addEventListener('webkitfullscreenchange',fullscreenChanged);
 portrait.addEventListener?.('change',syncOrientation);
 window.addEventListener('orientationchange',syncOrientation,{passive:true});
 window.addEventListener('resize',syncOrientation,{passive:true});
 orientation?.addEventListener?.('change',syncOrientation);
 // Keep global keyboard/gamepad controls from activating combat beneath the gate.
 window.addEventListener('keydown',event=>{
  if((blocked||!help.hidden)&&event.key!=='Tab'&&(event.target===document.body||stage.contains(event.target))){event.preventDefault();event.stopImmediatePropagation()}
 },true);
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event;updateInstalled()});
 window.addEventListener('appinstalled',()=>{installEvent=null;updateInstalled()});
 for(const query of ['(display-mode: standalone)','(display-mode: fullscreen)'])matchMedia(query).addEventListener?.('change',updateInstalled);
 function showHelp(){
  helpFocus=document.activeElement;
  $('installInstructions').textContent=appleMobile?'Open this game in Safari. Tap Share, then Add to Home Screen. Enable Open as Web App if shown, and launch from its icon.':'Open this game in Chrome or your device browser. From its menu choose Install app or Add to Home Screen, then launch from its icon.';
  help.hidden=false;stage.inert=true;rotate.inert=true;$('closeInstallHelp').focus({preventScroll:true});
 }
 function closeHelp(){help.hidden=true;rotate.inert=false;stage.inert=blocked;if(helpFocus&&!helpFocus.hidden)helpFocus.focus({preventScroll:true})}
 async function installGame(){
  if(installed())return;
  if(installEvent){
   const prompt=installEvent;installEvent=null;
   try{await prompt.prompt();await prompt.userChoice;return}catch{}
  }
  showHelp();
 }
 $('installGame').onclick=installGame;$('installFromRotate').onclick=installGame;
 $('closeInstallHelp').onclick=closeHelp;
 help.addEventListener('keydown',e=>{if(e.key==='Escape'){closeHelp();e.stopPropagation()}});
 function exitWebsiteGame(){
  try{saveProgress()}catch{}
  try{music.pause();stopReleaseAudio()}catch{}
  unlockLandscape();location.href='../entertainment.html';
 }
 $('exitWebsiteIntro').onclick=exitWebsiteGame;
 $('exitWebsiteGame').onclick=exitWebsiteGame;
 if('serviceWorker' in n&&window.isSecureContext)n.serviceWorker.register('./sw.js',{scope:'./'}).catch(error=>console.warn('Game installation cache unavailable',error));
 updateInstalled();syncOrientation();if(installed())lockLandscape();
})();

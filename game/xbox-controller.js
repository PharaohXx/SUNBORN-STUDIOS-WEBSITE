// Xbox-standard Gamepad API. Independent input state means keyboard and touch
// controls are unaffected when a controller is disconnected or released.
const xbox={index:null,previous:Array(17).fill(false),axesUp:false,weapon:false,punch:false,orb:false,menuDir:0,menuNext:0,menuIndex:0,lastMode:'',focus:null,connected:false};
const xboxBindings={block:'LB',staff:'X',orb:'Y',burst:'L3',halo:'RB+A',charge:'RB+B',perfect:'RB+X',punch:'B',flash:'LT',trueLight:'RB+Y',refillLumen:'R3',signatureG:'RB+LT',signatureH:'RB+RT',wardBarrier:'RT'};
const keyboardBindings={};
for(const id of Object.keys(xboxBindings)){const b=$(id)?.querySelector('b');keyboardBindings[id]=b?.textContent||({block:'Shift',wardBarrier:'E'})[id]||''}
function syncXboxConnection(connected){
 if(xbox.connected===connected)return;xbox.connected=connected;
 const stage=$('gameStage'),status=$('controllerHUD');stage.classList.toggle('xbox-connected',connected);
 if(status){status.hidden=!connected;status.textContent=connected?'XBOX CONNECTED':''}
 for(const [id,binding] of Object.entries(xboxBindings)){const key=$(id)?.querySelector('b');if(key)key.textContent=connected?binding:keyboardBindings[id]}
 if(!connected){clearXboxFocus();if(mode==='play')message('Controller disconnected · keyboard and touch remain available')}
}
function clearXboxFocus(){if(xbox.focus){xbox.focus.classList.remove('pad-focus');xbox.focus=null}}
function clearXboxCombat(cancelOrb=true){
 if(xbox.orb){releaseOrb(cancelOrb);xbox.orb=false}
 keys.padleft=keys.padright=keys.paddown=keys.padup=keys.padstaff=keys.padpunch=keys.padshield=false;
 xbox.weapon=xbox.punch=false;xbox.axesUp=false;
}
function xboxMenuNodes(){
 let ids;
 if(!openingEntered&&mode==='ready')ids=['enterStory','introSound'];
 else if(mode==='pause')ids=['start','matchMenu','fullscreen','saveProgress','touchLayoutToggle','musicToggle'];
 else if(mode==='ready'||mode==='over')ids=['menuModeCampaign','menuModeOasis','chooseMontu','chooseJhaset','chooseHeru','chooseIsis','opponentChoice','start','resumeRun','musicToggle'];
 else ids=[];
 return ids.map($).filter(n=>n&&!n.hidden&&!n.disabled&&n.style.display!=='none'&&(typeof n.getClientRects!=='function'||n.getClientRects().length>0));
}
function xboxMenuFocus(delta=0){
 const nodes=xboxMenuNodes();if(!nodes.length){clearXboxFocus();return null}
 if(delta)xbox.menuIndex=(xbox.menuIndex+delta+nodes.length)%nodes.length;
 xbox.menuIndex=Math.max(0,Math.min(xbox.menuIndex,nodes.length-1));
 const current=nodes[xbox.menuIndex];
 if(xbox.focus!==current){clearXboxFocus();xbox.focus=current;current.classList.add('pad-focus');current.scrollIntoView?.({block:'nearest',inline:'nearest'})}
 return current;
}
function activateXboxMenu(el){
 if(!el)return;
 if(el.id==='opponentChoice'){
  const options=[...el.options];if(options.length){el.selectedIndex=(el.selectedIndex+1)%options.length;el.onchange?.()};return;
 }
 if(el.id==='start'&&(mode==='ready'||mode==='over')&&!$('runName').value.trim())$('runName').value='Guardian';
 if(typeof el.click==='function')el.click();else el.onclick?.();
}
function xboxActions(pad,now){
 const down=i=>!!pad.buttons[i]&&(pad.buttons[i].pressed||pad.buttons[i].value>.55);
 const current=Array.from({length:17},(_,i)=>down(i)),pressed=i=>current[i]&&!xbox.previous[i],released=i=>!current[i]&&xbox.previous[i];
 const x=pad.axes[0]||0,y=pad.axes[1]||0,modifier=current[5];
 if(mode!==xbox.lastMode){
  clearXboxCombat(true);clearXboxFocus();xbox.menuIndex=0;xbox.menuDir=0;xbox.lastMode=mode;
 }
 if(mode==='play'){
  if(pressed(9)){clearXboxCombat(true);pause();xbox.previous=current;return}
  keys.padleft=current[14]||x<-.24;keys.padright=current[15]||x>.24;keys.paddown=current[13]||y>.53;keys.padup=current[12]||y<-.55;
  const up=current[12]||y<-.55;if(up&&!xbox.axesUp)jump();xbox.axesUp=up;
  keys.padshield=current[4];
  if(pressed(4)||released(4)){tickGuard(p,blockPointer||!!keys.shift||!!keys.padshield,0);syncGuardUI()}
  if(released(3)&&xbox.orb){releaseOrb();xbox.orb=false}
  if(released(2))xbox.weapon=false;if(released(1))xbox.punch=false;
  if(modifier){
   if(pressed(0))actionKeys.v();if(pressed(1))actionKeys.d();if(pressed(2))actionKeys.f();if(pressed(3))actionKeys.b();
   if(pressed(6))actionKeys.g?.();if(pressed(7))actionKeys.h?.();
  }else{
   if(pressed(0))jump();
   if(pressed(1)){xbox.punch=true;quickPunch()}
   if(pressed(2)){xbox.weapon=true;staff()}
   if(pressed(3)&&!orbHold){beginOrb();xbox.orb=orbHold}
   if(pressed(6))actionKeys.s();if(pressed(7))actionKeys.e();
  }
  keys.padstaff=xbox.weapon&&current[2]&&!modifier;keys.padpunch=xbox.punch&&current[1]&&!modifier;
  if(pressed(10))actionKeys.c();if(pressed(11))actionKeys.r?.();
  if(pressed(8))message('XBOX · A jump · X weapon · Y charge · LB shield · RT barrier · RB combos');
 }else if(['ready','over','pause'].includes(mode)){
  if(mode==='pause'&&pressed(9)){pause();xbox.previous=current;return}
  if(pressed(9)&&mode==='ready'&&!openingEntered){activateXboxMenu($('enterStory'));xbox.previous=current;return}
  const dir=current[14]||current[12]||x<-.55||y<-.55?-1:current[15]||current[13]||x>.55||y>.55?1:0;
  if(dir&&(dir!==xbox.menuDir||now>=xbox.menuNext)){xboxMenuFocus(dir);xbox.menuNext=now+(dir!==xbox.menuDir?320:150)}
  else if(!xbox.focus)xboxMenuFocus();
  xbox.menuDir=dir;
  if(pressed(0))activateXboxMenu(xboxMenuFocus());
  if(pressed(1)&&mode==='pause')pause();
  if(pressed(9)&&openingEntered&&(mode==='ready'||mode==='over'))activateXboxMenu($('start'));
 }else clearXboxCombat(true);
 xbox.previous=current;
}
function chooseXboxPad(pads){
 const eligible=Array.from(pads||[]).filter(pad=>pad&&pad.connected!==false&&pad.buttons?.length>=16&&(pad.mapping==='standard'||/xbox|xinput/i.test(pad.id||'')));
 return eligible.find(p=>p.index===xbox.index)||eligible[0]||null;
}
function pollXboxController(now){
 let pads;try{const nav=window.navigator||(typeof navigator!=='undefined'?navigator:null);pads=nav?.getGamepads?.()||[]}catch{pads=[]}
 const pad=chooseXboxPad(pads);
 if(!pad||document.hidden){
  if(xbox.index!==null){clearXboxCombat(true);xbox.index=null;xbox.previous.fill(false);syncXboxConnection(false)}return;
 }
 if(xbox.index!==pad.index){clearXboxCombat(true);xbox.index=pad.index;xbox.previous.fill(false);xbox.lastMode='';syncXboxConnection(true)}
 xboxActions(pad,now);
}
window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===xbox.index){clearXboxCombat(true);xbox.index=null;xbox.previous.fill(false);syncXboxConnection(false)}});
window.addEventListener('blur',()=>{clearXboxCombat(true);xbox.previous.fill(false)});

// One native button for each action, shared by mouse, keyboard and touch.
// Labels can change per guardian; icons do not replace the accessible names.
const touchIcons={
 block:'⛨',staff:'⚔',orb:'✦',burst:'✷',halo:'◎',charge:'↻',
 perfect:'✺',punch:'✊',flash:'➤',trueLight:'✧',refillLumen:'ϟ',
 signatureG:'⤾',signatureH:'↟',wardBarrier:'◉'
};
const touchLabels={
 montu:{staff:'Staff',orb:'Orb',burst:'Sunburst',halo:'Halo',charge:'Flow',perfect:'Storm',punch:'Punch',flash:'Dash',trueLight:'True Light',refillLumen:'Recharge',block:'Shield',wardBarrier:'Barrier'},
 jhaset:{staff:'Whip',orb:'Bolt',burst:'Discharge',halo:'Snare',charge:'Gather',perfect:'Field',punch:'Strike',flash:'Dash',trueLight:'Barrage',refillLumen:'Recharge',signatureG:'Whip Spin',signatureH:'Ascension',block:'Shield',wardBarrier:'Barrier'},
 heru:{staff:'Sword',orb:'Force Slash',burst:'Smash',halo:'Guard',charge:'Focus',perfect:'Flurry',punch:'Punch',flash:'Rush',trueLight:'Cleave',refillLumen:'Recharge',signatureG:'Ground Wave',signatureH:'Uppercut',block:'Shield',wardBarrier:'Barrier'},
 isis:{staff:'Kick',orb:'Gold Arrow',burst:'Spin Kick',halo:'Parry',charge:'Focus',perfect:'Volley',punch:'Palm',flash:'Roll',trueLight:'Precision',signatureG:'Low Kick',signatureH:'Flip Kick',block:'Block',wardBarrier:'Barricade'}
};
let lastTouchUIHero='',lastTouchMode='';
function syncTouchInterface(force=false){
 const stage=$('gameStage'),live=mode==='play';
 if(force||lastTouchMode!==mode){
  stage.classList.toggle('combat-live',live);
  if(!live)resetJoystick();
  lastTouchMode=mode;
 }
 if(force||lastTouchUIHero!==activeHero){
  stage.setAttribute('data-guardian',activeHero);stage.classList.toggle('has-extra-signature',activeHero==='jhaset'||activeHero==='heru');
  for(const [id,icon] of Object.entries(touchIcons)){
   const b=$(id);if(!b)continue;
   const glyph=id==='staff'?(activeHero==='isis'?'✺':activeHero==='jhaset'?'ϟ':'⚔'):id==='orb'&&activeHero==='isis'?'➶':icon;
   b.setAttribute('data-control-icon',glyph);
   b.setAttribute('data-touch-label',touchLabels[activeHero]?.[id]||b.querySelector('span')?.textContent||id);
  }
  lastTouchUIHero=activeHero;
 }
}
const touchBeforeSync=sync;sync=function(){touchBeforeSync();syncTouchInterface()};
const touchBeforeSelect=selectHero;selectHero=function(id){const ok=touchBeforeSelect(id);syncTouchInterface(true);return ok};
const expand=$('expandArena');if(expand)expand.onclick=()=>nativeFullscreen()?exitEmulator():enterEmulator();
// A touch tap on the canvas is never a pause, even on browsers that emit legacy
// MouseEvents for tap. PC left-click retains the original pause command.
let lastTouchCanvas=-Infinity,lastMouseCanvas=-Infinity;
c.addEventListener?.('pointerdown',e=>{if(e.pointerType==='touch')lastTouchCanvas=performance.now();else if(e.pointerType==='mouse')lastMouseCanvas=performance.now()});
c.onclick=e=>{if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents||(performance.now()-lastTouchCanvas<900&&lastMouseCanvas<lastTouchCanvas))return;mousePause(e)};
const jumpTouch=$('touchJump'),crouchTouch=$('touchCrouch');
if(jumpTouch){jumpTouch.onpointerdown=e=>{if(mode==='play'){e.preventDefault();jump();}};jumpTouch.onclick=e=>{if(e.detail===0&&mode==='play')jump()}}
let crouchPointer=null;
if(crouchTouch){
 crouchTouch.onpointerdown=e=>{if(mode!=='play'||crouchPointer!==null)return;e.preventDefault();crouchPointer=e.pointerId;keys.arrowdown=true;crouchTouch.classList.add('held');try{crouchTouch.setPointerCapture(e.pointerId)}catch{}};
 for(const event of ['onpointerup','onpointercancel','onlostpointercapture'])crouchTouch[event]=e=>{if(e.pointerId===crouchPointer){crouchPointer=null;keys.arrowdown=false;crouchTouch.classList.remove('held')}};
}
const resetTouchControls=resetJoystick;
resetJoystick=function(){resetTouchControls();if(crouchPointer!==null){const id=crouchPointer;crouchPointer=null;keys.arrowdown=false;crouchTouch?.classList.remove('held');try{crouchTouch?.releasePointerCapture?.(id)}catch{}}};
// Keep hold actions independent of the joystick pointer, with a global release
// fallback in case a cooldown disables a held button before its pointerup.
const heldTouchActions=new Map();
for(const id of ['staff','orb','block','punch']){
 const button=$(id);if(!button||!button.onpointerdown)continue;
 const down=button.onpointerdown,up=button.onpointerup,cancel=button.onpointercancel||up;
 let owner=null;
 function finish(e,aborted=false){
  if(owner===null||e.pointerId!==owner)return;
  heldTouchActions.delete(owner);owner=null;
  (aborted?cancel:up)?.call(button,e);
 }
 button.onpointerdown=e=>{
  if(owner!==null||mode!=='play'||button.disabled)return;
  owner=e.pointerId;heldTouchActions.set(owner,(event,aborted)=>finish(event,aborted));
  try{down.call(button,e)}catch(error){finish(e,true);throw error}
 };
 button.onpointerup=e=>finish(e);button.onpointercancel=button.onlostpointercapture=e=>finish(e,true);
}
window.addEventListener('pointerup',e=>heldTouchActions.get(e.pointerId)?.(e,false));
window.addEventListener('pointercancel',e=>heldTouchActions.get(e.pointerId)?.(e,true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAllTouchActions()});
function releaseAllTouchActions(){
 for(const [pointerId,finish] of [...heldTouchActions])finish({pointerId,preventDefault(){}},true);
}
window.addEventListener('blur',releaseAllTouchActions);
const controlsPause=pause;pause=function(){if(mode==='play')releaseAllTouchActions();controlsPause()};
const controlsSync=sync;sync=function(){controlsSync();if(mode!=='play'&&heldTouchActions.size)releaseAllTouchActions()};
syncTouchInterface(true);refreshFullscreenUI();

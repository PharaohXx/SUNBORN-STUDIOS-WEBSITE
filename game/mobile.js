// The touch interface uses the same live action buttons and movement keys as PC.
const mobileQuery=matchMedia('(pointer: coarse), (hover: none) and (max-width: 1200px)');
let touchPreference='auto';
try{touchPreference=localStorage.getItem('sunbornTouchLayout')||'auto'}catch{}
const mobilePad=document.createElement('div');mobilePad.id='mobileJoystick';
mobilePad.setAttribute('aria-label','Move left and right; push up to jump and down to crouch');
mobilePad.innerHTML='<div class="stick-directions" aria-hidden="true">‹<span>⌃</span>›</div><div class="stick-knob" aria-hidden="true"></div>';
document.querySelector('.arena').append(mobilePad);
let stickPointer=null,stickUp=false,stickOrigin=null;
const oldResetStick=resetJoystick;
function moveKnob(x=0,y=0){const knob=mobilePad.querySelector('.stick-knob');if(knob)knob.style.transform='translate('+x+'px,'+y+'px)';}
resetJoystick=function(){
 oldResetStick();if(stickPointer!==null){keys.arrowleft=keys.arrowright=keys.arrowdown=false;}
 const pointer=stickPointer;stickPointer=null;stickUp=false;stickOrigin=null;moveKnob();mobilePad.classList.remove('held');
 if(pointer!==null)try{mobilePad.releasePointerCapture?.(pointer)}catch{}
};
function mobileMode(){
 const touch=touchPreference==='touch'||(touchPreference==='auto'&&mobileQuery.matches);
 document.body.classList.toggle('mobile-game',touch);resetJoystick();sizeEmulator();
 const toggle=$('touchLayoutToggle');if(toggle)toggle.textContent='CONTROLS · '+(touchPreference==='auto'?'AUTO ('+(touch?'TOUCH':'PC')+')':touchPreference.toUpperCase());
}
function moveStick(e){
 if(e.pointerId!==stickPointer||!stickOrigin)return;
 e.preventDefault();const dx=e.clientX-stickOrigin.x,dy=e.clientY-stickOrigin.y;
 const radius=Math.max(24,Math.min(45,stickOrigin.radius||38)),len=Math.hypot(dx,dy)||1;
 moveKnob(dx*Math.min(1,radius/len),dy*Math.min(1,radius/len));
 const threshold=radius*.32;
 keys.arrowleft=dx<-threshold;keys.arrowright=dx>threshold;keys.arrowdown=dy>radius*.68;
 const up=dy<-radius*.67;if(up&&!stickUp)jump();stickUp=up;
}
mobilePad.onpointerdown=e=>{
 if(mode!=='play'||stickPointer!==null||(e.pointerType==='mouse'&&touchPreference!=='touch'))return;
 const box=mobilePad.getBoundingClientRect();
 stickPointer=e.pointerId;stickOrigin={x:e.clientX,y:e.clientY,radius:Math.min(box.width,box.height)*.32};
 try{mobilePad.setPointerCapture(e.pointerId)}catch{}
 mobilePad.classList.add('held');e.preventDefault();
};
mobilePad.onpointermove=moveStick;
for(const event of ['onpointerup','onpointercancel','onlostpointercapture'])mobilePad[event]=e=>{if(e.pointerId===stickPointer)resetJoystick()};
const touchToggle=$('touchLayoutToggle');if(touchToggle)touchToggle.onclick=()=>{
 touchPreference=touchPreference==='auto'?'touch':touchPreference==='touch'?'keyboard':'auto';
 try{localStorage.setItem('sunbornTouchLayout',touchPreference)}catch{}mobileMode()
};
mobileQuery.addEventListener?.('change',mobileMode);window.addEventListener('blur',resetJoystick);mobileMode();

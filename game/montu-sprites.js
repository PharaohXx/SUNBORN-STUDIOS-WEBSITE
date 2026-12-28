// Montu sprite renderer. A presentation-only addition to the original 2.0.2 simulation.
// The procedural and legacy renderers remain available through the character-mode button.
const montuAtlas=new Image();
montuAtlas.src='assets/montu-2d-atlas.png';
const montuSpriteManifest={
  scale:0.64,
  idle0:[87,7,161,327,88,323,142,220],
  idle1:[377,2,164,332,88,328,146,220],
  idle2:[665,1,169,333,85,329,147,222],
  idle3:[952,6,164,328,84,324,144,219],
  run0:[35,353,247,282,137,278,211,150],
  run1:[338,346,239,280,131,276,215,135],
  run2:[643,354,221,283,112,279,181,157],
  run3:[931,353,237,284,128,280,175,156],
  crouch:[47,700,221,263,117,259,185,159],
  rise:[331,642,219,264,114,262],
  fall:[631,641,208,317,114,315],
  landing:[936,700,208,263,108,259],
  ready:[42,977,214,303,135,299],
  punch:[326,970,244,309,123,305],
  cast:[628,972,236,308,123,304],
  charge:[939,976,223,303,117,300],
};
let montuVisualMode='sprite';
const previousMontu=montu;
const montuAnimation={player:null,lastTime:0,lastX:0,lastZ:0,state:'idle',since:0,landUntil:0,phase:0,moving:false};
function spriteReady(){const a=typeof activeHeroSprite==='function'?activeHeroSprite():{image:montuAtlas,manifest:montuSpriteManifest};return a.image.complete&&a.image.naturalWidth>0&&Object.keys(a.manifest).length>0;}
function selectMontuFrame(now,player=p,anim=montuAnimation){
  if(anim.player!==player||now<anim.lastTime){
    Object.assign(anim,{player,lastTime:now,lastX:player.x,lastZ:player.z,state:'idle',since:now,landUntil:0,phase:0,moving:false});
  }
  const dt=Math.min(.1,Math.max(0,now-anim.lastTime));
  if(dt>0)anim.moving=Math.abs(player.x-anim.lastX)/dt>15;
  const moved=anim.moving;
  if(anim.lastZ>0&&player.z<=0)anim.landUntil=now+.15;
  anim.lastZ=player.z;anim.lastX=player.x;anim.lastTime=now;
  let state='idle';
  if(player.attack>0&&player.staffMove)state='staff';
  else if(power.hold==='charge'||power.hold==='refill')state='charge';
  else if((player.flowUntil||0)>now)state='landing';
  else if((player.punchUntil||0)>now)state='punch';
  else if(orbHold||(player.castUntil||0)>now)state='cast';
  else if(power.flash>0||(player.heroDashUntil||0)>now)state='dash';
  else if(typeof update201!=='undefined'&&update201.slam&&player.z>0)state='fall';
  else if(player.z>0)state=player.vz>30?'rise':'fall';
  else if(now<anim.landUntil)state='landing';
  else if((keys.arrowdown||keys.joydown||keys.paddown)&&mode==='play')state='crouch';
  else if((mode==='play'||mode==='journey')&&moved&&!power.hold&&!power.halo)state='run';
  if(anim.state!==state){anim.state=state;anim.since=now;anim.phase=0;}
  anim.phase+=dt;
  const elapsed=now-anim.since;
  let frame;
  if(state==='idle')frame='idle'+Math.floor(elapsed*4)%4;
  else if(state==='run'||state==='dash')frame='run'+Math.floor((typeof motionSample==='function'?motionSample(player,now).distance/24:elapsed*(state==='dash'?21:11)))%4;
  else if(state==='rise')frame='rise';
  else if(state==='fall')frame='fall';
  else if(state==='landing')frame='landing';
  else if(state==='crouch')frame='crouch';
  else if(state==='staff'){
    const q=player.staffTime/player.staffMove.duration;
    frame=q<.18||q>.80?'ready':'punch';
  }else if(state==='punch')frame=elapsed<.055||elapsed>.25?'ready':'punch';
  else if(state==='cast')frame='cast';
  else if(state==='charge')frame='charge';
  return {state,frame,elapsed};
}
function syncSpriteRig(){
  // Keep the baseline staff collision projection untouched, including its existing easing.
  const dt=Math.min(.05,Math.max(0,t-rig.lastTime));
  rig.lastTime=t;rig.lastX=p.x;rig.lastZ=p.z;
  const target=(p.attack?p.staffFace:p.face)===1?-.36:Math.PI+.36;
  const delta=Math.atan2(Math.sin(target-rig.yaw),Math.cos(target-rig.yaw));
  rig.yaw+=delta*(1-Math.exp(-dt*16));
  rig.chargeLift=Math.max(0,(rig.chargeLift||0)-dt*50);
}
function renderSpriteStaff(line,attack){
  const [x1,y1,x2,y2]=line;
  if(!line.every(Number.isFinite))return;
  g.save();g.lineCap='round';
  if(attack){g.strokeStyle='#8effb6';g.shadowColor='#55ff9f';g.shadowBlur=15;g.globalAlpha=.52;g.lineWidth=11;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.globalAlpha=1;}
  g.shadowBlur=0;g.strokeStyle='#273a3d';g.lineWidth=7;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle='#d9dedc';g.lineWidth=4;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.fillStyle='#a5ffca';g.beginPath();g.arc(x2,y2,4,0,Math.PI*2);g.fill();
  g.restore();
}
function drawMontuSprite(){
  if(!spriteReady()){previousMontu();return;}
  syncSpriteRig();
  const a=selectMontuFrame(t);
  if(a.state==='run'&&typeof drawNewCombatWalk==='function'&&drawNewCombatWalk(p,activeHero))return;
  const selected=typeof activeHeroSprite==='function'?activeHeroSprite():{image:montuAtlas,manifest:montuSpriteManifest,width:1223};
  const f=selected.manifest[a.frame]||selected.manifest.idle0;
  if(!f){previousMontu();return;}
  const [sx,sy,sw,sh,ax,ay,gx,gy]=f;
  const scale=selected.manifest.scale;
  const ratio=selected.image.naturalWidth/(selected.width||1223);
  const face=p.attack&&p.staffMove?p.staffFace:(power.flash>0?power.flashFace:p.face);
  const footY=H*.78-p.z;
  ellipse(p.x,H*.78+3,Math.max(22,50-p.z*.06),6,'#0007');
  g.save();g.translate(p.x,footY);g.scale(face===-1?-1:1,1);
  if(p.z>0&&p.flip){g.translate(0,-100);g.rotate(p.flip);g.translate(0,100);}
  const stepping=typeof steppingActionReady==='function'&&['staff','punch','cast'].includes(a.state)&&steppingActionReady(p,activeHero);
  if(!stepping&&typeof applyMotionPose==='function')applyMotionPose(motionPoseFor(p,a.state,a.elapsed));else if(a.state==='dash')g.rotate(.13);
  g.imageSmoothingEnabled=true;
  if(!stepping||!drawSteppingAction(p,activeHero,selected.image,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale,a.state))g.drawImage(selected.image,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale);
  if(p.hit>0&&Math.floor(t*23)%2===0){
    g.globalAlpha=.23;g.globalCompositeOperation='screen';
    g.drawImage(selected.image,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale);
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
  }
  if(typeof drawCarryWeapon==='function'&&!(p.attack>0&&p.staffMove))drawCarryWeapon(activeHero,a.frame,f,scale,p,a.state);
  g.restore();
  if(p.attack>0&&p.staffMove&&(typeof activeHero==='undefined'||activeHero==='montu')){renderSpriteStaff(staffSegment(staffPose()),true);}
  else if(typeof drawCarryWeapon!=='function'&&(typeof activeHero==='undefined'||activeHero==='montu')&&Number.isFinite(gx)&&Number.isFinite(gy)&&a.state!=='dash'){
    const hx=p.x+face*(gx-ax)*scale,hy=footY+(gy-ay)*scale;
    const angle=a.state==='run'?.42:.09;
    renderSpriteStaff([hx-face*Math.sin(angle)*62,hy+Math.cos(angle)*62,hx+face*Math.sin(angle)*106,hy-Math.cos(angle)*106],false);
  }
}
montu=function(){if(montuVisualMode==='sprite')drawMontuSprite();else previousMontu();};
function setMontuVisualMode(next){
  montuVisualMode=next;
  useRig=next!=='illustration';
  rig.lastX=p.x;rig.lastZ=p.z;rig.lastTime=t;rig.blend=0;rig.pose=null;
  montuAnimation.player=null;
  const labels={sprite:'2D MONTU',rig:'3D MONTU',illustration:'ILLUSTRATED'};
  $('visualMode').textContent=labels[next];
  $('visualMode').setAttribute('aria-label','Character rendering: '+labels[next]+'. Activate to switch.');
}
$('visualMode').onclick=()=>{
  const modes=['sprite','rig','illustration'];
  setMontuVisualMode(modes[(modes.indexOf(montuVisualMode)+1)%modes.length]);
};
setMontuVisualMode('sprite');

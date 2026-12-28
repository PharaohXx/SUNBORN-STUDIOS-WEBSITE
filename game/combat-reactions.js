// Explicit guard, recoil, knockback, knockdown, and recovery shared by adventure and VS.
const reactionSheets={"montu":{"width":1774,"scale":0.4841,"guard":[114,14,228,428,116,422],"guardImpact":[504,52,308,389,156,383],"hit":[905,39,362,401,232,395],"air":[1358,19,400,374,200,368],"fall":[9,547,421,308,210,302],"down":[448,691,449,164,224,158],"rise":[955,524,319,339,159,333],"recover":[1412,450,284,419,142,413]},"jhaset":{"width":1774,"scale":0.5087,"guard":[102,22,234,413,120,407],"guardImpact":[525,57,291,378,146,372],"hit":[941,40,336,395,191,389],"air":[1352,27,397,338,198,332],"fall":[14,545,408,276,204,270],"down":[446,686,432,153,216,147],"rise":[942,528,331,315,166,309],"recover":[1401,453,314,393,156,387]},"heru":{"width":1774,"scale":0.5043,"guard":[87,17,276,418,136,412],"guardImpact":[484,44,339,391,174,385],"hit":[927,30,356,406,200,400],"air":[1356,25,385,364,192,358],"fall":[10,549,396,297,198,291],"down":[445,681,429,170,214,164],"rise":[930,516,343,343,171,337],"recover":[1391,465,315,395,158,389]},"isis":{"width":1774,"scale":0.4982,"guard":[99,15,240,425,120,419],"guardImpact":[500,45,291,395,146,389],"hit":[905,41,359,399,228,393],"air":[1333,19,401,359,200,353],"fall":[10,529,425,298,212,292],"down":[446,657,472,172,236,166],"rise":[944,518,329,324,156,318],"recover":[1396,454,314,398,156,392]}}; // Registered supplemental art is injected at build time.
const strikeSheets={"montu":{"width":1774,"scale":0.5718,"weapon0":[16,54,426,362,180,352],"weapon1":[470,67,411,349,148,339],"weapon2":[899,87,440,328,224,318],"weapon3":[1373,73,394,344,160,334],"hand0":[58,503,267,357,146,347],"hand1":[488,501,335,359,156,349],"hand2":[916,503,330,357,168,347],"hand3":[1391,500,284,360,144,350]},"jhaset":{"width":1774,"scale":0.5533,"weapon0":[7,36,359,388,208,378],"weapon1":[453,51,412,371,152,361],"weapon2":[892,81,456,340,154,330],"weapon3":[1361,75,368,346,188,336],"hand0":[44,488,330,370,170,360],"hand1":[466,493,355,366,160,356],"hand2":[915,499,357,360,162,350],"hand3":[1378,488,310,371,154,361]},"heru":{"width":1774,"scale":0.5518,"weapon0":[30,26,355,401,186,391],"weapon1":[468,57,413,371,223,361],"weapon2":[901,74,421,353,226,343],"weapon3":[1352,57,402,370,170,360],"hand0":[30,499,360,371,194,361],"hand1":[463,500,399,370,184,360],"hand2":[895,502,380,369,198,359],"hand3":[1361,499,318,372,174,362]},"isis":{"width":1774,"scale":0.4946,"weapon0":[94,3,265,436,109,426],"weapon1":[484,9,370,431,132,421],"weapon2":[946,9,310,426,146,416],"weapon3":[1391,13,309,424,154,414],"hand0":[65,465,292,415,146,405],"hand1":[494,465,325,415,148,405],"hand2":[934,465,337,415,154,405],"hand3":[1385,465,326,414,162,404]}};
const reactionImages={},strikeImages={};
for(const id of playableHeroes){
 const hit=new Image(),atk=new Image();reactionImages[id]=hit;strikeImages[id]=atk;
 hit.src='assets/'+id+'-reaction-atlas.png';atk.src='assets/'+id+'-strike-atlas.png';
}
let combatSource=null,blockPointer=false,strikeCapture=null;
function versusNow(){return typeof arenaMode!=='undefined'&&arenaMode==='oasis'}
function reactState(f){return f?.reaction?.phase||''}
function isDown(f){return ['air','down','rise'].includes(reactState(f))}
function movementLocked(f){return ['hit','air','down','rise','break'].includes(reactState(f))}
function combatLocked(f){return !!(f?.blocking||movementLocked(f))}
function canFight(f=p){return mode==='play'&&!(versusNow()&&duel.ko>0)&&f.hp>0&&!combatLocked(f)&&!(f.strikePlan&&f.strikePlan.end>t)}
function incomingX(){return combatSource!==null?combatSource:(enemies.filter(e=>e.hp>0).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]?.x??(p.x+p.face*100))}
function clampX(x){return Math.max(45,Math.min(W-45,x))}
function initGuard(f){if(!Number.isFinite(f.guard))f.guard=100;if(!Number.isFinite(f.guardBreak))f.guardBreak=0;if(!Number.isFinite(f.guardDelay))f.guardDelay=0}
function frontGuard(f,source){return f.blocking&&f.guard>0&&!f.guardBreak&&Math.abs(f.z||0)<5&&((source-f.x)*(f.face||1)>=-16)}
function cancelStrike(f){
 f.strikePlan=null;f.attack=0;f.punchUntil=0;f.castUntil=0;f.heroDashUntil=0;
 if(f===p){cancelPowerHolds();releaseOrb(true);power.flash=0;if(typeof heroCombat!=='undefined')heroCombat.dash=0;}
 else{f.attackTime=null;f.attackPose=0;f.telegraph=0;f.cpuAttack=null;f.archery=false;}
}
function applyReaction(f,damage,source,blocked=false,broken=false){
 if(!(damage>0)||f.departed)return;
 // Keep a downed character down; do not restart the knockdown every damage tick.
 if(isDown(f)&&f.hp>0)return;
 const dir=Math.sign(f.x-source)||-(f.face||1);
 const heavy=!blocked&&!f.flying&&(f.hp<=0||damage>=(f.boss?110:versusNow()?30:45)||broken);
 const phase=blocked?'block':heavy?'air':broken?'break':'hit',duration=blocked?.19:heavy?.46:broken?.55:.25;
 const force=blocked?95:heavy?(f.boss?310:550):(f.boss?85:235+Math.min(damage,40)*2);
 f.reaction={phase,time:duration,total:duration,vx:dir*force,dir,lift:0};
 f.hitCombo=(f.hitCombo||0)+1;
 if(heavy){f.z=0;f.vz=0;f.flip=0;f.flipping=false;f.jumps=0;}
 if(!blocked){f.blocking=false;cancelStrike(f);}
 spark(f.x,H*.78-(f.z||0)-110,blocked?(typeof heroShieldColor==='function'?heroShieldColor(f)?.light||'#dae9ff':'#dae9ff'):broken?'#ffcf75':'#ffe4a7',blocked?7:heavy?13:6);
}
function tickReaction(f,dt){
 const r=f.reaction;if(!r)return;
 f.x+=r.vx*dt;r.vx*=Math.exp(-dt*(r.phase==='air'?3.3:10));
 if(f===p||f.duelHero)f.x=clampX(f.x);else f.x=Math.max(-65,Math.min(W+65,f.x));
 r.time=Math.max(0,r.time-dt);
 r.lift=r.phase==='air'?Math.sin(Math.PI*(1-r.time/r.total))*76:0;
 if(r.time>0)return;
 if(r.phase==='air'){Object.assign(r,{phase:'down',time:.59,total:.59,lift:0,vx:0});spark(f.x,H*.78,'#dcc8a0',9);}
 else if(r.phase==='down'){if(f.hp<=0){r.time=.001;r.total=.59;return}Object.assign(r,{phase:'rise',time:.40,total:.40,lift:0,vx:0})}
 else f.reaction=null;
}
function tickGuard(f,held,dt){
 initGuard(f);f.guardBreak=Math.max(0,f.guardBreak-dt);f.guardDelay=Math.max(0,f.guardDelay-dt);
 const able=f.hp>0&&!f.guardBreak&&!isDown(f)&&!['hit','break'].includes(reactState(f))&&(f.z||0)<5&&!(f.strikePlan&&f.strikePlan.end>t)&&!f.cpuAttack;
 const want=mode==='play'&&held&&able&&f.guard>0;
 if(want&&!f.blocking)cancelStrike(f);
 f.blocking=want;
 if(!f.blocking&&!f.guardDelay&&!f.guardBreak)f.guard=Math.min(100,f.guard+dt*24);
}
function guardDamage(f,amount,source){
 initGuard(f);
 if(!frontGuard(f,source))return {damage:amount,blocked:false,broken:false};
 const cost=Math.max(7,Math.min(55,amount*.42+6));
 f.guard=Math.max(0,f.guard-cost);f.guardDelay=.9;
 if(f.guard<=0){f.guardBreak=1.05;f.blocking=false;return {damage:amount,blocked:false,broken:true}}
 return {damage:amount*(1-balanceSettings.blockReduction),blocked:true,broken:false};
}
function blockInput(held){
 blockPointer=held;
 if(mode==='play')tickGuard(p,blockPointer||!!keys.shift||!!keys.padshield,0);
 syncGuardUI();
}
const blockButton=$('block');
if(blockButton){
 blockButton.onpointerdown=e=>{e.preventDefault();try{blockButton.setPointerCapture(e.pointerId)}catch{}blockInput(true)};
 blockButton.onpointerup=blockButton.onpointercancel=blockButton.onlostpointercapture=()=>blockInput(false);
}
window.addEventListener('keydown',e=>{if(!typingTarget(e)&&e.key==='Shift'){e.preventDefault();if(mode==='play'){keys.shift=true;tickGuard(p,true,0);syncGuardUI()}}});
window.addEventListener('keyup',e=>{if(e.key==='Shift'){keys.shift=false;if(mode==='play')tickGuard(p,blockPointer||!!keys.padshield,0);syncGuardUI()}});
window.addEventListener('blur',()=>{blockInput(false)});
function syncGuardUI(){initGuard(p);const meter=$('guardFill'),label=$('guardText');if(meter)meter.style.width=p.guard+'%';if(label)label.textContent=p.guardBreak?'GUARD BROKEN':p.blocking?'BLOCKING':Math.round(p.guard)+'%';if(blockButton){blockButton.classList.toggle('held',!!p.blocking);blockButton.setAttribute('aria-pressed',String(!!p.blocking))}}
const combatDamage=damageMontu;damageMontu=function(amount){
 if(mode!=='play'||p.hp<=0||(versusNow()&&isDown(p)))return false;
 const source=incomingX(),hp=p.hp;
 if(p.hit>0||power.flash>0||power.hold==='charge')return combatDamage(amount);
 const res=guardDamage(p,amount,source),ok=combatDamage(res.damage);
 if(p.hp<hp){applyReaction(p,hp-p.hp,source,res.blocked,res.broken);
  if(res.blocked)message(activeHero==='isis'?'BLOCK · reduced damage':'SHIELD · reduced damage');else if(res.broken)message(activeHero==='isis'?'GUARD BROKEN':'SHIELD BROKEN');
 }
 return ok;
};
// Every enemy HP reduction, including a projectile, is routed through the same impact system.
function attachImpact(e){
 if(!e||Object.getOwnPropertyDescriptor(e,'hp')?.get)return e;
 let health=e.hp;Object.defineProperty(e,'hp',{enumerable:true,configurable:true,get:()=>health,set:value=>{
  if(!Number.isFinite(value))return;
  if(value>=health||health<=0){health=value;return}
  const raw=health-value,source=p.x;
  if(e.duelHero&&isDown(e))return;
  let damage=raw,blocked=false,broken=false;
  if(e.duelHero){const r=guardDamage(e,damage,source);({damage,blocked,broken}=r)}
  health=Math.max(0,health-damage);applyReaction(e,damage,source,blocked,broken);
  if(e.duelHero&&blocked)message(heroNames[e.duelHero]+(e.duelHero==='isis'?' blocks!':' shields!'));if(e.duelHero&&broken)message(heroNames[e.duelHero]+(e.duelHero==='isis'?' guard broken!':' shield broken!'));
 }});return e;
}
const impactCreate=createEncounterEnemy;createEncounterEnemy=function(...args){return attachImpact(impactCreate(...args))};
const impactEnemyUpdate=updateEnemy;updateEnemy=function(e,dt){
 tickReaction(e,dt);
 if(combatLocked(e)){e.moving=false;return;}
 const old=combatSource;combatSource=e.x;try{impactEnemyUpdate(e,dt)}finally{combatSource=old}
};
const impactRestore=restoreCheckpoint;restoreCheckpoint=function(cp){const ok=impactRestore(cp);if(ok){enemies.forEach(attachImpact);initGuard(p);blockPointer=false;}return ok;};
const impactStart=start;start=function(){impactStart();if(mode==='play'){blockPointer=false;initGuard(p);syncGuardUI()}};
$('start').onclick=()=>start();
const impactPause=pause;pause=function(){blockPointer=false;p.blocking=false;impactPause();syncGuardUI()};
$('pause').onclick=()=>pause();
// Impact frames for directional attacks are scheduled rather than applying damage at button-down.
// Existing Montu staff keeps its original swept collision and timings.
const attackTiming={montu:{a:[.12,.47],g:[.12,.34]},jhaset:{a:[.13,.43],g:[.075,.28],c:[.17,.58],j:[.23,.65]},heru:{a:[.21,.61],g:[.15,.48],c:[.24,.67],j:[.26,.76]},isis:{a:[.15,.43],g:[.065,.24],c:[.21,.60],j:[.15,.45]}};
function makeStrike(f,key,impact,duration,kind,ops=[]){f.strikePlan={key,start:t,impact:t+impact,end:t+duration,kind,ops,face:f.face,applied:false};}
const originalArea=heroArea;heroArea=function(...args){if(strikeCapture){strikeCapture.ops.push(()=>originalArea(...args));return}return originalArea(...args)};
const originalEffect=heroEffect;heroEffect=function(...args){if(strikeCapture){const x=p.x,z=p.z;strikeCapture.ops.push(()=>{const v=args.slice();v[1]+=p.x-x;v[2]-=p.z-z;originalEffect(...v)});return}return originalEffect(...args)};
const rawHeroAction=heroAction;heroAction=function(key){
 if(!canFight())return;
 const config=attackTiming[activeHero]?.[key];
 if(!config||(activeHero==='isis'&&key==='j')||!heroCan(key))return rawHeroAction(key);
 const captured={ops:[]};strikeCapture=captured;
 try{rawHeroAction(key)}finally{strikeCapture=null}
 if(captured.ops.length){const kind=key==='g'?'hand':activeHero==='jhaset'&&key==='c'?'cast':'weapon';makeStrike(p,key,config[0],config[1],kind,captured.ops);if(kind==='cast'){p.punchUntil=0;p.castUntil=t+config[1]}else p.punchUntil=t+config[1];}
};
function updateStrike(f){
 const a=f.strikePlan;if(!a)return;
 if(f.hp<=0||combatLocked(f)){f.strikePlan=null;return}
 if(!a.applied&&t>=a.impact){a.applied=true;const face=f.face;f.face=a.face;try{for(const op of a.ops)op()}finally{f.face=face}}
 if(t>=a.end)f.strikePlan=null;
}
const rawStaff=staff;staff=function(){if(!canFight())return;rawStaff();if(activeHero==='montu'&&p.attack>0&&p.staffMove&&!p.strikePlan)makeStrike(p,'a',Math.min(.15,p.staffMove.duration*.35),p.staffMove.duration,'weapon')};
const rawPunch=quickPunch;quickPunch=function(){
 if(!canFight())return;
 if(activeHero!=='montu'||p.z>0)return rawPunch();
 if(!canUse('g'))return;
 makeStrike(p,'g',.11,.36,'hand',[()=>rawPunch()]);p.punchUntil=t+.36;
};
const lockJump=jump;jump=function(){if(!canFight())return;lockJump()};
const lockShoot=shoot;shoot=function(){if(!canFight())return;lockShoot()};
const lockOrb=beginOrb;beginOrb=function(){if(!canFight())return;lockOrb()};
const lockBurst=burst;burst=function(){if(!canFight())return;lockBurst()};
const lockHalo=castHalo;castHalo=function(){if(!canFight())return;lockHalo()};
const lockTap=tapPower;tapPower=function(id){if(!canFight())return;lockTap(id)};
const lockPerfect=castPerfect;castPerfect=function(){if(!canFight())return;lockPerfect()};
const lockFlash=flashStep;flashStep=function(){if(!canFight())return;lockFlash()};
const lockTrue=trueLight;trueLight=function(){if(!canFight())return;lockTrue()};
const lockSlam=groundSlam;groundSlam=function(){if(!combatLocked(p))lockSlam();else update201.slam=false};
function updatePlayerCombat(dt){
 tickReaction(p,dt);tickGuard(p,blockPointer||!!keys.shift||!!keys.padshield,dt);updateStrike(p);syncGuardUI();
}
const combatStep=step;step=function(dt){
 if(mode==='play'){enemies.forEach(attachImpact);updatePlayerCombat(dt)}
 combatStep(dt);
};
function combatPose(f){
 const r=f.reaction;if(r){if(r.phase==='block')return 'guardImpact';if(r.phase==='hit'||r.phase==='break')return 'hit';if(r.phase==='air')return r.time/r.total>.43?'air':'fall';if(r.phase==='down')return 'down';if(r.phase==='rise')return r.time/r.total>.44?'rise':'recover'}
 if(f.blocking)return 'guard';
 return null;
}
function heroAtlas(id){return id==='montu'?{image:montuAtlas,manifest:montuSpriteManifest,width:1223}:{image:heroImages[id],manifest:heroSheets[id],width:heroSheets[id]?.width||1223}}
function paintFighterFrame(f,id,source,key,offset=0,motion=null,carry=null){
 const img=source.image,s=source.manifest,a=s?.[key];
 if(!a||!img?.complete||!img.naturalWidth)return false;
 const [sx,sy,sw,sh,ax,ay]=a,ratio=img.naturalWidth/(source.width||s.width),scale=s.scale;
 const y=H*.78-(f.z||0)-offset;ellipse(f.x,H*.78+3,Math.max(18,45-offset*.12),6,'#0008');
 const stepping=typeof steppingActionReady==='function'&&(key.startsWith('weapon')||key.startsWith('hand')||key==='cast'||key==='punch'||key==='guard'||key==='guardImpact'||(key==='ready'&&f.strikePlan))&&steppingActionReady(f,id);
 g.save();g.translate(f.x,y);g.scale(f.face===-1?-1:1,1);if(!stepping&&motion&&typeof applyMotionPose==='function')applyMotionPose(motion);g.imageSmoothingEnabled=true;
 if(!(stepping&&drawSteppingAction(f,id,img,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale,key.startsWith('weapon')?'weapon':key))&&(typeof shieldSprite!=='function'||!shieldSprite(f,id,img,key,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale)))g.drawImage(img,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale);if(carry&&typeof drawCarryWeapon==='function')drawCarryWeapon(id,key,a,scale,f,carry);g.restore();return true;
}
function drawGuardArc(f){if(!f.blocking&&reactState(f)!=='block')return;const y=H*.78-(f.z||0)-104,x=f.x+(f.face||1)*38;g.save();g.strokeStyle=reactState(f)==='block'?'#eaf8ff':'#a6cbe6ab';g.lineWidth=reactState(f)==='block'?5:2;g.beginPath();g.ellipse(x,y,30,86,0,(f.face===1?-1.42:1.72),(f.face===1?1.42:4.56));g.stroke();g.restore()}
function drawFighterReaction(f,id){
 const key=combatPose(f);if(!key)return false;
 const r=f.reaction,manifest=reactionSheets[id],lift=r?.lift||0;
 const source={image:reactionImages[id],manifest,width:manifest?.width};
 if(!paintFighterFrame(f,id,source,key,lift)){
  const a=heroAtlas(id),pose=key==='guard'||key==='guardImpact'?'ready':key==='rise'||key==='recover'?'crouch':'idle0';
  const y=H*.78-(f.z||0)-lift;g.save();g.translate(f.x,y);g.rotate(key==='down'?(f.face||1)*-.5*Math.PI:key==='fall'?(f.face||1)*-.95:key==='air'?(f.face||1)*-.53:key==='hit'?(f.face||1)*-.17:0);g.translate(-f.x,-y);
  paintFighterFrame(f,id,a,pose,lift);g.restore();
 }
 drawGuardArc(f);return true;
}
function strikeFrame(f){const a=f.strikePlan;if(!a||a.kind==='cast')return null;const n=t<a.impact?0:t<a.impact+.10?1:t<a.end-.10?2:3;return (a.kind==='hand'?'hand':'weapon')+n;}
function drawFighterStrike(f,id){
 const key=strikeFrame(f),manifest=strikeSheets[id];if(!key||!manifest)return false;
 const ok=paintFighterFrame(f,id,{image:strikeImages[id],manifest,width:manifest.width},key,0,typeof strikeMotionPose==='function'?strikeMotionPose(f):null);if(ok&&typeof drawStrikeTrail==='function')drawStrikeTrail(f,id);return ok;
}
const reactionMontu=montu;montu=function(){
 if(drawFighterReaction(p,activeHero))return;
 if(montuVisualMode==='sprite'&&drawFighterStrike(p,activeHero))return;
 reactionMontu();
};
const reactionBeast=beast;beast=function(e){
 if(!e.reaction)return reactionBeast(e);
 const r=e.reaction,y=H*.78-(e.z||0)-r.lift,face=e.x>p.x?-1:1;
 g.save();g.translate(e.x,y);g.rotate(face*(r.phase==='down'?-1.45:r.phase==='air'?-.38:r.phase==='rise'?-.2:-.12));g.translate(-e.x,-y-r.lift);
 reactionBeast(e);g.restore();
};

// Separate original Oasis sparring arena. The campaign remains Gebkha and keeps its existing progression.
let arenaMode='campaign';
const duel={opponent:null,time:90,ko:0,winner:null,shots:[],effects:[],running:false,winnerSide:null};
const oasisImage=new Image();oasisImage.src='assets/oasis-arena.webp';
const gebkhaImage=new Image();gebkhaImage.src='assets/gebkha-remaster.webp';
const duelColor={montu:'#8affb6',jhaset:'#c483ff',heru:'#be8bff',isis:'#eee0b6'};
const duelMoves={
 montu:{near:145,pace:180,melee:[['staff',balanceAmount('montu','staff',true),145,.25,.62],['hand',balanceAmount('montu','punch',true),105,.15,.39]],ranged:['orb',balanceAmount('montu','orb',true),650,.32,.70]},
 jhaset:{near:225,pace:175,melee:[['whip',balanceAmount('jhaset','whip',true),245,.22,.57],['hand',balanceAmount('jhaset','strike',true),100,.14,.40]],ranged:['static',balanceAmount('jhaset','bolt',true),670,.27,.62]},
 heru:{near:133,pace:207,melee:[['sword',balanceAmount('heru','sword',true),155,.28,.75],['hand',balanceAmount('heru','punch',true),120,.23,.65]],ranged:null},
 isis:{near:110,pace:210,melee:[['kick',balanceAmount('isis','roundhouse',true),130,.21,.54],['hand',balanceAmount('isis','palm',true),100,.13,.36]],ranged:['arrow',balanceAmount('isis','arrow',true),840,.26,.61]}
};
function matchPreview(){return arenaMode==='oasis'||((mode==='ready'||mode==='over')&&$('gameMode')?.value==='oasis')}
function updateMatchOptions(){const sel=$('gameMode'),opponent=$('opponentPicker');if(opponent)opponent.style.display=sel?.value==='oasis'?'':'none';if(mode==='ready'&&sel?.value==='oasis'){$('oLabel').textContent='THE OASIS';$('oTitle').textContent='Choose your rival.';$('oText').textContent='Spar with another SUNEN hero.'}else if(mode==='ready'){$('oLabel').textContent='GEBKHA';$('oTitle').textContent='The darkness stirs.';$('oText').textContent='Choose your hero and take on the Ammatari.'}}
if($('gameMode'))$('gameMode').onchange=updateMatchOptions;
function clearDuel(){Object.assign(duel,{opponent:null,time:90,ko:0,winner:null,shots:[],effects:[],running:false,winnerSide:null})}
function startOasis(){
 const h=playableHeroes.includes($('heroChoice').value)?$('heroChoice').value:activeHero;
 const rival=playableHeroes.includes($('opponentChoice')?.value)?$('opponentChoice').value:'jhaset';
 selectHero(h);arenaMode='oasis';clearDuel();duel.running=true;mode='play';
 wave=1;kills=coins=spawned=0;target=0;spawn=99999;particles=[];orbs=[];smoke=[];acidDrops=[];deathClouds=[];keys={};levels={power:0,vitality:0,recovery:0};
 resetPowers();resetCooldowns();resetJoystick();blockPointer=false;
 Object.assign(update201,{cooldowns:{b:0,e:0,f:0,j:0},combo:0,comboTime:0,fruits:[],boost:0,night:0,slam:false,slamFX:0});campaign.trueFX=0;
 p={x:275,hp:balanceSettings.startHP,max:balanceSettings.startHP,hit:0,attack:0,cool:0,face:1,z:0,vz:0,shot:0,jumps:0};initGuard(p);resetHeroCombat();power.energy=100;
 duel.opponent=attachImpact({duelHero:rival,name:heroNames[rival].toUpperCase(),x:725,hp:balanceSettings.startHP,max:balanceSettings.startHP,hit:0,face:-1,z:0,vz:0,guard:100,guardBreak:0,guardDelay:0,stun:0,flash:0,aiCooldown:.7,guardFor:0,moving:false});
 enemies=[duel.opponent];montuAnimation.player=null;Object.assign(rig,{pose:null,lastX:p.x,lastZ:p.z,lastTime:t,blend:0,chargeLift:0,yaw:-.36});
 $('overlay').style.display='none';$('heroPicker').style.display='none';$('modePicker').style.display='none';$('claimScore').style.display='none';$('nameEntry').style.display='none';$('saveProgress').disabled=true;
 $('start').onclick=()=>start();syncMusic();sync201(true);sync();syncPowers();syncDuel();message('THE OASIS · FIGHT!');
}
const campaignArenaStart=start;start=function(){
 if($('gameMode')?.value==='oasis'){startOasis();return}
 arenaMode='campaign';clearDuel();$('saveProgress').disabled=false;$('modePicker').style.display='';
 const hud=$('duelOpponentHUD');if(hud)hud.style.display='none';campaignArenaStart();
 if(mode==='play')$('modePicker').style.display='none';
};
$('start').onclick=()=>start();
const campaignArenaRestore=restoreCheckpoint;restoreCheckpoint=function(cp){arenaMode='campaign';clearDuel();$('saveProgress').disabled=false;if($('gameMode'))$('gameMode').value='campaign';updateMatchOptions();const ok=campaignArenaRestore(cp);if(ok){$('modePicker').style.display='none';$('duelOpponentHUD').style.display='none'}return ok};
const campaignArenaSave=saveProgress;saveProgress=async function(){if(arenaMode==='oasis')return;return campaignArenaSave()};
$('saveProgress').onclick=()=>saveProgress();
const arenaPause=pause;pause=function(){arenaPause();if(mode==='pause'){$('modePicker').style.display='none';$('heroPicker').style.display='none'}if(arenaMode==='oasis')syncDuel()};$('pause').onclick=()=>pause();
const menuButton=$('matchMenu');if(menuButton)menuButton.onclick=()=>{
 if(arenaMode!=='oasis'&&mode==='play')saveProgress();
 mode='ready';keys={};blockPointer=false;p.blocking=false;cancelStrike(p);clearDuel();enemies=[];orbs=[];resetHeroCombat();
 arenaMode='campaign';$('overlay').style.display='flex';$('heroPicker').style.display='';$('modePicker').style.display='';$('nameEntry').style.display='';$('start').textContent='PLAY';$('start').onclick=()=>start();$('claimScore').style.display='none';$('duelOpponentHUD').style.display='none';updateMatchOptions();showResume();syncMusic();
};
function syncDuel(){
 if(arenaMode!=='oasis'||!duel.opponent)return;
 const e=duel.opponent;$('playerHUD').textContent=heroNames[activeHero].toUpperCase();$('enemyTier').textContent='THE OASIS';$('wave').textContent=heroNames[e.duelHero].toUpperCase();$('enemyProgress').textContent='CPU · '+Math.ceil(Math.max(0,e.hp))+' / '+e.max;
 $('lives').textContent='VERSUS · CPU';$('score').textContent='TIME · '+Math.ceil(duel.time)+'s';$('nightNotice').textContent='SPARRING ARENA';
 $('duelOpponentHUD').style.display='block';$('opponentHealth').style.width=Math.max(0,e.hp/e.max*100)+'%';$('opponentGuard').style.width=Math.max(0,e.guard)+'%';
 $('saveProgress').disabled=true;syncGuardUI();
}
const arenaSync=sync201;sync201=function(force=false){arenaSync(force);if(arenaMode==='oasis')syncDuel();else if(mode==='over')$('modePicker').style.display='';syncBalanceLabels()};
function projectileImpact(amount,source){const old=combatSource;combatSource=source;try{damageMontu(amount)}finally{combatSource=old}}
function cpuProjectile(e,kind,amount,speed){
 const y=H*.78-(e.z||0)-110;
 duel.shots.push({x:e.x+e.face*58,y,vx:e.face*speed,type:kind,damage:amount,life:2.4,source:e.x,color:duelColor[e.duelHero]});
 spark(e.x+e.face*65,y,duelColor[e.duelHero],5);
}
function cpuAttack(e,move,ranged=false){
 const [kind,damage,rangeOrSpeed,windup,duration]=move;
 e.face=Math.sign(p.x-e.x)||e.face;e.moving=false;
 const act=()=>{if(ranged){cpuProjectile(e,kind,damage,rangeOrSpeed);return}
  const dist=(p.x-e.x)*e.face;if(dist>=-20&&dist<=rangeOrSpeed&&Math.abs((e.z||0)-p.z)<150)projectileImpact(damage,e.x);
  duel.effects.push({type:kind,x:e.x,y:H*.78-(e.z||0)-110,dir:e.face,range:rangeOrSpeed,life:.26,total:.26,color:duelColor[e.duelHero]});
 };
 makeStrike(e,kind,windup,duration,ranged?'cast':kind==='hand'?'hand':'weapon',[act]);
 e.aiCooldown=duration+.36+Math.random()*.34;
}
function updateCPU(e,dt){
 tickReaction(e,dt);e.flash=Math.max(0,e.flash-dt);e.stun=Math.max(0,e.stun-dt);e.aiCooldown=Math.max(0,e.aiCooldown-dt);e.guardFor=Math.max(0,e.guardFor-dt);
 if(e.hp<=0||duel.ko>0){e.moving=false;return}
 const a=duelMoves[e.duelHero],dist=p.x-e.x,abs=Math.abs(dist),dir=Math.sign(dist)||e.face;
 if(!e.strikePlan&&!combatLocked(e))e.face=dir;
 // Read a visible windup or an approaching projectile. Guard is finite and the rival must recover.
 if(!combatLocked(e)&&!e.strikePlan&&e.guard>18&&e.aiCooldown<=.25){
  const threat=abs<210&&(p.strikePlan&&!p.strikePlan.applied||p.attack>.1);
  const shot=orbs.some(o=>Math.abs(o.x-e.x)<175&&o.vx*e.face<0)||heroCombat.shots.some(o=>Math.abs(o.x-e.x)<175&&o.vx*e.face<0);
  if((threat||shot)&&Math.random()<dt*5.5)e.guardFor=.38+Math.random()*.3;
 }
 tickGuard(e,e.guardFor>0,dt);updateStrike(e);
 if(combatLocked(e)||e.stun>0){e.moving=false;travelRecord(e,0,dt);return}
 if(e.strikePlan){moveCPUWhileAttacking(e,dt,a.near,a.pace);return}
 if(abs<a.near+12&&e.aiCooldown<=0){cpuAttack(e,a.melee[abs<105&&Math.random()<.42?1:0]);return}
 if(a.ranged&&abs>=a.near+25&&abs<690&&e.aiCooldown<=0&&Math.random()<dt*3.8){cpuAttack(e,a.ranged,true);return}
 const preferRange=e.duelHero==='isis'&&e.aiCooldown>.35&&abs<175;
 const approach=abs>a.near-12;const old=e.x;
 if(approach)e.x=clampX(e.x+dir*a.pace*dt);else if(preferRange)e.x=clampX(e.x-dir*140*dt);
 e.moving=Math.abs(old-e.x)>.01;travelRecord(e,e.x-old,dt);
}
function updateDuelShots(dt){
 const e=duel.opponent;
 advanceLumenOrbs(dt,[e],true);
 duel.shots=duel.shots.filter(o=>{const x0=o.x;o.x+=o.vx*dt;o.life-=dt;
  if(p.hp>0&&p.x>=Math.min(x0,o.x)-35&&p.x<=Math.max(x0,o.x)+35&&o.y>H*.78-p.z-205&&o.y<H*.78-p.z+5){projectileImpact(o.damage,o.source);return false}
  return o.life>0&&o.x>-90&&o.x<W+90});
 duel.effects=duel.effects.filter(o=>(o.life-=dt)>0);
}
function startKO(){
 if(duel.ko>0)return;duel.ko=1.52;duel.winner=p.hp<=0&&duel.opponent.hp<=0?'draw':p.hp<=0?duel.opponent.duelHero:duel.opponent.hp<=0?activeHero:p.hp===duel.opponent.hp?'draw':p.hp>duel.opponent.hp?activeHero:duel.opponent.duelHero;
 duel.winnerSide=duel.winner==='draw'?'draw':p.hp<=0?'cpu':duel.opponent.hp<=0?'player':p.hp>duel.opponent.hp?'player':'cpu';
 const loser=p.hp<=0?p:duel.opponent.hp<=0?duel.opponent:null;if(loser&&!isDown(loser))applyReaction(loser,100,loser===p?duel.opponent.x:p.x);
 cancelStrike(p);cancelStrike(duel.opponent);p.blocking=duel.opponent.blocking=false;keys={};blockPointer=false;duel.shots=[];orbs=[];heroCombat.shots=[];heroCombat.field=null;
 message(duel.time<=0?'TIME!':'KNOCKOUT!');
}
function finishOasis(){
 mode='over';duel.running=false;resetJoystick();$('overlay').style.display='flex';$('oLabel').textContent=duel.time<=0?'TIME IS UP':'KNOCKOUT';$('oTitle').textContent=duel.winnerSide==='draw'?'Draw!':duel.winnerSide==='player'?'You win · '+heroNames[activeHero]:'CPU wins · '+heroNames[duel.opponent.duelHero];$('oText').textContent='Choose any hero or rival for another Oasis duel.';$('start').textContent='REMATCH';$('start').onclick=()=>start();$('heroPicker').style.display='';$('modePicker').style.display='';$('claimScore').style.display='none';$('resumeRun').style.display='none';updateMatchOptions();syncMusic();
}
function stepOasis(dt){
 if(mode!=='play'||!duel.opponent)return;
 const e=duel.opponent;
 if(duel.ko>0){tickReaction(p,dt);tickReaction(e,dt);duel.ko-=dt;if(duel.ko<=0)finishOasis();syncDuel();return}
 duel.time=Math.max(0,duel.time-dt);
 updatePlayerCombat(dt);if(!combatLocked(p)&&!p.strikePlan)p.face=Math.sign(e.x-p.x)||p.face;
 for(const k in update201.cooldowns)update201.cooldowns[k]=Math.max(0,update201.cooldowns[k]-dt);
 update201.comboTime=Math.max(0,update201.comboTime-dt);update201.slamFX=Math.max(0,update201.slamFX-dt);campaign.trueFX=Math.max(0,campaign.trueFX-dt);
 updatePowers(dt);updateFlash(dt);updateHeroCombat(dt);p.shot=Math.max(0,p.shot-dt);p.cool=Math.max(0,p.cool-dt);p.hit=Math.max(0,p.hit-dt);
 const previousZ=p.z;
 p.vz-=1500*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=p.vz=0;p.jumps=0;p.flip=0;p.flipping=false}
 else if(p.flipping){p.flip=Math.min(Math.PI*2,(p.flip||0)+dt*12);if(p.flip>=Math.PI*2)p.flipping=false}
 if(previousZ>0&&p.z===0&&update201.slam)groundSlam();if(keys.q||keys.padstaff)staff();if((keys.a||keys.padpunch)&&!p.strikePlan&&p.z>0)update201.slam=true;
 movePlayerGround(dt,true);updateStaff(dt);
 updateCPU(e,dt);updateDuelShots(dt);
 if(p.z<80&&!isDown(p)&&!isDown(e)&&Math.abs(e.x-p.x)<70){const dir=Math.sign(e.x-p.x)||1,center=(p.x+e.x)/2;p.x=clampX(center-dir*35);e.x=clampX(center+dir*35)}
 if(p.hp<=0||e.hp<=0||duel.time<=0)startKO();
 sync();syncPowers();sync201();syncDuel();
}
const campaignModeStep=step;step=function(dt){if(arenaMode==='oasis'){stepOasis(dt);return}campaignModeStep(dt)};
// Cover without stretching the painted scene, anchored to the combat ground.
function drawArenaPlate(img){
 const iw=img.naturalWidth,ih=img.naturalHeight||iw*9/16;
 if(!iw||!ih)return;
 const scale=Math.max(W/iw,H/ih),dw=iw*scale,dh=ih*scale;
 g.drawImage(img,(W-dw)/2,(H-dh)*.78,dw,dh);
}
function drawOasisBackground(){
 if(oasisImage.complete&&oasisImage.naturalWidth){drawArenaPlate(oasisImage);return}
 const grd=g.createRadialGradient(W*.5,H*.28,35,W*.5,H*.4,W*.65);grd.addColorStop(0,'#879b4b');grd.addColorStop(.45,'#23493b');grd.addColorStop(1,'#09261f');g.fillStyle=grd;g.fillRect(0,0,W,H);
 for(let i=0;i<9;i++){const x=i*140-60;g.lineWidth=36+i%3*8;g.strokeStyle=i%2?'#263e2b':'#312d22';g.beginPath();g.moveTo(x,-20);g.bezierCurveTo(x+120,H*.3,x-140,H*.53,x+30,H*.78);g.stroke();g.lineWidth=3;g.strokeStyle='#56844b';g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+100,H*.35,x+25,H*.73);g.stroke();for(let j=0;j<7;j++)ellipse(x+Math.sin(j+i)*22,H*.15+j*42,5,6,'#a3ee95')}
 const y=H*.78;g.fillStyle='#465344';g.fillRect(0,y,W,H-y);g.strokeStyle='#9fbe81';g.lineWidth=2;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();
}
const gebkhaBackground=background;background=function(){if(matchPreview())drawOasisBackground();else if(wave<15&&gebkhaImage.complete&&gebkhaImage.naturalWidth){drawArenaPlate(gebkhaImage);if(update201.night>.01){g.save();g.globalAlpha=update201.night*.23;g.fillStyle='#193d7e';g.fillRect(0,0,W,H);g.restore()}}else gebkhaBackground()};
const gebkhaFloor=drawForestFloor;drawForestFloor=function(){if(!matchPreview()&&(wave>=15||!gebkhaImage.complete||!gebkhaImage.naturalWidth))gebkhaFloor()};
const gebkhaBirds=drawBirds;drawBirds=function(){if(!matchPreview())gebkhaBirds()};
const gebkhaAtmosphere=atmosphericFX;atmosphericFX=function(dt){if(!matchPreview())gebkhaAtmosphere(dt);else for(let j=0;j<24;j++){const x=(j*133+t*6)%W,y=16+(j*83)%(H*.72);g.globalAlpha=.3+.2*Math.sin(j+t);ellipse(x,y,j%3?1.5:2.6,j%3?1.5:2.6,'#e4f6b3')}g.globalAlpha=1};
function cpuEquipment(e,kind){
 const y=H*.78-(e.z||0),d=e.face,id=e.duelHero;
 if(id==='montu'&&!kind){renderSpriteStaff([e.x+d*32,y-30,e.x+d*48,y-180],false)}
 if(id==='heru'&&!kind){g.save();g.translate(e.x+d*37,y-98);g.rotate(d*.16);g.strokeStyle='#e1d0f0';g.lineWidth=5;g.beginPath();g.moveTo(0,8);g.lineTo(0,-78);g.stroke();g.strokeStyle='#dba866';g.lineWidth=5;g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.stroke();g.restore()}
 if(id==='isis'&&kind==='cast'){g.save();g.translate(e.x+d*67,y-113);g.scale(d,1);g.lineWidth=4;g.strokeStyle='#c9ac73';g.beginPath();g.moveTo(-20,-48);g.quadraticCurveTo(30,0,-20,48);g.stroke();g.strokeStyle='#f1ecdb';g.lineWidth=2;g.beginPath();g.moveTo(-20,-48);g.lineTo(-33,0);g.lineTo(-20,48);g.stroke();g.restore()}
}
function drawCPU(e){
 if(drawFighterReaction(e,e.duelHero))return;
 if(e.strikePlan?.kind!=='cast'&&drawFighterStrike(e,e.duelHero))return;
 if(!e.strikePlan&&e.moving&&typeof drawNewCombatWalk==='function'&&drawNewCombatWalk(e,e.duelHero))return;
 const kind=e.strikePlan?.kind,phase=e.strikePlan?(t<e.strikePlan.impact?'ready':'punch'):e.moving?'run'+Math.floor(typeof motionSample==='function'?motionSample(e).distance/24:t*10)%4:'idle'+Math.floor(t*4)%4;
 const state=kind==='cast'?'cast':kind?'punch':e.moving?'run':'idle';
 paintFighterFrame(e,e.duelHero,heroAtlas(e.duelHero),kind==='cast'?'cast':phase,0,typeof motionPoseFor==='function'?motionPoseFor(e,state):null,state);
 if(typeof drawCarryWeapon!=='function')cpuEquipment(e,kind);
}
const npcRenderer=beast;beast=function(e){if(e.duelHero)drawCPU(e);else npcRenderer(e)};
const combatDrawPowers=drawPowers;drawPowers=function(){
 combatDrawPowers();if(arenaMode!=='oasis')return;g.save();
 for(const o of duel.shots){const dir=Math.sign(o.vx);g.strokeStyle=o.color;g.shadowColor=o.color;g.shadowBlur=o.type==='arrow'?0:12;
  if(o.type==='arrow'){g.lineWidth=3;g.beginPath();g.moveTo(o.x-dir*37,o.y);g.lineTo(o.x+dir*10,o.y);g.stroke();poly([[o.x+dir*15,o.y],[o.x-dir*2,o.y-4],[o.x-dir*2,o.y+4]],'#fff1d7')}
  else ellipse(o.x,o.y,o.type==='static'?11:16,o.type==='static'?8:16,o.color)}
 for(const f of duel.effects){const q=1-f.life/f.total;g.globalAlpha=(1-q)*.8;g.strokeStyle=f.color;g.lineWidth=f.type==='sword'||f.type==='whip'?4:2;g.shadowBlur=6;g.shadowColor=f.color;g.beginPath();if(f.type==='whip'){g.moveTo(f.x,f.y);for(let i=1;i<15;i++){let u=i/14;g.lineTo(f.x+f.dir*u*f.range,f.y+Math.sin(u*10-q*7)*22)}}else g.ellipse(f.x+f.dir*f.range*.42,f.y,f.range*.48,f.range*.22,0,-1.2+q,1.1+q);g.stroke()}
 g.restore();syncDuel();
};
updateMatchOptions();

function syncBalanceLabels(){
 for(let i=0;i<abilityOrder.length;i++){
  const label=balanceMoveLabel(activeHero,i),el=$(abilityOrder[i])?.querySelector('small');
  if(label&&el&&el.textContent!==label)el.textContent=label;
 }
 const b=$('block')?.querySelector('small');if(b)b.textContent='10% REDUCTION';
}

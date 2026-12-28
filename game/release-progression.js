// 3.0.1: minimum HP per wave, pre-boss shards, strong Ammatari and Montu's Flight.
const releaseHP=[300,400,500,650,800,950,1100,1250,1400,1500];
const releaseShard={montu:{name:'Emerald Solaris Shard',color:'#65ffab'},jhaset:{name:'Olamar Static Shard',color:'#cb76ff'},heru:{name:'Olamar Strength Shard',color:'#bfa0ff'},isis:{name:'White Guardian Shard',color:'#fff2d1'}};
const releaseBossWaves=[10,15,20],releaseShadowShots=[];
let releaseProgress={baseWave:1,activeBoss:0,boostBase:0,pending:null,flightUnlocked:false,flying:false,flightRise:0,lastDefeatX:735};
function releaseHPFor(w){return releaseHP[Math.min(9,Math.max(0,w-1))]}
function releaseFlightActive(){return arenaMode==='campaign'&&activeHero==='montu'&&releaseProgress.flying}
function releaseIsCampaign(){return arenaMode==='campaign'}
function releaseSound(name,hero=activeHero){if(typeof playReleaseSound==='function')playReleaseSound(name,hero)}
function releaseEnsureHP(nextWave){
 if(!releaseIsCampaign())return;
 const old=releaseHPFor(releaseProgress.baseWave),amount=Math.max(0,releaseHPFor(nextWave)-old);
 releaseProgress.baseWave=Math.max(releaseProgress.baseWave,nextWave);
 if(amount){p.max+=amount;p.hp=Math.min(p.max,p.hp+amount)}
 // Migration and unusual checkpoints are safeguarded by the minimum.
 if(!releaseProgress.activeBoss&&p.max<releaseHPFor(nextWave)){const delta=releaseHPFor(nextWave)-p.max;p.max+=delta;p.hp=Math.min(p.max,p.hp+delta)}
}
function releaseClearBoost(){
 if(!releaseProgress.activeBoss)return;
 // Keep Tellie/armor increments earned while awakened; do not halve them.
 const bonus=Math.max(0,p.max-releaseProgress.boostBase*2);
 const next=Math.max(releaseHPFor(wave),releaseProgress.boostBase+bonus);
 p.hp=Math.max(0,Math.min(next,p.hp>0?p.hp/2:0));p.max=next;
 releaseProgress.activeBoss=releaseProgress.boostBase=0;
}
const releaseBaseDamage=moveDamage;
moveDamage=function(amount){return releaseBaseDamage(amount)*(releaseIsCampaign()&&releaseProgress.activeBoss?2:1)};
const releaseBaseEnemy=createEncounterEnemy;
function largeAmmatari(e){return !!e.heavy&&!e.boss&&!e.tailhopper&&!e.flying}
function releaseScaleLarge(e){
 if(!largeAmmatari(e)||e.releaseLarge)return e;
 const ratio=e.max>0?Math.max(0,Math.min(1,e.hp/e.max)):1;
 e.max*=1.2;
 // An old checkpoint can carry an impact setter: assign when restoring a plain copy.
 e.hp=e.max*ratio;e.damageScale*=1.2;e.releaseLarge=true;return e;
}
createEncounterEnemy=function(w,index){return releaseScaleLarge(releaseBaseEnemy(w,index))};
const releaseDefeat=enemyDefeated;
enemyDefeated=function(e){
 releaseProgress.lastDefeatX=Math.max(80,Math.min(W-80,e.x));
 releaseDefeat(e);
 if(e.boss&&releaseProgress.activeBoss===wave)releaseClearBoost();
 releaseSound('enemyDeath',e.name);
};
function releaseWaveCleared(beforeWave){
 releaseEnsureHP(wave);
 if(releaseProgress.activeBoss&&wave>releaseProgress.activeBoss)releaseClearBoost();
 const preboss=releaseBossWaves.includes(wave),flight=beforeWave===3&&activeHero==='montu'&&!releaseProgress.flightUnlocked;
 if(!preboss&&!flight){releaseProgress.flying=false;return false}
 // On the cleared field (not in the new area), a persistent pickup spawns near
 // the final defeated enemy. Even a far-side drop is reachable.
 const x=Math.max(85,Math.min(W-85,releaseProgress.lastDefeatX));
 releaseProgress.pending={kind:preboss?'boss':'flight',waveFrom:beforeWave,waveTo:wave,x,phase:'collect',time:0,awakening:0};
 // No enemies, no lingering hostile projectiles or attacks during collection.
 enemies=[];orbs=[];acidDrops=[];releaseShadowShots.length=0;heroCombat.shots=[];heroCombat.bossArrows=[];heroCombat.field=null;releaseProgress.flying=false;power.hold=null;power.halo=power.flash=0;cancelStrike(p);p.reaction=null;p.blocking=false;p.z=p.vz=p.jumps=0;
 message('COLLECT '+(preboss?releaseShard[activeHero].name.toUpperCase():'THE EMERALD FLIGHT TELLIE')+' TO CONTINUE');
 releaseSound('shardDrop');
 return true;
}
function releaseBeginTravel(){
 releaseProgress.pending=null;releaseProgress.flying=false;
 mode='journey';campaign.travel=travelRules.duration;campaign.travelStart=p.x;campaign.switched=false;campaign.transitionFade=0;
 p.face=1;p.z=p.vz=p.jumps=0;p.attack=0;keys={};resetJoystick();cancelPowerHolds();enemies=[];orbs=[];
 message('Beyond the canopy… walking to the next clearing.');
}
function releaseCollect(){
 const reward=releaseProgress.pending;if(!reward||reward.phase!=='collect')return false;
 if(reward.kind==='boss'){releaseProgress.activeBoss=reward.waveTo;releaseProgress.boostBase=p.max;p.max*=2;p.hp=p.max;power.energy=100}
 else{releaseProgress.flightUnlocked=true;power.energy=100}
 reward.phase='awaken';reward.awakening=1.35;p.face=1;p.z=p.vz=0;p.jumps=0;p.blocking=false;keys={};resetJoystick();
 releaseSound('shardPickup');spark(p.x,H*.78-100,releaseShard[activeHero].color,44);
 message(reward.kind==='boss'?'GUARDIAN AWAKENING · 2× HEALTH & ATTACK POWER':'FLIGHT UNLOCKED · TRIPLE JUMP');saveProgress();return true;
}
function releasePendingStep(dt){
 const r=releaseProgress.pending;if(!r)return;
 r.time+=dt;barrierCooldown=Math.max(0,barrierCooldown-dt);raisedBarrier=null;p.hit=0;
 if(r.phase==='collect'){
  p.vz-=1500*dt;p.z+=p.vz*dt;if(p.z<=0)p.z=p.vz=p.jumps=0;
  movePlayerGround(dt,false);
  if(Math.abs(p.x-r.x)<46&&p.z<115)releaseCollect();
 }else if((r.awakening-=dt)<=0){releaseBeginTravel();saveProgress()}
 sync();syncPowers();syncCampaign();sync201();
}
const releaseOldLocation=gebkhaLocation;
gebkhaLocation=function(w=wave,travel=mode==='journey'){
 return releaseProgress.pending&&w===wave?(releaseProgress.pending.waveFrom-1)%expansionNames.length:releaseOldLocation(w,travel)
};
travelRules.duration=1.8;travelRules.arrival=.85;
const releaseOldWaveMusic=updateWaveMusic;
updateWaveMusic=function(){if(!releaseProgress.pending&&mode!=='journey')releaseOldWaveMusic()};
const releaseOldSyncMusic=syncMusic;
syncMusic=function(){if(mode==='journey'&&!musicMuted&&!document.hidden){music.play()?.catch?.(()=>{})}else releaseOldSyncMusic()};
const releaseOldCanFight=canFight;
canFight=function(f=p){return !(f===p&&releaseProgress.pending)&&releaseOldCanFight(f)};
const releaseJump=jump;
jump=function(){
 if(mode!=='play'||releaseProgress.pending?.phase==='awaken')return;
 if(activeHero==='montu'&&releaseIsCampaign()&&releaseProgress.flightUnlocked&&!releaseProgress.pending&&!p.blocking&&!movementLocked(p)&&!power.hold&&!power.halo){
  if(releaseFlightActive()){releaseProgress.flightRise=.35;return}
  if((p.jumps||0)>=2&&p.z>0){releaseProgress.flying=true;releaseProgress.flightRise=.38;p.vz=0;p.flip=0;p.flipping=false;p.jumps=3;p.z=Math.max(p.z,155);cancelStrike(p);p.face=1;releaseSound('flight');message('FLIGHT · UP/A TO RISE · DOWN TO LAND · X/Y LUMEN SHOTS');return}
 }
 releaseJump();
};
function updateMontuFlight(dt){
 const top=Math.max(160,H*.78-220),up=keys.arrowup||keys.padup||releaseProgress.flightRise>0,down=keys.arrowdown||keys.paddown;
 releaseProgress.flightRise=Math.max(0,releaseProgress.flightRise-dt);
 const desired=down?-280:up?220:0;p.vz+=(desired-p.vz)*Math.min(1,dt*9);
 p.z=Math.max(0,Math.min(top,p.z+p.vz*dt));p.flip=0;p.flipping=false;p.jumps=3;
 if(down&&p.z<16){p.z=p.vz=p.jumps=0;releaseProgress.flying=false;message('MONTU · GROUNDED')}
}
function releaseFireRain(charge){
 if(mode!=='play'||!releaseFlightActive()||p.shot>0)return;
 charge=Math.max(0,Math.min(1,charge));const x=p.x+p.face*34,y=H*.78-p.z-100;
 const target=enemies.filter(e=>e.hp>0&&Math.abs(e.x-p.x)<470).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
 const endX=target?target.x:Math.max(50,Math.min(W-50,p.x+p.face*150)),endY=H*.78-(target?.z||0)-70;
 const flightTime=Math.max(.15,Math.min(.75,Math.max(90,endY-y)/630)),vx=(endX-x)/flightTime,vy=Math.max(120,(endY-y)/flightTime);
 orbs.push({x,y,vx:Math.abs(vx)<5?p.face*5:vx,vy,life:Math.max(.23,(H*.78-y)/vy+.10),damage:balanceCharge('montu','orb','chargedOrb',charge),r:10+charge*24,pierce:charge>=1,crescendo:charge>=1,hero:'montu',hits:charge>=1?new Set():null,rain:true});
 p.shot=.20;releaseSound('power','montu');spark(x,y,'#a9ffd3',8);
}
const releaseOldShoot=shoot,releaseOldOrbRelease=releaseOrb;
shoot=function(){if(releaseFlightActive())releaseFireRain(0);else releaseOldShoot()};
releaseOrb=function(cancel=false){if(!releaseFlightActive())return releaseOldOrbRelease(cancel);if(!orbHold)return;const q=orbCharge/2;orbHold=false;orbCharge=0;$('orb').classList.remove('held');if(!cancel)releaseFireRain(q)};
function releaseNoAirAction(fn){return function(...args){if(releaseFlightActive()||releaseProgress.pending)return;return fn(...args)}}
staff=releaseNoAirAction(staff);quickPunch=releaseNoAirAction(quickPunch);burst=releaseNoAirAction(burst);castHalo=releaseNoAirAction(castHalo);castPerfect=releaseNoAirAction(castPerfect);flashStep=releaseNoAirAction(flashStep);tapPower=releaseNoAirAction(tapPower);trueLight=releaseNoAirAction(trueLight);beginLumenRecharge=releaseNoAirAction(beginLumenRecharge);groundSlam=releaseNoAirAction(groundSlam);raiseGuardianBarrier=releaseNoAirAction(raiseGuardianBarrier);actionKeys.e=raiseGuardianBarrier;
if($('wardBarrier'))$('wardBarrier').onclick=()=>raiseGuardianBarrier();
// Keyboard, controller and touch buttons use these same wrapped verbs.
const releaseOldGuard=tickGuard;
tickGuard=function(f,held,dt){return releaseOldGuard(f,f===p&&(releaseFlightActive()||releaseProgress.pending)?false:held,dt)};
const releaseDamageReaction=applyReaction;
applyReaction=function(f,...args){if(f===p&&releaseFlightActive()&&args[0]>0){releaseProgress.flying=false;releaseProgress.flightRise=0;update201.slam=false}return releaseDamageReaction(f,...args)};
// Strong Ammatari cast two distinct shadow projectiles on alternating cooldowns.
function releaseShadowCast(e,kind){
 const big=kind==='sphere',x=e.x+(e.x<p.x?35:-35),y=H*.78-(e.z||0)-(e.quadruped?66:115),dx=p.x-x,dy=H*.78-p.z-85-y,len=Math.hypot(dx,dy)||1,speed=big?205:595;
 releaseShadowShots.push({kind,x,y,vx:dx/len*speed,vy:dy/len*speed,r:big?27:9,life:big?5.2:2.8,damage:(big?75:35)*waveStrength(wave),startX:x});
 releaseSound(big?'shadowSphere':'shadowBolt');e.shadowTimer=big?4.2:3.3;
}
const releaseUpdateEnemy=updateEnemy;
updateEnemy=function(e,dt){
 if(!largeAmmatari(e)||e.hp<=0)return releaseUpdateEnemy(e,dt);
 e.shadowTimer=Math.max(0,(e.shadowTimer??(1.4+Math.abs(e.seed||0)%2.6))-dt);
 if(e.shadowCast&&(e.stun>0||movementLocked(e))){e.shadowCast=null;e.shadowTimer=2;e.attackPose=0;e.telegraph=0}
 if(e.shadowCast){
  const cast=e.shadowCast;cast.time+=dt;e.moving=false;e.running=false;e.attackPose=.35+.55*Math.min(1,cast.time/cast.wind);e.telegraph=Math.max(0,cast.wind-cast.time);
  if(!cast.fired&&cast.time>=cast.wind){releaseShadowCast(e,cast.kind);cast.fired=true}
  if(cast.time>=cast.wind+.22){e.shadowCast=null;e.attackPose=e.telegraph=0}
  return;
 }
 const dist=Math.abs(p.x-e.x);
 if(!e.shadowTimer&&e.attackTime==null&&e.stun<=0&&!movementLocked(e)&&e.x>35&&e.x<W-35&&dist>130&&dist<690&&releaseShadowShots.length<18){
  const kind=e.nextShadow==='bolt'?'bolt':'sphere';e.nextShadow=kind==='sphere'?'bolt':'sphere';e.shadowCast={kind,time:0,wind:kind==='sphere'?.72:.31,fired:false};e.moving=false;releaseSound('enemyGrowl','large');return
 }
 releaseUpdateEnemy(e,dt);
};
function updateReleaseShadow(dt){
 for(let i=releaseShadowShots.length-1;i>=0;i--){
  const o=releaseShadowShots[i],x=o.x,y=o.y;o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;
  const floor=H*.78-p.z,hit=segmentContact(x,y,o.x,o.y,p.x-42-o.r,floor-200-o.r,p.x+42+o.r,floor+o.r)!==null;
  if(hit&&o.life>0){const source=combatSource;combatSource=x;try{damageMontu(o.damage)}finally{combatSource=source}spark(o.x,o.y,'#a36bc9',9);o.life=0}
  if(o.life<=0||o.x<-90||o.x>W+90||o.y>H+100||o.y<-120)releaseShadowShots.splice(i,1);
 }
}
const releasePreStep=step;
step=function(dt){
 if(mode==='play'&&releaseProgress.pending){releasePendingStep(dt);return}
 const oldWave=wave,oldMode=mode;
 if(mode==='play'&&releaseIsCampaign())updateReleaseShadow(dt);
 releasePreStep(dt);
 if(oldMode==='play'&&(mode==='revive'||mode==='over')){releaseProgress.flying=false;releaseClearBoost();releaseShadowShots.length=0;saveProgress()}
 if(mode!=='play'&&mode!=='pause')releaseShadowShots.length=0;
 if(oldWave!==wave&&releaseIsCampaign())releaseEnsureHP(wave);
};
const releaseStart=start;start=function(){
 const running=mode==='ready'||mode==='over';if(running){releaseProgress={baseWave:1,activeBoss:0,boostBase:0,pending:null,flightUnlocked:false,flying:false,flightRise:0,lastDefeatX:735};releaseShadowShots.length=0}
 releaseStart();
};$('start').onclick=()=>start();
const releaseCheckpoint=makeCheckpoint;
makeCheckpoint=function(){
 const cp=releaseCheckpoint();cp.rulesVersion=9;cp.release301={...releaseProgress,pending:releaseProgress.pending?{...releaseProgress.pending}:null};
 if(releaseProgress.pending){cp.campaign.region=releaseProgress.pending.waveFrom-1;cp.player.z=cp.player.vz=0}
 return cp;
};
const releaseRestore=restoreCheckpoint;
restoreCheckpoint=function(cp){
 const old=releaseProgress;
 releaseProgress={baseWave:1,activeBoss:0,boostBase:0,pending:null,flightUnlocked:false,flying:false,flightRise:0,lastDefeatX:735,...cp?.release301};
 releaseShadowShots.length=0;const ok=releaseRestore(cp);
 if(!ok){releaseProgress=old;return false}
 if(!cp.release301){releaseProgress.baseWave=wave;releaseEnsureHP(wave);releaseProgress.flightUnlocked=activeHero==='montu'&&wave>=4}
 if(cp.rulesVersion<9)for(const e of enemies)releaseScaleLarge(e);
 if(releaseProgress.pending){campaign.region=releaseProgress.pending.waveFrom-1;p.z=p.vz=0;enemies=[]}
 if(activeHero!=='montu')releaseProgress.flying=false;
 sync();return true;
};
const releasePlayerRender=montu;
montu=function(){
 if(!releaseFlightActive()||!releaseFlightArt.complete||!releaseFlightArt.naturalWidth)return releasePlayerRender();
 const height=212,y=H*.78-p.z,w=height*releaseFlightArt.naturalWidth/(releaseFlightArt.naturalHeight||releaseFlightArt.naturalWidth),bob=Math.sin(t*4)*3;
 contactShadow(p,true);g.save();g.translate(p.x,y+bob);g.shadowColor='#48ffa3';g.shadowBlur=12+4*Math.sin(t*5);// Keep his face and legs vertical while gently flexing the outer cloak fabric.
 const iw=releaseFlightArt.naturalWidth,ih=releaseFlightArt.naturalHeight;
 const top=.47,left=.26,right=.74,bottom=.84;
 g.drawImage(releaseFlightArt,0,0,iw,ih*top,-w*.5,-height,w,height*top);
 g.drawImage(releaseFlightArt,iw*left,ih*top,iw*(right-left),ih*(1-top),w*(left-.5),height*(top-1),w*(right-left),height*(1-top));
 for(const [a,b,side] of [[0,left,-1],[right,1,1]]){
  const bands=8;
  for(let i=0;i<bands;i++){
   const y0=top+(bottom-top)*i/bands,y1=top+(bottom-top)*(i+1)/bands;
   const q=Math.sin(Math.PI*(i+.5)/bands),flutter=side*q*(2.5+2.8*Math.sin(t*5+i*.64+side));
   g.drawImage(releaseFlightArt,iw*a,ih*y0,iw*(b-a),ih*(y1-y0),w*(a-.5)+flutter,height*(y0-1),w*(b-a),height*(y1-y0)+.6);
  }
  g.drawImage(releaseFlightArt,iw*a,ih*bottom,iw*(b-a),ih*(1-bottom),w*(a-.5),height*(bottom-1),w*(b-a),height*(1-bottom));
 }

 g.shadowBlur=0;g.strokeStyle='#80ffb99c';g.lineWidth=1.7;for(let j=0;j<3;j++){g.beginPath();g.ellipse(0,-57-j*48,95+Math.sin(t*3+j)*10,15,0,0,Math.PI*2);g.stroke()}
 if(orbHold){const r=11+orbCharge*9;for(const side of [-1,1]){const xx=side*w*.32;g.shadowColor='#6bffa0';g.shadowBlur=12;ellipse(xx,-121,r,r,'#bcffdb');ring(xx,-121,r+5,r+5,'#72ffa6',2)}}
 g.restore()
};
function drawReleaseShard(){
 const r=releaseProgress.pending;if(!r)return;
 const col=releaseShard[activeHero].color,y=H*.78-75+Math.sin(t*4)*6;
 g.save();g.textAlign='center';
 if(r.phase==='collect'){g.shadowColor=col;g.shadowBlur=18;g.fillStyle=col;poly([[r.x,y-26],[r.x+15,y],[r.x,y+30],[r.x-15,y]],col,'#fffbe5');poly([[r.x,y-26],[r.x+15,y],[r.x,y+3]],'#ffffffc8');g.shadowBlur=0;
  g.font='bold 14px Arial';g.fillStyle='#f6ffd9';g.fillText(r.kind==='boss'?releaseShard[activeHero].name:'EMERALD FLIGHT TELLIE',r.x,y-45);g.font='12px Arial';g.fillText('COLLECT TO CONTINUE',r.x,y-32)
 }else{const q=1-r.awakening/1.35;g.shadowColor=col;g.shadowBlur=20;for(let i=0;i<6;i++)ring(p.x,H*.78-100,45+q*135+i*8,110+i*12,col,Math.max(1,3*(1-q)));g.shadowBlur=0;g.globalAlpha=Math.sin(q*Math.PI)*.23;g.fillStyle=col;g.fillRect(0,0,W,H)}
 g.restore()
}
const releaseDrawPowers=drawPowers;
drawPowers=function(){
 releaseDrawPowers();g.save();
 for(const o of releaseShadowShots){const big=o.kind==='sphere',dir=Math.sign(o.vx)||1;for(let k=4;k>0;k--){g.globalAlpha=.07*k;ellipse(o.x-o.vx*.025*k,o.y-o.vy*.025*k,o.r*(1-k*.095),o.r*(1-k*.1),'#392343')}g.globalAlpha=1;g.shadowColor=big?'#a77acf':'#8255d9';g.shadowBlur=big?12:6;ellipse(o.x,o.y,o.r,o.r,'#09030e');ring(o.x,o.y,o.r+1,o.r+1,big?'#c59bdb':'#dfc4ff',big?3:2);g.shadowBlur=0}
 for(const e of enemies)if(e.shadowCast&&!e.shadowCast.fired){const q=Math.min(1,e.shadowCast.time/e.shadowCast.wind),x=e.x+(e.x<p.x?35:-35),y=H*.78-(e.z||0)-(e.quadruped?66:115);g.shadowColor='#ad72da';g.shadowBlur=8;ellipse(x,y,4+q*16,4+q*16,'#10061a');ring(x,y,7+q*19,7+q*19,'#c699e8',2)}
 if(releaseProgress.activeBoss&&releaseIsCampaign()){const col=releaseShard[activeHero].color,y=H*.78-p.z-93;g.shadowColor=col;g.shadowBlur=12;g.globalAlpha=.42+.16*Math.sin(t*5);ring(p.x,y,66,105,col,3);g.globalAlpha=1;g.shadowBlur=0}
 g.restore();drawReleaseShard();
};
let releaseNoticeKey='';
function syncRelease(){
 const n=$('releaseNotice'),flying=releaseFlightActive(),r=releaseProgress.pending;
 const notice=r?(r.phase==='collect'?'COLLECT '+(r.kind==='boss'?releaseShard[activeHero].name.toUpperCase():'FLIGHT TELLIE')+' BEFORE CONTINUING':r.kind==='boss'?'GUARDIAN AWAKENING · 2× POWER':'FLIGHT UNLOCKED · TRIPLE JUMP'):releaseProgress.activeBoss?'AWAKENED · 2× HP & ATTACK':flying?'FLIGHT · DOWN TO LAND · CHARGED SHOTS':releaseProgress.flightUnlocked&&activeHero==='montu'&&releaseIsCampaign()?'FLIGHT READY · TRIPLE JUMP':'';
 const key=notice+'|'+mode+'|'+flying;
 if(key===releaseNoticeKey)return;releaseNoticeKey=key;
 if(n){n.hidden=!notice||!['play','journey'].includes(mode);n.textContent=notice}
 $('gameStage').classList.toggle('flight-live',flying);
}
const releaseSync=sync;sync=function(){releaseSync();syncRelease()};
syncRelease();

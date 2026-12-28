// Original non-musical combat SFX. Music remains the existing soundtrack.
const releaseSoundFiles={
 montuAttack:'montu-attack',montuHurt:'montu-hurt',montuDeath:'montu-death',
 jhasetAttack:'jhaset-attack',jhasetHurt:'jhaset-hurt',jhasetDeath:'jhaset-death',
 heruAttack:'heru-attack',heruHurt:'heru-hurt',heruDeath:'heru-death',
 isisAttack:'isis-attack',isisHurt:'isis-hurt',isisDeath:'isis-death',
 ammatari:'ammatari-growl',large:'large-growl',moora:'moora-hiss',boora:'boora-growl',pygon:'pygon-roar',enemyDeath:'enemy-death',
 shadowSphere:'shadow-sphere',shadowBolt:'shadow-bolt',
 montuWeapon:'staff',jhasetWeapon:'whip',heruWeapon:'sword',isisWeapon:'martial-bow',
 montuPower:'emerald-blast',jhasetPower:'static-blast',heruPower:'strength-blast',isisPower:'gold-arrow',
 shield:'shield',barrier:'barrier',shardPickup:'shard',shardDrop:'shard',impact:'impact',recharge:'recharge',flight:'emerald-blast',tellie:'shard'
};
let releaseSfxVolume=.65,releaseSfxMuted=false,releaseAudioReady=false;
try{const volume=localStorage.getItem('sunbornSfxVolume');if(volume!==null&&Number.isFinite(+volume))releaseSfxVolume=Math.max(0,Math.min(1,+volume));releaseSfxMuted=localStorage.getItem('sunbornSfxMuted')==='true'}catch{}
const releaseAudioPools=new Map(),releaseAudioThrottle=new Map();
function releaseSaveSfx(){try{localStorage.setItem('sunbornSfxVolume',String(releaseSfxVolume));localStorage.setItem('sunbornSfxMuted',String(releaseSfxMuted))}catch{}}
function syncReleaseSfx(){
 const vol=$('sfxVolume'),toggle=$('sfxToggle');if(vol)vol.value=String(Math.round(releaseSfxVolume*100));if(toggle){toggle.textContent=releaseSfxMuted?'SFX OFF':'SFX ON';toggle.setAttribute('aria-pressed',String(!releaseSfxMuted))}
 for(const pool of releaseAudioPools.values())for(const a of pool){a.volume=releaseSfxVolume;if(releaseSfxMuted){a.pause();a.currentTime=0}}
}
if($('sfxVolume'))$('sfxVolume').oninput=()=>{releaseSfxVolume=Math.max(0,Math.min(1,(+$('sfxVolume').value||0)/100));releaseSaveSfx();syncReleaseSfx()};
if($('sfxToggle'))$('sfxToggle').onclick=()=>{releaseSfxMuted=!releaseSfxMuted;releaseSaveSfx();syncReleaseSfx()};
function prepareReleaseAudio(){releaseAudioReady=true}
window.addEventListener('pointerdown',prepareReleaseAudio,{passive:true});window.addEventListener('keydown',prepareReleaseAudio,{passive:true});
function releaseSoundKey(name,hero){
 if(['attack','hurt','death','weapon','power'].includes(name))return (playableHeroes.includes(hero)?hero:'montu')+name[0].toUpperCase()+name.slice(1);
 if(name==='enemyGrowl'){
  const n=String(hero).toLowerCase();return ['moora','boora','pygon','large'].includes(n)?n:'ammatari';
 }
 return name;
}
function playReleaseSound(name,hero=activeHero){
 if(releaseSfxMuted||releaseSfxVolume<=0||typeof Audio==='undefined'||document.hidden||mode==='pause')return false;
 const id=releaseSoundKey(name,hero),file=releaseSoundFiles[id];if(!file)return false;
 // Cap simultaneous effects and throttle retriggered actions, especially multi-hit moves.
 const since=performance.now()/1000,interval=name==='enemyGrowl'?.5:name==='impact'?.10:name==='attack'?.20:.12;
 if(since-(releaseAudioThrottle.get(id)??-100)<interval)return false;releaseAudioThrottle.set(id,since);
 try{
  let pool=releaseAudioPools.get(id);if(!pool){pool=[];releaseAudioPools.set(id,pool)}
  let active=0;for(const a of releaseAudioPools.values())active+=a.filter(v=>!v.paused&&!v.ended).length;
  if(active>=14)return false;
  let a=pool.find(v=>v.paused||v.ended);
  if(!a){if(pool.length>=2)return false;a=new Audio('assets/sfx/'+file+'.mp3');a.preload='auto';pool.push(a)}
  a.volume=Math.max(0,Math.min(1,releaseSfxVolume*(name==='enemyGrowl'?.70:name==='impact'?.6:1)));a.currentTime=0;
  const playback=a.play();playback?.catch?.(()=>{});return true
 }catch{return false}
}
const sfxReaction=applyReaction;
applyReaction=function(f,damage,source,blocked=false,broken=false){
 const result=sfxReaction(f,damage,source,blocked,broken);
 if(damage>0){if(f===p||f.duelHero){const id=f===p?activeHero:f.duelHero;playReleaseSound(f.hp<=0?'death':blocked?'shield':'hurt',id)}else playReleaseSound('impact')}
 return result;
};
const sfxMakeStrike=makeStrike;
makeStrike=function(f,key,impact,duration,kind,ops=[]){
 sfxMakeStrike(f,key,impact,duration,kind,ops);
 if(f===p||f.duelHero){const id=f===p?activeHero:f.duelHero;playReleaseSound('attack',id);playReleaseSound(kind==='cast'?'power':'weapon',id)}
};
const sfxGuard=tickGuard;
tickGuard=function(f,held,dt){const old=f.blocking;sfxGuard(f,held,dt);if(!old&&f.blocking&&(f===p||f.duelHero))playReleaseSound('shield')};
const sfxEnemyUpdate=updateEnemy;
updateEnemy=function(e,dt){
 const old=e.attackTime,form=e.wolfForm;sfxEnemyUpdate(e,dt);
 if((old==null&&e.attackTime!==null&&e.attackTime!==undefined)||(e.wolfForm&&!form))playReleaseSound('enemyGrowl',e.boss?e.name:largeAmmatari(e)?'large':e.name);
};
const sfxEnemyCreate=createEncounterEnemy;
createEncounterEnemy=function(...args){const e=sfxEnemyCreate(...args);if(e.boss)playReleaseSound('enemyGrowl',e.name);return e};
const sfxOrbRelease=releaseOrb;
releaseOrb=function(cancel=false){const n=orbs.length+heroCombat.shots.length,held=orbHold;sfxOrbRelease(cancel);if(held&&!cancel&&orbs.length+heroCombat.shots.length>n){playReleaseSound('attack');playReleaseSound('power')}};
const sfxShoot=shoot;
shoot=function(){const n=orbs.length+heroCombat.shots.length;sfxShoot();if(orbs.length+heroCombat.shots.length>n)playReleaseSound('power')};
const sfxMastery=startMastery;
startMastery=function(f,key){const old=f.strikePlan,result=sfxMastery(f,key);if(result||f.strikePlan!==old){playReleaseSound('power',f===p?activeHero:f.duelHero)}return result};
function sfxAction(fn,name='power'){
 return function(...args){
  const before=[p.attack,p.castUntil,p.punchUntil,p.cool,p.strikePlan,p.hp,p.z,power.hold,power.haloCooldown,power.storm,power.flash,power.energy,heroCombat.dash,heroCombat.guard,heroCombat.volley,heroCombat.field,Object.values(heroCombat.cooldowns).join(','),Object.values(update201.cooldowns).join(',')];
  const result=fn(...args);
  const after=[p.attack,p.castUntil,p.punchUntil,p.cool,p.strikePlan,p.hp,p.z,power.hold,power.haloCooldown,power.storm,power.flash,power.energy,heroCombat.dash,heroCombat.guard,heroCombat.volley,heroCombat.field,Object.values(heroCombat.cooldowns).join(','),Object.values(update201.cooldowns).join(',')];
  if(before.some((v,i)=>after[i]!==v)){playReleaseSound('attack');playReleaseSound(name)}
  return result;
 };
}
staff=sfxAction(staff,'weapon');quickPunch=sfxAction(quickPunch,'weapon');burst=sfxAction(burst);castHalo=sfxAction(castHalo);castPerfect=sfxAction(castPerfect);trueLight=sfxAction(trueLight);flashStep=sfxAction(flashStep);tapPower=sfxAction(tapPower,'recharge');beginLumenRecharge=sfxAction(beginLumenRecharge,'recharge');
const sfxBarrier=raiseGuardianBarrier;
raiseGuardianBarrier=function(){const ok=sfxBarrier();if(ok)playReleaseSound('barrier');return ok};actionKeys.e=raiseGuardianBarrier;$('wardBarrier').onclick=()=>raiseGuardianBarrier();
const sfxTellies=updateTellies;updateTellies=function(dt){const hp=p.max;sfxTellies(dt);if(p.max>hp)playReleaseSound('tellie')};
function stopReleaseAudio(){for(const pool of releaseAudioPools.values())for(const a of pool){try{a.pause();a.currentTime=0}catch{}}}
const sfxPause=pause;pause=function(){sfxPause();if(mode==='pause')stopReleaseAudio()};$('pause').onclick=()=>pause();
window.addEventListener('blur',stopReleaseAudio);
syncReleaseSfx();

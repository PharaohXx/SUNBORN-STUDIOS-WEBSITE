// SUNBORN SAGAS 3.0.1. Stable graphics profiles, dedicated artwork and light-weight enemies.
const releaseProfiles=Object.freeze({
 low:{mobile:750000,desktop:2100000,dpr:1,particles:74,fx:0.4},
 medium:{mobile:1600000,desktop:4200000,dpr:1.5,particles:150,fx:0.7},
 high:{mobile:3400000,desktop:8400000,dpr:2,particles:250,fx:1},
 ultra:{mobile:6300000,desktop:12500000,dpr:3,particles:360,fx:1}
});
const releaseMobile=matchMedia('(pointer: coarse), (hover: none) and (max-width: 1200px)').matches;
let releaseQuality='auto',releaseFXBudget=1,releaseLastPaint=-1,releaseFps=60,releaseFrames=0,releaseSeconds=0,releaseFastWindows=0;
try{const saved=localStorage.getItem('sunbornGraphicsQuality');if(saved==='auto'||releaseProfiles[saved])releaseQuality=saved}catch{}
function releaseGraphicsProfile(){return releaseProfiles[releaseQuality==='auto'?(releaseMobile?'medium':'high'):releaseQuality]}
function releaseParticleBudget(){return Math.max(45,Math.floor(releaseGraphicsProfile().particles*releaseFXBudget))}
function setReleaseQuality(value){
 if(value!=='auto'&&!releaseProfiles[value])return false;
 releaseQuality=value;releaseFXBudget=1;renderQuality=1;releaseFrames=releaseSeconds=releaseFastWindows=0;
 const select=$('graphicsQuality');if(select)select.value=value;
 try{localStorage.setItem('sunbornGraphicsQuality',value)}catch{}
 resize();return true;
}
const releaseQualitySelect=$('graphicsQuality');if(releaseQualitySelect){releaseQualitySelect.value=releaseQuality;releaseQualitySelect.onchange=()=>setReleaseQuality(releaseQualitySelect.value)}
function releaseSkipFrame(now){
 const gap=['ready','pause','over'].includes(mode)?95:releaseQuality==='low'?30:0;
 if(gap&&now-releaseLastPaint<gap&&now>=releaseLastPaint)return true;
 releaseLastPaint=now;return false;
}
// Monitor display-frame cadence, including frames deliberately skipped by the Low profile.
// Only Auto adapts canvas resolution; explicit user selections remain stable.
trackVisualPerformance=function(dt){
 if(!['play','journey'].includes(mode)||dt<=0||dt>.25){releaseSeconds=releaseFrames=releaseFastWindows=0;return}
 releaseFrames++;releaseSeconds+=dt;if(releaseSeconds<3)return;
 releaseFps=releaseFrames/releaseSeconds;releaseFrames=releaseSeconds=0;
 const old=renderQuality;
 if(releaseFps<42){
  releaseFXBudget=Math.max(.36,releaseFXBudget*.82);releaseFastWindows=0;
  if(releaseQuality==='auto')renderQuality=Math.max(.62,renderQuality*.86);
 }else if(releaseFps>55){
  if(++releaseFastWindows>=3){releaseFXBudget=Math.min(1,releaseFXBudget+.12);if(releaseQuality==='auto')renderQuality=Math.min(1,renderQuality+.08);releaseFastWindows=0}
 }else releaseFastWindows=0;
 if(Math.abs(old-renderQuality)>.01)resize();
};
const releaseEnemyArt=new Image();releaseEnemyArt.src='assets/ammatari-combat.webp';
const releaseEnemyInfo={"width":1247,"frames":[[[14,38,256,262,128,261],[320,61,284,233,142,232],[623,59,312,234,156,233],[935,78,310,219,155,218]],[[15,387,276,167,138,166],[317,394,291,152,145,151],[624,389,311,167,155,166],[935,400,306,148,153,147]],[[30,646,229,299,114,298],[341,672,242,223,121,222],[658,632,277,265,138,264],[935,673,296,224,148,223]],[[10,945,301,286,150,285],[311,1003,312,192,156,191],[623,1019,312,203,156,202],[935,991,303,232,151,231]]]};
const releaseFlightArt=new Image();releaseFlightArt.src='assets/montu-flight.webp';
// Request decode while the menu displays. The old renderer remains a fallback if an asset fails.
const releasePortraitArt=new Image();releasePortraitArt.src='assets/guardian-portraits.webp';
for(const img of [...expeditionImages,oasisImage,releaseEnemyArt,releaseFlightArt,releasePortraitArt]){
 if(typeof img.decode==='function')img.decode().catch(()=>{});
}
const releaseOldBeast=beast;
function releaseEnemyFrame(e){
 const row=e.flying?3:e.tailhopper?2:e.quadruped?1:0;
 const stride=typeof motionSample==='function'?motionSample(e):{distance:e.phase*18};
 const attacking=e.shadowCast||e.attackTime!=null||e.flightStage==='dive',hit=(e.attackPose||0)>.2||e.shadowCast||e.flightStage==='dive';
 const index=attacking&&hit?3:e.flying?Math.floor((e.phase||0)*.6)%3:e.moving||e.tailhopper&&e.z>4?1+Math.floor(stride.distance/21)%2:0;
 return {row,frame:releaseEnemyInfo.frames[row][Math.max(0,index)]};
}
function drawReleaseEnemy(e){
 if(!releaseEnemyArt.complete||!releaseEnemyArt.naturalWidth||e.boss||e.duelHero)return false;
 if(e.x<-180||e.x>W+180)return true;
 const {row,frame}=releaseEnemyFrame(e),[sx,sy,sw,sh,ax,ay]=frame,r=releaseEnemyArt.naturalWidth/releaseEnemyInfo.width;
 // One common scale per species, so crouch/run/attack art never pops in size.
 const scale=[.69,.65,.53,.60][row]*(e.heavy?1.20:1)*(e.lesser?1.26:1);
 const y=H*.78-(e.z||0)-(e.reaction?.lift||0),dir=e.attackTime!=null?(e.attackDir||1):(e.x>p.x?-1:1),phase=e.reaction?.phase;
 contactShadow(e,false);
 g.save();g.translate(e.x,y);g.scale(dir,1);
 if(phase)g.rotate(phase==='down'?-1.43:phase==='air'?-.38:phase==='rise'?-.18:-.09);
 if(e.flash>0){g.shadowColor='#f6d9ff';g.shadowBlur=6}
 g.drawImage(releaseEnemyArt,sx*r,sy*r,sw*r,sh*r,-ax*scale,-ay*scale,sw*scale,sh*scale);g.restore();
 const bh=[178,112,161,172][row]*(e.heavy?1.2:1)*(e.lesser?1.26:1),barY=Math.max(16,y-bh-12);
 g.fillStyle='#09100edd';g.fillRect(e.x-31,barY,62,5);g.fillStyle=e.heavy?'#e5ae69':'#a9d7a6';g.fillRect(e.x-30,barY+1,60*Math.max(0,e.hp/e.max),3);
 if(e.telegraph>0||e.shadowCast){g.save();g.strokeStyle=e.shadowCast?'#ddb1ff':'#efd68d';g.lineWidth=2;g.beginPath();g.ellipse(e.x,H*.78,42,8,0,0,Math.PI*2);g.stroke();g.restore()}
 return true;
}
beast=function(e){if(!drawReleaseEnemy(e))releaseOldBeast(e)};
// Keep the glow, but don't repeat the same expensive DOM mutations every tick.
let lastReleaseGuardKey='',lastReleaseWardKey='',lastReleaseStageKey='';
const releaseOldGuardSync=syncGuardUI;
syncGuardUI=function(){const key=[activeHero,Math.round(p.guard??100),!!p.blocking,!!p.guardBreak].join(':');if(key===lastReleaseGuardKey)return;lastReleaseGuardKey=key;releaseOldGuardSync()};
const releaseOldWardSync=syncBarrierButton;
syncBarrierButton=function(){const key=[activeHero,Math.ceil(barrierCooldown),power.energy>=barrierRules.cost,!!raisedBarrier].join(':');if(key===lastReleaseWardKey)return;lastReleaseWardKey=key;releaseOldWardSync()};
const releaseOldStageSync=updateStageMenu;
updateStageMenu=function(){if(mode===lastReleaseStageKey)return;lastReleaseStageKey=mode;releaseOldStageSync()};
resize();

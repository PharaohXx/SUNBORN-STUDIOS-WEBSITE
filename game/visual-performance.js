// Display-only interpolation, native-pixel rendering and adaptive performance.
// Fixed 60 Hz simulation, contact tests and all cooldowns remain unchanged.
let visualPrevious=new WeakMap(),visualCurrentTime=-1,visualAlpha=1;
function visualObjects(){
 return [p,...enemies,...orbs,...heroCombat.shots,...heroCombat.bossArrows,...duel.shots,...acidDrops,...update201.fruits,...(campaign.fruit?[campaign.fruit]:[])];
}
function captureVisualTick(){
 visualPrevious=new WeakMap();visualCurrentTime=t+1/60;
 for(const o of visualObjects())if(o&&Number.isFinite(o.x)){
  visualPrevious.set(o,{x:o.x,y:o.y,z:o.z,phase:o.phase,attackPose:o.attackPose,attackTime:o.attackTime});
 }
}
function beginVisualFrame(fraction){
 // Never interpolate a paused/menu frame, a new object, or a teleport.
 if(!['play','journey','revive'].includes(mode)||Math.abs(t-visualCurrentTime)>.001){visualAlpha=1;return ()=>{}}
 visualAlpha=Math.max(0,Math.min(1,fraction));const changes=[];
 for(const o of visualObjects()){
  const prev=visualPrevious.get(o);if(!prev||Math.abs(o.x-prev.x)>100||Math.abs((o.z||0)-(prev.z||0))>70)continue;
  for(const k of ['x','y','z','phase','attackPose','attackTime']){
   if(!Number.isFinite(o[k])||!Number.isFinite(prev[k]))continue;
   const old=o[k],delta=old-prev[k];
   if((k==='y'&&Math.abs(delta)>100)||(k==='phase'&&Math.abs(delta)>1)||(k==='attackTime'&&Math.abs(delta)>.1))continue;
   changes.push([o,k,old]);o[k]=prev[k]+delta*visualAlpha;
  }
 }
 // No interpolated coordinate can escape the render pass.
 return ()=>{for(let i=changes.length-1;i>=0;i--){const [o,k,v]=changes[i];o[k]=v}};
}
function shiftPresentationCoordinates(dy){
 // Absolute projectile / pickup / effect coordinates follow the floor on resize.
 const absolute=[...orbs,...heroCombat.shots,...heroCombat.bossArrows,...duel.shots,...acidDrops,...deathClouds,...particles,...update201.fruits,...heroCombat.fx,...duel.effects,...power.beams,...power.trail,...masteryEffects,...crescendoBursts];
 if(campaign.fruit)absolute.push(campaign.fruit);
 for(const o of new Set(absolute))if(o&&Number.isFinite(o.y))o.y+=dy;
 for(const [o,prop] of [[power,'sunY'],[power,'stormY'],[campaign,'trueY']])if(Number.isFinite(o[prop]))o[prop]+=dy;
 visualPrevious=new WeakMap();visualCurrentTime=-1;
}
let perfFrames=0,perfSeconds=0,fastWindows=0;
function trackVisualPerformance(dt){
 if(mode!=='play'||dt<=0||dt>.15){perfFrames=perfSeconds=fastWindows=0;return}
 perfFrames++;perfSeconds+=dt;if(perfSeconds<2.5)return;
 const fps=perfFrames/perfSeconds;perfFrames=perfSeconds=0;
 const previous=renderQuality;
 // Drop pixels only when sustained performance is poor. Recover gradually.
 if(fps<43){renderQuality=Math.max(.64,renderQuality*.85);fastWindows=0}
 else if(fps>56){if(++fastWindows>=2){renderQuality=Math.min(1,renderQuality/.85);fastWindows=0}}
 else fastWindows=0;
 if(Math.abs(previous-renderQuality)>.01)sizeEmulator();
}
// Grounded soft contact shadows and continuous stride movement retain the
// original sprite silhouettes and hand/weapon contact.
function contactShadow(f,hero){
 const altitude=f.z||0;if(f.x< -120||f.x>W+120)return;
 const radius=(f.boss?62:hero?45:f.quadruped?45:30)*Math.max(.44,1-altitude/440);
 g.save();g.globalAlpha=Math.max(.16,.55-altitude/650);
 const y=H*.78+2,shade=g.createRadialGradient(f.x,y,0,f.x,y,radius);
 shade.addColorStop(0,'#020904bb');shade.addColorStop(.45,'#07120988');shade.addColorStop(1,'#07120900');
 g.translate(f.x,y);g.scale(1,.25);g.translate(-f.x,-y);g.fillStyle=shade;g.fillRect(f.x-radius,y-radius,2*radius,2*radius);g.restore();
}
const clearPlayerRender=montu;montu=function(){contactShadow(p,true);clearPlayerRender()};
const clearEnemyRender=beast;beast=function(e){contactShadow(e,!!e.duelHero);clearEnemyRender(e)};
if(typeof ResizeObserver==='function'){
 const gameLayoutObserver=new ResizeObserver(()=>resize());gameLayoutObserver.observe($('gameStage'));
}

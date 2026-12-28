// Grounded travel and attack animation are independent tracks. Travel is sampled from
// actual simulation displacement, never from elapsed render time alone.
const travelTracks=new WeakMap();
const walkingAtlas=new Image();walkingAtlas.src='assets/combat-walk.webp';
const walkingAtlasWidth=1261;
const walkingFrames={"montu":[[39,15,252,276,107,272,0.7],[372,15,233,276,85,272,0.7],[663,15,262,275,119,271,0.7],[1000,15,241,277,98,273,0.7]],"jhaset":[[45,324,229,270,113,266,0.72],[381,323,195,273,84,269,0.72],[669,324,230,269,112,265,0.72],[1005,323,199,272,92,268,0.72]],"heru":[[44,612,233,301,124,297,0.7],[371,615,179,299,101,295,0.7],[660,613,243,298,133,294,0.7],[1013,615,186,298,91,294,0.7]],"isis":[[45,940,234,286,113,282,0.69],[397,940,151,288,70,284,0.69],[675,940,225,288,108,284,0.69],[1031,940,146,289,69,285,0.69]]};
function travelRecord(f,dx,dt){
 let a=travelTracks.get(f);if(!a){a={distance:0,last:-100,dir:f.face||1,speed:0};travelTracks.set(f,a)}
 if(Math.abs(dx)>.005){a.distance+=Math.abs(dx);a.dir=Math.sign(dx);a.speed=Math.abs(dx)/Math.max(.001,dt);a.last=t;}
 else{a.speed=0;a.last=-100}
 return a
}
function activeWeaponOrCast(f){
 return !!(f.strikePlan&&f.strikePlan.end>t)||!!(f===p&&(p.attack>0||orbHold||(p.castUntil||0)>t||(p.punchUntil||0)>t));
}
function plantedKick(f,id){
 const a=f.strikePlan;return id==='isis'&&a?.kind==='weapon'&&t>=a.impact-.045&&t<a.impact+.085;
}
function movePlayerGround(dt,versus=false){
 let dx=0;
 if(mode==='play'&&!power.hold&&!power.halo&&power.flash<=0&&heroCombat.dash<=0&&!movementLocked(p)&&!(versus&&duel.ko>0)){
  const dir=Number(!!(keys.arrowright||keys.padright))-Number(!!(keys.arrowleft||keys.padleft));
  if(dir){
   p.shieldStride=p.blocking?(p.shieldStride||0)+dt:0;
   // Attacks use measured combat steps. An actual kick plants its supporting foot briefly.
   const active=activeWeaponOrCast(p),speed=p.blocking?(p.shieldStride>.35?268:172):active?165:287.5;
   const allowed=!plantedKick(p,activeHero);
   if(!versus&&!p.blocking&&!p.strikePlan&&!(p.attack>0&&p.staffMove))p.face=dir;
   const old=p.x;if(allowed)p.x=clampX(p.x+dir*speed*dt);dx=p.x-old;
  }
 }
 if(!dx||!p.blocking)p.shieldStride=0;travelRecord(p,dx,dt);return dx;
}
function moveCPUWhileAttacking(e,dt,near,pace){
 const a=e.strikePlan;if(!a||combatLocked(e)||e.stun>0||plantedKick(e,e.duelHero)){e.moving=false;travelRecord(e,0,dt);return}
 const d=p.x-e.x,abs=Math.abs(d),dir=Math.sign(d)||e.face,old=e.x;
 // Close a little distance during melee windup/recovery, or create room for a ranged cast.
 if(a.kind==='cast'){if(abs<near+35)e.x=clampX(e.x-dir*pace*.5*dt)}
 else if(abs>near*.72&&abs<near+105&&(t<a.impact||t>a.impact+.07))e.x=clampX(e.x+dir*pace*.55*dt);
 e.moving=Math.abs(e.x-old)>.005;travelRecord(e,e.x-old,dt)
}
function currentTravel(f){
 if((f.z||0)>2||movementLocked(f))return null;
 const tr=travelTracks.get(f);
 if(tr&&tr.speed>0&&t-tr.last<.07)return tr;
 // Existing journey travel and dash have their own distance-based locomotion.
 if((f===p&&(mode==='journey'||power.flash>0||heroCombat.dash>0))||(f.duelHero&&f.moving)){
  const a=motionSample(f);if(Math.abs(a.velocity)>18)return {distance:a.distance,dir:Math.sign(a.velocity),speed:Math.abs(a.velocity),last:t}
 }
 return null
}
function stepCycle(f,travel=currentTravel(f)){
 if(!travel)return 0;
 const stride=travel.speed>220?25:20,n=Math.floor(travel.distance/stride)%4;
 return travel.dir===(f.face||1)?n:(4-n)%4
}
function walkSprite(f,id,travel=currentTravel(f),legsOnly=false){
 if(!travel)return null;
 const index=stepCycle(f,travel);
 const entry=walkingFrames[id]?.[index];
 if(!(legsOnly&&id==='montu')&&entry&&walkingAtlas.complete&&walkingAtlas.naturalWidth)return {img:walkingAtlas,frame:entry.slice(0,6),scale:entry[6],ratio:walkingAtlas.naturalWidth/walkingAtlasWidth};
 const atlas=heroAtlas(id),a=atlas.manifest?.['run'+index];
 if(!a||!atlas.image.complete||!atlas.image.naturalWidth)return null;
 return {img:atlas.image,frame:a,scale:atlas.manifest.scale,ratio:atlas.image.naturalWidth/(atlas.width||atlas.manifest.width)}
}
function paintLocalWalk(s,f=null,id=null){
 const [sx,sy,sw,sh,ax,ay]=s.frame,sc=s.scale,r=s.ratio;
 if(!f||typeof shieldSprite!=='function'||!shieldSprite(f,id,s.img,'step'+sx,sx*r,sy*r,sw*r,sh*r,-ax*sc,-ay*sc,sw*sc,sh*sc))g.drawImage(s.img,sx*r,sy*r,sw*r,sh*r,-ax*sc,-ay*sc,sw*sc,sh*sc);
}
function drawNewCombatWalk(f,id){
 const tr=currentTravel(f),a=walkingFrames[id]?.[stepCycle(f,tr)];
 if(!tr||!a||!walkingAtlas.complete||!walkingAtlas.naturalWidth)return false;
 const s=walkSprite(f,id,tr),y=H*.78-(f.z||0),face=f.face||1;
 ellipse(f.x,H*.78+3,43,6,'#0008');g.save();g.translate(f.x,y);g.scale(face,1);g.imageSmoothingEnabled=true;
 const phase=tr.distance/22*Math.PI*.5,pace=Math.min(1,tr.speed/288);
 // Breathe and lean with each step while the planted foot stays near the ground.
 g.rotate((tr.dir===face?1:-1)*.025*pace+.012*Math.sin(phase));
 g.scale(1+.012*Math.sin(phase),1-.018*Math.abs(Math.sin(phase))*pace);
 paintLocalWalk(s);g.restore();return true
}
// Render the upper action exactly as authored, and independently phase the lower
// body to the walking sprite. A staff/sword corridor retains the actual weapon.
function steppingActionReady(f,id){return currentTravel(f)&&!plantedKick(f,id)&&!!walkSprite(f,id)}
function drawSteppingAction(f,id,img,sx,sy,sw,sh,dx,dy,dw,dh,kind='',weaponLine=null){
 const tr=currentTravel(f),walk=walkSprite(f,id,tr,true);if(!walk||plantedKick(f,id))return false;
 const seam=id==='isis'?-77:id==='heru'?-73:-76;
 // Draw the original walking lower body, including the lifted and planted feet.
 g.save();g.beginPath();g.rect(-300,seam-11,600,-seam+18);g.clip();paintLocalWalk(walk,f,id);g.restore();
 // Existing action art remains intact above the waist. Preserve narrow weapon
 // corridors when a diagonal strike crosses the lower-body boundary.
 g.save();g.beginPath();g.rect(-400,-500,800,500+seam+1);g.clip();if(typeof shieldSprite!=='function'||!shieldSprite(f,id,img,'moving-'+kind+'-'+sx,sx,sy,sw,sh,dx,dy,dw,dh))g.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh);g.restore();
 if(!weaponLine&&!(kind==='weapon'&&(id==='heru'||id==='jhaset')))return true;
 g.save();g.beginPath();g.rect(-400,seam+1,800,-seam+30);g.clip();g.beginPath();
 if(weaponLine){
  const [x0,y0,x1,y1]=weaponLine,len=Math.hypot(x1-x0,y1-y0)||1,px=-(y1-y0)/len*8,py=(x1-x0)/len*8;
  g.moveTo(x0+px,y0+py);g.lineTo(x1+px,y1+py);g.lineTo(x1-px,y1-py);g.lineTo(x0-px,y0-py);g.closePath()
 }else if(kind==='weapon'&&id==='heru'){
  // Sword's downswing crosses the hip on selected poses; keep the blade outside
  // the stepping body rather than clipping the tip.
  g.rect(63,seam-5,220,-seam+16)
 }else if(kind==='weapon'&&id==='jhaset')g.rect(78,seam-5,240,-seam+24);
 g.clip();g.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh);g.restore();return true
}
// Swept rectangle-vs-segment so a fast blast cannot tunnel through a target.
// The fully charged energy shot remembers each affected enemy once per activation.
function segmentContact(x0,y0,x1,y1,minX,minY,maxX,maxY){
 let lo=0,hi=1;
 for(const [a,b,mn,mx] of [[x0,x1,minX,maxX],[y0,y1,minY,maxY]]){
  const d=b-a;if(Math.abs(d)<1e-9){if(a<mn||a>mx)return null;continue}
  const u=(mn-a)/d,v=(mx-a)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(lo>hi)return null;
 }
 return lo
}
function orbContact(o,x0,y0,e,versus){
 const r=o.r||10,mul=e.lesser?1.55:1,half=(versus?42:e.boss?50:e.quadruped?60:32)*mul;
 const height=(versus?205:e.boss?240:e.flying?115:e.quadruped?105:160)*mul,base=H*.78-(e.z||0);
 return segmentContact(x0,y0,o.x,o.y,e.x-half-r,base-height-r,e.x+half+r,base+5+r)
}
// Charged energy remains in flight through the line of targets, then detonates.
// Direct and explosion damage share one victim set, so a single cast does not
// exceed its approved per-target damage.
const crescendoBursts=[];
const crescendoRadius=175;
function crescendoColor(id){return id==='montu'?'#60ff9c':id==='jhaset'?'#c36aff':'#a16afc'}
function blastNear(o,e,versus=false){
 const h=(versus?205:e.boss?240:e.flying?115:e.quadruped?105:160)*(e.lesser?1.55:1),base=H*.78-(e.z||0);
 const half=(versus?42:e.boss?50:e.quadruped?60:32)*(e.lesser?1.55:1);
 const dx=Math.max(0,Math.abs(e.x-o.x)-half),dy=Math.max(0,base-h-o.y,o.y-base);
 return Math.hypot(dx,dy)<=crescendoRadius
}
function defaultEnergyImpact(e,o,splash){
 e.hp-=moveDamage(o.damage??25);e.flash=.18;if(splash)e.stun=Math.max(e.stun||0,.6)
}
function detonateCrescendo(o,targets,versus,impact){
 if(o.detonated)return;o.detonated=true;o.life=0;
 o.x=Math.max(25,Math.min(W-25,o.x));
 const color=crescendoColor(o.hero||'montu');
 crescendoBursts.push({x:o.x,y:o.y,color,start:t,seed:(o.x*7.73+o.y*3.35)%1000});
 if(crescendoBursts.length>14)crescendoBursts.shift();
 for(const e of targets){
  if(e.hp<=0||e.departed||!blastNear(o,e,versus))continue;
  if(!o.hits.has(e)){o.hits.add(e);impact(e,o,true)}
  e.flash=Math.max(e.flash||0,.3);e.stun=Math.max(e.stun||0,.65);
  spark(e.x,H*.78-(e.z||0)-75,color,13)
 }
 spark(o.x,o.y,color,35);message('CRESCENDO · energy explosion')
}
function moreEnergyTargetsAhead(o,targets,versus){
 const dir=Math.sign(o.vx);if(!dir)return false;
 const end=dir>0?W-20:20;
 if((end-o.x)*dir<=0)return false;
 const probe={...o,x:end,y:o.y+(o.vy||0)*Math.abs((end-o.x)/o.vx)};
 return targets.some(e=>e.hp>0&&!e.departed&&!o.hits.has(e)&&(e.x-o.x)*dir>=-8&&orbContact(probe,o.x,o.y,e,versus)!==null)
}
function advanceEnergyShot(o,dt,targets,versus=false,impact=defaultEnergyImpact){
 if(o.life<=0)return false;
 const x0=o.x,y0=o.y,elapsed=Math.min(dt,o.life);o.x+=o.vx*elapsed;if(o.vy)o.y+=o.vy*elapsed;o.life-=dt;
 if(o.pierce&&!o.hits)o.hits=new Set();
 const hits=[];
 for(const e of targets){if(e.hp<=0||e.departed||o.hits?.has(e))continue;const q=orbContact(o,x0,y0,e,versus);if(q!==null)hits.push([q,e])}
 hits.sort((a,b)=>a[0]-b[0]);
 for(const [q,e] of hits){
  if(e.hp<=0)continue;
  if(o.pierce)o.hits.add(e);impact(e,o,false);
  spark(x0+(o.x-x0)*q,y0+(o.y-y0)*q,o.crescendo?crescendoColor(o.hero):'#b2ffd6',o.pierce?13:8);
  if(!o.pierce){o.life=0;break}
 }
 if(o.crescendo){
  // Wait until no aligned, unhit targets remain ahead. The .14-second tail
  // ensures the final direct hit is visibly pierced before the static bloom.
  o.clearTime=o.hits.size>0&&!moreEnergyTargetsAhead(o,targets,versus)?(o.clearTime||0)+dt:0;
  const edge=o.vx>0?o.x>=W-25:o.x<=25;
  if(o.clearTime>=.14||edge||o.life<=0)detonateCrescendo(o,targets,versus,impact);
 }
 return o.life>0&&o.x>-150&&o.x<W+150
}
function advanceLumenOrbs(dt,targets,versus=false){
 for(const o of orbs)advanceEnergyShot(o,dt,targets,versus);
 orbs=orbs.filter(o=>o.life>0&&o.x>-80&&o.x<W+80).slice(-70)
}
function drawCrescendoBursts(){
 for(let i=crescendoBursts.length-1;i>=0;i--){
  const b=crescendoBursts[i],q=(t-b.start)/.64;if(q>=1||q<0){crescendoBursts.splice(i,1);continue}
  const fade=(1-q),r=25+crescendoRadius*Math.sin(Math.min(1,q*1.5)*Math.PI*.5);
  g.save();g.lineCap='round';g.globalAlpha=fade*.48;g.shadowColor=b.color;g.shadowBlur=24;
  const glow=g.createRadialGradient(b.x,b.y,2,b.x,b.y,r);glow.addColorStop(0,'#f6fff5');glow.addColorStop(.3,b.color+'a0');glow.addColorStop(1,b.color+'00');
  g.fillStyle=glow;g.fillRect(b.x-r,b.y-r,r*2,r*2);
  g.globalAlpha=fade*.9;g.strokeStyle=b.color;g.lineWidth=3;g.beginPath();g.ellipse(b.x,b.y,r,r*.77,0,0,Math.PI*2);g.stroke();
  // Branching, jagged arcs form an expanding electrical crescendo.
  for(let j=0;j<13;j++){
   const a=j*2*Math.PI/13+b.seed;g.beginPath();g.moveTo(b.x,b.y);
   for(let k=1;k<=9;k++){const u=k/9,dist=r*u,z=Math.sin(j*19+k*7+t*37)*15*u;g.lineTo(b.x+Math.cos(a)*dist+Math.sin(a)*z,b.y+Math.sin(a)*dist*.84-Math.cos(a)*z)}
   g.strokeStyle=j%3?'#f5fff5':b.color;g.lineWidth=j%3?1.4:2.6;g.stroke()
  }
  g.restore()
 }
}
const previousCrescendoDraw=drawPowers;drawPowers=function(){previousCrescendoDraw();drawCrescendoBursts()};
const previousCrescendoStart=start;start=function(){crescendoBursts.length=0;previousCrescendoStart()};
$('start').onclick=()=>start();
const previousCrescendoRestore=restoreCheckpoint;restoreCheckpoint=function(cp){crescendoBursts.length=0;return previousCrescendoRestore(cp)};

// Give short upper-body cast poses to existing instantaneous Montu powers.
const footBurst=burst;burst=function(){const before=p.cool;footBurst();if(activeHero==='montu'&&p.cool>before)p.castUntil=Math.max(p.castUntil||0,t+.34)};
const footHalo=castHalo;castHalo=function(){const before=power.haloCooldown;footHalo();if(activeHero==='montu'&&power.haloCooldown>before)p.castUntil=Math.max(p.castUntil||0,t+.34)};
const footPerfect=castPerfect;castPerfect=function(){const before=power.storm;footPerfect();if(activeHero==='montu'&&power.storm>before)p.castUntil=Math.max(p.castUntil||0,t+.42)};

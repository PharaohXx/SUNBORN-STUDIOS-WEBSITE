// E / RT: a separate temporary movement barrier, not the skin shield.
// The barrier is fixed where raised, lasts 5 seconds, costs 20 resource and
// recharges after 10 active combat seconds. It does not deal damage.
const barrierRules=Object.freeze({duration:5,cooldown:10,cost:20,radius:172,height:225});
let raisedBarrier=null,barrierCooldown=0,barrierHero=activeHero;
function barrierColors(id){return id==='montu'?['#57ff9a','#e4ffec']:id==='isis'?['#efcf89','#fff2d4']:['#b975ff','#f6dcff']}
function barrierBoundary(e,x=e.x){
 if(!raisedBarrier||!e||e.hp<=0)return x;
 const r=raisedBarrier.radius+Math.min(24,e.boss?24:e.quadruped?20:12);
 const left=raisedBarrier.x-r,right=raisedBarrier.x+r;
 if(x<left||x>right)return x;
 const side=x===raisedBarrier.x?Math.sign(e.x-p.x)||1:Math.sign(x-raisedBarrier.x);
 return side<0?left:right;
}
function barrierStop(e,oldX){
 if(!raisedBarrier||!e||e.hp<=0)return;
 const r=raisedBarrier.radius+(e.boss?24:e.quadruped?20:12),l=raisedBarrier.x-r,rgt=raisedBarrier.x+r;
 let x=e.x;
 // Continuous crossing check also catches fast movement/dive and knockback.
 if(oldX<=l&&x>l)x=l;else if(oldX>=rgt&&x<rgt)x=rgt;
 else if(x>l&&x<rgt)x=barrierBoundary(e,x);
 if(x!==e.x){e.x=x;e.moving=false;e.running=false;raisedBarrier.impact=.15}
}
function raiseGuardianBarrier(){
 if(mode!=='play'||!canFight()||power.hold||orbHold||barrierCooldown>0||power.energy<barrierRules.cost)return false;
 power.energy-=barrierRules.cost;
 raisedBarrier={x:p.x,radius:barrierRules.radius,life:barrierRules.duration,impact:0,hero:activeHero};barrierCooldown=barrierRules.cooldown;barrierHero=activeHero;
 // Enemies already inside are displaced to the edge, taking no damage.
 for(const e of enemies){if(e.hp>0){const x=barrierBoundary(e);if(x!==e.x){e.x=x;e.moving=false;e.running=false}}}
 p.castUntil=t+.30;message((activeHero==='isis'?'DEFENSIVE BARRICADE':'GUARDIAN BARRIER')+' · 5s · movement blocked');
 syncBarrierButton();return true;
}
function resetBarrier(){raisedBarrier=null;barrierCooldown=0;syncBarrierButton()}
const wardButton=$('wardBarrier');
actionKeys.e=raiseGuardianBarrier;if(wardButton)wardButton.onclick=raiseGuardianBarrier;
function syncBarrierButton(){
 if(!wardButton)return;
 wardButton.disabled=barrierCooldown>0||power.energy<barrierRules.cost;
 wardButton.classList.toggle('held',!!raisedBarrier);
 wardButton.setAttribute('aria-pressed',String(!!raisedBarrier));
 wardButton.setAttribute('aria-label','E: '+(activeHero==='isis'?'Defensive Barricade':'Guardian Barrier')+' · 20 '+(activeHero==='isis'?'stamina':'Lumen')+' · 5 seconds');
 const label=wardButton.querySelector('span');if(label)label.textContent=activeHero==='isis'?'Barricade':'Barrier';
 const detail=wardButton.querySelector('small');if(detail)detail.textContent='20 '+(activeHero==='isis'?'STAMINA':'LUMEN')+' · 5s';
 let badge=wardButton.querySelector('.cooldown');
 if(!badge){badge=document.createElement('em');badge.className='cooldown';wardButton.append(badge)}
 badge.textContent=barrierCooldown>0?Math.ceil(barrierCooldown)+'s':'';badge.style.display=barrierCooldown>0?'flex':'none';
}
const beforeBarrierEnemy=updateEnemy;
updateEnemy=function(e,dt){
 if(!raisedBarrier)return beforeBarrierEnemy(e,dt);
 const start=barrierBoundary(e);e.x=start;
 // A flying dive must aim for the perimeter before its contact calculation.
 if(e.flying&&e.flightStage==='dive'&&Number.isFinite(e.targetX)){
  const edge=raisedBarrier.x+(start<raisedBarrier.x?-1:1)*(raisedBarrier.radius+12);
  if((start<raisedBarrier.x&&e.targetX>edge)||(start>raisedBarrier.x&&e.targetX<edge))e.targetX=edge;
 }
 beforeBarrierEnemy(e,dt);barrierStop(e,start);
};
const beforeBarrierCPU=updateCPU;
updateCPU=function(e,dt){
 if(!raisedBarrier)return beforeBarrierCPU(e,dt);
 const start=barrierBoundary(e);e.x=start;beforeBarrierCPU(e,dt);barrierStop(e,start);
};
const beforeBarrierStep=step;
step=function(dt){
 if(mode==='play'){
  barrierCooldown=Math.max(0,barrierCooldown-dt);
  if(raisedBarrier){raisedBarrier.life-=dt;raisedBarrier.impact=Math.max(0,raisedBarrier.impact-dt);if(raisedBarrier.life<=0)raisedBarrier=null}
 }
 const previousPositions=raisedBarrier?new Map(enemies.map(e=>[e,e.x])):null;
 beforeBarrierStep(dt);
 if(raisedBarrier&&mode==='play')for(const e of enemies)barrierStop(e,previousPositions?.get(e)??e.x);
 if(mode!=='play'&&mode!=='pause')raisedBarrier=null;
 syncBarrierButton();
};
const barrierStart=start;start=function(){resetBarrier();barrierStart();syncBarrierButton()};
$('start').onclick=()=>start();
const barrierRestore=restoreCheckpoint;
restoreCheckpoint=function(cp){resetBarrier();const ok=barrierRestore(cp);if(ok)barrierCooldown=Math.max(0,Math.min(barrierRules.cooldown,Number(cp.guardianBarrierCooldown)||0));syncBarrierButton();return ok};
const barrierCheckpoint=makeCheckpoint;makeCheckpoint=function(){const cp=barrierCheckpoint();cp.guardianBarrierCooldown=barrierCooldown;return cp};
const barrierSelect=selectHero;selectHero=function(id){const ok=barrierSelect(id);syncBarrierButton();return ok};
function drawRaisedBarrier(){
 if(!raisedBarrier)return;
 const b=raisedBarrier,x=b.x,y=H*.78,r=b.radius,h=barrierRules.height,colors=barrierColors(b.hero),fade=Math.min(1,b.life*2.5),physical=b.hero==='isis';
 g.save();g.globalAlpha=fade;
 const fill=g.createLinearGradient(0,y-h,0,y);fill.addColorStop(0,colors[0]+'33');fill.addColorStop(1,colors[0]+'09');
 g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r,h,0,Math.PI,2*Math.PI);g.lineTo(x-r,y);g.closePath();g.fill();
 g.lineCap='round';g.strokeStyle=colors[0];g.lineWidth=physical?4:5;g.shadowBlur=physical?0:17+b.impact*70;g.shadowColor=colors[0];g.beginPath();g.ellipse(x,y,r,h,0,Math.PI,2*Math.PI);g.stroke();
 g.shadowBlur=0;g.strokeStyle=colors[1];g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,r-5,h-6,0,Math.PI,2*Math.PI);g.stroke();
 // Distinct lattice for Isis; flowing colored energy for Solaris/Olamar.
 for(let i=1;i<8;i++){const q=i/8,off=(q-.5)*2*r,top=y-h*Math.sqrt(1-(off/r)**2);g.strokeStyle=colors[physical?1:0]+(physical?'65':'40');g.lineWidth=physical?1.5:1;g.beginPath();g.moveTo(x+off,y);g.lineTo(x+off+Math.sin(t*4+i)*(physical?0:5),top);g.stroke()}
 for(const side of [-1,1]){
  const xx=x+side*r;g.strokeStyle=colors[1];g.lineWidth=3;g.beginPath();g.moveTo(xx,y-32);g.lineTo(xx,y);g.stroke();ring(xx,y,18,5,colors[0],2);
 }
 g.font='bold 13px Arial';g.textAlign='center';g.fillStyle=colors[1];g.fillText((physical?'BARRICADE':'BARRIER')+' · '+Math.ceil(b.life)+'s',x,y-h-10);g.restore();
}
const wardPowers=drawPowers;drawPowers=function(){wardPowers();drawRaisedBarrier()};
syncBarrierButton();

// Rendering-only motion layer: stride follows distance; feet remain grounded;
// attack anticipation, extension and recovery follow the actual hit event.
const motionTracks=new WeakMap();
function smoothMotion(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
function motionSample(f,now=t){
 let a=motionTracks.get(f);
 if(!a||now<a.time){a={time:now,x:f.x,z:f.z||0,distance:0,velocity:0,land:-100};motionTracks.set(f,a)}
 const dt=now-a.time;if(dt>0){const dx=f.x-a.x;if(Math.abs(dx)<180)a.distance+=Math.abs(dx);a.velocity+=(Math.max(-550,Math.min(550,dx/dt))-a.velocity)*(1-Math.exp(-dt*20));if(a.z>0&&!(f.z>0))a.land=now;a.x=f.x;a.z=f.z||0;a.time=now}
 return a
}
function motionPoseFor(f,state,elapsed=0){
 const a=motionSample(f),q=a.distance*.11,speed=Math.min(1,Math.abs(a.velocity)/200),o={x:0,y:0,angle:0,sx:1,sy:1};
 if(state==='run'||state==='dash'){o.angle=(state==='dash'?.12:.067)*speed+.018*Math.sin(q);o.y=-Math.abs(Math.sin(q))*4*speed;o.sx=1+.025*speed;o.sy=1-.012*speed;}
 else if(state==='idle'){o.sy=1+.009*Math.sin(t*3);o.angle=.009*Math.sin(t*2)}
 else if(state==='rise'){o.angle=.06;o.sy=1.035;o.sx=.975}
 else if(state==='fall'){o.angle=-.045;o.sy=.99}
 else if(state==='landing'){const v=Math.max(0,1-(t-a.land)/.18);o.sy=1-.065*v;o.sx=1+.045*v}
 else if(state==='cast'||state==='charge'){o.angle=-.025;o.sy=1+.008*Math.sin(t*6)}
 return o
}
function applyMotionPose(o){if(!o)return;g.translate(o.x||0,o.y||0);g.rotate(o.angle||0);g.scale(o.sx||1,o.sy||1)}
function strikeMotionPose(f){
 const a=f.strikePlan;if(!a)return motionPoseFor(f,'idle');
 const wind=t<a.impact?smoothMotion((t-a.start)/Math.max(.01,a.impact-a.start)):0;
 const reach=t>=a.impact?1-smoothMotion((t-a.impact)/Math.max(.01,a.end-a.impact)):0;
 return {x:-5*wind+8*reach,y:1.5*wind-1.5*reach,angle:-.065*wind+.10*reach,sx:1+.025*wind+.028*reach,sy:1-.032*wind+.012*reach}
}
function contactReach(elapsed,windup,total,contact=windup+.12){
 return elapsed<windup?0:elapsed<contact?smoothMotion((elapsed-windup)/Math.max(.01,contact-windup)):1-smoothMotion((elapsed-contact)/Math.max(.01,total-contact))
}
function enemyStrikeMotion(e){
 const elapsed=e.attackTime;
 if(elapsed==null)return {wind:0,reach:e.attackPose||0,lunge:0,crouch:0};
 const w=e.archery?.72:e.boss?.65:.38,total=e.archery?1.28:e.boss?1.1:.75,contact=e.archery?w:w+.12;
 const wind=elapsed<w?smoothMotion(elapsed/w):elapsed<contact?1-smoothMotion((elapsed-w)/Math.max(.01,contact-w)):0;
 const reach=contactReach(elapsed,w,total,contact);
 return {wind,reach,lunge:e.archery?0:reach*(e.boss?9:6)-wind*4,crouch:wind*6-reach*2}
}
function drawCarryWeapon(id,key,a,scale,f,state){
 const [, ,sw,sh,ax,ay,gx,gy]=a,run=state==='run'||state==='dash',crouch=state==='crouch'||state==='landing';
 if(id==='montu'&&Number.isFinite(gx)&&Number.isFinite(gy)){
  const hx=(gx-ax)*scale,hy=(gy-ay)*scale,ang=run?.54+Math.sin(motionSample(f).distance*.11)*.09:crouch?.33:.10;
  renderSpriteStaff([hx-Math.sin(ang)*62,hy+Math.cos(ang)*62,hx+Math.sin(ang)*106,hy-Math.cos(ang)*106],false)
 }
 if(id==='heru'&&state!=='cast'&&state!=='charge'){
  const x=(sw*(run?.89:crouch?.90:.90)-ax)*scale,y=(sh*(run?.47:crouch?.58:.65)-ay)*scale;
  g.save();g.translate(x,y);g.rotate(run?.68+Math.sin(motionSample(f).distance*.11)*.12:crouch?.56:.20);
  g.lineCap='round';g.strokeStyle='#402947';g.lineWidth=7;g.beginPath();g.moveTo(0,14);g.lineTo(0,-8);g.stroke();
  g.fillStyle='#d6cce0';g.strokeStyle='#4c425f';g.lineWidth=1.6;g.beginPath();g.moveTo(-5,-7);g.lineTo(-6,-76);g.lineTo(0,-91);g.lineTo(6,-76);g.lineTo(5,-7);g.closePath();g.fill();g.stroke();
  g.strokeStyle='#fff1fc';g.lineWidth=1.8;g.beginPath();g.moveTo(0,-10);g.lineTo(0,-83);g.stroke();g.strokeStyle='#d4ab64';g.lineWidth=5;g.beginPath();g.moveTo(-12,-5);g.lineTo(12,-5);g.stroke();g.restore()
 }
 if(id==='isis'&&state==='cast'){
  const hx=(sw*.92-ax)*scale,hy=(sh*.43-ay)*scale,charge=f===p&&orbHold?Math.min(1,orbCharge):f.strikePlan?smoothMotion((t-f.strikePlan.start)/Math.max(.01,f.strikePlan.impact-f.strikePlan.start)):0;
  g.save();g.translate(hx,hy);g.lineWidth=4;g.strokeStyle='#c7a36e';g.beginPath();g.moveTo(-22,-50);g.quadraticCurveTo(26,0,-22,50);g.stroke();
  g.strokeStyle='#f2e7cc';g.lineWidth=1.5;g.beginPath();g.moveTo(-22,-50);g.lineTo(-22-27*charge,0);g.lineTo(-22,50);g.stroke();
  if(charge>.08){g.strokeStyle='#eee4c7';g.lineWidth=2;g.beginPath();g.moveTo(-22-27*charge,0);g.lineTo(39,0);g.stroke();poly([[46,0],[36,-3],[36,3]],'#faf0df')}g.restore()
 }
}
function drawStrikeTrail(f,id){
 const a=f.strikePlan;if(!a||t<a.impact||t>a.impact+.12||combatPose(f))return;
 const fade=1-(t-a.impact)/.12,d=a.face||f.face||1,weapon=a.kind==='weapon';
 if(!weapon&&a.kind!=='hand')return;
 const x=f.x+d*(weapon?44:35),y=H*.78-(f.z||0)-(weapon?101:107);
 g.save();g.translate(x,y);g.scale(d,1);g.globalAlpha=fade*(weapon?.55:.25);g.lineCap='round';g.strokeStyle=weapon?({montu:'#bbffcd',jhaset:'#dcb0ff',heru:'#e8c4ff',isis:'#fff1d9'}[id]):'#fff1c6';g.lineWidth=weapon?3:2;
 g.beginPath();g.ellipse(0,0,weapon?70:43,weapon?50:25,-.35,-.8,1.05);g.stroke();g.restore()
}
const priorMotionBeast=beast;beast=function(e){
 priorMotionBeast(e);
 if(e.duelHero||e.reaction||e.archery||e.flying||e.name==='PYGON'||e.attackTime==null)return;
 const a=enemyStrikeMotion(e);if(a.reach<.7)return;
 const d=e.attackDir||1,x=e.x+d*(e.tailhopper?66:45),y=H*.78-(e.z||0)-(e.quadruped?55:e.tailhopper?75:e.boss?132:90);
 g.save();g.translate(x,y);g.scale(d,1);g.globalAlpha=(a.reach-.7)*1.6;g.strokeStyle='#e4ead9';g.lineWidth=2.5;g.lineCap='round';
 for(let i=0;i<3;i++){g.beginPath();g.ellipse(i*4,i*5,e.tailhopper?69:40,e.boss?54:30,-.35,-1.05,.85);g.stroke()}g.restore()
};

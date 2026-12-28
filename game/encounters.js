// Encounter simulation: finite waves, fixed HP, and telegraphed attacks.
function bossName(w){return ({10:'MOORA',15:'BOORA',20:'PYGON'})[w]||''}
function waveStrength(w){return balanceWave(w)}
function waveTarget(w){return Math.max(1,Math.round((6+w*5)*.70))}
function createEncounterEnemy(w,index){
 const bossCount=bossName(w)?1:0,name=index===0?bossName(w):'',boss=!!name,n=index-bossCount;
 const flying=!boss&&w>=10&&n%5===4,smallIndex=n-(w>=10?Math.floor((n+1)/5):0),groundTotal=waveTarget(w)-bossCount-(w>=10?Math.floor((waveTarget(w)-bossCount)/5):0);
 const quadruped=!boss&&!flying&&smallIndex%2===1,heavy=!boss&&!flying&&smallIndex>=Math.ceil(groundTotal/2);
 const tailhopper=!boss&&!flying&&index%7===3,lesser=index===waveTarget(w)-1,swift=!boss&&index%4===2;
 const max=1; // Actual base HP and damage are resolved by rebalanceEncounter.
 return rebalanceEncounter({tailhopper,lesser,swift,damageScale:waveStrength(w),name:lesser?'LESSER '+(tailhopper?'TAILWHIP':flying?'SKY AMMATARI':'AMMATARI'):tailhopper?'TAILWHIP':name|| (flying?'SKY AMMATARI':'AMMATARI'),boss,flying,quadruped:quadruped&&!tailhopper,heavy,scaling:1,speedScale:Math.min(2,Math.pow(1.05,Math.max(0,w-10))),x:index%2?-65:1065,hp:max,max,hit:0,flash:0,kind:boss?3:0,stun:0,z:flying?240:0,vz:0,hopper:tailhopper||(!boss&&!flying&&smallIndex%4===3),hopTimer:1.7,seed:index*2.399,phase:0,attackTime:null,attackPose:0,telegraph:0,flight:0},w);
}
function smallEnemySpeed(e){return (48+Math.min(wave,10)*3)*1.10*(e.quadruped?1.05:1)*(e.speedScale||1)*(e.swift?1.5:1)}
function damageMontu(amount){if(p.hit>0||power.flash>0||power.hold==='charge'||mode!=='play')return false;p.hp=Math.max(0,p.hp-amount);p.hit=.45;spark(p.x,H*.78-p.z-90,'#98e7bc',8);return true}
let acidDrops=[],deathClouds=[];
function enemyDefeated(e){
 for(let i=0;i<(e.boss?13:8)&&deathClouds.length<90;i++)deathClouds.push({x:e.x+(Math.random()-.5)*45,y:H*.78-(e.z||0)-(e.quadruped?40:80)+(Math.random()-.5)*50,vx:(Math.random()-.5)*60,vy:-30-Math.random()*45,r:13+Math.random()*15,age:0,life:.7+Math.random()*.5});
 dropTellie(e);
}
function updateFlyingBeast(e,dt){
 e.flight=(e.flight||0)+dt;e.flightStage=e.flightStage||'approach';e.flightDir=e.flightDir||Math.sign(p.x-e.x)||1;
 const speed=210*(e.speedScale||1);
 if(e.flightStage==='approach'){e.x+=e.flightDir*speed*dt;e.z=245+Math.sin(t*3+e.seed)*12;if(e.x>100&&e.x<900&&Math.abs(e.x-p.x)<280){e.flightStage='warn';e.flight=0;e.targetX=p.x;e.originX=e.x;e.originZ=e.z;e.acidFired=false}}
 else if(e.flightStage==='warn'){e.telegraph=Math.max(0,.7-e.flight);if(e.flight>.35&&!e.acidFired){e.acidFired=true;acidDrops.push({type:'acid',damage:balancedEnemyDamage(e,'acid'),x:e.x,y:H*.78-e.z-55,vx:(e.targetX-e.x)*.8,vy:80,life:3})}if(e.flight>.7){e.flightStage='dive';e.flight=0;e.telegraph=0}}
 else if(e.flightStage==='dive'){const q=Math.min(1,e.flight/.65),smooth=q*q*(3-2*q);e.attackPose=Math.sin(q*Math.PI);e.x=e.originX+(e.targetX-e.originX)*smooth;e.z=e.originZ+(25-e.originZ)*smooth;if(!e.struck&&Math.abs(e.x-p.x)<48&&Math.abs((e.z+65)-(p.z+100))<65){e.struck=true;damageMontu(balancedEnemyDamage(e))}if(q===1){e.flightStage='leave';e.flight=0;e.attackPose=0}}
 else{e.x+=e.flightDir*speed*1.4*dt;e.z=Math.min(320,e.z+300*dt);if(e.x<-180||e.x>W+180||e.flight>5){if(e.lesser){e.x=e.flightDir>0?W+80:-80;e.flightDir*=-1;e.flightStage='approach';e.flight=0;e.struck=false}else e.departed=true}}
}
function updateEnemy(e,dt){
 const oldX=e.x;e.phase=(e.phase||0)+dt*(e.stun?0:e.flying?9:e.running?12:e.moving?8:1.7);
 if(e.stun>0)return;
 if(e.flying){updateFlyingBeast(e,dt);return}
 enemyHop(e,dt);
 const dist=p.x-e.x,dir=Math.sign(dist)||1,pygon=e.name==='PYGON';
 if(e.attackTime!=null){
  e.attackTime+=dt;const windup=e.boss?.65:.38,total=e.boss?1.1:.75;e.telegraph=Math.max(0,windup-e.attackTime);
  e.attackPose=typeof contactReach==='function'?contactReach(e.attackTime,windup,total):e.attackTime>=windup?Math.sin(Math.min(1,(e.attackTime-windup)/(total-windup))*Math.PI):0;
  if(e.attackTime>=windup+.12&&!e.strikeDidHit){e.strikeDidHit=true;
   if(pygon){const x=e.x+e.attackDir*45,y=H*.78-150,dx=e.aimX-x,dy=e.aimY-y,len=Math.hypot(dx,dy)||1;acidDrops.push({type:'pygon',damage:balancedEnemyDamage(e),x,y,vx:dx/len*340,vy:dy/len*340,life:4})}
   else if(Math.abs(p.x-e.x)<(e.boss?125:e.tailhopper?145:85)&&Math.abs(p.z-(e.z||0))<(e.boss?145:85))damageMontu(balancedEnemyDamage(e));
  }
  if(e.attackTime>=total){e.attackTime=null;e.attackPose=0;e.telegraph=0;e.hit=e.boss?1.2:.65}
 }else{
  const range=pygon?380:e.boss?105:e.tailhopper?115:e.quadruped?72:60;
  e.running=e.name==='BOORA'&&Math.abs(dist)>range;
  if(Math.abs(dist)>range){const speed=e.boss?(e.running?205:pygon?60:90):smallEnemySpeed(e);e.x+=dir*speed*dt;}
  else if(pygon&&Math.abs(dist)<180)e.x-=dir*80*dt;
  if(Math.abs(dist)<=range+5&&e.hit<=0){e.attackTime=0;e.strikeDidHit=false;e.attackDir=dir;e.aimX=p.x;e.aimY=H*.78-p.z-100;e.telegraph=e.boss?.65:.38;e.running=false;}
 }
 e.moving=Math.abs(oldX-e.x)>.01;
}
function updateEncounterMotion(dt){
 for(const d of acidDrops){d.life-=dt;d.x+=d.vx*dt;if(d.type==='acid')d.vy+=320*dt;d.y+=d.vy*dt;if(d.life>0&&Math.abs(d.x-p.x)<30&&d.y>H*.78-p.z-185&&d.y<H*.78-p.z){d.life=0;damageMontu(d.damage)}if(d.y>H*.78||d.x<-100||d.x>W+100)d.life=0;}
 acidDrops=acidDrops.filter(d=>d.life>0).slice(-48);
 for(const v of deathClouds){v.age+=dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.r+=dt*24}deathClouds=deathClouds.filter(v=>v.age<v.life);
}
const encounterStep=step;step=function(dt){if(mode==='play')updateEncounterMotion(dt);encounterStep(dt);if(mode==='revive'||mode==='journey'||mode==='over')acidDrops=[];};
const encounterStart=start;start=function(){acidDrops=[];deathClouds=[];encounterStart()};$('start').onclick=()=>start();
// Meshes share Montu's software renderer, but have independent camera transforms.
function drawCreature(e){
 if(e.x < -160 || e.x > W+160)return;
 const oldProject=rigProject,oldFaces=rig.faces,faces=[];
 const flying=!!e.flying,moora=e.name==='MOORA',boora=e.name==='BOORA',pygon=e.name==='PYGON';
 const size=(e.boss?1.25:flying?.82:.83)*(e.lesser?1.55:1),dir=e.attackTime!=null?e.attackDir:e.x>p.x?-1:1,yaw=dir===1?-.43:Math.PI+.43;
 const ar=typeof enemyStrikeMotion==='function'?enemyStrikeMotion(e):{wind:0,reach:e.attackPose||0,lunge:0,crouch:0};
 const phase=flying?e.phase||0:e.moving&&typeof motionSample==='function'?motionSample(e).distance*.073:e.phase||0,walk=!e.stun&&!flying&&e.moving?Math.sin(phase):0,bob=flying?Math.sin(t*3+(e.seed||0))*3:Math.abs(walk)*2;
 const center=[e.x+dir*ar.lunge,H*.78-(e.z||0)-bob+ar.crouch];
 rigProject=function(v){const co=Math.cos(yaw),si=Math.sin(yaw),x=v[0]*co+v[2]*si,z=-v[0]*si+v[2]*co,q=650/(650-z);return [center[0]+x*size*q,center[1]+v[1]*size*q,z]};rig.faces=faces;
 const dark=e.flash>0?[119,151,138]:pygon?[49,27,69]:moora?[32,31,44]:[25,31,34],armor=pygon?[92,49,120]:[44,52,57],pale=moora?[139,145,148]:boora?[153,156,149]:[51,60,64],glow=pygon||flying?[184,103,235]:[131,185,166];
 const tube=(a,b,r1,r2,col=dark,n=6)=>rigTube(a,b,r1,r2,col,n),ball=(a,r,col=dark)=>rigBall(a,r,col),face=(pts,col=dark)=>rigFace(pts,col);
 try{
 if(flying){
  const flap=e.flightStage==='dive'?-.8:Math.sin(phase+(e.seed||0)),body=[0,-64,0];ball(body,[43,17,16],dark);ball([32,-68,0],[23,13,14],armor);
  tube([38,-66,0],[65,-62,0],12,4,armor);ball([47,-72,11],[5,3,1.5],glow);
  for(const side of [-1,1]){const root=[-5,-70,side*10],elbow=[-13,-91-flap*29,side*57],tip=[-40,-106-flap*52,side*127];
   tube(root,elbow,5,3,armor);tube(elbow,tip,3,1,armor);
   const ends=[[28,-66,side*40],[8,-49,side*72],[-22,-44,side*99],tip];
   for(let i=0;i<3;i++){face([root,elbow,ends[i],ends[i+1]],[65+i*11,43+i*6,101+i*13]);tube(elbow,ends[i],1.7,.5,[142,113,177],5)}
   face([root,elbow,tip,[-67,-65,side*60]],[61,43,91]);
  }
  let last=[-35,-64,0];for(let i=1;i<=12;i++){const q=i/12,next=[-35-q*125,-64+Math.sin(q*3+phase*.5)*q*25,Math.sin(q*5-phase*.7)*q*24];tube(last,next,7*(1-q)+1,6*(1-q)+.4,armor,5);if(i>8)face([last,next,[next[0]+8,next[1]-20,next[2]+12]],[89,56,131]);last=next}
 }else if(e.tailhopper){
  const strike=e.attackPose||0,air=Math.min(1,(e.z||0)/65),coil=ar.wind*9-ar.reach*4,hip=[-15,-60+coil,0],chest=[10,-115+coil,0],head=[30,-150+coil,0],navy=[15,23,48],pink=[155,30,86],cyan=[30,210,237];
  tube(hip,chest,18,22,navy,9);ball(chest,[22,25,20],navy);ball(add3(chest,[16,2,0]),[7,23,17],[127,158,187]);tube(chest,head,12,10,navy);ball(head,[24,19,18],navy);tube(add3(head,[10,5,0]),add3(head,[32,9,0]),12,3,navy);
  for(const side of [-1,1]){const knee=[20,-36-air*18,side*20],ankle=[-22,-15-air*15,side*22],foot=[23,-3-air*22,side*24];rigLimb(add3(hip,[0,0,side*14]),knee,ankle,navy,12);tube(ankle,foot,7,5,navy);ball(foot,[22,5,9],navy);for(let k=0;k<3;k++)tube(add3(foot,[12,-1,k*6-6]),add3(foot,[24,3,k*6-6]),3,0,pink,5);
   const hand=[30+strike*20,-66,side*29];rigLimb(add3(chest,[0,0,side*19]),[9,-83,side*30],hand,navy,6);ball(hand,[6,8,6],pink);
   face([add3(head,[-5,-10,side*9]),add3(head,[9,-80,side*22]),add3(head,[14,-13,side*16])],navy);face([add3(head,[-1,-17,side*11]),add3(head,[8,-70,side*21]),add3(head,[10,-20,side*15])],pink);ball(add3(head,[16,-3,side*14]),[7,5,2],cyan);
   for(let j=0;j<3;j++)face([add3(head,[-8,4+j*4,side*14]),add3(head,[-22,-22+j*13,side*29]),add3(head,[-14,16+j*3,side*13])],pink);
   for(let j=0;j<3;j++)tube([2+j*5,-57-j*7,side*22],[15+j*5,-57-j*7,side*23],1.5,1.5,cyan,5);
  }
  tube(add3(head,[20,-14,0]),add3(head,[30,3,0]),1.5,1,cyan,5);
  let last=add3(hip,[-14,4,0]);for(let i=1;i<=20;i++){const q=i/20,sweep=strike*Math.PI*1.5,angle=q*3.6+Math.sin(phase*.5)*.25+sweep,next=[-25-Math.sin(angle)*q*125,-57-q*65+Math.cos(angle)*q*35,Math.sin(q*3-sweep)*q*55];tube(last,next,12*(1-q)+1,11*(1-q)+.2,i%5===0?cyan:navy,7);if(i%3===0)face([last,next,[next[0]-8,next[1]-12,next[2]+5]],pink);last=next;}
 }else if(e.quadruped){
  const strike=e.attackPose||0,hip=[-37,-55,0],chest=[28+strike*15-ar.wind*8,-69+ar.wind*4,0],head=[55+strike*23-ar.wind*13,-81+strike*12+ar.wind*7,0];
  tube(hip,chest,18,24,dark,8);ball(chest,[27,23,23],dark);tube(chest,head,14,12,armor);ball(head,[19,16,17],dark);tube(add3(head,[10,5,0]),add3(head,[35,9,0]),12,6,armor);
  for(let leg=0;leg<4;leg++){const front=leg<2,side=leg%2?1:-1,q=phase+(leg===0||leg===3?0:Math.PI),stride=e.moving?Math.sin(q)*18:0,lift=e.moving?Math.max(0,Math.cos(q))*12:0,root=[front?30:-35,front?-62:-51,side*16],joint=[(front?33:-26)-stride*.4,-29-lift*.3,side*20],foot=[(front?37:-40)+stride,-3-lift,side*21];rigLimb(root,joint,foot,dark,7);ball(add3(foot,[7,0,0]),[12,4,7],armor);for(let claw=0;claw<3;claw++)tube(add3(foot,[14,0,claw*4-4]),add3(foot,[20,1,claw*4-4]),1.3,0,[121,128,126],4)}
  for(const side of [-1,1]){face([add3(head,[0,-10,side*10]),add3(head,[-13,-30,side*18]),add3(head,[-12,0,side*14])],armor);ball(add3(head,[12,-2,side*14]),[3,2,1],glow);for(let i=0;i<6;i++)face([[20-i*11,-80,side*15],[8-i*11,-98-i%2*5,side*20],[8-i*11,-64,side*21]],armor)}
  let last=add3(hip,[-12,0,0]);for(let i=1;i<=11;i++){const q=i/11,next=[-49-q*82,-55+Math.sin(q*3-phase*.6)*q*22,Math.sin(q*4-phase*.6)*q*25];tube(last,next,7*(1-q)+1,6*(1-q)+.2,dark,5);last=next;}
 }else{
  const lean=-ar.wind*14+ar.reach*22,hip=[-8,-83+ar.wind*5,0],chest=[12+lean,-137+ar.wind*6,0],head=[25+lean,-176+ar.wind*7,0];
  tube(hip,chest,19,e.boss?27:24,dark,8);ball(chest,[25,26,25],dark);tube(chest,head,11,9,dark);
  for(const side of [-1,1]){
   const stride=walk*side*25,foot=[stride,-3-Math.max(0,walk*side)*10,side*15],knee=[16-stride*.4,-40-Math.max(0,walk*side)*7,side*16];
   rigLimb(add3(hip,[0,0,side*13]),knee,foot,dark,10);ball(add3(foot,[7,0,0]),[18,5,8],armor);
   for(let claw=0;claw<3;claw++)tube(add3(foot,[16,-1,claw*5-5]),add3(foot,[24,1,claw*5-5]),2,.2,[102,112,113],4);
   const strike=e.attackPose||0,shoulder=add3(chest,[0,1,side*24]),elbow=[3-walk*side*12+lean-ar.wind*14,-96-strike*22-ar.wind*8,side*34],hand=boora?(side>0?[24+strike*80,-137,side*24]:[20,-135,side*24]):moora?[30+strike*60,-140+strike*65,side*(28-strike*15)]:pygon?[24+strike*60,-115-strike*15,side*24]:[24+walk*side*17+(side>0?strike*54:strike*15)-ar.wind*(side>0?20:7),-60-strike*(side>0?49:23)-ar.wind*27,side*29];
   rigLimb(shoulder,elbow,hand,dark,7);ball(hand,[7,10,7],armor);
   for(let finger=0;finger<4;finger++){const base=add3(hand,[2,6,finger*3-5]),mid=add3(base,[6,12,0]);tube(base,mid,1.6,1.1,armor,4);tube(mid,add3(mid,[6,-3,0]),1.1,.2,[110,119,116],4)}
  }
  rigBall(head,[17,22,17],moora||boora?pale:dark,6,10);
  if(!moora&&!boora&&!pygon){tube(add3(head,[8,5,0]),add3(head,[32,10,0]),12,6,armor);for(const side of [-1,1]){face([add3(head,[3,-12,side*12]),add3(head,[-13,-34,side*20]),add3(head,[-10,-6,side*16])],armor);ball(add3(head,[15,-5,side*12]),[3,2,1],glow)}}
  else for(const side of [-1,1]){face([add3(head,[14,-5,side*4]),add3(head,[15,-6,side*11]),add3(head,[13,-2,side*9])],[18,22,24]);ball(add3(head,[14.8,-4,side*8]),[.5,1,1],glow)}
  // Layered mane follows the head; Boora's pale chest is exposed between dark ribs.
  for(let i=0;i<14;i++){const a=i*2.4,root=add3(head,[-5+Math.cos(a)*12,-15,Math.sin(a)*16]),end=add3(root,[-18-Math.sin(phase*.7+i)*3,22+i%4*8,Math.sin(a)*9]);tube(root,end,3,0,dark,4)}
  if(boora){ball(add3(chest,[19,-1,0]),[6,24,20],pale);for(let i=0;i<5;i++)for(const side of [-1,1])tube([28,-152+i*8,side*3],[23,-148+i*8,side*18],1,1,dark,4)}
  if(pygon){for(let i=0;i<6;i++)tube([32,-155+i*9,-15],[34,-155+i*9,15],2,2,i%2?armor:glow,5);ball([38,-63,26],[10,12,10],glow)}
  if(moora){for(const side of [-1,1]){const root=add3(chest,[-14,-6,side*17]),flap=Math.sin(phase*.5)*13,elbow=[-40,-163-flap,side*52],tip=[-65,-192-flap*2,side*100];tube(root,elbow,6,3,dark);tube(elbow,tip,3,1,dark);face([root,elbow,tip,[-75,-104,side*65]],dark);for(let i=0;i<15;i++){const q=i/14,base=[-45,-173+q*58,side*(50+q*18)],end=[-75-q*34,-205+q*120-flap,side*(118-q*25)];tube(base,end,4,0,i%2?dark:armor,4)}}}
  if(!moora){let last=add3(hip,[-14,7,0]);for(let i=1;i<=13;i++){const q=i/13,next=[-22-95*Math.sin(q*1.8),-76+q*75-Math.sin(q*3)*20,Math.sin(q*4-phase*.65)*q*28];tube(last,next,9*(1-q)+1,8*(1-q)+.3,pygon?armor:dark,5);last=next}}
  // Coarse mantle ridges preserve the Ammatari's ragged, predatory outline.
  if(!moora&&!boora&&!pygon)for(let i=0;i<7;i++)face([[-10,-152+i*8,-13],[-30-i%3*4,-160+i*8,0],[-10,-152+i*8,13]],armor);
 }
 ellipse(e.x,H*.78+3,(e.boss?55:34)*Math.max(.4,1-(e.z||0)/450),5,'#0007');
 faces.sort((a,b)=>a.depth-b.depth);g.save();g.lineJoin='round';for(const f of faces){g.beginPath();f.pts.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();paintRigFace(f)}g.restore();
 }finally{rigProject=oldProject;rig.faces=oldFaces}
 const barY=center[1]-(flying?145:e.boss?265:e.quadruped?110:178);g.fillStyle='#07100dd9';g.fillRect(e.x-30,barY,60,4);g.fillStyle=e.boss?'#d0a5eb':e.heavy?'#c2a66b':'#75aa92';g.fillRect(e.x-30,barY,60*Math.max(0,e.hp/e.max),4);
 if(e.telegraph>0){ring(e.x,H*.78,45+(1-e.telegraph)*12,8,e.boss?'#de8eea':'#d4c58e',2)}
}
beast=drawCreature;
const encounterFX=drawPowers;drawPowers=function(){encounterFX();g.save();
 for(const v of deathClouds){g.globalAlpha=Math.min(1,v.age/.08)*(1-v.age/v.life);const cloud=g.createRadialGradient(v.x,v.y,0,v.x,v.y,v.r);cloud.addColorStop(0,'#020305');cloud.addColorStop(.6,'#090b0e');cloud.addColorStop(1,'#090b0e00');g.fillStyle=cloud;g.fillRect(v.x-v.r,v.y-v.r,v.r*2,v.r*2)}g.globalAlpha=1;
 for(const d of acidDrops){g.shadowColor='#694379';g.shadowBlur=10;if(d.type==='pygon'){for(let i=4;i>=1;i--)ellipse(d.x-d.vx*.025*i,d.y-d.vy*.025*i,15-i,14-i,'#0b061a66');ellipse(d.x,d.y,16,16,'#08030f');ring(d.x,d.y,17,17,'#7c4a92',2)}else{ellipse(d.x,d.y,7,11,'#170e24');ring(d.x,d.y,7,10,'#8b55a8',1)}}
 const boss=enemies.find(e=>(e.boss||e.lesser)&&e.hp>0);if(boss){const x=W*.33,y=H*.25;g.shadowBlur=0;g.fillStyle='#06090ddd';g.fillRect(x,y,W*.34,30);g.fillStyle='#a47cbd';g.fillRect(x+3,y+24,(W*.34-6)*Math.max(0,boss.hp/boss.max),3);g.fillStyle='#ead9f0';g.font='12px Georgia';g.textAlign='center';g.fillText(boss.name+' · '+Math.ceil(boss.hp)+' / '+boss.max+' HP',W*.5,y+15)}g.restore()};
const weatherBackground=background;background=function(){weatherBackground();g.save();const wind=1+Math.min(2.5,wave*.08);g.strokeStyle=darkWave()?'#a8c6df32':'#abd2b31a';g.lineWidth=1;for(let i=0;i<55;i++){const x=(i*113+t*90*wind)%(W+80)-40,y=(i*71+t*(darkWave()?230:24))%(H*.78);g.beginPath();g.moveTo(x,y);g.lineTo(x+wind*3,y+(darkWave()?15:3));g.stroke()}for(let i=0;i<14;i++){const x=(i*173+t*35*wind)%(W+80)-40,y=70+(i*67)%(H*.65)+Math.sin(t+i)*18;g.save();g.translate(x,y);g.rotate(t*.7+i);ellipse(0,0,4,1.3,'#95ab6855');g.restore()}g.restore()};
const waterFloor=drawForestFloor;drawForestFloor=function(){waterFloor();g.save();for(let i=0;i<7;i++){const x=70+i*151,y=H*.78+24+i%3*22;ellipse(x,y,36+i%2*20,5,'#74a5a522');for(let j=0;j<3;j++){const q=(t*.5+i*.23+j*.33)%1;g.globalAlpha=(1-q)*.35;ring(x+Math.sin(i)*20,y,3+q*26,1+q*3,'#a4d2cf',.7)}}g.globalAlpha=1;if(wave>=18){for(let i=0;i<4;i++)ring(W*.76,H*.78+15+i*10,120+Math.sin(t*1.3-i)*12,4,'#d8e8bc22',1)}g.restore()};

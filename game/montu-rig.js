// A small software 3D renderer: articulated meshes, perspective and depth sorting.
// Coordinates and lighting are calculated in 3D, then composited into the arena.
const rig={blend:0,pose:null,yaw:0,lastX:430,lastZ:0,phase:0,landing:0,lastTime:0,faces:[]};
const add3=(a,b)=>a.map((v,i)=>v+b[i]);
function rigProject(v){const co=Math.cos(rig.yaw),si=Math.sin(rig.yaw);let x=v[0]*co+v[2]*si,z=-v[0]*si+v[2]*co,y=v[1];if(p.z>0){const a=(p.flip||0)*p.face,cy=y+98;[x,y]=[x*Math.cos(a)-cy*Math.sin(a),x*Math.sin(a)+cy*Math.cos(a)-98]}const perspective=680/(680-z);return [p.x+x*perspective,H*.78-p.z-(rig.chargeLift||0)+y*perspective,z]}
function rigFace(vertices,color){const pts=vertices.map(rigProject),a=vertices[0],b=vertices[1],c=vertices[2],u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;const normal=(n[0]*-.4+n[1]*-.7+n[2]*.6)/len;const light=.58+.62*Math.abs(normal),rim=Math.pow(1-Math.abs(n[2]/len),3)*12;rig.faces.push({pts,depth:pts.reduce((s,v)=>s+v[2],0)/pts.length,color:color.map(v=>Math.min(255,Math.round(v*light+rim)))})}
function rigTube(a,b,r1,r2,color,sides=10){sides=Math.max(sides,r1>6?10:6);const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d)||1,n=d.map(v=>v/len),ref=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];let u=[n[1]*ref[2]-n[2]*ref[1],n[2]*ref[0]-n[0]*ref[2],n[0]*ref[1]-n[1]*ref[0]],ul=Math.hypot(...u)||1;u=u.map(v=>v/ul);const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];let rings=[[],[]];for(let i=0;i<sides;i++){let angle=i/sides*Math.PI*2;for(let k=0;k<2;k++)rings[k].push((k?b:a).map((x,j)=>x+(u[j]*Math.cos(angle)+v[j]*Math.sin(angle))*(k?r2:r1)))}for(let i=0;i<sides;i++){let j=(i+1)%sides;rigFace([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],color)}rigFace(rings[0],color);rigFace(rings[1],color)}
function rigBall(center,radii,color,rings=6,sides=10){for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){const point=(a,b)=>{const ph=a/rings*Math.PI,th=b/sides*Math.PI*2;return [center[0]+Math.sin(ph)*Math.cos(th)*radii[0],center[1]+Math.cos(ph)*radii[1],center[2]+Math.sin(ph)*Math.sin(th)*radii[2]]};rigFace([point(j,i),point(j+1,i),point(j+1,i+1),point(j,i+1)],color)}}
function rigLimb(a,b,c,color,width){rigTube(a,b,width,width*.82,color);rigBall(b,[width*.88,width*.88,width*.88],color);rigTube(b,c,width*.8,width*.6,color)}
function rigKnee(hip,foot){const dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.min(88,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,45*45-d*d/4));return [(hip[0]+foot[0])/2+bend,(hip[1]+foot[1])/2,hip[2]]}
function rigElbow(shoulder,hand,side){const d=hand.map((v,i)=>v-shoulder[i]),length=Math.hypot(...d)||1,mid=shoulder.map((v,i)=>(v+hand[i])/2),bend=Math.sqrt(Math.max(4,45*45-Math.min(89,length)**2/4));return [mid[0]-bend*.3,mid[1]+bend*.6,mid[2]+side*bend*.65]}
function drawRigMontu(){
 const dt=Math.min(.05,Math.max(0,t-rig.lastTime));rig.lastTime=t;const speed=dt?(p.x-rig.lastX)/dt:0;rig.lastX=p.x;const running=(mode==='play'||mode==='journey')&&Math.abs(speed)>15&&!power.hold&&!p.attack;
 rig.blend+=(Number(running)-rig.blend)*(1-Math.exp(-dt*12));rig.phase+=dt*(8+Math.abs(speed)*.025)*rig.blend;
 const targetYaw=(p.attack?p.staffFace:p.face)===1?-.36:Math.PI+.36;let delta=Math.atan2(Math.sin(targetYaw-rig.yaw),Math.cos(targetYaw-rig.yaw));rig.yaw+=delta*(1-Math.exp(-dt*16));
 if(rig.lastZ>0&&p.z===0)rig.landing=1;rig.lastZ=p.z;rig.landing=Math.max(0,rig.landing-dt*5);
 const breath=Math.sin(t*2.4)*1.3*(1-rig.blend);
 const crouch=(keys.arrowdown||keys.joydown||keys.paddown)?20:0,sink=rig.landing*13+crouch,bob=rig.blend*Math.abs(Math.sin(rig.phase))*3;
 let hip=[0,-86+sink-bob,0],shoulder=[rig.blend*9,-143+sink-bob+breath,0],head=[shoulder[0]+3,-177+sink-bob+breath,0],feet=[],knees=[],hands=[];
 for(let side of [-1,1]){const phase=rig.phase+(side===1?Math.PI:0),stride=Math.cos(phase)*30*rig.blend,lift=Math.max(0,Math.sin(phase))*22*rig.blend;let foot=[stride+side*12*(1-rig.blend), -lift,side*13];if(p.z>0)foot=[side*19,-35-Math.min(30,p.vz/22),side*13];const root=add3(hip,[0,0,side*12]);feet.push(foot);knees.push(rigKnee(root,foot));hands.push([shoulder[0]+Math.cos(phase)*22*rig.blend+10,-92+sink,side*24])}
 let staffPoints=null;
 if(p.attack>0&&p.staffMove){const pose=staffPose();hip=[pose[0],pose[1],0];shoulder=[pose[0]+pose[2]*36,pose[1]-56,0];head=[shoulder[0]+pose[2]*13,shoulder[1]-26,0];feet=[[pose[5],pose[6],-13],[pose[9],pose[10],13]];knees=[[pose[3],pose[4],-13],[pose[7],pose[8],13]];hands=[[pose[11]-Math.cos(pose[13])*30,pose[12]-Math.sin(pose[13])*30,15],[pose[11],pose[12],15]];staffPoints=[[pose[11]-Math.cos(pose[13])*49,pose[12]-Math.sin(pose[13])*49,15],[pose[11]+Math.cos(pose[13])*104,pose[12]+Math.sin(pose[13])*104,15]]}
 if(p.attack>0&&(keys.arrowleft||keys.arrowright||keys.joyleft||keys.joyright||keys.padleft||keys.padright)){for(let i=0;i<2;i++){const q=t*10+i*Math.PI;feet[i]=[Math.cos(q)*25,-Math.max(0,Math.sin(q))*15,i?13:-13];knees[i]=rigKnee(add3(hip,[0,0,i?12:-12]),feet[i])}}
 const charging=power.hold==='charge',casting=orbHold||(p.castUntil||0)>t,punching=(p.punchUntil||0)>t;
 if(charging){const rise=Math.min(1,power.held/.35);hip=[0,-90,0];shoulder=[-2,-148,0];head=[0,-181,0];feet=[[-23,0,-15],[24,0,15]];hands=[[-10,-100,-39],[12,-100,39]];rig.chargeLift=0;const crouch=Math.max(0,(power.held-2.45)/.55);hip[1]+=crouch*24;shoulder[1]+=crouch*40;head[1]+=crouch*42;hands=[[20,-100+crouch*70,-26],[25,-100+crouch*70,26]];}
 else rig.chargeLift=Math.max(0,(rig.chargeLift||0)-dt*50);
 if(casting){const q=orbHold?0:Math.min(1,1-((p.castUntil||0)-t)/.32),thrust=orbHold?0:Math.sin(Math.min(1,q/.4)*Math.PI/2)*(1-Math.max(0,(q-.65)/.35));hip=[-8+thrust*12,-75,0];shoulder=[-12+thrust*32,-130,0];head=[shoulder[0]+5,-162,0];feet=[[-40,0,-17],[43,0,17]];hands=[[16+thrust*57,-109-thrust*9,-13],[22+thrust*57,-106-thrust*9,13]];}
 if(punching){const q=Math.min(1,1-(p.punchUntil-t)/.32),hit=q<.18?-q/.18*.13:q<.48?Math.sin((q-.18)/.30*Math.PI/2):Math.pow(1-(q-.48)/.52,2),arm=power.comboPose===2?0:1;hip=[hit*8,-80,0];shoulder=[hit*19,-139,arm?hit*7:-hit*7];head=[shoulder[0]+2,-173,0];feet=[[-28,0,-16],[32,0,16]];hands=[[15,-133,-23],[19,-133,23]];hands[arm]=[20+hit*76,-132,arm?18:-18];}
 if(charging||casting||punching){knees=feet.map((foot,i)=>rigKnee(add3(hip,[0,0,i?12:-12]),foot));staffPoints=[[-32,-194,-30],[-15,-31,-30]];}
 if((p.flowUntil||0)>t){shoulder[0]+=15;shoulder[1]+=30;head[1]+=30;hands=[[25,-28,-20],[35,-18,20]];}
 if(typeof update201!=='undefined'&&update201.slam){hands[1]=[40,-25,18];shoulder[0]+=15;head[0]+=15}if(power.flash>0){shoulder[0]+=30;head[0]+=38;hands=[[0,-95,-22],[30,-90,22]]}
 // Ease the articulated body between poses without changing the collision staff.
 const poseNow={hip,shoulder,head,feet,knees,hands};
 if(!rig.pose)rig.pose=JSON.parse(JSON.stringify(poseNow));
 const mix=(a,b)=>a.map((v,i)=>Array.isArray(v)?mix(v,b[i]):v+(b[i]-v)*(1-Math.exp(-dt*(power.punchFX>0||p.attack?30:18))));
 for(const key of Object.keys(poseNow))rig.pose[key]=mix(rig.pose[key],poseNow[key]);
 ({hip,shoulder,head,feet,knees,hands}=rig.pose);
 // Keep both grip points on the exact collision staff; never interpolate hands off the shaft.
 if(p.attack>0&&p.staffMove&&!charging&&!casting&&!punching){const sp=staffPose();hands=[[sp[11]-Math.cos(sp[13])*30,sp[12]-Math.sin(sp[13])*30,15],[sp[11],sp[12],15]];}
 if(p.z===0)feet=feet.map(f=>[f[0],Math.min(0,f[1]),f[2]]);
 rig.faces=[];const skin=[174,113,73],cloth=[22,57,43],trim=[64,158,107];
 // Cloak is a curved, segmented 3D surface, pinned at the shoulders.
 for(let row=0;row<12;row++)for(let col=0;col<16;col++){const point=(r,k)=>{const q=r/12,angle=-Math.PI*.7+k/16*Math.PI*1.4,width=24+q*28,flutter=Math.sin(t*5-q*5+k*.6)*q*q*(3+rig.blend*11+(charging?12:casting?8:0));return [shoulder[0]-12-q*15-rig.blend*q*22+Math.cos(angle)*-width+flutter,shoulder[1]+q*(105-crouch*.5),Math.sin(angle)*width]};rigFace([point(row,col),point(row+1,col),point(row+1,col+1),point(row,col+1)],row===11||col===0||col===15?trim:cloth.map((v,i)=>v+(col%3===0?8:0)))}
 rigTube(hip,shoulder,20,25,cloth,10);rigTube(add3(shoulder,[0,5,0]),add3(shoulder,[0,-8,0]),26,18,[26,53,43],10);
 for(let i=0;i<2;i++){const side=i?1:-1;rigLimb(add3(hip,[0,0,side*12]),knees[i],feet[i],[33,45,38],10);rigBall(add3(feet[i],[6,-3,0]),[15,5,8],skin);const sh=add3(shoulder,[0,5,side*23]),hand=hands[i],elbow=rigElbow(sh,hand,side);rigLimb(sh,elbow,hand,skin,7);rigBall(hand,[7,8,7],skin);rigTube(sh,elbow,13,16,cloth,12);rigTube(elbow,add3(hand,[-2,-9,0]),16,10,cloth,12);rigTube(add3(hand,[-2,-13,0]),add3(hand,[-2,-9,0]),10,10,trim,12);
 for(let finger=0;finger<4;finger++)rigTube(add3(hand,[2,4,finger*3-4]),add3(hand,[5,12,finger*3-4]),1.8,1.2,skin,6);
 }
 rigTube(shoulder,head,9,10,skin);rigBall(head,[18,23,18],skin,10,16);
 // Facial planes sit on the head surface, rather than separate protruding eyeballs.
 for(let side of [-1,1]){
 const face=(y,z,offset=.35)=>{const zz=side*z;return add3(head,[18*Math.sqrt(Math.max(0,1-(y/23)**2-(zz/18)**2))+offset,y,zz])};
 rigFace([face(-7,5),face(-8,9),face(-6,14),face(-3,9)],[27,24,20]);
 rigFace([face(-6.4,6,.6),face(-7,9,.6),face(-5.8,12.8,.6),face(-4.2,9,.6)],[191,207,174]);
 rigFace([face(-6.8,8,.8),face(-6.3,10.4,.8),face(-4.4,10,.8),face(-4.3,8.5,.8)],[55,160,106]);
 rigFace([face(-6.6,9,1),face(-6.3,9.6,1),face(-4.5,9.6,1),face(-4.4,9,1)],[13,24,18]);
 rigFace([face(-10,5,.7),face(-11,9,.7),face(-9,14,.7),face(-8.8,10,.7)],[24,21,18]);
 rigFace([face(-2,7,.7),face(-1,9,.7),face(13,8,.7)],[234,231,211]);
 rigFace([face(-1,11,.7),face(0,12.5,.7),face(10,12,.7)],[225,224,206]);
 }
 rigFace([add3(head,[17,-5,-2]),add3(head,[19,5,0]),add3(head,[17,7,3]),add3(head,[17,7,-3])],[145,91,59]);
 rigFace([add3(head,[15.4,11,-5]),add3(head,[16.1,10,0]),add3(head,[15.4,11,5]),add3(head,[15.7,12,0])],[78,47,36]);

 // Layered curling locs: tapered strands with a dark core and warm rim.
 for(let i=0;i<30;i++){const a=i*2.399,r=12+i%5*2,root=add3(head,[Math.cos(a)*r,-20+i%3,Math.sin(a)*r]);let last=root;for(let j=1;j<=6;j++){const q=j/6,point=add3(root,[-q*(8+rig.blend*8)+Math.sin(i+j*2)*3, -Math.sin(q*Math.PI)*11+q*(19+i%6*5),Math.sin(a)*q*12+Math.cos(j*2+i)*3]);rigTube(last,point,3.1-q,2.8-q,[25+i%3*4,22+i%3*3,17+i%3*2],5);last=point}}

 // Emerald sun stitched on the cloak's back.
 const sun=[shoulder[0]-31,shoulder[1]+32,0];for(let i=0;i<12;i++){let a=i*Math.PI/6;rigTube(add3(sun,[0,Math.cos(a)*11,Math.sin(a)*11]),add3(sun,[-1,Math.cos(a)*17,Math.sin(a)*17]),1,1,trim,4)}rigBall(sun,[2,9,9],trim);
 if(!staffPoints)staffPoints=[add3(hands[1],[4,77,0]),add3(hands[1],[-9,-89,0])];rigTube(...staffPoints,3,3,[192,204,214]);rigBall(staffPoints[1],[4,5,4],[225,233,238]);
 ellipse(p.x,H*.78+3,Math.max(22,50-p.z*.06),6,'#0007');
 rig.faces.sort((a,b)=>a.depth-b.depth);g.save();g.lineJoin='round';for(const f of rig.faces){g.beginPath();f.pts.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();paintRigFace(f)}
 g.restore();
}
const illustratedMontu=montu,originalStaffSegment=staffSegment;
let useRig=true;
montu=function(){if(useRig)drawRigMontu();else illustratedMontu()};
staffSegment=function(pose){if(!useRig)return originalStaffSegment(pose);const a=pose[13],near=rigProject([pose[11]-Math.cos(a)*49,pose[12]-Math.sin(a)*49,15]),far=rigProject([pose[11]+Math.cos(a)*104,pose[12]+Math.sin(a)*104,15]);return [near[0],near[1],far[0],far[1]]};
$('visualMode').onclick=()=>{useRig=!useRig;$('visualMode').textContent=useRig?'3D MONTU':'ILLUSTRATED';rig.lastX=p.x;rig.lastZ=p.z;rig.blend=0};
const originalStart=start;start=function(){originalStart();Object.assign(rig,{blend:0,pose:null,yaw:-.36,lastX:p.x,lastZ:0,phase:0,landing:0,lastTime:t})};$('start').onclick=start;


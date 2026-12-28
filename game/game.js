const c=document.querySelector('canvas'),g=c.getContext('2d'),$=id=>document.getElementById(id==='barrier'?'charge':id);let W=1000,H=600,t=0,last=0,mode='ready',wave=1,coins=0,kills=0,target=10,spawn=0,spawned=0,enemies=[],particles=[],orbs=[],keys={},levels={power:0,vitality:0,recovery:0},burstFX=0,best=0;try{best=+localStorage.getItem('sunenBest')||0}catch{}let p={x:430,hp:balanceSettings.startHP,max:balanceSettings.startHP,hit:0,attack:0,cool:0,face:1,z:0,vz:0,shot:0};$('record').textContent='BEST WAVE · '+best;
let renderScale=1,renderQuality=1;
function resize(){
 const r=c.getBoundingClientRect();if(r.width<1||r.height<1)return;
 const oldH=H;W=1000;H=W*r.height/r.width;
 // Use native physical pixels, capped by a total pixel budget (not a fixed 2560px width).
 const dpr=Math.min(3,Math.max(1,window.devicePixelRatio||1));
 const mobile=typeof matchMedia==='function'&&matchMedia('(pointer: coarse), (hover: none) and (max-width: 1200px)').matches;
 const profile=typeof releaseGraphicsProfile==='function'?releaseGraphicsProfile():null;
 const budget=profile?(mobile?profile.mobile:profile.desktop):(mobile?1400000:8400000);
 renderScale=Math.max(.3,Math.min(r.width/W*Math.min(dpr,profile?.dpr||3),Math.sqrt(budget/(W*H)))*renderQuality);
 const bw=Math.max(1,Math.round(W*renderScale)),bh=Math.max(1,Math.round(H*renderScale));
 if(c.width!==bw||c.height!==bh){c.width=bw;c.height=bh;}
 g.setTransform(c.width/W,0,0,c.height/H,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality=mobile&&(!profile||budget<2200000)?'medium':'high';
 if(last!==0&&typeof shiftPresentationCoordinates==='function'&&Math.abs(oldH-H)>0.01)shiftPresentationCoordinates((H-oldH)*.78);
}
window.addEventListener('resize',resize);resize();
function spark(x,y,color,n=12){for(let i=0;i<n&&particles.length<(typeof releaseParticleBudget==='function'?releaseParticleBudget():360);i++)particles.push({x,y,vx:(Math.random()-.5)*260,vy:-Math.random()*220,life:.5+Math.random()*.4,color})}
function start(){wave=1;coins=0;kills=0;target=waveTarget(1);spawned=0;spawn=.5;enemies=[];particles=[];orbs=[];keys={};smoke=[];resetPowers();levels={power:0,vitality:0,recovery:0};p={x:430,hp:balanceSettings.startHP,max:balanceSettings.startHP,hit:0,attack:0,cool:0,face:1,z:0,vz:0,shot:0};mode='play';$('overlay').style.display='none';sync();resetJoystick();syncMusic()}
function sync(){ $('health').style.width=Math.max(0,p.hp/p.max*100)+'%';$('hpText').textContent=Math.ceil(p.hp)+' / '+p.max;$('wave').textContent='WAVE '+String(wave).padStart(2,'0');$('coins').textContent=coins;for(let key of Object.keys(levels)){let cost=30+levels[key]*25;$(key+'Cost').textContent=cost+' shards ↗';document.querySelector('[data-up="'+key+'"]').disabled=coins<cost||!['play','pause'].includes(mode)}$('powerText').textContent='Base damage · see combat buttons';$('vitalityText').textContent='Vitality · '+p.max+' health';$('recoveryText').textContent='Restore · '+levels.recovery+' health / sec'}
$('start').onclick=start;document.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{let k=b.dataset.up,cost=30+levels[k]*25;if(coins<cost||!['play','pause'].includes(mode))return;coins-=cost;levels[k]++;if(k==='vitality'){p.max+=35;p.hp=Math.min(p.max,p.hp+50)}sync()});
function burst(){if(mode!=='play'||p.cool>0)return;p.cool=5;power.sunburst=.75;power.sunX=p.x;power.sunY=H*.78-p.z-240;enemies.forEach(e=>{if(onScreen(e)){e.hp-=moveDamage(balanceAmount("montu","sunburst"));e.flash=.25;spark(e.x,H*.78-(e.z||0)-70,'#b4ffd2',6)}})}$('burst').onclick=burst;
function pause(){resetJoystick();if(mode==='play'){keys={};cancelPowerHolds();mode='pause';$('overlay').style.display='flex';$('oLabel').textContent='TAKE A BREATH';$('oTitle').textContent='The light waits.';$('oText').textContent='Your battle is paused.';$('start').textContent='RESUME →';$('start').onclick=pause}else if(mode==='pause'){mode='play';$('overlay').style.display='none';$('start').onclick=start}syncMusic()}$('pause').onclick=pause;
function jump(){if(power.hold||power.halo||mode!=='play'||(p.jumps||0)>=2)return;p.jumps=(p.jumps||0)+1;p.vz=p.jumps===1?810:730;p.flip=0;p.flipping=true;spark(p.x,H*.78-p.z,'#69ffab',18)}
function staff(){
 if(power.hold||power.halo||mode!=='play'||p.attack>0)return;
 const options=staffMoves.filter((_,i)=>i!==p.lastStaff);
 const move=options[Math.floor(Math.random()*options.length)];
 p.lastStaff=staffMoves.indexOf(move);p.staffMove=move;p.staffTime=0;p.staffHits=new Set();p.staffFace=p.face;p.attack=move.duration;
 message(move.name+' · staff technique');
}

function shoot(){if(mode!=='play'||power.hold||power.halo||p.shot>0)return;p.shot=.11;orbs.push({x:p.x+p.face*75,y:H*.78-p.z-118,vx:p.face*700,life:2,damage:balanceAmount("montu","orb"),r:10});spark(p.x+p.face*75,H*.78-p.z-118,'#b5ffd5',4)}
for(const [id,key] of [['staff','q']]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();keys[key]=true;b.classList.add('held');b.setPointerCapture(e.pointerId);if(key==='w')jump();if(key==='q')staff();if(key==='k')shoot()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[key]=false;b.classList.remove('held')}}
function poly(points,fill,stroke){g.beginPath();points.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.stroke()}}function ellipse(x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function oldBackground(){let floor=H*.78;let bg=g.createRadialGradient(500,100,20,500,230,700);bg.addColorStop(0,'#234534');bg.addColorStop(.45,'#102820');bg.addColorStop(1,'#030a0c');g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#5a796020';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.ellipse(500,floor+30,540+i*48,330+i*38,0,Math.PI,Math.PI*2);g.stroke()}for(let i=0;i<10;i++){let x=i*115-30;g.fillStyle='#040e10';g.beginPath();g.roundRect(x,floor-105,66,115,[34,34,0,0]);g.fill();g.strokeStyle='#41634b40';g.stroke()}poly([[452,0],[555,0],[553,102],[529,89],[519,125],[492,100],[478,115],[452,88]],'#14231e','#4e6953');for(let i=0;i<12;i++){let x=40+i*88;g.strokeStyle='#1c3426';g.lineWidth=5;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+50,80,x-50,50,x+10,110+Math.sin(i)*65);g.stroke()}for(let i=0;i<19;i++){let x=485+Math.sin(i*3.2)*52,y=100+(i%5)*16;g.shadowColor='#d8fca4';g.shadowBlur=18;ellipse(x,y,3,7,'#d0eaa4')}g.shadowBlur=0;let grd=g.createLinearGradient(0,floor,0,H);grd.addColorStop(0,'#274234');grd.addColorStop(1,'#091416');g.fillStyle=grd;g.fillRect(0,floor,W,H-floor);g.strokeStyle='#789b6030';for(let i=0;i<9;i++){g.beginPath();g.moveTo(0,floor+i*i*3);g.lineTo(W,floor+i*i*3);g.stroke()}for(let i=0;i<40;i++){let x=(i*147.3+t*(i%3+1)*3)%1000,y=(i*83.1)%floor;ellipse(x,y,1,1,'#a5c78466')}ellipse(500,floor+50,100,12,'#05100e');}
function legacyMontu(){let y=H*.78-p.z,bob=Math.sin(t*8)*2;g.save();ellipse(p.x,H*.78+3,Math.max(12,40-p.z*.09),7,'#0006');g.translate(p.x,y+bob);g.scale(p.face,1);g.strokeStyle='#694634';g.lineWidth=11;g.lineCap='round';for(let s of [-1,1]){g.beginPath();g.moveTo(s*12,-30);g.lineTo(s*15+Math.sin(t*9)*((keys.d)?9:0),-4);g.lineTo(s*15+8,0);g.stroke()}poly([[-21,-102],[16,-102],[31,-20],[10,-25],[-5,-17],[-37,-25]],p.hit>0?'#759f78':'#0a1113','#4ea679');g.lineWidth=2;g.strokeStyle='#3bba7b';g.beginPath();g.moveTo(-20,-95);g.lineTo(-33,-28);g.lineTo(-17,-25);g.stroke();ellipse(-4,-68,9,9,'#739b52');g.strokeStyle='#86be6b';for(let i=0;i<8;i++){let a=i*Math.PI/4;g.beginPath();g.moveTo(-4+Math.cos(a)*12,-68+Math.sin(a)*12);g.lineTo(-4+Math.cos(a)*17,-68+Math.sin(a)*17);g.stroke()}ellipse(1,-115,17,21,'#7b5039');g.fillStyle='#d7c6a2';g.fillRect(10,-120,5,5);g.strokeStyle='#151414';g.lineWidth=6;for(let i=0;i<8;i++){g.beginPath();g.moveTo(-14+i*4,-132);g.quadraticCurveTo(-24+i*5,-113,-22+i*4,-91+Math.sin(i)*4);g.stroke()}g.strokeStyle='#83583e';g.lineWidth=10;g.beginPath();g.moveTo(14,-88);g.lineTo(p.attack>.28?60:27,-66);g.stroke();g.shadowColor='#5effa3';g.shadowBlur=22;ellipse(p.attack>.28?64:30,-67,7,8,'#b5ffd5');if(p.attack>.28){g.strokeStyle='#bbffd7';g.lineWidth=4;g.beginPath();g.arc(20,-70,70,-1,.8);g.stroke()}g.shadowBlur=0;g.save();g.translate(26,-67);g.rotate(p.attack>0?-1.3+(.46-p.attack)*6:-.18);g.strokeStyle='#c4cbd1';g.lineWidth=7;g.beginPath();g.moveTo(0,62);g.lineTo(0,-78);g.stroke();g.strokeStyle='#eef2f5';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-4,-7+i*5);g.lineTo(4,-3+i*5);g.stroke()}g.shadowBlur=0;ellipse(0,-82,4,6,'#e1e7eb');g.restore();g.restore();g.shadowBlur=0}
function legacyBeast(e){let y=H*.78;g.save();g.translate(e.x,y);g.scale(e.x>p.x?-1:1,1);let s=e.boss?1.65:1;g.scale(s,s);ellipse(0,1,35,8,'#0008');let b=Math.sin(t*10+e.x)*4;poly([[-32,-9],[-24,-55],[-35,-80],[-10,-67],[4,-85],[15,-65],[32,-46],[45,-35],[20,-30],[14,-7],[5,-7],[4,-30],[-12,-30],[-21,-7]],e.flash>0?'#769590':'#070a11','#3b3c51');poly([[-10,-66],[-20,-98],[0,-76]],'#111322');ellipse(15,-52,4,2,e.boss?'#ffac75':'#cb77e4');g.strokeStyle='#555064';g.lineWidth=3;g.beginPath();g.moveTo(-25,-40);g.lineTo(-47,-23+b);g.stroke();g.fillStyle='#a37dba';g.fillRect(-25,-110,50*Math.max(0,e.hp/e.max),3);g.restore()}
function step(dt){
 if(mode!=='play')return;
 updatePowers(dt);updateFlash(dt);p.shot=Math.max(0,p.shot-dt);
 if(typeof releaseFlightActive==='function'&&releaseFlightActive())updateMontuFlight(dt);else{p.vz-=1500*dt;p.z+=p.vz*dt;}
 if(p.z<=0){p.z=0;p.vz=0;p.jumps=0;p.flip=0;p.flipping=false}
 else if(p.flipping){p.flip=Math.min(Math.PI*2,(p.flip||0)+dt*12);if(p.flip>=Math.PI*2)p.flipping=false}
 if(keys.q||keys.padstaff)staff();p.cool=Math.max(0,p.cool-dt);p.hit=Math.max(0,p.hit-dt);movePlayerGround(dt,false);updateStaff(dt);
 p.hp=Math.min(p.max,p.hp+levels.recovery*dt);
 p.x=Math.max(45,Math.min(955,p.x));spawn-=dt;
 if(spawn<=0&&spawned<target&&enemies.length<7&&(spawned<target-1||enemies.length===0)){enemies.push(createEncounterEnemy(wave,spawned));spawned++;spawn=1.15}
 for(const e of enemies){e.hit=Math.max(0,(e.hit||0)-dt);e.flash=Math.max(0,(e.flash||0)-dt);e.stun=Math.max(0,(e.stun||0)-dt);if(e.hp>0)updateEnemy(e,dt)}
 advanceLumenOrbs(dt,enemies,false);
 enemies=enemies.filter(e=>{if(e.hp<=0){coins+=e.boss?60:12;kills++;enemyDefeated(e);return false}return !e.departed});
 if(p.hp<=0){p.hp=0;mode='over';keys={};resetJoystick();syncMusic();cancelPowerHolds();power.halo=0;$('overlay').style.display='flex';$('oLabel').textContent='THE LIGHT WILL RISE AGAIN';$('oTitle').textContent='A spark remains.';$('oText').textContent='Wave '+wave+' reached · '+kills+' Ammatari defeated.';$('start').textContent='RISE AGAIN →';$('start').onclick=start}
 else if(spawned===target&&!enemies.length){wave++;target=waveTarget(wave);spawned=0;spawn=2;p.hp=Math.min(p.max,p.hp+balanceSettings.waveHeal);if(wave>best){best=wave;try{localStorage.setItem('sunenBest',best)}catch{}$('record').textContent='BEST WAVE · '+best}}
 sync();syncPowers();
}
let simulationDebt=0;
function frame(now){requestAnimationFrame(frame);try{let dt=Math.min(Math.max(0,(now-last)/1000),.25);last=now;if(document.hidden||document.body.classList.contains('orientation-blocked')){simulationDebt=0;return}if(typeof trackVisualPerformance==='function')trackVisualPerformance(dt);if(typeof pollXboxController==='function')pollXboxController(now);if(mode==='pause'||mode==='ready'){simulationDebt=0;}else{simulationDebt+=dt;for(let n=0;simulationDebt>=1/60&&n<15;n++){if(typeof captureVisualTick==='function')captureVisualTick();t+=1/60;step(1/60);simulationDebt-=1/60;}}if(typeof releaseSkipFrame==='function'&&releaseSkipFrame(now)){sync();return}const restoreVisual=typeof beginVisualFrame==='function'?beginVisualFrame(simulationDebt*60):()=>{};try{background();drawForestFloor();drawBirds();atmosphericFX(dt);enemies.forEach(beast);montu();drawPowers();for(const o of orbs){g.shadowColor='#70ffac';g.shadowBlur=26;ellipse(o.x,o.y,o.r||10,o.r||10,'#d8ffe6');g.shadowBlur=0;g.strokeStyle='#8effb8aa';g.lineWidth=4;g.beginPath();g.moveTo(o.x,o.y);g.lineTo(o.x-Math.sign(o.vx)*30,o.y);g.stroke()}if(mode!=='pause'){burstFX=Math.max(0,burstFX-dt);particles.forEach(v=>{v.x+=v.vx*dt;v.y+=v.vy*dt;v.vy+=300*dt;v.life-=dt});particles=particles.filter(v=>v.life>0)}particles.forEach(v=>{g.globalAlpha=Math.min(1,v.life*2);ellipse(v.x,v.y,3,3,v.color)});g.globalAlpha=1;if(burstFX>0){g.strokeStyle='#b4ffd1';g.globalAlpha=burstFX;g.lineWidth=8;g.beginPath();g.ellipse(p.x,H*.78-40,(.7-burstFX)*500,(.7-burstFX)*280,0,0,Math.PI*2);g.stroke();g.globalAlpha=1}}finally{restoreVisual()}}catch(error){console.error('Game frame failed',error);g.restore();g.setTransform(c.width/W,0,0,c.height/H,0,0);if(typeof saveProgress==='function')saveProgress();mode='pause';$('overlay').style.display='flex';$('oTitle').textContent='Your light is safe.';$('oText').textContent='An animation was interrupted. Resume your saved journey or refresh.';}}sync();

// Cancel selection/long-press defaults only inside the dedicated game surface.
const touchControls=document.querySelector('.controls');
for(const region of [touchControls,document.querySelector('.arena')]) {
  region.addEventListener('selectstart',e=>e.preventDefault());
  region.addEventListener('contextmenu',e=>e.preventDefault());
  region.addEventListener('dragstart',e=>e.preventDefault());
}
touchControls.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
for(const id of ['staff','orb']) {
  $(id).addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
}

const characterAtlas=new Image();characterAtlas.src='assets/characters.png';
let smoke=[],fxClock=0;
function illustratedSprite(sx,sw,dx,dy,dw,dh,phase,strength){
 // Fine horizontal strips keep the illustrated cloth coherent while it ripples.
 const strips=24;
 for(let i=0;i<strips;i++){
  const q=i/strips,sh=1024/strips;
  const cloth=Math.sin(phase-q*8)*strength*Math.sin(q*Math.PI);
  g.drawImage(characterAtlas,sx,i*sh,sw,sh,dx+cloth,dy+q*dh,dw,dh/strips+.6);
 }
}
function lightning(x,y,seed,scale=1){
 g.save();g.translate(x,y);g.strokeStyle='#9dffd4';g.shadowColor='#00ff91';g.shadowBlur=13;g.lineWidth=1.6;
 g.beginPath();for(let i=0;i<9;i++){const yy=-165+i*20;const xx=Math.sin(seed+i*2.7)*15+Math.cos(i*4+seed)*7;i?g.lineTo(xx*scale,yy):g.moveTo(xx*scale,yy)}g.stroke();g.restore();
}
function montu(){
 if(p.attack>0&&p.staffMove){drawStaffMontu();return;}
 if(!characterAtlas.complete||!characterAtlas.naturalWidth)return legacyMontu();
 const moving=mode==='play'&&(keys.arrowleft||keys.arrowright||keys.joyleft||keys.joyright||keys.padleft||keys.padright),air=p.z>0;
 const gait=moving?Math.sin(t*13):Math.sin(t*2)*.25;
 ellipse(p.x-15*p.face,H*.78+2,Math.max(24,65-p.z*.08),6,'#0007');
 g.save();g.translate(p.x,H*.78-p.z);g.scale(p.face,1);if(p.z>0){g.translate(0,-100);g.rotate(p.flip||0);g.translate(0,100)}
 if((keys.arrowdown||keys.joydown||keys.paddown)&&p.z===0)g.scale(1.12,.7);g.rotate(power.flash>0?.22:power.punchFX>0?.12:0);
 illustratedSprite(0,810,-94,-208,174,218,t*(moving?12:3),moving?3:air?6:0);
 // Animated eye lights follow the face in the illustration.
 g.shadowColor='#24ff8b';g.shadowBlur=16;const pulse=.8+Math.sin(t*5)*.2;
 ellipse(18,-172,3*pulse,1.6,'#baffce');ellipse(26,-170,2.6*pulse,1.5,'#caffdb');g.shadowBlur=0;
 // Independently animated staff, anchored at the forward hand.
 g.save();g.translate(46,-103);g.rotate(p.attack>0?-1.6+(.46-p.attack)*6:-.18);
 g.strokeStyle='#c4cbd1';g.lineWidth=6;g.beginPath();g.moveTo(0,95);g.lineTo(0,-73);g.stroke();g.strokeStyle='#eef2f5';g.lineWidth=2;
 for(let i=0;i<5;i++){g.beginPath();g.moveTo(-4,i*4);g.lineTo(4,i*4+3);g.stroke()}
 g.shadowBlur=0;ellipse(0,-77,4,6,'#e1e7eb');g.restore();g.shadowBlur=0;
 if(p.attack>0){g.globalAlpha=p.attack*1.8;g.strokeStyle='#afffd1';g.lineWidth=4;g.beginPath();g.arc(10,-90,100,-1.6,.9);g.stroke();g.globalAlpha=1}
 if(moving||air){lightning(-50,-8,Math.floor(t*16),1);lightning(53,10,Math.floor(t*19)+3,.75)}
 if(p.hit>0){g.globalAlpha=.15;ellipse(0,-100,75,105,'#c8ffd5');g.globalAlpha=1}g.restore();
}
function originalBeast(e){
 if(!characterAtlas.complete||!characterAtlas.naturalWidth)return legacyBeast(e);
 const scale=e.boss?1.45:1,phase=t*9+e.x*.02;
 ellipse(e.x,H*.78+3,45*scale,9,'#0009');g.save();g.translate(e.x,H*.78+Math.sin(phase)*3);g.scale(e.x>p.x?-scale:scale,scale);
 g.rotate(Math.sin(phase)*.035);illustratedSprite(810,726,-73,-170,147,176,phase,3);
 if(e.flash>0){g.globalCompositeOperation='screen';g.globalAlpha=.35;illustratedSprite(810,726,-73,-170,147,176,phase,3);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 g.fillStyle='#c89aa9';g.fillRect(-30,-182,60*Math.max(0,e.hp/e.max),3);g.restore();
}
function atmosphericFX(dt){
 if(mode==='play'){
 fxClock+=dt;
 if(fxClock>.045){fxClock=0;for(const e of enemies){if(smoke.length<70)smoke.push({x:e.x+(Math.random()-.5)*55,y:H*.78-50-Math.random()*70,vx:(Math.random()-.5)*25,vy:-22-Math.random()*18,r:10+Math.random()*12,life:1.2,max:1.2})}
 if((keys.arrowleft||keys.arrowright||keys.joyleft||keys.joyright||keys.padleft||keys.padright||p.z>0)&&particles.length<220)spark(p.x-p.face*28,H*.78-p.z-70,'#77ffc1',2);
 }
 }
 if(mode!=='pause'){for(const v of smoke){v.x+=v.vx*dt;v.y+=v.vy*dt;v.r+=dt*14;v.life-=dt}smoke=smoke.filter(v=>v.life>0)}
 for(const v of smoke){g.globalAlpha=v.life/v.max*.45;const fog=g.createRadialGradient(v.x,v.y,0,v.x,v.y,v.r);fog.addColorStop(0,'#080911');fog.addColorStop(.65,'#16131f');fog.addColorStop(1,'#16131f00');g.fillStyle=fog;g.fillRect(v.x-v.r,v.y-v.r,v.r*2,v.r*2)}g.globalAlpha=1;
}

// Energy abilities: hold state, timed casts, and effects use simulation time.
const power={energy:0,hold:null,held:0,halo:0,haloCooldown:0,beams:[],beamFX:0,shock:0,shockX:0,storm:0,sunburst:0,stormTick:0,punchFX:0,punchX:0,punchFace:1,punchSize:0,punchCooldown:0,flash:0,flashCooldown:0,trail:[]};
function resetPowers(){orbHold=false;orbCharge=0;Object.assign(power,{energy:0,hold:null,held:0,halo:0,haloCooldown:0,beams:[],beamFX:0,shock:0,storm:0,sunburst:0,sunburst:0,stormTick:0,punchFX:0,punchCooldown:0,flash:0,flashCooldown:0,trail:[]});document.querySelectorAll('.game-buttons .held').forEach(b=>b.classList.remove('held'));message('D · Lumen Flow. X · tap or hold for orbs. Arrow keys move.');syncPowers()}
function message(text){if($('powerStatus').textContent!==text)$('powerStatus').textContent=text}
function onScreen(e){return e.hp>0&&e.x>=0&&e.x<=W}
function cancelPowerHolds(){orbHold=false;orbCharge=0;$('orb').classList.remove('held');power.hold=null;power.held=0;document.querySelectorAll('.game-buttons .held').forEach(b=>b.classList.remove('held'))}
function beginHold(name){if(mode!=='play'||power.halo||power.hold)return;if(name==='punch'){quickPunch();return}power.hold=name;power.held=0;$(name).classList.add('held');message(name==='charge'?'Gathering Lumen…':name==='barrier'?'Barrier building · shockwave releases automatically.':'Energy punch charging · automatic release.')}
function endHold(name,cancel=false){if(power.hold!==name)return;const held=power.held;cancelPowerHolds();if(cancel||mode!=='play')return;
 if(name==='charge'&&held>=3-1e-8){p.hp=Math.min(p.max,p.hp+p.max*.4*(update201.boost>0?1.5:1));for(const e of enemies)if(onScreen(e)){e.hp-=moveDamage(balanceAmount("montu","flow"));e.flash=.3}power.shock=.8;power.shockX=p.x;p.flowUntil=t+.45;update201.cooldowns.e=8;message('LUMEN FLOW · ground shock · '+balanceAmount('montu','flow')+' damage · 8s cooldown');}
 syncPowers();
}
function oldCastHalo(){if(mode!=='play'||power.hold||power.halo)return;if(power.energy<50||power.haloCooldown>0){message('Infiniti Halo needs 50 Lumen and its cooldown ready.');return}power.energy-=50;power.halo=3;message('Infiniti Halo charging · 3 seconds…');syncPowers()}
function castPerfect(){if(mode!=='play'||power.hold||power.halo||power.storm)return;if(power.energy<33.3){message('Perfect Storm requires 33.3 Lumen.');return}power.energy=Math.max(0,power.energy-33.3);update201.cooldowns.f=10;power.storm=10;power.stormTick=0;power.stormX=p.x;power.stormY=H*.78-p.z;message('PERFECT STORM · emerald vortex unleashed!');syncPowers()}
function updatePowers(dt){if(orbHold)orbCharge=Math.min(2,orbCharge+dt);
 for(const k of ['sunburst','haloCooldown','beamFX','shock','punchFX','punchCooldown','flashCooldown'])power[k]=Math.max(0,(power[k]||0)-dt);
 if(power.hold){power.held+=dt;if(power.hold==='charge')power.energy=Math.min(100,power.energy+(100/3)*dt);}
 if(power.hold==='charge'&&power.held>=3-1e-8)endHold('charge');if(power.hold==='punch'&&power.held>=1)endHold('punch');if(power.halo>0){power.halo=Math.max(0,power.halo-dt);if(power.halo===0){power.beams=enemies.filter(onScreen).map(e=>({x:e.x,y:H*.78-90}));for(const e of enemies)if(onScreen(e)){e.hp-=moveDamage(balanceAmount("montu","halo"));e.flash=.3;spark(e.x,H*.78-90,'#83ffb5',14)}power.beamFX=.65;power.haloCooldown=8;message('Infiniti Halo fired '+power.beams.length+' beams.')}}
 if(power.storm>0){const remaining=Math.max(0,power.storm-dt),ticks=Math.ceil(power.storm-1e-8)-Math.ceil(remaining-1e-8);power.storm=remaining;if(ticks>0)for(const e of enemies)if(e.hp>0&&Math.abs(e.x-power.stormX)<275&&(e.z||0)<260){e.hp-=moveDamage(balanceAmount("montu","storm")*ticks/10);e.flash=.08}}

}
function syncPowers(){if(!$('energyFill'))return;$('enemyTier').textContent=bossName(wave)||'AMMATARI';$('energyFill').style.width=power.energy+'%';$('energyText').textContent=Math.floor(power.energy)+' / 100';$('haloInfo').textContent=power.halo>0?'Charging '+power.halo.toFixed(1)+'s':power.haloCooldown>0?'Cooldown '+Math.ceil(power.haloCooldown)+'s':'READY · 5s reset';$('perfect').classList.toggle('unavailable',power.energy<33.3||cooldownFor('f')>0);$('halo').classList.toggle('unavailable',power.haloCooldown>0);if(power.hold==='charge')message(power.energy>=100?'Full charge.':'Lumen Flow · '+power.held.toFixed(1)+' / 3s · protected');if(power.hold==='punch')message('Punch strength · '+Math.floor(Math.min(power.held/2,1)*100)+'% · automatic release.');if(power.hold==='barrier')message('Barrier · '+Math.min(power.held,4).toFixed(1)+' / 2s · invulnerable until shockwave.')}
for(const id of ['charge','barrier','punch'])$(id).onclick=()=>tapPower(id);
$('halo').onclick=castHalo;$('perfect').onclick=castPerfect;
const powerKeys={c:'charge',b:'barrier',l:'punch'};
const powerPanel=document.querySelector('.power-panel');for(const type of ['selectstart','contextmenu','dragstart','touchmove'])powerPanel.addEventListener(type,e=>e.preventDefault(),{passive:false});
function ring(x,y,rx,ry,color,width=3){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);g.stroke()}
function drawPowers(){g.save();const x=p.x,y=H*.78-p.z;
 if(power.hold==='charge'||power.hold==='barrier'){const barrier=true;g.shadowColor=barrier?'#83ffb5':'#79ff72';g.shadowBlur=22;ring(x,H*.78,65+Math.sin(t*5)*5,19,'#83ffb5',5);ring(x,H*.78-3,58,16,'#b0ff72',3);const aura=g.createRadialGradient(x,y-100,5,x,y-100,125);aura.addColorStop(0,barrier?'#83ffb544':'#69ff6b55');aura.addColorStop(1,'#54ff7800');g.fillStyle=aura;g.fillRect(x-125,y-235,250,250);for(let i=0;i<9;i++){let a=t*1.5+i*2.4;ellipse(x+Math.sin(a)*45,y-((t*85+i*27)%220),2,5,'#aeff9a')}if(barrier)ring(x,y-95,80+Math.min(power.held,4)*5,118,'#83ffb5',3)}
 if(power.halo>0||power.beamFX>0){const hy=y-242;g.shadowColor='#83ffb5';g.shadowBlur=22;ring(x,hy,48,13,'#83ffb5',5);ring(x,hy,62,19,'#83ffb5',2);if(power.halo>0){g.fillStyle='#83ffb5';g.font='bold 14px Arial';g.textAlign='center';g.fillText(power.halo.toFixed(1)+'s',x,hy-28)}if(power.beamFX>0){for(const e of power.beams){g.globalAlpha=Math.min(1,power.beamFX*2);g.strokeStyle='#83ffb5';g.lineWidth=13;g.beginPath();g.moveTo(x,hy);g.lineTo(e.x,e.y);g.stroke();g.strokeStyle='#83ffb5';g.lineWidth=4;g.stroke()}g.globalAlpha=1}}
 if(power.shock>0){g.globalAlpha=power.shock;g.shadowColor='#83ffb5';g.shadowBlur=20;const r=(.85-power.shock)*1500;ring(power.shockX,H*.78-30,r,r*.065,'#83ffb5',9);g.globalAlpha=1}
 if(power.storm>0){const sx=power.stormX,sy=power.stormY;g.shadowColor='#1aff83';g.shadowBlur=25;const dome=g.createRadialGradient(sx,sy-70,15,sx,sy-70,260);dome.addColorStop(0,'#d4ffe960');dome.addColorStop(.7,'#16ed7760');dome.addColorStop(1,'#00bf4420');g.fillStyle=dome;g.beginPath();g.ellipse(sx,sy,275,260,0,Math.PI,2*Math.PI);g.fill();for(let i=0;i<12;i++){const h=i*20,r=275*Math.sqrt(1-(h/265)**2);g.strokeStyle=i%3?'#48ff9b':'#d9ffe9';g.lineWidth=3+i%4;g.beginPath();g.ellipse(sx,sy-h,r,18+r*.13,Math.sin(t*3+i)*.08,t*9+i,t*9+i+4.6);g.stroke()}ring(sx,sy,300,42,'#a1ffcf',5);for(let i=0;i<5;i++)lightning(sx+Math.sin(t*4+i)*230,sy-30,i+t*12,1.6)}
 if(power.hold==='punch'){g.shadowColor='#83ffb5';g.shadowBlur=25;ellipse(x+p.face*50,y-105,8+Math.min(power.held,2)*9,10+Math.min(power.held,2)*9,'#83ffb5')}
 if(power.punchFX>0){g.globalAlpha=Math.min(1,power.punchFX*3);g.shadowColor='#83ffb5';g.shadowBlur=20;const px=power.punchX,py=y-100;for(let j=0;j<5;j++){g.strokeStyle=j===0?'#83ffb5':'#83ffb5';g.lineWidth=j===0?7:2;g.beginPath();for(let i=0;i<12;i++){let bx=px+power.punchFace*(40+i*power.punchSize/12),by=py+Math.sin(i*3+j+t*30)*(j*6);i?g.lineTo(bx,by):g.moveTo(bx,by)}g.stroke()}g.globalAlpha=1}
 g.restore();}
const enemyAtlas=new Image();enemyAtlas.src='assets/enemies.png';
function enemyKind(w,index){if(w>=8&&w<=10)return w-5;if(w>=4)return index%3;return -1}
const enemyNames=['Shadow stalker','Horned hound','Void steed','Pagon · Ember','Pagon · Wraith','Pagon · Reaper'];
const enemyCrops=[[0,0,570,490],[570,0,490,490],[1060,0,476,490],[0,490,600,534],[600,490,420,534],[1020,490,516,534]];
function groundedBeast(e){if(e.kind==null||e.kind<0||!enemyAtlas.complete||!enemyAtlas.naturalWidth){originalBeast(e)}else{const sc=e.boss?1.3:1,hum=e.kind>=3,h=hum?210:160,w=hum?180:200,phase=e.stun?0:Math.sin(t*8+e.x*.01);ellipse(e.x,H*.78+2,50*sc,9,'#0008');g.save();g.translate(e.x,H*.78+phase*3);g.scale((e.x>p.x?-1:1)*sc,sc);g.rotate(phase*.025);g.drawImage(enemyAtlas,...enemyCrops[e.kind],-w/2,-h,w,h);g.fillStyle=e.kind>=3?'#ff775b':'#b8abc8';g.fillRect(-30,-h-8,60*Math.max(0,e.hp/e.max),3);g.restore()}
 if(e.stun>0){g.save();g.shadowColor='#89d4ff';g.shadowBlur=15;ring(e.x,H*.78-185,25,8,'#b4e9ff',2);for(let i=0;i<3;i++){let a=t*3+i*2.1;ellipse(e.x+Math.cos(a)*24,H*.78-185+Math.sin(a)*8,3,3,'#b9ebff')}g.restore()}}

const forest=new Image();forest.src='assets/forest.jpeg';
function background(){if(!forest.complete||!forest.naturalWidth){oldBackground();return}const iw=forest.naturalWidth,ih=forest.naturalHeight,scale=Math.max(W/iw,H/ih),dw=iw*scale,dh=ih*scale;const bx=(W-dw)/2,by=(H-dh)*.82;for(let row=0;row<24;row++){const q=row/24,wind=Math.sin(t*(1.3+Math.max(0,wave-9)*.08)+q*5)*(5+Math.min(14,Math.max(0,wave-9)))*Math.pow(1-q,2);g.drawImage(forest,0,row*ih/24,iw,ih/24,bx+wind-6,by+row*dh/24,dw+12,dh/24+1)}const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#06121055');shade.addColorStop(.45,'#07120d05');shade.addColorStop(1,'#07180b99');g.fillStyle=shade;g.fillRect(0,0,W,H);for(let i=0;i<25;i++)ellipse((i*143+t*8)%W,(i*69)%H,1.3,1.3,'#eeffbd77')}
function enemyHop(e,dt){e.z=e.z||0;e.vz=e.vz||0;if(e.flying){e.flight=(e.flight||0)+dt;e.z=90+Math.sin(e.flight*2.5+e.seed)*70;e.vz=0;return}if(e.stun)return;if(e.hopper){e.hopTimer=(e.hopTimer??1)-dt;if(e.z===0&&e.hopTimer<=0){e.vz=e.tailhopper?410:e.kind>=3?440:340;e.hopTimer=e.tailhopper?.9:1.3+Math.random()*1.6}}e.vz-=1050*dt;e.z=Math.max(0,e.z+e.vz*dt);if(!e.z)e.vz=0}
function beast(e){g.save();g.translate(0,-(e.z||0));groundedBeast(e);g.restore()}
let orbHold=false,orbCharge=0;
function beginOrb(){if(mode!=='play'||power.hold||power.halo||orbHold)return;orbHold=true;orbCharge=0;$('orb').classList.add('held')}
function releaseOrb(cancel=false){if(!orbHold)return;const q=orbCharge;orbHold=false;orbCharge=0;$('orb').classList.remove('held');if(cancel||mode!=='play')return;if(q<.22){shoot();return}const strength=Math.min(q/2,1);orbs.push({x:p.x+p.face*45,y:H*.78-p.z-85,vx:p.face*(550-strength*150),life:3,damage:balanceCharge("montu","orb","chargedOrb",strength),r:14+strength*27,charged:true,pierce:strength>=1-1e-8,crescendo:strength>=1-1e-8,hero:'montu',hits:strength>=1-1e-8?new Set():null});spark(p.x+p.face*45,H*.78-p.z-85,'#b0ffdc',18);message((strength>=1-1e-8?'FULL LUMEN BLAST · PIERCING · ':'Charged orb · ')+Math.round(balanceCharge("montu","orb","chargedOrb",strength))+' damage!')}
$('orb').onpointerdown=e=>{e.preventDefault();$('orb').setPointerCapture(e.pointerId);beginOrb()};$('orb').onpointerup=e=>{e.preventDefault();releaseOrb()};$('orb').onpointercancel=()=>releaseOrb(true);$('orb').onlostpointercapture=()=>releaseOrb(true);
function tapPower(id){if(mode!=='play')return;if(power.hold===id){return}beginHold(id)}
function castHalo(){if(mode!=='play'||power.haloCooldown>0)return;cancelPowerHolds();power.beams=enemies.filter(onScreen).map(e=>({x:e.x,y:H*.78-(e.z||0)-90}));for(const e of enemies)if(onScreen(e)){e.hp-=moveDamage(balanceAmount("montu","halo"));e.flash=.3;spark(e.x,H*.78-(e.z||0)-90,'#83ffb5',15)}power.beamFX=.7;power.haloCooldown=5;message('Infiniti Halo fired · ready again in 5 seconds.');syncPowers()}
const baseDrawPowers=drawPowers;drawPowers=function(){baseDrawPowers();g.save();if(orbHold){const r=10+orbCharge*16;g.shadowColor='#64ffb0';g.shadowBlur=25;ellipse(p.x+p.face*50,H*.78-p.z-110,r,r,'#baffdc');ring(p.x+p.face*50,H*.78-p.z-110,r+8,r+8,'#75ffc0',2)}g.restore()};


function sizeEmulator(){requestAnimationFrame(resize)}
function nativeFullscreen(){return document.fullscreenElement||document.webkitFullscreenElement||null}
let fullscreenPending=false;
function refreshFullscreenUI(){
 const expanded=!!nativeFullscreen();document.body.classList.toggle('expanded',expanded);
 $('fullscreen').textContent=expanded?'EXIT FULL SCREEN':'FULL SCREEN';
 const b=$('expandArena');if(b){b.setAttribute('aria-label',expanded?'Exit fullscreen':'Enter fullscreen');b.setAttribute('aria-pressed',String(expanded))}
 sizeEmulator();
}
async function enterEmulator(){
 if(nativeFullscreen()||fullscreenPending)return;
 fullscreenPending=true;
 const root=$('gameShell')||document.documentElement;
 try{
  if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
  else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen();
 }catch{
  // Some browsers reject options but support the no-argument form.
  try{if(!nativeFullscreen()&&root.requestFullscreen)await root.requestFullscreen()}catch{}
 }
 fullscreenPending=false;refreshFullscreenUI();
 if(!nativeFullscreen()&&mode==='play')message('Full screen unavailable in this browser · using the entire game window');
}
async function exitEmulator(){
 if(mode==='play')pause();
 try{if(document.fullscreenElement&&document.exitFullscreen)await document.exitFullscreen();else if(document.webkitFullscreenElement&&document.webkitExitFullscreen)await document.webkitExitFullscreen()}catch{}
 refreshFullscreenUI();
}
$('fullscreen').onclick=()=>nativeFullscreen()?exitEmulator():enterEmulator();
$('start').addEventListener('click',()=>{if(mode!=='play')return;document.activeElement?.blur();if(!nativeFullscreen())enterEmulator()});
function onNativeFullscreenChange(){
 const wasExpanded=document.body.classList.contains('expanded');
 refreshFullscreenUI();if(wasExpanded&&!nativeFullscreen()&&mode==='play')pause();
}
document.addEventListener('fullscreenchange',onNativeFullscreenChange);
document.addEventListener('webkitfullscreenchange',onNativeFullscreenChange);
if(window.visualViewport)window.visualViewport.addEventListener('resize',sizeEmulator);
function resetJoystick(){keys.joyleft=keys.joyright=keys.joydown=false;}
const music=$('gameMusic');let musicMuted=false,musicVolume=.35;
try{musicMuted=localStorage.getItem('sunenMusicMuted')==='true';const saved=localStorage.getItem('sunenMusicVolume');if(saved!==null&&Number.isFinite(+saved))musicVolume=Math.max(0,Math.min(1,+saved))}catch{}
function updateMusicControls(){music.volume=musicVolume;music.muted=musicMuted;$('musicVolume').value=Math.round(musicVolume*100);$('musicToggle').textContent=musicMuted?'♫ MUSIC OFF':'♫ MUSIC ON';$('musicToggle').setAttribute('aria-pressed',String(musicMuted));$('musicToggle').setAttribute('aria-label',musicMuted?'Unmute game music':'Mute game music')}
function syncMusic(){if(mode==='play'&&!musicMuted&&!document.hidden){const play=music.play();if(play&&play.catch)play.catch(()=>{$('musicToggle').textContent='♫ TAP FOR MUSIC'})}else music.pause()}
$('musicToggle').onclick=()=>{if($('musicToggle').textContent.includes('TAP'))musicMuted=false;else musicMuted=!musicMuted;try{localStorage.setItem('sunenMusicMuted',String(musicMuted))}catch{}updateMusicControls();syncMusic()};
$('musicVolume').oninput=e=>{musicVolume=Number(e.target.value)/100;try{localStorage.setItem('sunenMusicVolume',String(musicVolume))}catch{}updateMusicControls()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetJoystick();if(mode==='play')pause()}syncMusic()});
music.addEventListener('error',()=>{$('musicToggle').textContent='♫ AUDIO UNAVAILABLE'});updateMusicControls();

// A pose is [hipX, hipY, lean, backKneeX, backKneeY, backFootX,
// backFootY, frontKneeX, frontKneeY, frontFootX, frontFootY, gripX, gripY, staffAngle].
const readyPose=[0,-88,0,-21,-43,-29,0,20,-45,29,0,35,-108,-1.3];
const staffMoves=[
 {name:'Low root sweep',duration:.30,pose:[4,-58,.55,-35,-28,-67,0,43,-32,75,0,45,-36,.35],from:-2.3,to:.45},
 {name:'Solaris lunge',duration:.27,pose:[22,-82,.5,-31,-46,-73,0,55,-42,77,0,74,-104,0],from:-.65,to:.08},
 {name:'Rising sun strike',duration:.32,pose:[10,-95,-.25,-26,-38,-38,0,40,-70,64,-95,48,-140,-1.1],from:.9,to:-2.0},
 {name:'Whirling staff',duration:.35,pose:[0,-83,-.35,-33,-49,-62,0,39,-47,63,0,18,-112,0],from:-3.8,to:3.8},
 {name:'Vaulting crescent',duration:.39,pose:[0,-119,.8,-48,-99,-78,-131,37,-60,65,-26,57,-113,0],from:-2.7,to:1.4},
 {name:'Falling sun hammer',duration:.36,pose:[12,-103,.65,-40,-68,-57,-27,41,-53,65,0,54,-105,0],from:-2.7,to:1.1}
];
function staffPose(time=p.staffTime){
 const m=p.staffMove,q=Math.min(1,time/m.duration);
 const blend=q<.2?q/.2:q<.72?1:Math.max(0,(1-q)/.28);
 const k=blend*blend*(3-2*blend),pose=readyPose.map((v,i)=>v+(m.pose[i]-v)*k);
 const swing=Math.max(0,Math.min(1,(q-.2)/.52));
 pose[13]=q<.2?readyPose[13]+(m.from-readyPose[13])*k:q<.72?m.from+(m.to-m.from)*swing:m.to+(readyPose[13]-m.to)*(1-k);
 if(m.name==='Solaris lunge')pose[11]+=Math.sin(swing*Math.PI)*24;
 return pose;
}
function staffSegment(pose){const x=p.x+pose[11]*p.staffFace,y=H*.78-p.z+pose[12],dx=Math.cos(pose[13])*p.staffFace,dy=Math.sin(pose[13]);const line=[x-dx*49,y-dy*49,x+dx*104,y+dy*104];if(p.z>0){const a=(p.flip||0)*p.staffFace,cx=p.x,cy=H*.78-p.z-100;for(let i=0;i<4;i+=2){const xx=line[i]-cx,yy=line[i+1]-cy;line[i]=cx+xx*Math.cos(a)-yy*Math.sin(a);line[i+1]=cy+xx*Math.sin(a)+yy*Math.cos(a)}}return line}
function pointSegmentDistance(x,y,a,b,c,d){const vx=c-a,vy=d-b,u=Math.max(0,Math.min(1,((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy||1)));return Math.hypot(x-a-u*vx,y-b-u*vy)}
function staffTouches(e,line){const h=(e.kind>=3?210:e.kind>=0?160:170)*(e.boss?1.3:1),bottom=H*.78-(e.z||0),r=e.boss?36:24;for(let y=bottom-h+r;y<=bottom-r;y+=12)if(pointSegmentDistance(e.x,y,...line)<r+7)return true;return false}
function updateStaff(dt){
 if(!p.attack||!p.staffMove)return;
 const m=p.staffMove,old=p.staffTime,next=Math.min(m.duration,old+dt);
 // Substeps sweep the actual visible staff, including fast spins between frames.
 for(let time=old;time<=next+.00001;time+=Math.min(.004,dt||.004)){
  const q=time/m.duration;if(q<.2||q>.72)continue;
  const line=staffSegment(staffPose(time));
  for(const e of enemies)if(e.hp>0&&!p.staffHits.has(e)&&staffTouches(e,line)){
   p.staffHits.add(e);e.hp-=moveDamage(balanceAmount("montu","staff"));e.flash=.22;e.stun=Math.max(e.stun||0,.22);
   e.x+=p.staffFace*(e.boss?12:27);spark(e.x,H*.78-(e.z||0)-85,'#e5ffb1',24);
  }
 }
 p.staffTime=next;p.attack=Math.max(0,m.duration-next);
}
function drawStaffMontu(){
 const v=staffPose(),[hx,hy,lean,bkx,bky,bfx,bfy,fkx,fky,ffx,ffy,gx,gy,angle]=v;
 const sx=hx+lean*36,sy=hy-56,headX=sx+lean*13,headY=sy-26;
 ellipse(p.x,H*.78+4,45,8,'#0007');g.save();g.translate(p.x,H*.78-p.z);g.scale(p.staffFace,1);if(p.z>0){g.translate(0,-100);g.rotate(p.flip||0);g.translate(0,100)}g.lineCap='round';g.lineJoin='round';
 function limb(points,color,width){g.beginPath();points.forEach((pt,i)=>i?g.lineTo(...pt):g.moveTo(...pt));g.strokeStyle='#050b0c';g.lineWidth=width+5;g.stroke();g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 limb([[hx-8,hy],[bkx,bky],[bfx,bfy]],'#17251e',16);limb([[bfx,bfy],[bfx+15,bfy]],'#80563d',10);
 const flutter=Math.sin(p.staffTime*24)*12;g.lineWidth=2;
 poly([[sx-23,sy-8],[sx+16,sy],[hx+35,hy+43],[hx+8,hy+36],[hx-30-flutter,hy+57],[hx-45-flutter,hy+30]],'#0b1514','#44b17d');
 g.lineWidth=2;poly([[sx-19,sy],[hx-4,hy],[hx-25-flutter,hy+40]],'#152b23','#507a54');
 limb([[hx+9,hy],[fkx,fky],[ffx,ffy]],'#203329',17);limb([[ffx,ffy],[ffx+17,ffy]],'#926346',10);
 limb([[sx,sy+8],[hx,hy]],'#121f19',35);
 // Hood hangs behind the neck; torn emerald-edged cloak follows the hips.
 g.lineWidth=2;poly([[sx-23,sy-7],[sx-29,sy+22],[sx-9,sy+28],[sx+4,sy+3]],'#172c23','#51a578');
 ellipse(sx,sy+31,10,10,'#5ca776');for(let i=0;i<8;i++){let a=i*Math.PI/4;limb([[sx+Math.cos(a)*13,sy+31+Math.sin(a)*13],[sx+Math.cos(a)*18,sy+31+Math.sin(a)*18]],'#5ca776',1)}
 // Both hands follow the same rotating staff used by collision detection.
 const rear=[gx-Math.cos(angle)*25,gy-Math.sin(angle)*25];
 limb([[sx-12,sy+10],[(sx+rear[0])/2-16,(sy+rear[1])/2+18],rear],'#6d4936',11);
 limb([[sx+14,sy+10],[(sx+gx)/2+7,(sy+gy)/2+17],[gx,gy]],'#986b4c',12);
 ellipse(headX,headY,18,23,'#926346');
 g.strokeStyle='#111414';g.lineWidth=3.5;for(let i=0;i<10;i++){g.beginPath();g.moveTo(headX-17+i*3.4,headY-18+Math.sin(i*2)*5);g.quadraticCurveTo(headX-28+i*4+flutter*.4,headY-32,headX-25+i*3+flutter*.6,headY+21+(i%3)*5);g.stroke()}
 ellipse(headX+9,headY-2,4,6,'#d7c8a1');g.shadowColor='#4bff9f';g.shadowBlur=10;ellipse(headX+11,headY-4,3,1.8,'#c6ffd9');g.shadowBlur=0;
 if(characterAtlas.complete&&characterAtlas.naturalWidth){g.save();g.beginPath();g.ellipse(headX-3,headY-4,29,33,lean*.2,0,Math.PI*2);g.clip();g.drawImage(characterAtlas,365,55,270,220,headX-34,headY-39,64,66);g.restore();}
 const q=p.staffTime/p.staffMove.duration;
 if(q>.2&&q<.76){for(let i=5;i>0;i--){const prev=staffPose(Math.max(0,p.staffTime-i*.012));g.globalAlpha=(6-i)*.075;g.strokeStyle='#9dffbb';g.lineWidth=5;g.beginPath();g.moveTo(prev[11]-Math.cos(prev[13])*49,prev[12]-Math.sin(prev[13])*49);g.lineTo(prev[11]+Math.cos(prev[13])*104,prev[12]+Math.sin(prev[13])*104);g.stroke()}g.globalAlpha=1}
 g.save();g.translate(gx,gy);g.rotate(angle);limb([[-49,0],[104,0]],'#bfcbd5',6);g.shadowBlur=0;limb([[-49,0],[104,0]],'#edf3f7',2);ellipse(104,0,4,4,'#edf3f7');ellipse(-49,0,3,3,'#bfcbd5');g.restore();g.restore();
}

// Fast, free melee jab: visible fist and a short emerald flash.
function quickPunch(){if(mode!=='play'||power.hold||power.punchCooldown>0)return;power.punchCooldown=.19;power.punchFX=.16;power.punchX=p.x;power.punchFace=p.face;power.punchSize=115;for(const e of enemies){const d=(e.x-p.x)*p.face;if(e.hp>0&&d>=-12&&d<150&&Math.abs(p.z-(e.z||0))<140){e.hp-=moveDamage(balanceAmount("montu","punch"));e.flash=.15;e.stun=.12;spark(e.x,H*.78-(e.z||0)-90,'#83ffb5',14)}}message('Emerald flash punch');}
function flashStep(){if(mode!=='play'||power.hold||power.flashCooldown>0)return;p.attack=0;power.flash=.65*(update201.boost>0?1.5:1);power.flashCooldown=5;power.flashFace=p.face;power.trail=[];message('FLASH STEP · shield rush');}
function updateFlash(dt){power.trail=power.trail.filter(v=>(v.life-=dt)>0);if(power.flash<=0)return;const old=p.x;power.flash=Math.max(0,power.flash-dt);p.x=Math.max(45,Math.min(955,p.x+power.flashFace*1600*dt));power.trail.push({x:old,y:H*.78-p.z,life:.35});for(const e of enemies)if(e.hp>0&&e.x>=Math.min(old,p.x)-65&&e.x<=Math.max(old,p.x)+65&&Math.abs((e.z||0)-p.z)<170){e.hp-=e.duelHero?Math.min(92,e.hp*.72):e.hp;spark(e.x,H*.78-(e.z||0)-70,'#69ffad',22)}}
$('flash').onclick=flashStep;
const priorDrawPowers=drawPowers;drawPowers=function(){priorDrawPowers();g.save();g.shadowColor='#37ff94';g.shadowBlur=20;for(const v of power.trail){g.globalAlpha=v.life/.35*.6;for(let i=0;i<7;i++){g.strokeStyle=i%2?'#a6ffd1':'#24ed83';g.lineWidth=3;g.beginPath();g.moveTo(v.x,H*.78-p.z-30-i*22);g.lineTo(v.x-power.flashFace*(90+v.life*400),v.y-30-i*22);g.stroke()}}g.globalAlpha=1;if(power.flash>0){ring(p.x,H*.78-p.z-95,70,110,'#a0ffcd',5);lightning(p.x,H*.78-p.z,t*30,2)}if(power.punchFX>0){const xx=power.punchX+power.punchFace*65,yy=H*.78-p.z-105;g.strokeStyle='#926346';g.lineWidth=13;g.beginPath();g.moveTo(power.punchX,yy-12);g.lineTo(xx,yy);g.stroke();ellipse(xx,yy,13,11,'#caffdf');ring(xx,yy,20+( .16-power.punchFX)*160,15,'#6affaa',3)}g.restore()};
function drawBirds(){const cycle=Math.floor(t/11),q=(t%11)/7;if(q>1)return;g.save();g.strokeStyle='#18352c';g.lineWidth=2;for(let i=0;i<5;i++){const x=(cycle%2?q:1-q)*1250-120-i*24,y=H*.19+Math.sin(q*5+i)*18+i*10,wing=Math.sin(t*12+i)*7;g.beginPath();g.moveTo(x-9,y-wing);g.quadraticCurveTo(x-4,y-3,x,y);g.quadraticCurveTo(x+4,y-3,x+9,y-wing);g.stroke()}g.restore()}

function drawForestFloor(){const y=H*.78;const earth=g.createLinearGradient(0,y,0,H);earth.addColorStop(0,'#324736');earth.addColorStop(.12,'#223627');earth.addColorStop(1,'#0a1710');g.fillStyle=earth;g.fillRect(0,y,W,H-y);g.strokeStyle='#6a8250';g.lineWidth=2;g.beginPath();g.moveTo(0,y+1);g.lineTo(W,y+1);g.stroke();for(let i=0;i<85;i++){const x=(i*137)%W,yy=y+8+(i*47)%Math.max(12,H-y-10);ellipse(x,yy,3+i%8,1+i%3,i%2?'#17271c':'#415237')}for(let i=0;i<70;i++){const x=i*15;g.strokeStyle=i%2?'#506b3b':'#385830';g.beginPath();g.moveTo(x,y+4);g.quadraticCurveTo(x+2,y-5,x+Math.sin(t*1.8+i)*3,y-8-i%7);g.stroke()}}

const rawSync=sync,rawSyncPowers=syncPowers;let hudAt=-1,powerHudAt=-1;
sync=function(){if(t-hudAt<.1)return;hudAt=t;rawSync()};syncPowers=function(){if(t-powerHudAt<.1)return;powerHudAt=t;rawSyncPowers()};

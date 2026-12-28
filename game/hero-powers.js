// Character-specific combat mechanics, using the original game's movement, enemies, waves and economy.
// Descriptive move names are provisional gameplay labels, not additions to book canon.
const heroKits={
 jhaset:{color:'#bd73ff',light:'#ead4ff',role:'Purple static • energy whip',names:['Static Whip','Static Bolt','Static Discharge','Static Snare','Gather Static','Static Field','Static Strike','Static Step','Whip Barrage'],details:['Long-range whip','Hold to charge','Area shock + stun','Trap nearby foes','3s • replenish Lumen','33.3 L • damage field','Quick stun strike','Quick evasive dash','25 L • long whip strike']},
 heru:{color:'#ad68ed',light:'#e2c7ff',role:'Purple strength • sword',names:['Sword Slash','Force Slash','Ground Smash','Strength Guard','Strength Focus','Sword Flurry','Heavy Punch','Shoulder Rush','Mighty Cleave'],details:['Wide sword strike','Hold for heavy slash','Close-area smash','Reduce incoming damage','3s • replenish Lumen','33.3 L • repeated slashes','Heavy close punch','Rush + knockback','25 L • heavy cleave']},
 isis:{color:'#f2d9a0',light:'#fff4d8',role:'Martial arts • bow & arrow',names:['Roundhouse Kick','Bow & Arrow','Spinning Kick','Defensive Parry','Breath Focus','Arrow Volley','Palm Strike','Evasive Roll','Precision Shot'],details:['Close-range kick','Hold to draw bow','Area kick','Parry incoming hit','3s • replenish stamina','33.3 • rapid arrows','Fast palm strike','Evasive movement','25 • piercing arrow']}
};
const abilityOrder=['staff','orb','burst','halo','charge','perfect','punch','flash','trueLight'];
const montuLabels=abilityOrder.map(id=>[$(id).querySelector('span')?.textContent||id,$(id).querySelector('small')?.textContent||'']);
const originalHeroInfo=$('heroDescription');
const heroCombat={cooldowns:{},shots:[],fx:[],field:null,guard:0,parry:false,dash:0,volley:0,volleyTick:0,volleyShots:0,volleyDamage:0,bossArrows:[]};
function resetHeroCombat(){Object.assign(heroCombat,{cooldowns:{},shots:[],fx:[],field:null,guard:0,parry:false,dash:0,volley:0,volleyTick:0,volleyShots:0,volleyDamage:0,bossArrows:[]});p.heroDashUntil=0;}
function currentKit(){return heroKits[activeHero]}
function refreshHeroAbilities(force=false){
 const k=currentKit();const names=k?k.names:montuLabels.map(a=>a[0]),details=k?k.details:montuLabels.map(a=>a[1]);
 abilityOrder.forEach((id,i)=>{const b=$(id),n=b.querySelector('span'),d=b.querySelector('small');if(n&&n.textContent!==names[i])n.textContent=names[i];if(d&&d.textContent!==details[i]&&(k||force))d.textContent=details[i];if(force)b.setAttribute('aria-label',names[i]+': '+abilityKeys[Object.keys(abilityIds).find(a=>abilityIds[a]===id)])});
 const resource=$('resourceName');if(resource)resource.textContent=activeHero==='isis'?'STAMINA':'LUMEN';
 const header=document.querySelector('.ability-heading span');if(header)header.textContent=k?heroNames[activeHero].toUpperCase()+' · COMBAT ARTS':'SOLARIS · COMBAT ARTS';
 const description=$('heroDescription');if(description){description.textContent=k?k.role:'Solaris • staff';description.style.display='block';}
 if(k){$('energyText').textContent=Math.floor(power.energy)+' / 100';if(power.hold==='charge')message(k.names[4]+' · '+power.held.toFixed(1)+' / 3s');}
}
const montuCooldown=cooldownFor;cooldownFor=function(key){return currentKit()?heroCombat.cooldowns[key]||0:montuCooldown(key)};
function heroCD(id,time){heroCombat.cooldowns[id]=time}
function heroCan(id){return mode==='play'&&!(heroCombat.cooldowns[id]>0)&&!power.hold&&!orbHold}
function heroEffect(type,x,y,range,duration=.35,dir=p.face){heroCombat.fx.push({type,x,y,range,life:duration,max:duration,dir});if(heroCombat.fx.length>40)heroCombat.fx.shift()}
function heroHit(e,damage,stun=0,push=0){e.hp-=moveDamage(damage);e.flash=.15;e.stun=Math.max(e.stun||0,stun);if(push&&!e.boss)e.x=Math.max(5,Math.min(W-5,e.x+Math.sign(e.x-p.x||p.face)*push));spark(e.x,H*.78-(e.z||0)-90,currentKit().color,6)}
function heroArea(damage,range,front=false,stun=0,push=0){for(const e of enemies){if(!onScreen(e)||Math.abs(e.x-p.x)>range||Math.abs((e.z||0)-p.z)>185)continue;if(front&&(e.x-p.x)*p.face< -28)continue;heroHit(e,damage,stun,push)}}
function heroAnim(type){p.attack=0;if(type==='cast')p.castUntil=t+.32;else if(type==='punch')p.punchUntil=t+.32;else if(type==='dash')p.heroDashUntil=t+.28;}
function heroAction(key){
 if(!heroCan(key))return;
 const k=currentKit(),j=activeHero==='jhaset',h=activeHero==='heru',i=activeHero==='isis',x=p.x,y=H*.78-p.z-105;
 const say=(position)=>message(k.names[position]+' · '+k.details[position]);
 switch(key){
  case 'a': // Z: weapon or martial arts primary
   heroCD(key,j?.37:h?.54:.28);heroAnim('punch');
   heroArea(balanceAmount(activeHero,j?"whip":h?"sword":"roundhouse"),j?245:h?150:120,true,j?.65:h?.2:.25,h?30:i?22:0);
   heroEffect(j?'whip':h?'sword':'kick',x,y,j?240:h?150:115,.35);say(0);break;
  case 'c':
   heroCD(key,5);heroAnim('punch');heroArea(balanceAmount(activeHero,j?"discharge":h?"smash":"spinning"),j?260:h?180:135,false,j?1.25:h?.65:.55,h?80:i?40:0);
   heroEffect(j?'static':h?'impact':'kick',x,H*.78-p.z-48,j?260:h?180:135,.65);say(2);break;
  case 'd':
   heroCD(key,5);heroAnim('cast');if(j){heroArea(balanceAmount("jhaset","snare"),290,false,2.2,0);heroEffect('snare',x,y,290,.85)}else{heroCombat.guard=i?1.5:3;heroCombat.parry=i;heroEffect('guard',x,y,85,.7)}say(3);break;
  case 'e':
   heroCD(key,8);power.hold='charge';power.held=0;$('charge').classList.add('held');p.attack=0;say(4);break;
  case 'f':
   if(power.energy<33.3){message(k.names[5]+' requires 33.3 resource.');return}
   power.energy-=33.3;heroCD(key,10);heroAnim('cast');
   if(i){heroCombat.volley=2;heroCombat.volleyTick=0;heroCombat.volleyShots=8;heroCombat.volleyDamage=balanceAmount("isis","volley")/8}else heroCombat.field={x:p.x,life:j?5:3,range:j?275:170,tick:0,ticksLeft:j?10:6,damage:balanceAmount(activeHero,j?"field":"flurry")/(j?10:6)};
   say(5);break;
  case 'g':
   heroCD(key,h?.42:i?.18:.24);heroAnim('punch');heroArea(balanceAmount(activeHero,h?"punch":j?"strike":"palm"),h?125:105,true,j?.45:0,h?40:0);heroEffect(h?'impact':j?'static':'palm',x+55*p.face,y,70,.27);say(6);break;
  case 'i':
   heroCD(key,5);heroAnim('dash');heroCombat.dash=h?.28:i?.22:.16;heroCombat.dashDir=p.face;heroCombat.dashHit=new Set();heroEffect(j?'static':h?'impact':'motion',x,y,100,.42);say(7);break;
  case 'j':
   if(power.energy<25){message(k.names[8]+' requires 25 resource.');return}
   power.energy-=25;heroCD(key,10);heroAnim('cast');if(i){heroShot(1,true)}
   else {heroArea(balanceAmount(activeHero,h?"cleave":"barrage"),h?230:440,true,j?1.4:.7,h?90:0);heroEffect(j?'whip':'sword',x,y,h?235:440,.75)}say(8);break;
 }
 sync201(true);
}
function heroShot(q,precision=false,damageOverride=null){const j=activeHero==='jhaset',h=activeHero==='heru',i=activeHero==='isis';const k=currentKit();
 const size=h?18+q*18:j?9+q*14:5;heroCombat.shots.push({x:p.x+p.face*65,y:H*.78-p.z-115,vx:p.face*(i?830+q*220:h?470+q*110:680),life:2.1,r:size,damage:damageOverride??(precision?balanceAmount("isis","precision"):balanceCharge(activeHero,j?"bolt":h?"force":"arrow",j?"chargedBolt":h?"chargedForce":"chargedArrow",q)),type:i?'arrow':h?'blade':'bolt',pierce:precision||h||(j&&q>=1-1e-8),crescendo:!i&&q>=1-1e-8,hero:activeHero,hits:new Set(),stun:j?.6+q*.6:0});
 heroAnim('cast');heroEffect(i?'bow':h?'sword':'static',p.x,H*.78-p.z-110,70,.25);message(k.names[1]+(q>.2?' · charged':''));
}
const originalStaffAction=staff;staff=function(){if(currentKit())heroAction('a');else originalStaffAction()};
const originalBeginOrb=beginOrb;beginOrb=function(){if(!currentKit())return originalBeginOrb();if(heroCan('b')){orbHold=true;orbCharge=0;$('orb').classList.add('held')}}
const originalReleaseOrb=releaseOrb;releaseOrb=function(cancel=false){if(!currentKit())return originalReleaseOrb(cancel);if(!orbHold)return;const charge=Math.min(1,orbCharge/2);orbHold=false;orbCharge=0;$('orb').classList.remove('held');if(cancel||mode!=='play')return;heroCD('b',.18);heroShot(charge)};
const originalBurst=burst;burst=function(){if(currentKit())heroAction('c');else originalBurst()};
const originalHalo=castHalo;castHalo=function(){if(currentKit())heroAction('d');else originalHalo()};
const originalTapPower=tapPower;tapPower=function(id){if(currentKit()&&id==='charge')heroAction('e');else originalTapPower(id)};
const originalPerfect=castPerfect;castPerfect=function(){if(currentKit())heroAction('f');else originalPerfect()};
const originalPunch=quickPunch;quickPunch=function(){if(currentKit())heroAction('g');else originalPunch()};
const originalFlash=flashStep;flashStep=function(){if(currentKit())heroAction('i');else originalFlash()};
const originalTrueLight=trueLight;trueLight=function(){if(currentKit())heroAction('j');else originalTrueLight()};
const originalEndHold=endHold;endHold=function(name,cancel=false){if(!currentKit())return originalEndHold(name,cancel);if(power.hold!==name)return;const held=power.held;cancelPowerHolds();if(cancel||held<2.99)return;const j=activeHero==='jhaset',h=activeHero==='heru';p.hp=Math.min(p.max,p.hp+(j?12:h?25:20));if(j)heroArea(balanceAmount("jhaset","gather"),180,false,1.2);if(h)heroCombat.guard=3;heroEffect(j?'static':'guard',p.x,H*.78-p.z-95,100,.75);message(currentKit().names[4]+' complete');};
const originalGroundSlam=groundSlam;groundSlam=function(){if(!currentKit())return originalGroundSlam();update201.slam=false;heroArea(balanceAmount(activeHero,"slam"),160,false,.5,25);heroEffect(activeHero==='jhaset'?'static':'impact',p.x,H*.78-30,160,.5)};
const originalDamageMontu=damageMontu;damageMontu=function(n){if(currentKit()){if(heroCombat.dash>0)return false;if(heroCombat.guard>0){if(heroCombat.parry){heroCombat.guard=0;heroCombat.parry=false;heroArea(balanceAmount("isis","parry"),130,true,.5,25);heroEffect('palm',p.x,H*.78-p.z-95,125,.4);message('PARRY · counter strike');return false}n*=.35;}}return originalDamageMontu(n)};
function updateHeroCombat(dt){
 if(!currentKit())return;
 const hc=heroCombat;for(const k in hc.cooldowns)hc.cooldowns[k]=Math.max(0,hc.cooldowns[k]-dt);hc.guard=Math.max(0,hc.guard-dt);
 if(hc.guard===0)hc.parry=false;
 if(hc.dash>0){const old=p.x;hc.dash=Math.max(0,hc.dash-dt);p.x=Math.max(45,Math.min(955,p.x+hc.dashDir*(activeHero==='heru'?1050:1450)*dt));if(activeHero==='heru')for(const e of enemies)if(onScreen(e)&&!hc.dashHit.has(e)&&Math.abs(e.x-p.x)<110&&Math.abs(e.z-p.z)<160){hc.dashHit.add(e);heroHit(e,balanceAmount("heru","rush"),.45,65)}}
 if(hc.volley>0){hc.volley=Math.max(0,hc.volley-dt);hc.volleyTick-=dt;while(hc.volleyTick<=1e-8&&hc.volleyShots>0){hc.volleyTick+=.26;hc.volleyShots--;heroShot(.25,false,hc.volleyDamage)}}
 if(hc.field){const z=hc.field;z.life-=dt;z.tick-=dt;while(z.tick<=1e-8&&z.ticksLeft>0){z.tick+=.5;z.ticksLeft--;for(const e of enemies)if(onScreen(e)&&Math.abs(e.x-z.x)<z.range){heroHit(e,z.damage,activeHero==='jhaset'?.55:.13,0)}heroEffect(activeHero==='heru'?'sword':'static',z.x,H*.78-95,z.range,.4)}if(z.life<=0)hc.field=null}
 hc.fx=hc.fx.filter(f=>(f.life-=dt)>0);
 hc.shots=hc.shots.filter(o=>{if(o.crescendo||o.goldArrow)return advanceEnergyShot(o,dt,enemies,arenaMode==='oasis',(e,shot,splash)=>heroHit(e,shot.damage,Math.max(shot.stun||0,splash?.65:0),shot.type==='blade'?35:0));const prev=o.x;o.x+=o.vx*dt;o.life-=dt;if(o.life<=0||o.x<-150||o.x>W+150)return false;
  for(const e of enemies){const eh=e.boss?260:e.quadruped?105:165,ey=H*.78-(e.z||0);if(e.hp>0&&!o.hits.has(e)&&e.x>=Math.min(prev,o.x)-35-o.r&&e.x<=Math.max(prev,o.x)+35+o.r&&o.y+o.r>=ey-eh&&o.y-o.r<=ey){o.hits.add(e);heroHit(e,o.damage,o.stun,o.type==='blade'?35:0);if(!o.pierce)return false}}
  return true});
}
function drawHeroEquipment(){
 const k=currentKit();if(!k)return;if(typeof combatPose==='function'&&(combatPose(p)||strikeFrame(p)))return;if(montuVisualMode==='sprite'&&spriteReady()&&typeof drawCarryWeapon==='function')return;
 const x=p.x,y=H*.78-p.z,dir=p.face;
 if(activeHero==='heru'&&!(p.castUntil>t)){g.save();g.translate(x+dir*32,y-91);g.scale(dir,1);g.rotate(p.punchUntil>t?-.92:.17);g.lineCap='round';g.strokeStyle='#382347';g.lineWidth=8;g.beginPath();g.moveTo(0,11);g.lineTo(0,-83);g.stroke();g.shadowColor=k.color;g.shadowBlur=8;g.strokeStyle='#d4c4e8';g.lineWidth=5;g.beginPath();g.moveTo(0,-5);g.lineTo(0,-86);g.stroke();g.shadowBlur=0;g.strokeStyle='#d1a55e';g.lineWidth=5;g.beginPath();g.moveTo(-12,-2);g.lineTo(12,-2);g.stroke();g.restore()}
 if(activeHero==='isis'&&(orbHold||p.castUntil>t||heroCombat.volley>0)){g.save();g.translate(x+dir*69,y-115);g.scale(dir,1);g.strokeStyle='#bba06a';g.lineWidth=5;g.beginPath();g.moveTo(-20,-52);g.quadraticCurveTo(30,0,-20,52);g.stroke();g.strokeStyle='#eeeece';g.lineWidth=1.8;g.beginPath();g.moveTo(-20,-52);g.lineTo(orbHold?-28-orbCharge*16:-22,0);g.lineTo(-20,52);g.stroke();if(orbHold){g.strokeStyle='#e7d9a7';g.beginPath();g.moveTo(-33-orbCharge*14,0);g.lineTo(45,0);g.stroke()}g.restore()}
}
function drawHeroPowerFx(){
 const k=currentKit();if(!k)return;g.save();const x=p.x,y=H*.78-p.z;
 drawHeroEquipment();
 if(power.hold==='charge'||heroCombat.guard>0){const a=power.hold==='charge'?.5:Math.min(.5,heroCombat.guard*.3);g.globalAlpha=a;ring(x,y-85,63,108,k.color,3);g.globalAlpha=1;}
 if(orbHold&&activeHero!=='isis'){const r=10+orbCharge*16;g.shadowColor=k.color;g.shadowBlur=15;ellipse(x+p.face*64,y-115,r,r,k.light);g.shadowBlur=0}
 for(const o of heroCombat.shots){g.lineCap='round';if(o.type==='arrow'){g.strokeStyle='#d9bc80';g.lineWidth=3;g.beginPath();g.moveTo(o.x-Math.sign(o.vx)*45,o.y);g.lineTo(o.x+Math.sign(o.vx)*6,o.y);g.stroke();poly([[o.x+Math.sign(o.vx)*13,o.y],[o.x-Math.sign(o.vx)*3,o.y-5],[o.x-Math.sign(o.vx)*3,o.y+5]],'#f5eedf')}else{g.shadowColor=k.color;g.shadowBlur=18;ellipse(o.x,o.y,o.type==='blade'?o.r*.45:o.r,o.type==='blade'?o.r*1.5:o.r,k.light);g.shadowBlur=0;}}
 for(const f of heroCombat.fx){const q=1-f.life/f.max;g.globalAlpha=Math.min(.95,f.life/f.max*1.45);g.shadowColor=k.color;g.shadowBlur=10;g.strokeStyle=k.color;g.lineCap='round';g.lineWidth=f.type==='whip'?7:4;
  if(f.type==='whip'){g.beginPath();g.moveTo(f.x+f.dir*40,f.y);for(let n=1;n<=18;n++){const u=n/18;g.lineTo(f.x+f.dir*(45+u*f.range*.9),f.y+Math.sin(u*10-q*9)*36*Math.sin(u*Math.PI))}g.stroke();g.strokeStyle=k.light;g.lineWidth=2;g.stroke()}
  else if(f.type==='sword'||f.type==='kick'||f.type==='palm'){g.globalAlpha*=f.type==='sword'?.85:.42;g.shadowBlur=f.type==='sword'?7:0;g.lineWidth=f.type==='sword'?4:2;g.beginPath();g.ellipse(f.x+f.dir*f.range*.24,f.y,f.range*.56,f.range*.23,-f.dir*.35,-.95+q*.8,.8+q*1.3);g.stroke()}
  else if(f.type==='static'||f.type==='snare'){for(let a=0;a<7;a++){g.beginPath();for(let n=0;n<8;n++){const u=n/7,angle=a*.9+q*1.8;const xx=f.x+Math.cos(angle)*u*f.range+Math.sin(n*13+a)*u*11,yy=f.y+Math.sin(angle)*u*f.range*.40;n?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke()}}
  else ring(f.x,f.y,f.range*(.25+q*.8),Math.max(8,f.range*(.16+q*.08)),k.color,3);
 }
 g.restore();
}
const originalDrawPowers=drawPowers;drawPowers=function(){if(!currentKit()){originalDrawPowers();drawBossArrows();return}
 const hold=power.hold,orb=orbHold;power.hold=null;orbHold=false;
 try{originalDrawPowers()}finally{power.hold=hold;orbHold=orb}
 drawHeroPowerFx();drawBossArrows();
};
// Moora is a ranged archer. Existing close range attack remains possible to avoid a stuck boss;
// Boora retains the original aggressive run and close-range strike.
const originalUpdateEnemy=updateEnemy;updateEnemy=function(e,dt){
 if(e.name==='BOORA'){
  e.formTime=(e.formTime||0)+dt;
  if(!e.wolfForm&&(e.formTime>3.2||e.hp<e.max*.82)&&e.x>45&&e.x<W-45){e.wolfForm=true;e.transforming=.85;e.attackTime=null;e.telegraph=0;message('BOORA · WEREWOLF FORM');}
  if(e.transforming>0){e.transforming=Math.max(0,e.transforming-dt);e.moving=false;e.running=false;return;}
  const old=e.x;originalUpdateEnemy(e,dt);if(e.wolfForm&&e.running&&e.attackTime==null&&e.stun<=0)e.x+=(e.x-old)*.43;return;
 }
 if(e.name!=='MOORA'||(!e.archery&&Math.abs(p.x-e.x)<120)){originalUpdateEnemy(e,dt);return}
 if(e.stun>0)return;
 e.phase=(e.phase||0)+dt*6;const dist=p.x-e.x,dir=Math.sign(dist)||1;const old=e.x;
 if(e.archery){e.attackTime+=dt;e.telegraph=Math.max(0,.72-e.attackTime);e.attackPose=e.attackTime>.72&&e.attackTime<1.12?1:0;
  if(e.attackTime>=.72&&!e.strikeDidHit){e.strikeDidHit=true;const x=e.x+e.attackDir*40,y=H*.78-(e.z||0)-145,dx=e.aimX-x,dy=e.aimY-y,len=Math.hypot(dx,dy)||1;heroCombat.bossArrows.push({x,y,vx:dx/len*650,vy:dy/len*650,life:2.8,damage:balancedEnemyDamage(e)})}
  if(e.attackTime>=1.28){e.archery=false;e.attackTime=null;e.attackPose=0;e.telegraph=0;e.hit=1.2;}
 }else if(e.attackTime!=null){originalUpdateEnemy(e,dt);return}
 else if(Math.abs(dist)>390)e.x+=dir*95*dt;else if(Math.abs(dist)<205&&e.x>60&&e.x<W-60)e.x-=dir*74*dt;
 else if(e.hit<=0){e.archery=true;e.attackTime=0;e.strikeDidHit=false;e.attackDir=dir;e.aimX=p.x;e.aimY=H*.78-p.z-105;e.telegraph=.72;}
 e.moving=Math.abs(e.x-old)>.01;
};
function updateBossArrows(dt){heroCombat.bossArrows=heroCombat.bossArrows.filter(a=>{const x=a.x,y=a.y;a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;if(a.life<=0||a.x<-100||a.x>W+100||a.y>H*.78+10)return false;if(p.x>=Math.min(x,a.x)-28&&p.x<=Math.max(x,a.x)+28&&a.y>H*.78-p.z-205&&a.y<H*.78-p.z+5){damageMontu(a.damage);return false}return true})}
function drawBossArrows(){g.save();for(const a of heroCombat.bossArrows){const dir=Math.atan2(a.vy,a.vx);g.save();g.translate(a.x,a.y);g.rotate(dir);g.strokeStyle='#dce5ee';g.shadowColor='#dce5ee';g.shadowBlur=4;g.lineWidth=4;g.beginPath();g.moveTo(-42,0);g.lineTo(8,0);g.stroke();poly([[13,0],[-2,-5],[-2,5]],'#e8e3dd');g.restore()}g.restore()}
const originalHeroStep=step;step=function(dt){if(mode==='play'){updateHeroCombat(dt);updateBossArrows(dt)}originalHeroStep(dt);if(mode==='over'||mode==='revive'||mode==='journey'){heroCombat.shots=[];heroCombat.bossArrows=[];heroCombat.field=null;}}
rosterPowersReady=true;refreshHeroAbilities(true);

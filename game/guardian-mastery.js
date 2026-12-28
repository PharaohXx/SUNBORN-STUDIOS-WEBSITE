// SUNBORN SAGAS 2.0.8 — distinct Guardian signatures. Original key kit remains intact.
const masteryMoves={
 jhaset:{g:{name:'Static Tornado',move:'tornado',cost:20,cd:6,impact:.25,duration:1.35,kind:'tornado',range:255},h:{name:'Static Ascension',move:'ascension',cost:15,cd:5,impact:.30,duration:.75,kind:'ascension',range:205}},
 heru:{g:{name:'Earthbreaker',move:'earthbreaker',cost:25,cd:8,impact:.43,duration:.94,kind:'earthbreaker',range:1000},h:{name:'Titan Uppercut',move:'uppercut',cost:10,cd:4,impact:.22,duration:.64,kind:'uppercut',range:155}},
 isis:{g:{name:'Low Sweep',move:'sweep',cost:0,cd:2,impact:.22,duration:.66,kind:'sweep',range:145},h:{name:'Aerial Flip Kick',move:'flipKick',cost:0,cd:3.5,impact:.40,duration:.96,kind:'flipKick',range:155}}
};
const masteryEffects=[];
const masteryArt=new Image();masteryArt.src='assets/guardian-mastery.webp';
const masteryArtInfo={"width":1254,"frames":{"tornado":[[40,17,233,283,113,279,0.71],[343,22,251,278,137,274,0.71],[661,19,263,279,124,275,0.71],[981,24,248,275,119,271,0.71]],"earthbreaker":[[26,331,253,281,125,277,0.7],[335,352,247,256,130,252,0.7],[647,377,268,233,142,229,0.7],[977,344,250,268,130,264,0.7]],"sweep":[[31,648,214,261,109,257,0.69],[331,656,271,246,102,242,0.69],[658,656,293,240,89,236,0.69],[994,644,226,268,111,264,0.69]],"flipKick":[[41,993,201,245,105,241,0.69],[346,953,224,214,117,210,0.69],[646,949,279,243,114,239,0.69],[989,981,207,262,104,258,0.69]]}}; // Replaced with registered frame data at build time.
function masteryId(f){return f===p?activeHero:f.duelHero}
function masteryMove(f,key){return masteryMoves[masteryId(f)]?.[key]}
function masteryTargets(f){return f===p?enemies:[p]}
function masteryAlive(f){return f&&f.hp>0&&!f.departed}
function masteryDamage(f,e,m){
 if(!masteryAlive(e))return;
 const n=balanceAmount(masteryId(f),m.move,versusNow()),before=e.hp;
 if(f===p){e.hp-=moveDamage(n);e.flash=.23;e.stun=Math.max(e.stun||0,.35)}
 else projectileImpact(n,f.x);
 const blocked=reactState(e)==='block'||e.blocking;
 if(e.hp<before&&!blocked&&(m.kind==='sweep'||m.kind==='uppercut')&&!e.flying&&(e.z||0)<70){
  // A physical trip/uppercut intentionally causes a knockdown without adding damage.
  if(!isDown(e))applyReaction(e,45,f.x);
 }
 if(e.hp<before)spark(e.x,H*.78-(e.z||0)-85,masteryId(f)==='isis'?'#ffefd0':'#d1a0ff',15)
}
function masteryNear(f,e,m){
 const dx=(e.x-f.x)*(f.face||1),dz=(e.z||0)-(f.z||0);
 if(m.kind==='sweep')return dx>=-45&&dx<=m.range&&(e.z||0)<48;
 if(m.kind==='flipKick')return dx>=-35&&dx<=m.range+30&&Math.abs(dz)<150;
 if(m.kind==='ascension')return Math.abs(e.x-f.x)<=m.range&&Math.abs(dz)<320;
 if(m.kind==='uppercut')return dx>=-25&&dx<=m.range&&Math.abs(dz)<180;
 return false
}
function masteryImpact(f,m){
 if(!masteryAlive(f))return;
 const id=masteryId(f),color=id==='isis'?'#ffe1a0':id==='jhaset'?'#ce79ff':'#a971ff';
 const base={f,m,x:f.x,y:H*.78-(f.z||0),time:0,seen:new Set(),color,face:f.face||1};
 if(m.kind==='tornado'){masteryEffects.push({...base,life:m.duration-m.impact});}
 else if(m.kind==='earthbreaker'){
  // Ground energy travels in both directions from the punching hand; it reaches
  // all living enemies already in the arena, including airborne opponents.
  const targets=masteryTargets(f).filter(masteryAlive),reach=Math.max(W+160,...targets.map(e=>Math.abs(e.x-f.x)+65));
  masteryEffects.push({...base,life:reach/1350+.22,targets,reach});
  spark(f.x,H*.78-6,color,45);
 }else{
  for(const e of masteryTargets(f))if(masteryAlive(e)&&masteryNear(f,e,m))masteryDamage(f,e,m);
  masteryEffects.push({...base,life:m.kind==='ascension'?.65:.32})
 }
 if(f===p)message(m.name.toUpperCase()+' · '+balanceAmount(id,m.move)+' DAMAGE')
}
function startMastery(f,key){
 const m=masteryMove(f,key);if(!m||!canFight(f)||f.z>5)return false;
 const player=f===p,k='mastery'+key;
 if(player){
  if(!heroCan(k)||heroCombat.cooldowns[k]>0)return false;
  if(power.energy<m.cost){message(m.name+' requires '+m.cost+' Lumen.');return false}
  power.energy-=m.cost;heroCD(k,m.cd);
 }else if(f.aiCooldown>0)return false;
 const kind=m.kind==='ascension'?'cast':'hand';
 makeStrike(f,k,m.impact,m.duration,kind,[()=>masteryImpact(f,m)]);
 f.strikePlan.mastery=m;
 if(player){p.attack=0;p.punchUntil=t+m.duration;message(m.name.toUpperCase()+' · '+(m.cost?m.cost+' Lumen':'martial arts'));sync201(true)}
 else f.aiCooldown=m.duration+1.2;
 return true
}
actionKeys.g=()=>startMastery(p,'g');actionKeys.h=()=>startMastery(p,'h');
$('signatureG').onclick=actionKeys.g;$('signatureH').onclick=actionKeys.h;

function updateMasteryEffects(dt){
 for(let i=masteryEffects.length-1;i>=0;i--){
  const z=masteryEffects[i],m=z.m;
  z.time+=dt;
  if(m.kind==='tornado'){
   if(!masteryAlive(z.f)||combatLocked(z.f)||z.f.strikePlan?.mastery!==m){masteryEffects.splice(i,1);continue;}
   z.x=z.f.x;z.y=H*.78-(z.f.z||0);
   for(const e of masteryTargets(z.f)){
    if(!masteryAlive(e)||z.seen.has(e)||Math.abs(e.x-z.x)>m.range||Math.abs((e.z||0)-(z.f.z||0))>195)continue;
    z.seen.add(e);masteryDamage(z.f,e,m);
   }
  }else if(m.kind==='earthbreaker'){
   const r=Math.min(z.reach,z.time*1350);
   for(const e of z.targets){
    if(!masteryAlive(e)||z.seen.has(e)||Math.abs(e.x-z.x)>r+45)continue;
    z.seen.add(e);masteryDamage(z.f,e,m)
   }
  }
  if(z.time>=z.life)masteryEffects.splice(i,1)
 }
}
// Player flips through a genuine jump arc. CPU uses the same strike timing and
// mirrored arc height; the player can move before the kick and after landing.
const masteryUpdateStrike=updateStrike;
updateStrike=function(f){
 const a=f.strikePlan,m=a?.mastery;
 if(m?.kind==='flipKick'&&!combatLocked(f)){
  const elapsed=t-a.start;
  if(f===p&&!a.launched&&elapsed>=.11){a.launched=true;p.z=1;p.vz=640;p.flipping=false;p.flip=0;p.jumps=1}
  if(f!==p){const u=Math.max(0,Math.min(1,(elapsed-.11)/.80));f.z=135*Math.sin(Math.PI*u)}
 }
 masteryUpdateStrike(f);
 if(f!==p&&!f.strikePlan&&!combatLocked(f))f.z=0;
};
const masteryUpdateCombat=updateHeroCombat;
updateHeroCombat=function(dt){masteryUpdateCombat(dt);updateMasteryEffects(dt)};
const masteryMoveGround=movePlayerGround;
movePlayerGround=function(dt,versus=false){
 const m=p.strikePlan?.mastery;
 if(m&&['earthbreaker','sweep'].includes(m.kind)){
  const a=p.strikePlan;
  // A ground punch/sweep needs a planted base during the contact.
  if(t>=a.impact-.19&&t<=a.impact+.16){travelRecord(p,0,dt);return 0}
 }
 return masteryMoveGround(dt,versus)
};
const masteryCpuMove=moveCPUWhileAttacking;
moveCPUWhileAttacking=function(e,dt,near,pace){
 if(e.strikePlan?.mastery&&['earthbreaker','sweep','flipKick','tornado'].includes(e.strikePlan.mastery.kind)){e.moving=false;travelRecord(e,0,dt);return}
 return masteryCpuMove(e,dt,near,pace)
};

// Keep the CPU's original kit, but it can now deliberately telegraph a signature
// or gold arrow. It uses the exact same versus damage as the player.
const masteryCPU=updateCPU;
updateCPU=function(e,dt){
 if(e.aiCooldown<=0&&e.hp>0&&p.hp>0&&!duel.ko&&!e.strikePlan&&!combatLocked(e)&&e.stun<=0&&e.guardFor<=0){
  const id=e.duelHero,dist=Math.abs(p.x-e.x);
  if(id==='isis'&&dist>245&&dist<770&&Math.random()<dt*2.1){
   e.face=Math.sign(p.x-e.x)||e.face;
   makeStrike(e,'goldArrow',.85,1.18,'cast',[()=>{cpuProjectile(e,'arrow',balanceAmount('isis','chargedArrow',true),1050);duel.shots.at(-1).goldArrow=true}]);e.aiCooldown=2.6;return;
  }
  if(masteryMoves[id]){
   const eligible=id==='heru'?dist<760:id==='jhaset'?dist<260:dist<155;
   if(eligible&&Math.random()<(dist<230?.26:dt*2.1)){e.face=Math.sign(p.x-e.x)||e.face;const choice=dist<150&&Math.random()<.42?'h':'g';if(startMastery(e,choice))return}
  }
 }
 masteryCPU(e,dt)
};

// Isis's gold arrow is a physical precision technique, not Lumen.
// Full draw is 150% of the previous full draw; partial draw is unchanged.
const masteryHeroShot=heroShot;
heroShot=function(q,precision=false,damageOverride=null){
 const gold=activeHero==='isis'&&!precision&&damageOverride===null&&q>=1-1e-8;
 const dmg=activeHero==='isis'&&!gold&&!precision&&damageOverride===null?balanceAmount('isis','arrow')+((versusNow()?35:45)-balanceAmount('isis','arrow'))*Math.max(0,Math.min(1,q)):damageOverride;
 masteryHeroShot(q,precision,dmg);
 if(gold){const o=heroCombat.shots.at(-1);o.goldArrow=true;o.pierce=true;o.r=13;o.life=2.3;message('GOLD ARROW · PIERCING · '+o.damage+' DAMAGE')}
};
function drawGoldArrow(x,y,dir,powerful=true){
 g.save();g.translate(x,y);g.scale(dir,1);g.lineCap='round';g.shadowColor='#ffb918';g.shadowBlur=powerful?22:10;
 const tail=powerful?100:54;g.globalAlpha=.38;g.strokeStyle='#ffbd22';g.lineWidth=powerful?12:6;g.beginPath();g.moveTo(-tail,0);g.lineTo(9,0);g.stroke();g.globalAlpha=1;
 g.strokeStyle='#ffdb55';g.lineWidth=4;g.beginPath();g.moveTo(-tail*.65,0);g.lineTo(19,0);g.stroke();
 poly([[29,0],[5,-11],[10,0],[5,11]],'#fff4b0','#ffbc2e');
 g.strokeStyle='#fffbe3';g.lineWidth=1.8;g.beginPath();g.moveTo(-tail*.50,0);g.lineTo(18,0);g.stroke();
 if(powerful){for(let i=0;i<8;i++){const sx=-i*13-13,sy=Math.sin(t*22+i*2)*8;ellipse(sx,sy,2.4,2.4,'#ffe56a')}}
 g.restore()
}
function drawMasteryEffects(){
 for(const z of masteryEffects){
  const m=z.m,q=Math.min(1,z.time/z.life),alpha=Math.max(0,1-q),x=z.x,y=z.y;
  g.save();g.lineCap='round';g.lineJoin='round';g.shadowColor=z.color;g.shadowBlur=15;g.strokeStyle=z.color;
  if(m.kind==='tornado'){
   // A continuously rotating whip spirals around her body, striking anything in its radius.
   for(let k=0;k<4;k++){
    const a=t*18+k*Math.PI*.5;g.globalAlpha=.22+.16*k;g.beginPath();
    const spin=Math.floor((t-(z.f.strikePlan?.start??t-z.time))*16)%8,side=(z.f.face||1)*(spin>=4?-1:1),hands=[[46,-153],[53,-105],[80,-139],[76,-135]],hand=hands[spin%4];g.moveTo(x+side*hand[0],y+hand[1]);
    for(let j=1;j<=70;j++){const u=j/70,ang=a+u*Math.PI*2.25,r=m.range*(.17+u*.83);const mix=Math.min(1,u*9),px=(x+side*hand[0])*(1-mix)+(x+Math.cos(ang)*r)*mix,py=(y+hand[1])*(1-mix)+(y-30-u*125+Math.sin(ang)*r*.24)*mix;g.lineTo(px,py)}
    g.lineWidth=k===3?7:3;g.stroke();if(k===3){g.strokeStyle='#f7d9ff';g.lineWidth=2;g.stroke();g.strokeStyle=z.color}
   }
  }else if(m.kind==='earthbreaker'){
   const r=Math.min(z.reach,z.time*1350);
   g.globalAlpha=.65*alpha;g.strokeStyle='#bd7aff';g.lineWidth=4;g.beginPath();g.ellipse(x,H*.78-8,r+1,Math.max(8,30*(1-q)),0,0,Math.PI*2);g.stroke();
   for(const s of [-1,1]){const edge=x+s*r;g.globalAlpha=alpha*.92;g.lineWidth=6;g.beginPath();g.moveTo(x,H*.78-4);for(let j=1;j<=26;j++){const u=j/26;g.lineTo(x+s*r*u,H*.78-5-Math.sin(j*5.2+t*9)*11*u)}g.stroke();
    if(edge>=-100&&edge<=W+100){g.lineWidth=3;g.strokeStyle='#f0c8ff';for(let j=0;j<7;j++){g.beginPath();g.moveTo(edge+j*4-12,H*.78-5);g.lineTo(edge+Math.sin(j*22)*30,H*.78-42-j*6);g.stroke()}}}
  }else if(m.kind==='ascension'){
   g.globalAlpha=alpha;g.lineWidth=4;for(let j=0;j<9;j++){g.beginPath();g.moveTo(x+Math.cos(j*2)*m.range*.85,H*.78);for(let k=1;k<9;k++)g.lineTo(x+Math.cos(j*2)*m.range*.85+Math.sin(j*23+k*12+t*11)*18,H*.78-k*35);g.stroke()}
  }else{
   g.globalAlpha=alpha*.75;g.shadowBlur=6;g.strokeStyle=z.color;g.lineWidth=5;g.beginPath();g.ellipse(x+z.face*45,m.kind==='sweep'?H*.78-32:y-100,m.range*.7,m.kind==='sweep'?22:80,-.3*z.face,-.9+q,.8+q);g.stroke()
  }
  g.restore()
 }
}
const masteryDraw=drawPowers;
drawPowers=function(){masteryDraw();drawMasteryEffects();for(const o of heroCombat.shots)if(o.goldArrow)drawGoldArrow(o.x,o.y,Math.sign(o.vx));for(const o of duel.shots)if(o.goldArrow)drawGoldArrow(o.x,o.y,Math.sign(o.vx));if(activeHero==='isis'&&orbHold&&orbCharge>1.25){g.save();g.globalAlpha=Math.min(1,(orbCharge-1.25)/.75);drawGoldArrow(p.x+p.face*64,H*.78-p.z-115,p.face,orbCharge>=1.99);g.restore()}};

// Sprite animation is contact-timed. Use existing poses as a graceful fallback
// if the special atlas is not loaded yet. Full rotations show front/back poses.
function drawMasteryPose(f,id){
 const a=f.strikePlan,m=a?.mastery;if(!m||combatPose(f)||!masteryArt.complete||!masteryArt.naturalWidth)return false;
 const row=masteryArtInfo.frames[m.kind];if(!row)return false;
 const elapsed=t-a.start,q=Math.max(0,Math.min(.999,elapsed/(a.end-a.start)));
 const spin=Math.floor(elapsed*16)%8;let idx=m.kind==='tornado'?spin%4:elapsed<m.impact*.55?0:elapsed<m.impact?1:elapsed<m.impact+.18?2:3;
 if(m.kind==='flipKick')idx=q<.12?0:q<.38?1:q<.69?2:3;
 const frame=row[idx];if(!frame)return false;const [sx,sy,sw,sh,ax,ay,sc]=frame,ratio=masteryArt.naturalWidth/masteryArtInfo.width;
 const y=H*.78-(f.z||0);ellipse(f.x,H*.78+3,Math.max(15,43-(f.z||0)*.12),6,'#0008');
 g.save();g.translate(f.x,y);g.scale((f.face||1)*(m.kind==='tornado'&&spin>=4?-1:1),1);
 if(m.kind==='flipKick'&&idx===1){g.translate(0,-90);g.rotate((q-.12)/.26*Math.PI*2);g.translate(0,90)}
 g.imageSmoothingEnabled=true;g.drawImage(masteryArt,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*sc,-ay*sc,sw*sc,sh*sc);g.restore();return true
}
const masteryStrikeDraw=drawFighterStrike;drawFighterStrike=function(f,id){return drawMasteryPose(f,id)||masteryStrikeDraw(f,id)};
function syncMasteryUI(){
 for(const key of ['g','h']){
  const b=$(key==='g'?'signatureG':'signatureH'),m=masteryMoves[activeHero]?.[key];
  b.hidden=!m;if(!m)continue;
  const label=b.querySelector('span'),detail=b.querySelector('small');
  if(label)label.textContent=m.name;if(detail)detail.textContent=balanceAmount(activeHero,m.move)+' DMG'+(m.cost?' · '+m.cost+' LUMEN':'');
  b.disabled=(heroCombat.cooldowns['mastery'+key]||0)>0||power.energy<m.cost;
  b.setAttribute('aria-label',key.toUpperCase()+': '+m.name+' · '+balanceAmount(activeHero,m.move)+' damage'+(m.cost?' · '+m.cost+' Lumen':''));
 }
 document.querySelector('.game-buttons')?.classList.toggle('mastery-keys',!!masteryMoves[activeHero]);
 if(activeHero==='isis'){const label=$('orb').querySelector('span'),detail=$('orb').querySelector('small');if(label)label.textContent='Bow / Gold Arrow';if(detail)detail.textContent=balanceAmount('isis','arrow')+' → '+balanceAmount('isis','chargedArrow')+' DMG · FULL DRAW PIERCES'}
}
const masterySync=sync201;sync201=function(force=false){masterySync(force);syncMasteryUI()};
const masterySelect=selectHero;selectHero=function(id){const ok=masterySelect(id);syncMasteryUI();return ok};
const masteryReset=resetHeroCombat;resetHeroCombat=function(){masteryReset();masteryEffects.length=0};
const masteryRestore=restoreCheckpoint;restoreCheckpoint=function(cp){masteryEffects.length=0;return masteryRestore(cp)};
const masteryStep=step;step=function(dt){masteryStep(dt);if(mode!=='play'&&mode!=='pause')masteryEffects.length=0};
syncMasteryUI();

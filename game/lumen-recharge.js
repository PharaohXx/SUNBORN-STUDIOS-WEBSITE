// R: a separate, interruptible, three-second full resource recharge.
// Does not replace D, heal, hurt enemies or grant invulnerability.
const refillDuration=3;
const refillColors={
 montu:{body:'#47ff90',light:'#ddffe3',dark:'#119953'},
 jhaset:{body:'#c76aff',light:'#f8e2ff',dark:'#782cdb'},
 heru:{body:'#9f55f9',light:'#eaddff',dark:'#562dc1'}
};
const refillImage=new Image();refillImage.src='assets/refill-atlas.webp';
// Crops are populated from the front-facing artwork's alpha bounds.
const refillAtlasWidth=617;
const refillFrames={"montu":[[6,6,183,340],[6,352,185,340]],"jhaset":[[195,6,171,340],[197,352,178,340]],"heru":[[372,6,229,340],[381,352,230,340]]};
const refillButton=$('refillLumen');
function refillAvailable(){return !!refillColors[activeHero]}
function refillActive(){return power.hold==='refill'}
function refreshRefill(){
 if(!refillButton)return;
 const allowed=refillAvailable();
 refillButton.hidden=!allowed;
 refillButton.disabled=!allowed||power.energy>=100&&!refillActive();
 refillButton.classList.toggle('held',refillActive());
 refillButton.setAttribute('aria-label','R: Recharge Lumen · three seconds');
 refillButton.setAttribute('aria-pressed',String(refillActive()));
}
function beginLumenRecharge(){
 if(!refillAvailable()||mode!=='play'||!canFight()||power.hold||orbHold||power.halo||power.flash>0||heroCombat.dash>0||p.z>0||p.hit>0)return false;
 if(power.energy>=100){message('LUMEN ALREADY FULL');return false}
 power.hold='refill';power.held=0;p.attack=0;p.punchUntil=0;p.castUntil=0;p.flowUntil=0;p.heroDashUntil=0;update201.slam=false;
 refreshRefill();message('LUMEN RECHARGE · 3.0s');return true
}
actionKeys.r=()=>beginLumenRecharge();
if(refillButton)refillButton.onclick=()=>beginLumenRecharge();
const preRefillFight=canFight;canFight=function(f=p){return !(f===p&&refillActive())&&preRefillFight(f)};
const preRefillCancel=cancelPowerHolds;
cancelPowerHolds=function(){
 const active=refillActive();preRefillCancel();refreshRefill();
 if(active&&mode==='play')message('LUMEN RECHARGE INTERRUPTED')
};
const preRefillTick=updatePowers;
updatePowers=function(dt){
 preRefillTick(dt);
 if(refillActive()&&power.held>=refillDuration-1e-8){
  preRefillCancel();power.energy=100;p.refillPulse=t+.42;refreshRefill();message('LUMEN FULL · 100 / 100')
 }
};
const preRefillSync=syncPowers;
syncPowers=function(){
 preRefillSync();refreshRefill();
 if(refillActive()){
  const q=Math.min(1,power.held/refillDuration);
  // Show a growing charge gauge, but only commit the energy on a complete cast.
  $('energyFill').style.width=(power.energy+(100-power.energy)*q)+'%';
  $('energyText').textContent='CHARGING '+Math.round(q*100)+'%';
  message('LUMEN RECHARGE · '+Math.max(0,refillDuration-power.held).toFixed(1)+'s')
 }
};
const preRefillSelect=selectHero;
selectHero=function(id){const ok=preRefillSelect(id);refreshRefill();return ok};
const preRefillAbilitySync=sync201;
sync201=function(force=false){preRefillAbilitySync(force);refreshRefill()};
function drawRefillPose(){
 const a=refillFrames[activeHero]?.[power.held>.45?1:0];
 if(!a||!refillImage.complete||!refillImage.naturalWidth)return false;
 const [sx,sy,sw,sh]=a,ratio=refillImage.naturalWidth/refillAtlasWidth,scale=204/sh,x=p.x,y=H*.78-(p.z||0);
 ellipse(x,H*.78+3,45,6,'#0008');
 g.save();g.translate(x+Math.sin(power.held*32)*Math.min(1.7,power.held*.7),y);
 const breathe=.007*Math.sin(power.held*5)+.003*Math.sin(power.held*24);g.scale(1-breathe*.5,1+breathe);
 g.imageSmoothingEnabled=true;g.drawImage(refillImage,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-sw*scale/2,-204,sw*scale,204);
 g.restore();return true
}
// Back and front halves are rendered separately so the energy really wraps the sprite.
function drawRefillVortex(front){
 const color=refillColors[activeHero];if(!color)return;
 const active=refillActive(),pulse=(p.refillPulse||0)-t;
 if(!active&&pulse<=0)return;
 const elapsed=active?power.held:refillDuration+(.42-pulse),q=Math.min(1,elapsed/refillDuration),strength=active?Math.min(1,.25+q*1.1):Math.max(0,pulse/.42);
 const x=p.x,y=H*.78-(p.z||0);
 g.save();g.lineCap='round';g.lineJoin='round';
 if(!front){const aura=g.createRadialGradient(x,y-103,10,x,y-105,116);
  aura.addColorStop(0,color.body+'35');aura.addColorStop(.67,color.body+'12');aura.addColorStop(1,color.body+'00');
  g.globalAlpha=strength;g.fillStyle=aura;g.fillRect(x-125,y-228,250,245);g.globalAlpha=1}
 // Three rising helical ribbons with a depth test: dark rear arcs, bright foreground arcs.
 const phase=elapsed*(8.8+3*q);
 for(let strand=0;strand<3;strand++){
  for(let pass=0;pass<2;pass++){
   g.beginPath();let pen=false;
   for(let n=0;n<=170;n++){
    const u=n/170,angle=u*Math.PI*5.5+phase+strand*Math.PI*2/3;
    const depth=Math.sin(angle),visible=front?depth>=0:depth<0;
    if(!visible){pen=false;continue}
    const radius=(34+68*Math.sin(Math.PI*u*.82))*(.78+.22*q)+(active?0:30*(1-strength));
    const xx=x+Math.cos(angle)*radius,yy=y-8-u*222+depth*(9+10*u)+Math.sin(u*25-phase)*2;
    if(pen)g.lineTo(xx,yy);else{g.moveTo(xx,yy);pen=true}
   }
   g.strokeStyle=pass?color.light:color.body;g.globalAlpha=strength*(front?(pass?.82:.30):(pass?.27:.16));g.lineWidth=pass?(front?1.9:1.2):(front?9+q*5:6);
   g.shadowBlur=pass?8:14;g.shadowColor=color.body;g.stroke()
  }
 }
 // Distinct upward motes, and purple static sparks for Jhaset.
 for(let i=0;i<25;i++){
  const u=(i*.137+elapsed*(.45+.025*(i%5)))%1,angle=phase*.65+i*2.399+u*9,depth=Math.sin(angle);
  if(front?depth<0:depth>=0)continue;
  const radius=43+54*Math.sin(u*Math.PI),xx=x+Math.cos(angle)*radius,yy=y-12-u*229+depth*12;
  const fade=Math.sin(u*Math.PI);g.globalAlpha=strength*fade*(front?.85:.4);g.strokeStyle=color.light;g.shadowColor=color.body;g.shadowBlur=8;g.lineWidth=1.3;
  if(activeHero==='jhaset'){g.beginPath();g.moveTo(xx-4,yy+5);g.lineTo(xx+3,yy);g.lineTo(xx-1,yy-1);g.lineTo(xx+5,yy-7);g.stroke()}
  else ellipse(xx,yy,1.8+(i%3)*.65,3+(i%3)*1.5,color.light)
 }
 if(front){g.globalAlpha=strength*.75;g.strokeStyle=color.body;g.shadowColor=color.body;g.shadowBlur=13;g.lineWidth=2.8;g.beginPath();g.ellipse(x,y-2,47+q*48+(active?0:35*(1-strength)),10+q*10,0,0,Math.PI*2);g.stroke()}
 g.restore()
}
const preRefillMontu=montu;
montu=function(){
 if(refillActive()&&refillAvailable()){drawRefillVortex(false);if(!drawRefillPose())preRefillMontu();drawRefillVortex(true)}
 else{if((p.refillPulse||0)>t&&refillAvailable())drawRefillVortex(false);preRefillMontu();if((p.refillPulse||0)>t&&refillAvailable())drawRefillVortex(true)}
};
refreshRefill();

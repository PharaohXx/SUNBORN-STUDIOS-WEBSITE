// Gebkha Expedition: an area is traversed on every cleared wave.
// Twenty percent fewer encounters yields approximately 1.25x wave throughput
// at the same fight rate; boss waves and combat stats stay fixed.
const expeditionRules=Object.freeze({wavePace:1.25,tellieRate:.11,travelSeconds:1.4,arrivalSeconds:.9});
const previousWaveCount=waveTarget;
waveTarget=function(w){return Math.max(bossName(w)?2:1,Math.round(previousWaveCount(w)/expeditionRules.wavePace))};
const expansionNames=['GREAT CANOPY','TELLIE LAKE','SUNFALL CASCADE','DEEP WOODS','CLOUD OVERLOOK','MOONLIT GLADE'];
const expeditionImages=[gebkhaImage,...['assets/gebkha-lake.webp','assets/gebkha-falls.webp','assets/gebkha-woods.webp','assets/gebkha-cliff.webp','assets/gebkha-night.webp'].map(path=>{const img=new Image();img.src=path;return img})];
Object.assign(travelRules,{everyWave:true,duration:expeditionRules.travelSeconds,arrival:expeditionRules.arrivalSeconds,names:expansionNames});
// Keep the existing wave index as the source of truth even if older saves
// have a different region counter. During a transition, show the old location until halfway.
function gebkhaLocation(w=wave,travel=mode==='journey'){
 return ((w-1-(travel&&!campaign.switched?1:0))%expansionNames.length+expansionNames.length)%expansionNames.length
}
darkWave=function(w=wave){return (w-1)%expansionNames.length===5};
const journeySaveRestore=restoreCheckpoint;
restoreCheckpoint=function(cp){
 const ok=journeySaveRestore(cp);
 if(ok){campaign.region=Math.max(0,wave-1);update201.night=Number(darkWave(wave));syncExpedition(true)}
 return ok;
};
const previousExpeditionStart=start;
start=function(){previousExpeditionStart();if(mode==='play'&&arenaMode==='campaign'){campaign.region=0;syncExpedition(true)}};
$('start').onclick=()=>start();
// Exactly 11 drops per 100 eligible defeats instead of 10. Retain the old
// drop sequence, pickup amounts, health increase, colors and expiry rules.
function tellieDropCount(n){return Math.floor(Math.max(0,n)*11/100)}
dropTellie=function(e){
 const n=tellieDropCount(kills);
 if(kills<=0||n===tellieDropCount(kills-1))return;
 const type=n%3===0?'yellow':n%2===0?'red':'lumen',health=balanceSettings.tellieHeal;
 update201.fruits.push({type,health,x:Math.max(45,Math.min(W-45,e.x)),y:H*.78-(e.z||0)-70,age:0,ttl:type==='red'?4:7});
 message('TELLIE · +'+health+' health'+(type==='yellow'?' · 30-second solar boost!':type==='red'?' · extra life!':' · +50 Lumen!'));
};
const expeditionBackground=background;
background=function(){
 if(matchPreview()){expeditionBackground();return}
 const image=expeditionImages[gebkhaLocation()]||gebkhaImage;
 if(!image.complete||!image.naturalWidth){if(gebkhaImage.complete&&gebkhaImage.naturalWidth)drawArenaPlate(gebkhaImage);else oldBackground();return}
 drawArenaPlate(image);
 // Quiet ambient light motes preserve the detailed painted plate.
 g.save();for(let i=0;i<18;i++){const x=(i*173+t*5)%W,y=H*.14+(i*61)%(H*.55)+Math.sin(t+i)*5;
  g.globalAlpha=.13+.24*Math.max(0,Math.sin(t*.9+i));ellipse(x,y,gebkhaLocation()===5?1.8:1.1,1.3,gebkhaLocation()===5?'#afff96':'#fff3b5')}
 g.restore();
};
const expeditionFloor=drawForestFloor;drawForestFloor=function(){if(matchPreview())expeditionFloor();else if(!gebkhaImage.complete||!gebkhaImage.naturalWidth)expeditionFloor()};
const expeditionBirds=drawBirds;drawBirds=function(){if(matchPreview()||gebkhaLocation()!==5)expeditionBirds()};
const expeditionAtmosphere=atmosphericFX;atmosphericFX=function(dt){if(matchPreview())expeditionAtmosphere(dt);else if(gebkhaLocation()!==5&&mode==='play')expeditionAtmosphere(dt)};
const expeditionDrawPowers=drawPowers;drawPowers=function(){
 expeditionDrawPowers();if(mode==='journey'&&arenaMode==='campaign'){
  const q=1-campaign.travel/travelRules.duration,fade=campaign.transitionFade||0;
  g.save();g.globalAlpha=fade;g.fillStyle='#081b14';g.fillRect(0,0,W,H);g.globalAlpha=Math.min(1,fade*1.4);
  const y=H*.43;g.fillStyle='#071b15b8';g.fillRect(0,y-34,W,81);g.textAlign='center';g.fillStyle='#ffe5a8';g.font='bold 23px Georgia';g.fillText(expansionNames[(wave-1)%expansionNames.length],W*.5,y);g.font='13px Arial';g.fillStyle='#f4ecd4';g.fillText('GEBKHA  •  WAVE '+wave,W*.5,y+24);g.restore()
 }
};
let lastExpeditionHUD='';
function syncExpedition(force=false){
 const loc=$('locationHUD'),label=matchPreview()?'THE OASIS':expansionNames[gebkhaLocation()];
 if(loc&&(force||label!==lastExpeditionHUD)){loc.textContent=label;lastExpeditionHUD=label}
}
const expeditionSync=sync;sync=function(){expeditionSync();syncExpedition()};
syncExpedition(true);

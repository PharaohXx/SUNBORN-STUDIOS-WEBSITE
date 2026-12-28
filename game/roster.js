// SUNEN character roster. Only these four heroes are selectable. Bosses use separate AI and sprites.
const playableHeroes=['montu','jhaset','isis','heru'];
const heroNames={montu:'Montu',jhaset:'Jhaset',isis:'Isis',heru:'Heru'};
let activeHero='montu',rosterPowersReady=false;
const heroSheets={"jhaset":{"width":1223,"scale":0.6212,"idle0":[73,7,167,330,84,326],"idle1":[374,7,160,330,80,326],"idle2":[665,5,165,332,82,328],"idle3":[967,11,164,326,82,322],"run0":[36,357,238,287,133,283],"run1":[346,350,226,288,127,284],"run2":[629,357,239,288,134,284],"run3":[943,358,231,287,129,283],"crouch":[39,705,220,258,123,254],"rise":[333,645,217,258,122,254],"fall":[626,648,217,313,122,309],"landing":[946,707,212,257,119,253],"ready":[41,979,217,302,108,298],"punch":[330,974,242,306,121,302],"cast":[638,975,234,306,117,302],"charge":[945,979,228,302,114,298]},"heru":{"width":1223,"scale":0.6138,"idle0":[64,5,206,333,103,329],"idle1":[359,3,208,335,104,331],"idle2":[651,0,206,338,103,334],"idle3":[952,9,206,329,103,325],"run0":[19,348,257,295,144,291],"run1":[321,344,250,287,140,283],"run2":[617,348,257,297,144,293],"run3":[924,351,237,291,133,287],"crouch":[26,693,238,273,133,269],"rise":[321,636,247,280,138,276],"fall":[612,635,245,325,137,321],"landing":[934,693,228,273,128,269],"ready":[28,972,237,313,118,309],"punch":[305,970,277,315,138,311],"cast":[603,968,270,317,135,313],"charge":[928,975,252,310,126,306]},"isis":{"width":1223,"scale":0.6101,"idle0":[70,3,183,336,92,332],"idle1":[367,2,181,336,90,332],"idle2":[651,3,190,336,95,332],"idle3":[955,5,183,334,92,330],"run0":[33,351,248,290,139,286],"run1":[340,348,240,282,134,278],"run2":[637,350,233,292,130,288],"run3":[936,350,238,291,133,287],"crouch":[40,698,229,267,128,263],"rise":[334,639,223,262,125,258],"fall":[634,639,216,327,121,323],"landing":[936,696,224,269,125,265],"ready":[42,974,216,307,108,303],"punch":[317,971,258,310,129,306],"cast":[624,972,249,309,124,305],"charge":[947,976,230,305,115,301]}};

const bossSheets={"moora":{"width":1223,"scale":0.8013,"idle":[45,4,218,312,109,308],"walk0":[648,10,220,306,110,302],"walk1":[946,10,239,305,120,301],"run":[946,10,239,305,120,301],"windup":[20,332,256,309,143,305],"ready":[320,317,276,324,155,320],"attack":[625,335,285,306,160,302],"recover":[940,337,255,304,143,300]},"boora":{"width":1774,"scale":0.759,"idle":[12,8,337,415,192,411],"walk0":[448,14,359,407,204,403],"walk1":[875,42,401,379,228,375],"run":[1320,59,454,343,258,339],"windup":[8,457,402,413,229,409],"ready":[8,457,402,413,229,409],"attack":[427,515,452,355,257,351],"sweep":[888,489,432,381,246,377],"recover":[1338,523,394,347,224,343]}};
const baseBooraSheet={"width":1223,"scale":0.906,"idle":[16,13,259,298,145,294],"walk0":[320,13,259,297,145,293],"walk1":[595,27,287,283,161,279],"run":[900,15,304,265,170,261],"windup":[18,342,241,296,120,292],"ready":[18,342,241,296,120,292],"attack":[285,351,323,286,162,282],"recover":[927,344,279,293,140,289]};

const heroImages={montu:montuAtlas};
for(const id of playableHeroes.slice(1)){const img=new Image();heroImages[id]=img;img.src='assets/'+id+'-2d-atlas.png'}
const bossImage=new Image();bossImage.src='assets/moora-boora-2d-atlas.png';
const wolfImage=new Image();wolfImage.src='assets/boora-wolf-atlas.png';
const baseBooraImage=new Image();baseBooraImage.src='assets/boora-base-atlas.png';
function activeHeroSprite(){const sheet=activeHero==='montu'?montuSpriteManifest:heroSheets[activeHero];
 return {image:heroImages[activeHero]||montuAtlas,manifest:sheet||montuSpriteManifest,width:sheet?.width||1223};}
const priorSetMontuVisualMode=setMontuVisualMode;
setMontuVisualMode=function(next){priorSetMontuVisualMode(activeHero==='montu'?next:'sprite');$('visualMode').textContent=activeHero==='montu'?$('visualMode').textContent:'2D '+heroNames[activeHero].toUpperCase();$('visualMode').disabled=activeHero!=='montu';}
function selectHero(id){if(!playableHeroes.includes(id))return false;activeHero=id;setMontuVisualMode('sprite');
 const picker=$('heroChoice');if(picker)picker.value=id;
 const preview=$('heroDescription');if(preview)preview.textContent=heroNames[id];
 const hud=$('playerHUD');if(hud)hud.textContent=heroNames[id].toUpperCase();
 if(rosterPowersReady)refreshHeroAbilities(true);return true;
}
if($('heroChoice'))$('heroChoice').onchange=()=>{if(mode==='ready'||mode==='over')selectHero($('heroChoice').value)};
const rosterStart=start;
start=function(){const selected=$('heroChoice')?.value||activeHero;if(mode!=='play')selectHero(selected);rosterStart();if(mode==='play'){if($('heroPicker'))$('heroPicker').style.display='none';if(rosterPowersReady)resetHeroCombat();}}
$('start').onclick=()=>start();
const rosterCheckpoint=makeCheckpoint;makeCheckpoint=function(){const cp=rosterCheckpoint();cp.hero=activeHero;return cp};
const rosterRestore=restoreCheckpoint;restoreCheckpoint=function(cp){const ok=rosterRestore(cp);if(ok){selectHero(playableHeroes.includes(cp.hero)?cp.hero:'montu');if($('heroPicker'))$('heroPicker').style.display='none';if(rosterPowersReady)resetHeroCombat();}return ok};
const rosterSync=sync201;sync201=function(force=false){rosterSync(force);$('playerHUD').textContent=heroNames[activeHero].toUpperCase();if(mode==='over'&&$('heroPicker'))$('heroPicker').style.display='';if(rosterPowersReady)refreshHeroAbilities(force)};
function drawRosterBoss(e){
 const id=e.name?.toLowerCase(),base=id==='boora'&&!e.wolfForm,s=base?baseBooraSheet:bossSheets[id],img=base?baseBooraImage:id==='boora'?wolfImage:bossImage;
 if(!s||!img.complete||!img.naturalWidth)return false;
 const dir=e.attackTime!=null?(e.attackDir||1):e.x>p.x?-1:1;
 const ar=typeof enemyStrikeMotion==='function'?enemyStrikeMotion(e):{wind:0,reach:e.attackPose||0,lunge:0,crouch:0},phase=typeof motionSample==='function'?motionSample(e).distance/22:e.phase||t*7;
 let key=e.attackTime!=null?(e.telegraph>0?(ar.wind<.5?'windup':'ready'):ar.reach>.28?(id==='boora'&&e.wolfForm&&ar.reach<.70?'sweep':'attack'):'recover'):e.moving?(e.running?'run':'walk'+Math.floor(phase*2)%2):'idle';
 const f=s[key]||s.idle;const [sx,sy,sw,sh,ax,ay]=f;const ratio=img.naturalWidth/s.width;
 const bottom=H*.78-(e.z||0),scale=s.scale;
 ellipse(e.x,H*.78+3,55,7,'#0007');
 g.save();g.translate(e.x,bottom);g.scale(dir,1);if(typeof applyMotionPose==='function')applyMotionPose(e.attackTime!=null?{x:ar.lunge,y:ar.crouch,angle:-ar.wind*.045+ar.reach*.075,sx:1+.025*ar.reach,sy:1-.028*ar.wind}:motionPoseFor(e,e.moving?'run':'idle'));g.imageSmoothingEnabled=true;
 g.drawImage(img,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale);
 if(e.transforming>0){g.shadowColor='#f0b4ff';g.shadowBlur=22;g.globalAlpha=.65+.35*Math.sin(t*35);g.drawImage(img,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale);g.globalAlpha=1;g.shadowBlur=0;}
 if(e.flash>0){g.globalAlpha=.23;g.globalCompositeOperation='screen';g.drawImage(img,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale)}
 g.restore();
 g.fillStyle='#07100ddd';g.fillRect(e.x-36,bottom-(e.wolfForm?337:272),72,5);g.fillStyle=id==='moora'?'#d0a5eb':'#d2a16b';g.fillRect(e.x-36,bottom-(e.wolfForm?337:272),72*Math.max(0,e.hp/e.max),5);
 if(id==='boora'&&e.transforming>0){ring(e.x,H*.78,70+(1-e.transforming)*60,11,'#a96adf',4);g.fillStyle='#fff0d9';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('SHAPESHIFT',e.x,bottom-287);}
 if(e.telegraph>0)ring(e.x,H*.78,49+(1-e.telegraph)*13,8,'#de8eea',2);
 return true;
}
const existingBeast=beast;beast=function(e){if(e.boss&&drawRosterBoss(e))return;existingBeast(e)};
selectHero('montu');

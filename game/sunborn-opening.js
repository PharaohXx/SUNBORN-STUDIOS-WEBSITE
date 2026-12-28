// SUNBORN STUDIOS opening and original guardian selection UI. The battle engine,
// canonical select fields, scores, saves and full-screen behavior stay unchanged.
const introArtPath='assets/sunborn-opening.webp';
const rosterArtPath='assets/guardian-portraits.webp';
const menuScenes={campaign:'assets/gebkha-remaster.webp',oasis:'assets/oasis-arena.webp'};
const guardianMenuData={
 montu:{name:'Montu',traits:'Staff · Emerald Lumen · Ranged & close combat'},
 jhaset:{name:'Jhaset',traits:'Static whip · Purple Lumen · Area control'},
 heru:{name:'Heru',traits:'Sword · Purple strength · Heavy strikes'},
 isis:{name:'Isis',traits:'Martial arts · Bow · Precision & agility'}
};
const menuIds={montu:'chooseMontu',jhaset:'chooseJhaset',heru:'chooseHeru',isis:'chooseIsis'};
const cssAsset=(node,key,path)=>node.style.setProperty?.(key,'url("'+path+'")');
cssAsset($('cinema'),'--opening-art',introArtPath);
cssAsset($('overlay'),'--opening-art',introArtPath);
cssAsset($('guardianMenu'),'--roster-art',rosterArtPath);
$('modeArtCampaign').style.backgroundImage='url("'+menuScenes.campaign+'")';
$('modeArtOasis').style.backgroundImage='url("'+menuScenes.oasis+'")';
let openingEntered=false,lastMenuState='',lastMenuHero='',lastMenuArena='';
function openingSoundText(){
 const button=$('introSound');
 button.textContent=musicMuted?'♫ MUSIC OFF':'♫ MUSIC ON';
 button.setAttribute('aria-pressed',String(!musicMuted));
 button.setAttribute('aria-label',musicMuted?'Enable game music':'Mute game music');
}
const originalOpeningMusicControls=updateMusicControls;
updateMusicControls=function(){originalOpeningMusicControls();openingSoundText()};
const previousOpeningMusic=syncMusic;
syncMusic=function(){
 if(mode==='ready'&&openingEntered&&!musicMuted&&!document.hidden){
  // Returning from an encounter uses the original theme instead of a boss track.
  if(currentMusicStage!==0){currentMusicStage=0;music.src='assets/sunborn-theme.mp3';music.load()}
  const playing=music.play();
  if(playing?.catch)playing.catch(()=>{$('musicToggle').textContent='♫ TAP FOR MUSIC'});
 }else previousOpeningMusic();
};
function closeOpening() {
 if(openingEntered)return;
 openingEntered=true;$('cinema').classList.add('intro-leaving');$('cinema').inert=true;$('overlay').inert=false;
 // Play immediately inside the user's Enter click so mobile audio policies permit it.
 updateMusicControls();syncMusic();
 const finish=()=>{$('cinema').hidden=true;$('cinema').style.display='none';$('cinema').classList.remove('intro-leaving')};
 setTimeout(finish,500);
 if(typeof $('menuModeCampaign').focus==='function')$('menuModeCampaign').focus({preventScroll:true});
 syncOpeningMenu(true);
}
$('enterStory').onclick=closeOpening;
$('introSound').onclick=()=>{
 musicMuted=!musicMuted;
 try{localStorage.setItem('sunenMusicMuted',String(musicMuted))}catch{}
 updateMusicControls();
 if(musicMuted)music.pause();
};
window.addEventListener('keydown',e=>{
 if(!openingEntered&&mode==='ready'&&(e.key==='Enter')&&!typingTarget(e)&&!e.repeat&&(!e.target||e.target.id!=='introSound')){
  e.preventDefault();closeOpening();
 }
});
const previousOpeningSelect=selectHero;
selectHero=function(id){const ok=previousOpeningSelect(id);syncOpeningMenu(true);return ok};
const priorMenuOptions=updateMatchOptions;
updateMatchOptions=function(){
 priorMenuOptions();
 if(mode==='ready'){
  const vs=$('gameMode').value==='oasis';
  $('oLabel').textContent=vs?'THE OASIS':'GEBKHA';
  $('oTitle').textContent=vs?'Versus':'Survival';
  $('oText').textContent=vs?'Face a guardian in a one-on-one duel.':'Battle successive waves of Ammatari.';
 }
 syncOpeningMenu(true);
};
$('gameMode').onchange=()=>updateMatchOptions();
function menuChooseMode(value){
 if(mode!=='ready'&&mode!=='over')return;
 $('gameMode').value=value;
 // Retain the mode selector callback (including optional in-chat test encounters).
 $('gameMode').onchange?.();
 syncOpeningMenu(true);
}
$('menuModeCampaign').onclick=()=>menuChooseMode('campaign');
$('menuModeOasis').onclick=()=>menuChooseMode('oasis');
for(const [id,button] of Object.entries(menuIds)){
 $(button).onclick=()=>{if(mode==='ready'||mode==='over')selectHero(id)};
}
function syncOpeningMenu(force=false){
 const stage=$('gameStage'),menu=$('guardianMenu'),overlay=$('overlay'),state=mode;
 const arena=$('gameMode').value||'campaign',hero=$('heroChoice').value||activeHero||'montu';
 if(force||state!==lastMenuState){
  const compact=state==='pause';
  stage.classList.toggle('menu-active',['ready','pause','over'].includes(state));
  overlay.classList.toggle('menu-paused',compact);menu.classList.toggle('menu-compact',compact);
  if(state==='ready'||state==='over'){
   $('heroPicker').style.display='';$('modePicker').style.display='';$('nameEntry').style.display='';
  }
  // A direct resume or test run should not be blocked by the opening layer.
  if(state!=='ready'&&!openingEntered){openingEntered=true;$('cinema').hidden=true;$('cinema').style.display='none';overlay.inert=false}
  if(lastMenuState&&state==='ready'&&openingEntered)syncMusic();
  lastMenuState=state;
 }
 if(force||arena!==lastMenuArena){
  $('menuModeCampaign').setAttribute('aria-pressed',String(arena==='campaign'));
  $('menuModeOasis').setAttribute('aria-pressed',String(arena==='oasis'));
  lastMenuArena=arena;
 }
 if(force||hero!==lastMenuHero){
  for(const [id,button] of Object.entries(menuIds))$(button).setAttribute('aria-pressed',String(hero===id));
  const h=guardianMenuData[hero]||guardianMenuData.montu;
  $('selectedGuardianName').textContent=h.name;
  $('selectedGuardianTraits').textContent=h.traits;
  lastMenuHero=hero;
 }
}
const syncBeforeOpening=sync;
sync=function(){syncBeforeOpening();syncOpeningMenu()};
const originalOpeningMenuClick=$('matchMenu').onclick;
$('matchMenu').onclick=()=>{
 originalOpeningMenuClick();
 if(mode==='ready'){updateMatchOptions();$('settingsPanel').open=false;$('leaderboardPanel').open=false;syncOpeningMenu(true);syncMusic()}
};
openingSoundText();updateMatchOptions();syncOpeningMenu(true);

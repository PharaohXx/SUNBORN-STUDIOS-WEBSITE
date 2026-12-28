// Stage-only controls, with native fullscreen attempted from a real Play click.
function updateStageMenu(){
 const panel=$('pauseTools');if(panel)panel.hidden=mode!=='pause';
 const button=$('pause');if(button){button.textContent=mode==='pause'?'SPACE / CLICK · RESUME':'SPACE / CLICK · PAUSE';button.hidden=mode!=='play'&&mode!=='pause'}
}
const beforeStageSync=sync;sync=function(){beforeStageSync();updateStageMenu()};
const stagePause=pause;pause=function(){stagePause();sync();updateStageMenu();if(mode==='play')document.activeElement?.blur();else if(mode==='pause'){const settings=$('settingsPanel');if(settings)settings.open=false;const score=$('leaderboardPanel');if(score)score.open=false}};
$('pause').onclick=()=>pause();
function mousePause(e){if((e.button===undefined||e.button===0)&&e.pointerType!=='touch'&&(mode==='play'||mode==='pause')){e.preventDefault?.();pause()}}
c.onclick=mousePause;
$('overlay').onclick=e=>{if(e.target===$('overlay')&&mode==='pause')mousePause(e)};
const stageStart=start;start=function(){stageStart();updateStageMenu();if(mode==='play')document.activeElement?.blur()};
$('start').onclick=()=>start();
const menuOp=$('matchMenu').onclick;$('matchMenu').onclick=()=>{menuOp();updateStageMenu()};
const beforeStageRestore=restoreCheckpoint;restoreCheckpoint=function(cp){const ok=beforeStageRestore(cp);updateStageMenu();return ok};
updateStageMenu();
// Native fullscreen may be unavailable on mobile Safari or inside a restricted embedded player.
// The game already occupies the available viewport and remains playable in that case.

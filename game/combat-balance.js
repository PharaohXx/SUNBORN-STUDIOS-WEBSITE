// SUNBORN SAGAS — Combat Balance 2.0.4.0
// Values are base, unblocked, unboosted damage. null = no exact versus override.
// Global 40–60 power band constrains previously effective VS defaults, not specified overrides.
// The third column retains the pre-update effective VS power amount (before the new band).
const balanceSettings=Object.freeze({
 startHP:300,tellieHeal:25,tellieMaxHP:25,tellieEvery:10,blockReduction:.10,
 defaultHandVS:10,defaultHandEnemy:20,powerMin:40,powerMax:60,
 guardMax:100,waveHeal:50,enemyWaveStep:.25,
 heroes:{
  montu:{staff:[25,20],orb:[20,null,18],chargedOrb:[50,null,92],sunburst:[50,null,36],halo:[60,null,36],flow:[75,null,54],storm:[100,null,360],punch:[40,10],third:[50,null,43.2],slam:[75,null,14.4],true:[75,null,92]},
  jhaset:{whip:[25,null,25.92],bolt:[25,null,16.56],chargedBolt:[40,null,61.2],discharge:[40,null,30.24],snare:[45,null,18.72],gather:[75,null,15.84],field:[75,null,201.6],strike:[25,10],barrage:[50,null,64.8],slam:[60,null,16.56],tornado:[65,55],ascension:[60,40]},
  heru:{sword:[25,20],force:[40,null,28.8],chargedForce:[40,null,79.2],smash:[35,null,46.8],flurry:[50,null,207.36],punch:[20,10],rush:[40,null,39.6],cleave:[40,null,86.4],slam:[50,null,32.4],earthbreaker:[75,60],uppercut:[55,40]},
  isis:{roundhouse:[25,15],arrow:[25,20],chargedArrow:[67.5,52.5],spinning:[20,10],parry:[20,10],volley:[28,25],palm:[20,10],precision:[35,25],slam:[40,25],sweep:[30,20],flipKick:[45,30]}
 },
 // [base HP, base primary damage, optional acid / transformed damage]
 enemies:{
  ammatari:[200,35],heavy:[300,45],quadruped:[225,50],heavyquad:[350,55],
  tail:[10,30],heavytail:[125,55],sky:[120,45,30],lesser:[10,55],
  lessertail:[100,58],lessersky:[150,50,56],moora:[425,50],boora:[455,55,75],pygon:[500,100]
 }
});
function balanceVersus(){try{return arenaMode==='oasis'}catch{return false}}
function balanceAmount(hero,move,versus=balanceVersus()){
 const r=balanceSettings.heroes[hero]?.[move];if(!r)throw new Error('Unknown balance move: '+hero+'/'+move);
 if(!versus)return r[0];
 if(r[1]!==null)return r[1];
 return Math.max(balanceSettings.powerMin,Math.min(balanceSettings.powerMax,r[2]));
}
function balanceCharge(hero,light,full,q,versus=balanceVersus()){
 const a=balanceAmount(hero,light,versus),b=balanceAmount(hero,full,versus);
 return a+(b-a)*Math.max(0,Math.min(1,q));
}
// Linear increase from the exact Wave 1 base, avoiding exponential one-hit escalation.
function balanceWave(w){return 1+balanceSettings.enemyWaveStep*Math.max(0,w-1)}
function encounterBalanceKey(e){
 if(e.boss){const id=(e.name||'').toLowerCase();return balanceSettings.enemies[id]?id:'boora'}
 if(e.lesser)return e.flying?'lessersky':e.tailhopper?'lessertail':'lesser';
 if(e.flying)return 'sky';if(e.tailhopper)return e.heavy?'heavytail':'tail';
 return e.quadruped?(e.heavy?'heavyquad':'quadruped'):(e.heavy?'heavy':'ammatari');
}
function rebalanceEncounter(e,w,keepRatio=false){
 const key=encounterBalanceKey(e),base=balanceSettings.enemies[key],scale=balanceWave(w);
 const fraction=keepRatio&&e.max>0?Math.max(0,Math.min(1,e.hp/e.max)):1;
 e.balanceKey=key;e.balanceWave=w;e.damageScale=scale;e.max=base[0]*scale;e.hp=e.max*fraction;return e;
}
function balancedEnemyDamage(e,variant='primary'){
 const r=balanceSettings.enemies[e.balanceKey||encounterBalanceKey(e)];
 return (variant==='acid'||(e.name==='BOORA'&&e.wolfForm)?(r[2]??r[1]):r[1])*(e.damageScale??balanceWave(e.balanceWave||1));
}
// Single authoritative numbers for on-screen move labels.
const balancePrimaryMoves={montu:['staff','orb','sunburst','halo','flow','storm','punch',null,'true'],jhaset:['whip','bolt','discharge','snare','gather','field','strike',null,'barrage'],heru:['sword','force','smash',null,null,'flurry','punch','rush','cleave'],isis:['roundhouse','arrow','spinning','parry',null,'volley','palm',null,'precision']};
const balanceChargeMoves={montu:'chargedOrb',jhaset:'chargedBolt',heru:'chargedForce',isis:'chargedArrow'};
function balanceMoveLabel(hero,i){
 const key=balancePrimaryMoves[hero]?.[i];if(!key)return null;
 const a=balanceAmount(hero,key),b=i===1?balanceAmount(hero,balanceChargeMoves[hero]):null;
 const fmt=n=>Number(n.toFixed(1));
 const total=['storm','field','flurry','volley'].includes(key);
 return (b!==null&&b!==a?fmt(a)+'–'+fmt(b):fmt(a))+' DMG'+(total?' TOTAL':'')+(i===1?' · CHARGE':i===4?' · SHOCK':key==='parry'?' · COUNTER':'');
}

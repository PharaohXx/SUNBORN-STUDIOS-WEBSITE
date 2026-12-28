// Static website edition. Campaign checkpoints and scores remain on the player's device.
// No account or remote API is required; this does not submit player data to a server.
const localGameNativeFetch=window.fetch.bind(window);
let localGameScores=[];
try{const saved=JSON.parse(localStorage.getItem('sunborn301LocalScores')||'[]');if(Array.isArray(saved))localGameScores=saved.filter(r=>typeof r.name==='string'&&Number.isFinite(r.score)&&Number.isInteger(r.wave)).slice(0,20)}catch{}
const localGameResponse=(data,status=200)=>Promise.resolve({ok:status>=200&&status<300,status,json:async()=>data});
window.fetch=async(input,options={})=>{
 const route=typeof input==='string'?input:input?.url;
 if(route==='/api/progress')return localGameResponse({signedIn:false,checkpoint:null});
 if(route==='/api/scores'){
  if(options.method==='POST'){
   try{
    const data=JSON.parse(options.body);
    if(data.action==='start')return localGameResponse({runId:crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)});
    if(data.action==='finish'&&Number.isFinite(data.score)&&Number.isInteger(data.wave)&&typeof data.runId==='string'){
     localGameScores.push({name:String(data.name||'Guardian').slice(0,24),score:data.score,wave:data.wave});
     localGameScores.sort((a,b)=>b.score-a.score);localGameScores=localGameScores.slice(0,20);
     try{localStorage.setItem('sunborn301LocalScores',JSON.stringify(localGameScores))}catch{}
     return localGameResponse({saved:true});
    }
   }catch{}
   return localGameResponse({},400);
  }
  return localGameResponse({scores:localGameScores});
 }
 return localGameNativeFetch(input,options);
};

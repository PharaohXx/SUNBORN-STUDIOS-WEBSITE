// Directional defensive stamina is unchanged; Lumen users now project a skin-tight shield.
function heroShieldColor(f){return refillColors[f===p?activeHero:f?.duelHero]||null}
const shieldMasks=new WeakMap();
function shieldMask(img,key,sx,sy,sw,sh,color){
 let masks=shieldMasks.get(img);if(!masks){masks=new Map();shieldMasks.set(img,masks)}
 if(masks.has(key))return masks.get(key);
 try{
  const width=Math.max(1,Math.ceil(sw)),height=Math.max(1,Math.ceil(sh));
  const mask=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(width,height):document.createElement('canvas');mask.width=width;mask.height=height;
  const m=mask.getContext('2d');
  if(!m||m===g)return null;
  m.drawImage(img,sx,sy,sw,sh,0,0,width,height);m.globalCompositeOperation='source-in';m.fillStyle=color;m.fillRect(0,0,width,height);masks.set(key,mask);return mask
 }catch{return null}
}
function shieldSprite(f,id,img,key,sx,sy,sw,sh,dx,dy,dw,dh){
 const color=heroShieldColor(f);
 if(!color||!(f.blocking||reactState(f)==='block'))return false;
 const impact=reactState(f)==='block',pulse=.5+.5*Math.sin(t*11);
 g.save();g.shadowColor=color.body;g.shadowBlur=impact?36:17+pulse*9;g.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh);
 // A translucent Lumen mask follows the real alpha silhouette of the pose, not a bubble.
 g.shadowBlur=0;
 const mask=shieldMask(img,id+':'+key,sx,sy,sw,sh,color.body);
 if(mask){g.globalCompositeOperation='screen';g.globalAlpha=impact?.40:.17+pulse*.055;g.drawImage(mask,dx,dy,dw,dh)}
 g.restore();return true
}
const originalGuardArc=drawGuardArc;
drawGuardArc=function(f){
 // Isis physically blocks with her arms. Contact sparks are already emitted by the hit reaction.
 // Powered guardians show a skin-tight silhouette instead of the original generic blue arc.
 if(f===p||f.duelHero)return;originalGuardArc(f)
};
const oldShieldUI=syncGuardUI;
syncGuardUI=function(){
 oldShieldUI();const color=heroShieldColor(p),label=$('guardLabel'),status=$('guardText'),fill=$('guardFill');
 if(label)label.textContent=color?'SHIELD':'GUARD';
 if(status)status.textContent=p.guardBreak?(color?'SHIELD BROKEN':'GUARD BROKEN'):p.blocking?(color?'SHIELDING':'BLOCKING'):Math.round(p.guard)+'%';
 if(fill)fill.style.background=color?color.body:'#b3dcf0';
 const button=$('block');if(button){const text=button.querySelector('span');if(text)text.textContent=color?'Shield':'Block';button.setAttribute('aria-label',color?'Hold Shift to activate Lumen shield':'Hold Shift to block physically')}
};
const oldShieldSelect=selectHero;
selectHero=function(id){const ok=oldShieldSelect(id);syncGuardUI();return ok};
const oldShieldDuel=syncDuel;
syncDuel=function(){oldShieldDuel();if(arenaMode==='oasis'&&duel.opponent){const color=heroShieldColor(duel.opponent);$('opponentGuard').style.background=color?color.body:'#b3dcf0'}};
syncGuardUI();

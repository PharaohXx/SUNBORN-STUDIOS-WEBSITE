// Montu's new eight-pose hand-gripped staff animation. Visual only: the existing
// swept collision and damage remain exactly as before.
const montuStaffSpinImage=new Image();montuStaffSpinImage.src='assets/montu-staff-spin.webp';
const montuStaffSpinFrames=[[92,96,319,285,140,282,293,156],[536,63,265,318,144,315,247,18],[969,96,302,286,151,283,277,17],[1435,19,235,362,129,359,174,29],[68,548,383,271,111,268,358,120],[529,553,334,266,121,263,309,224],[987,509,239,311,133,308,222,23],[1420,540,316,280,140,277,290,212]];
const montuStaffSpinSize=1774;
const montuStaffSequences={
 'Whirling staff':[0,1,2,3,4,5,6,7],
 'Low root sweep':[0,1,3,5,5,5,6,7],
 'Solaris lunge':[0,1,3,4,4,4,6,7],
 'Rising sun strike':[0,5,6,3,2,2,1,7],
 'Vaulting crescent':[0,1,2,3,4,5,6,7],
 'Falling sun hammer':[0,1,2,2,3,5,5,7],
 cpu:[0,1,3,4,4,5,6,7]
};
function staffSpinFrame(f){
 const a=f.strikePlan,q=f===p&&p.staffMove&&p.attack>0?Math.min(1,p.staffTime/p.staffMove.duration):Math.max(0,Math.min(1,(t-a.start)/(a.end-a.start)));
 const seq=montuStaffSequences[f===p?p.staffMove?.name:'cpu']||montuStaffSequences['Whirling staff'];
 return {index:seq[Math.min(7,Math.floor(q*8))],q}
}
function drawMontuStaffSpin(f){
 if(!montuStaffSpinImage.complete||!montuStaffSpinImage.naturalWidth||f.strikePlan?.kind!=='weapon')return false;
 const {index,q}=staffSpinFrame(f),frame=montuStaffSpinFrames[index];if(!frame)return false;
 const [sx,sy,sw,sh,ax,ay,tx,ty]=frame,scale=.68,ratio=montuStaffSpinImage.naturalWidth/montuStaffSpinSize;
 const dir=f===p?(p.staffFace||p.face):f.face,y=H*.78-(f.z||0),x=f.x;
 ellipse(x,H*.78+3,45,6,'#0008');g.save();g.translate(x,y);g.scale(dir,1);
 if(f===p&&p.z>0&&p.flip){g.translate(0,-100);g.rotate(p.flip);g.translate(0,100)}
 // A subtle visual sweep follows the staff's true timed angle, while the sprite's
 // hands remain part of every weapon pose. The light trail never adds damage.
 if(q>.19&&q<.77){
  const a=f===p&&p.staffMove?staffPose(Math.min(p.staffTime,p.staffMove.duration)):null;
  const reach=Math.max(0,Math.sin((q-.19)/.58*Math.PI));
  const tipX=(tx-ax)*scale,tipY=(ty-ay)*scale;
  g.save();g.lineCap='round';g.shadowColor='#56ffa0';g.shadowBlur=9;g.strokeStyle='#98ffbd';g.globalAlpha=.28*reach;g.lineWidth=6;
  if(a){const theta=a[13],r=104;g.beginPath();g.ellipse(a[11],a[12],r,r,0,theta-.65,theta+.09);g.stroke()}
  else{g.beginPath();g.moveTo(tipX-32,tipY-12);g.quadraticCurveTo(tipX-14,tipY-3,tipX,tipY);g.stroke()}
  g.restore();
 }
 g.imageSmoothingEnabled=true;
 const ends=[[99,252],[578,286],[972,124],[1635,295],[295,668],[608,680],[1113,756],[1465,692]],butt=ends[index];
 const staffLine=[(butt[0]-sx-ax)*scale,(butt[1]-sy-ay)*scale,(tx-ax)*scale,(ty-ay)*scale];
 if(typeof drawSteppingAction!=='function'||!drawSteppingAction(f,'montu',montuStaffSpinImage,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale,'weapon',staffLine))g.drawImage(montuStaffSpinImage,sx*ratio,sy*ratio,sw*ratio,sh*ratio,-ax*scale,-ay*scale,sw*scale,sh*scale);
 // Emerald cap flash follows the baked staff tip, including windup and recovery.
 if(q>.20&&q<.72){g.save();g.globalAlpha=.5;g.shadowColor='#76ffac';g.shadowBlur=13;ellipse((tx-ax)*scale,(ty-ay)*scale,3.5,3.5,'#bcffd0');g.restore()}
 g.restore();return true
}
const preSpinFighterStrike=drawFighterStrike;
drawFighterStrike=function(f,id){if(id==='montu'&&drawMontuStaffSpin(f))return true;return preSpinFighterStrike(f,id)};

// High-resolution presentation. Pure drawing: never changes combat timing or hitboxes.
function paintRigFace(f){
 const xs=f.pts.map(v=>v[0]),ys=f.pts.map(v=>v[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const rgb=(factor)=>'rgb('+f.color.map(v=>Math.min(255,Math.round(v*factor))).join(',')+')';
 if(w*h>130){const shade=g.createLinearGradient(x,y,x+w,y+h);shade.addColorStop(0,rgb(1.15));shade.addColorStop(.55,rgb(1));shade.addColorStop(1,rgb(.84));g.fillStyle=shade}else g.fillStyle=rgb(1);
 g.fill();g.strokeStyle=rgb(.98);g.lineWidth=.38;g.stroke();
}
function lumenGlow(x,y,r,color='#33ff9b',alpha=.5){g.save();g.globalAlpha=alpha;const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(.2,color+'88');a.addColorStop(1,color+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const vividBackground=background;background=function(){vividBackground();g.save();
 // Soft sun shafts and cool moon illumination, behind the characters.
 g.globalCompositeOperation='screen';const night=update201.night||0;g.globalAlpha=.13*(1-night)+.035;
 for(let i=0;i<5;i++){const x=550+i*73+Math.sin(t*.22+i)*8,beam=g.createLinearGradient(x,0,x-170,H*.78);beam.addColorStop(0,'#edffd5');beam.addColorStop(1,'#ddffc900');g.fillStyle=beam;g.beginPath();g.moveTo(x,0);g.lineTo(x+22,0);g.lineTo(x-80,H*.78);g.lineTo(x-220,H*.78);g.fill()}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 // Foreground fern silhouettes sway independently of the background painting.
 for(let side=0;side<2;side++)for(let j=0;j<5;j++){const x=side?W-j*11:j*11,y=H*.78,lean=Math.sin(t*1.5+j)*5;g.strokeStyle=j%2?'#3c744b':'#254d38';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+lean,y-35,x+lean+side*12-6,y-65-j*5);g.stroke();for(let k=1;k<8;k++){const yy=y-k*8,xx=x+lean*k/8;g.fillStyle=k%2?'#386d42':'#53844c';poly([[xx,yy],[xx-18+k,yy-8],[xx-4,yy-3]],g.fillStyle);poly([[xx,yy],[xx+18-k,yy-10],[xx+4,yy-3]],g.fillStyle)}}
 for(let i=0;i<25;i++){const x=(i*173+t*5)%W,y=H*.35+(i*61)%(H*.4)+Math.sin(t+i)*5;g.globalAlpha=.15+.3*Math.max(0,Math.sin(t*.7+i));ellipse(x,y,1,1,'#efffb1')}g.restore();
};
const vividFloor=drawForestFloor;drawForestFloor=function(){vividFloor();g.save();
 for(let i=0;i<65;i++){const x=i*113%W,y=H*.78+8+i*37%Math.max(20,H*.22-10);g.fillStyle=i%3?'#50765166':'#a7b47b44';g.fillRect(x,y,2+i%4,.6)}
 const shade=g.createLinearGradient(0,H*.9,0,H);shade.addColorStop(0,'#020a0800');shade.addColorStop(1,'#020a08bb');g.fillStyle=shade;g.fillRect(0,H*.9,W,H*.1);g.restore();
};
const vividPowers=drawPowers;drawPowers=function(){vividPowers();g.save();g.globalCompositeOperation='screen';const x=p.x,y=H*.78-p.z;
 // Orbs: white-hot nuclei, orbiting shells and tapered particle wakes.
 for(const o of orbs){const r=o.r||10;lumenGlow(o.x,o.y,r*2.6,'#36ffa1',.5);g.strokeStyle='#d0ffe7';g.lineWidth=1;g.beginPath();g.ellipse(o.x,o.y,r*1.3,r*.42,t*5,0,Math.PI*2);g.stroke();for(let k=1;k<6;k++){g.globalAlpha=(1-k/6)*.6;ellipse(o.x-Math.sign(o.vx)*k*r*.7,o.y+Math.sin(t*20+k)*r*.2,r*(1-k/7),r*(1-k/7),'#2aef94')}g.globalAlpha=1;ellipse(o.x-r*.22,o.y-r*.22,r*.32,r*.32,'#ffffff')}
 if(p.attack>0&&p.staffMove&&!(typeof strikeFrame==='function'&&strikeFrame(p)&&strikeImages.montu?.complete)){const a=staffSegment(staffPose());g.lineCap='round';for(const [width,col] of [[10,'#20ff8a33'],[4,'#87ffc9'],[1.2,'#ffffff']]){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.stroke()}lumenGlow(a[2],a[3],26,'#63ffb0',.65)}
 if(power.hold==='charge'){const q=Math.min(1,power.held/3);lumenGlow(x,y-70,115,'#31ff8a',.25+q*.25);for(let i=0;i<12;i++){const a=i*Math.PI/6+t*2;g.globalAlpha=.3+q*.4;ring(x+Math.cos(a)*45,y-10-Math.sin(a)*13,2+q*3,2,'#e5ffce',1)}g.globalAlpha=1}
 if(power.shock>0||update201.slamFX>0){const q=power.shock>0?1-power.shock/.8:1-update201.slamFX/.7,cx=power.shock>0?power.shockX:update201.slamX;g.globalAlpha=Math.max(0,1-q);for(let i=0;i<3;i++)ring(cx,H*.78,20+q*(230+i*80),7+q*(12+i*7),i%2?'#eaffdb':'#52ffc0',3-i*.7);for(let i=0;i<24;i++){const a=i*Math.PI/12;ellipse(cx+Math.cos(a)*q*300,H*.78-Math.sin(q*Math.PI)*40+Math.sin(a)*q*30,2,4,'#b4ffcd')}g.globalAlpha=1}
 if(power.sunburst>0){const q=1-power.sunburst/.75;lumenGlow(power.sunX,power.sunY,100+q*70,'#7eff72',power.sunburst);for(let i=0;i<12;i++){const a=i*Math.PI/6+t*.3,r=25+q*60;g.strokeStyle='#edffbd';g.lineWidth=1.5;g.beginPath();g.moveTo(power.sunX+Math.cos(a)*r,power.sunY+Math.sin(a)*r);g.lineTo(power.sunX+Math.cos(a)*(r+60),power.sunY+Math.sin(a)*(r+60));g.stroke()}}
 if(power.beamFX>0){g.globalAlpha=Math.min(1,power.beamFX*2);for(const b of power.beams){g.strokeStyle='#f5ffe7';g.lineWidth=2;g.beginPath();g.moveTo(x,y-242);g.lineTo(b.x,b.y);g.stroke();lumenGlow(b.x,b.y,35,'#78ffc2',.7);ring(b.x,b.y,28*(1-power.beamFX)+6,28*(1-power.beamFX)+6,'#b8ffd7',2)}g.globalAlpha=1}
 if(power.storm>0){const sx=power.stormX,sy=power.stormY;for(let i=0;i<36;i++){const a=t*2+i*2.399,q=(i/36+t*.12)%1,rr=260*Math.sqrt(1-q*q),xx=sx+Math.cos(a)*rr,yy=sy-q*240+Math.sin(a)*rr*.12;ellipse(xx,yy,1.3+i%2,2.5,'#dbffe9')}lumenGlow(sx,sy-100,200,'#18ed85',.12)}
 if(power.punchFX>0){const px=power.punchX+power.punchFace*100,py=y-105;g.globalAlpha=Math.min(1,power.punchFX*7);lumenGlow(px,py,47,'#70ffc1',.7);for(let i=0;i<8;i++){const a=i*Math.PI/4;g.strokeStyle='#efffe2';g.lineWidth=2;g.beginPath();g.moveTo(px+Math.cos(a)*9,py+Math.sin(a)*9);g.lineTo(px+Math.cos(a)*35,py+Math.sin(a)*35);g.stroke()}g.globalAlpha=1}
 if(power.flash>0){g.strokeStyle='#d4ffdf';g.lineWidth=2;for(let i=0;i<7;i++){g.globalAlpha=.5-i*.05;g.beginPath();g.moveTo(x-power.flashFace*25,y-35-i*20);g.lineTo(x-power.flashFace*(100+i*15),y-35-i*20);g.stroke()}g.globalAlpha=1;lumenGlow(x+power.flashFace*32,y-90,80,'#31ff9e',.3)}
 if(campaign.trueFX>0){g.globalAlpha=Math.min(.7,campaign.trueFX);const tx=campaign.trueX,ty=campaign.trueY;lumenGlow(tx,ty,150,'#99ffb1',.5);for(let i=0;i<12;i++){const a=t*4+i*Math.PI/6;ring(tx+Math.cos(a)*60,ty+Math.sin(a)*60,5,5,'#efffcd',1)}g.globalAlpha=1}
 if(update201.boost>0){ring(x,H*.78,42,8,'#ffe27c99',2);for(let i=0;i<8;i++){const a=t*2+i*Math.PI/4;ellipse(x+Math.cos(a)*35,y-20-(t*30+i*25)%160,1.6,2.6,'#ffe9a2')}}g.restore();
};

// Start rendering only after all simulation and drawing modules have loaded.
last=performance.now();requestAnimationFrame(frame);

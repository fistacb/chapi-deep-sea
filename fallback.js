window.startSeaFallback=async function(){
 if(document.getElementById('sea2d'))return;
 const stage=document.getElementById('stage'), status=document.getElementById('status'), button=document.getElementById('pause');
 const c=document.createElement('canvas');c.id='sea2d';stage.replaceChildren(c);const g=c.getContext('2d');
 const frames=[];
 let layered=new URLSearchParams(location.search).get('mode')!=='flat';
 const frameImage=(i,stack)=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=(stack?'./stack-':'./mobile-kick-')+i+'.webp';});
 frames[0]=await frameImage(0,layered).catch(()=>null);
 if(!frames[0]&&layered){layered=false;frames[0]=await frameImage(0,false).catch(()=>null);}
 if(!frames[0]){status.textContent='モデルを読み込めませんでした。再読み込みしてね。';return;}
 c.dataset.renderer=layered?'canvas-stack':'canvas-flat';
 // Start on the first pose while the two alternate kick poses finish loading.
 if(!layered||!window.ChapiStrokes)Promise.all([frameImage(1,layered),frameImage(3,layered)]).then(f=>{frames[1]=f[0];frames[2]=f[1];}).catch(()=>{});
 const mobile=matchMedia('(pointer: coarse)').matches;
 const strokes=window.ChapiStrokes?new window.ChapiStrokes():null;
 const atlases=Object.create(null);
 const loadStyle=async style=>{
   try{
     atlases[style]=await Promise.all(Array.from({length:4},(_,i)=>new Promise((res,rej)=>{
       const im=new Image();im.onload=()=>res(im);im.onerror=rej;
       im.src='./stroke-'+style+'-'+i+'.webp';
     })));
   }catch(e){console.warn('Stroke atlas could not load',style,e);}
 };
 if(layered&&strokes){loadStyle(strokes.style).finally(()=>loadStyle(strokes.style==='crawl'?'breast':'crawl'));}

 let w,h,sc,t=0,last=0,paused=false,emit=0,pitch=0;const swim=new window.SeaSwim();const wake=[];
 let seed=240;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dots=Array.from({length:158},()=>[rand(),rand(),rand(),rand()]);
 const hills=Array.from({length:20},()=>[rand(),rand(),rand()]);
 const weeds=Array.from({length:33},(_,i)=>[(i%2?.7:0)+rand()*.3,.025+rand()*.18,rand(),rand()]);
 const project=(x,y,z)=>{const f=11.8/(11.8-z),k=h/8.4;return [w*.5+x*k*f,h*.5-y*k*f,f];};
 function resize(){w=innerWidth;h=innerHeight;sc=Math.min(devicePixelRatio,mobile?1.22:1.65);c.width=Math.floor(w*sc);c.height=Math.floor(h*sc);c.style.width=w+'px';c.style.height=h+'px';g.setTransform(sc,0,0,sc,0,0);swim.setBounds(Math.min(5.9,3.05*w/h),2.10);}
 resize();swim.wander();addEventListener('resize',resize);
 function statusText(){status.textContent=(paused?'回遊を一時停止中':swim.manual?'そっちへ泳いでいくよ':'タップした場所へ泳ぐよ')+(layered?' · 奥行きレイヤー':' · 軽量表示');}
 button.disabled=false;button.onclick=()=>{paused=!paused;button.textContent=paused?'再開':'一時停止';statusText();};statusText();
 c.onpointerup=e=>{if(!e.isPrimary||e.button!==0)return;swim.command((e.offsetX-w*.5)*8.4/h,(h*.5-e.offsetY)*8.4/h);paused=false;button.textContent='一時停止';statusText();};
 function frame(now){
 if(mobile && last && now-last<1000/32){requestAnimationFrame(frame);return;}
 const dt=Math.min(.05,last?(now-last)/1000:1/30);last=now;
 if(!paused){
  t+=dt;if(swim.step(dt))statusText();
  if(strokes){strokes.advance(dt,Object.keys(atlases)); if(atlases[strokes.style])c.dataset.stroke=strokes.style;}
  const targetPitch=Math.max(-.47,Math.min(.47,-swim.vz*.33+swim.vy*.16));pitch+=(targetPitch-pitch)*(1-Math.exp(-dt*4.1));
  emit+=dt*(5+swim.speed*4);if(emit>=1){emit%=1;const a=swim.yaw,flip=rand()-.5;wake.push({x:swim.x-Math.sin(a)*.60+flip*.22,y:swim.y-.57,z:swim.z-Math.cos(a)*.60,age:0,r:.9+rand()*2.7});}
  for(let i=wake.length-1;i>=0;i--){const b=wake[i];b.age+=dt;b.y+=dt*(.15+b.r*.057);if(b.age>2.8)wake.splice(i,1);}
 }
 let bg=g.createRadialGradient(w*.50,h*.06,0,w*.46,h*.15,Math.max(w*.75,h));bg.addColorStop(0,'#215c66');bg.addColorStop(.44,'#0d3548');bg.addColorStop(1,'#050c1c');g.fillStyle=bg;g.fillRect(0,0,w,h);
 const beams=g.createLinearGradient(0,0,0,h*.8);beams.addColorStop(0,'#85ece423');beams.addColorStop(1,'#35c4bd00');
 for(let k=0;k<7;k++){const xx=w*(.18+.11*k+.016*Math.sin(t*.18+k));g.fillStyle=beams;g.beginPath();g.moveTo(xx,0);g.lineTo(xx+w*.035,0);g.lineTo(xx+w*(.26-k*.066),h*.85);g.closePath();g.fill();}
 for(let j=0;j<3;j++){g.beginPath();g.moveTo(0,h);for(let i=0;i<=20;i++){let d=hills[i%20];g.lineTo(i*w/20,h*(.76+j*.065+d[j]*.08));}g.lineTo(w,h);g.fillStyle=['#143a49','#102e3c','#0b202f'][j];g.fill();}
 for(const a of weeds){let [b,d,k,p]=a;const xx=b*w, yy=h*(.91+p*.11),l=h*d;g.lineCap='round';g.lineWidth=1+k*3;g.strokeStyle=k>.64?'#3e6b69':k>.31?'#1f5457':'#194051';for(let j=-1;j<2;j++){g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+j*l*.12,yy-l*.5,xx+j*l*.32+l*.11*Math.sin(t*.78+k*7),yy-l*(.8+.19*Math.cos(j*2+k)));g.stroke();}}
 for(const [px,py,pr,alpha] of dots){let xx=(px+.012*Math.sin(t*.6+pr*10))*w,yy=((py-t*(.008+.012*pr))%1+1)%1*h;g.fillStyle='rgba(150,227,214,'+(.12+alpha*.33)+')';g.beginPath();g.arc(xx,yy,.5+pr*1.7,0,Math.PI*2);g.fill();}
 for(const b of wake){const [ax,ay,f]=project(b.x,b.y,b.z);g.strokeStyle='rgba(152,236,220,'+(.54*Math.max(0,1-b.age/2.8))+')';g.lineWidth=1.2;g.beginPath();g.arc(ax,ay,(b.r+b.age*.9)*f,0,6.283);g.stroke();}
 if(swim.manual){const [ax,ay]=project(swim.tx,swim.ty,swim.tz);g.strokeStyle='rgba(171,244,225,'+(.38+.20*Math.sin(t*5))+')';g.lineWidth=2;g.beginPath();g.arc(ax,ay,10+4*Math.sin(t*5),0,Math.PI*2);g.stroke();}
 const [cx,cy,perspective]=project(swim.x,swim.y+.033*Math.sin(swim.phase*2),swim.z),mh=Math.min(h*.35,w*.55,410)*perspective,mw=mh*400/560;
 let light=g.createRadialGradient(cx,cy-mh*.16,0,cx,cy,mh*.78);light.addColorStop(0,'#ffc48641');light.addColorStop(1,'#ffc48600');g.fillStyle=light;g.fillRect(cx-mh,cy-mh,mh*2,mh*2);
 g.save();g.translate(cx,cy);g.rotate(Math.sin(swim.yaw)*swim.lean+.035*swim.kick);
 const angle=((Math.round(swim.yaw*8/Math.PI)%16)+16)%16;
 const kick=swim.kick>.36?1:swim.kick<-.36?2:0;
 const pose=frames[kick]||frames[0];
 if(layered){
   const nearest=angle*Math.PI/8;
   const yawResidual=Math.atan2(Math.sin(swim.yaw-nearest),Math.cos(swim.yaw-nearest));
   const zBias=11.8-swim.z;
   g.scale(1,Math.cos(pitch));
   const sample=strokes?.sample();
   const stroke=sample&&atlases[sample.style]?.[sample.page];
   for(let layer=0;layer<3;layer++){
     const z=[-.145,0,.145][layer], zoom=zBias/(zBias-z*1.90);
     const dx=-Math.sin(yawResidual)*z*mh*.80, dy=Math.tan(pitch)*z*mh*.84;
     if(stroke){
       g.drawImage(stroke,(angle%8)*144,((sample.frame%2)*6+(angle>>3)*3+layer)*202,144,202,dx-mw*zoom/2,dy-mh*zoom/2,mw*zoom,mh*zoom);
     }else{
       g.drawImage(pose,(angle%4)*240,(Math.floor(angle/4)*3+layer)*336,240,336,dx-mw*zoom/2,dy-mh*zoom/2,mw*zoom,mh*zoom);
     }
   }
 }else{
   g.scale(1,1-.14*Math.abs(Math.cos(swim.yaw))*swim.effort);
   g.drawImage(pose,(angle%4)*288,Math.floor(angle/4)*404,288,404,-mw/2,-mh/2,mw,mh);
 }
 g.restore();
 requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
};

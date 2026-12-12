const C=ctx,glints=[];
function fairyBurst(x,y,count=22){
 for(let i=0;i<count;i++){
 let a=TAU*i/count,r=32+rand()*120;glints.push({x,y,vx:r*cos(a),vy:r*sin(a),life:.52+rand()*.86,at:tt,hue:['#ffd986','#a4f8ff','#cb9eff'][i%3]})
 }
 if(glints.length>180)glints.splice(0,glints.length-180)
}
function bloom(x,y,r,color,power){
 if(r<.6||!isFinite(r))return;
 C.globalAlpha=clamp(power);let a=C.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,color);a.addColorStop(.24,color+'81');a.addColorStop(.56,color+'2b');a.addColorStop(1,color+'00');
 C.fillStyle=a;C.fillRect(x-r,y-r,2*r,2*r);C.globalAlpha=1
}
function spark(x,y,s,hue="#fff5d3",a=1){
 C.globalAlpha=clamp(a);C.fillStyle=hue;C.beginPath();C.moveTo(x,y-s);C.quadraticCurveTo(x+.08*s,y-.06*s,x+s*.74,y);C.quadraticCurveTo(x+.08*s,y+.06*s,x,y+s);C.quadraticCurveTo(x-.08*s,y+.06*s,x-s*.74,y);C.quadraticCurveTo(x-.08*s,y-.06*s,x,y-s);C.fill();C.globalAlpha=1
}
function orb(x,y,r,a,b,stroke){
 const gr=C.createRadialGradient(x-r*.28,y-r*.42,r*.02,x,y,r);gr.addColorStop(0,a);gr.addColorStop(.75,b);gr.addColorStop(1,a);C.fillStyle=gr;C.beginPath();C.arc(x,y,r,0,TAU);C.fill();if(stroke){C.strokeStyle=stroke;C.lineWidth=1.3;C.stroke()}
}
function vesper(x,y,s,t){
 C.save();C.translate(x,y);C.scale(s,s);C.rotate(-.13+.085*sin(t*1.7));C.lineJoin='round';C.lineCap='round';
 function path(d,fill,stroke,w=1.5){
 let p=new Path2D(d);if(fill){C.fillStyle=fill;C.fill(p)}if(stroke){C.strokeStyle=stroke;C.lineWidth=w;C.stroke(p)}
 }
 function gradient(x,y,X,Y,...stops){let gr=C.createLinearGradient(x,y,X,Y);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr}
 let au=gradient(0,-48,0,50,'#fffbac','#c87524','#ffdf72','#995018','#ffe180');
 let uv=gradient(8,4,57,-32,'#3b115b','#7d29e6','#cf8cff','#571893','#160c50');
 let teal=gradient(10,0,40,34,'#005786','#27fbed','#08adba','#034a6f');
 for(let d of [-1,1]){
  C.save();C.scale(d*(.84+.16*sin(t*6)),1);C.rotate(.12*sin(t*6));
  path('M 3 8 Q 46 -9 49 11 Q 50 26 37 32 Q 26 38 26 53 Q 10 37 12 27 Z',teal,au,3);
  path('M 12 12 Q 35 13 44 6 M 36 14 Q 24 22 26 39',null,'#fec474',1.3);
  path('M 4 -5 Q 9 -27 28 -27 Q 47 -31 64 -47 Q 66 -21 52 -3 Q 32 15 6 10 Z',uv,au,3.3);
  path('M 7 5 Q 40 3 61 -42 M 6 5 Q 10 -7 31 -23',null,'#ffc659',1.4);
  spark(35,-14,10,'#ffda7f');spark(35,-14,7,'#affff7');C.restore()
 }
 path('M -4 -17 Q -13 -46 -22 -36 Q -28 -29 -20 -29 M 4 -17 Q 14 -46 22 -36 Q 28 -29 20 -29',null,au,2.8);
 path('M -8 9L 0 34L 8 9Z',au);
 orb(0,-9,15,'#435294','#09092b','#ffcd70');
 for(let d of [-1,1]){C.fillStyle='#fffee6';C.shadowColor='#ffe060';C.shadowBlur=6;C.beginPath();C.ellipse(d*6,-9,2.8,5,d*.35,0,TAU);C.fill();C.shadowBlur=0}
 orb(0,12,14,'#fff197','#c8802d','#fff0a6');path('M -2 12 A 4 4 0 1 1 2 12 L 4 19 L -4 19Z','#361829');
 C.restore();
}
for(let i=0;i<650;i++)dust.push([rand()*21-10.5,rand()*10,rand()*38-23,rand(),rand()*TAU])
function line2(points,col,w){
 C.strokeStyle=col;C.lineWidth=w;C.beginPath();points.forEach(([x,y],i)=>i?C.lineTo(x,y):C.moveTo(x,y));C.stroke()
}
function visible([x,y,r,d],m=100){return d>.2&&x>-m&&x<W+m&&y>-m&&y<H+m}
function ambient(st,t,home){
 C.clearRect(0,0,W,H);C.globalCompositeOperation='lighter';
 if(!paintWorld){
 let x=W*(W/H<.9?.5:.72),y=H*(W/H<.9?.26:.5),r=min(W*.34,H*.36);
 bloom(x,y,r*1.9,'#334185',.85);
 for(let i=0;i<8;i++){C.beginPath();C.strokeStyle=i%2?'#a17241':'#f9d493';C.lineWidth=i%2?1.5:4;C.arc(x,y,r*(1-i*.084),0,TAU);C.stroke()}
 spark(x,y,r*.51,'#61efff')
 }
 for(let l of lights){
  let p=project(l.pos);if(!visible(p)||eye[2]>-14.5&&l.pos[2]<-15.5)continue;
  bloom(p[0],p[1],min(H,p[2]*l.size),l.k,l.alpha);spark(p[0],p[1],min(40,p[2]*l.size*.15),'#fff8c9',.9)
 }
 const hub=project([4.54*(1-cos(opening*1.535))-1.4*sin(opening*1.535),4.65,-14.41-4.54*sin(opening*1.535)+1.4*cos(opening*1.535)]);
 if(visible(hub)){
 let [x,y,f]=hub;
 bloom(x,y,2.4*f,'#0b6eff',.67);bloom(x,y,1.07*f,'#05edff',.75);bloom(x,y,.52*f,'#f5ffff',.79);
 C.save();C.translate(x,y);C.scale(1,.032);bloom(0,0,2.6*f,'#9cfff9',.87);C.restore();
 if(!opening){
 for(let i=0;i<8;i++){
 let a=i*PI/4,P=project([4.04*cos(a),4.65+4.04*sin(a),-13.66]);
 if(visible(P))bloom(...P.slice(0,2),P[2]*.69,st.bolts[i]?'#ff9f13':'#ffb135',.5+.23*sin(i+t*1.5))
 }
 }
 }
 // Dust stays in world space as the camera pans
 for(let [x,y,z,r,a] of dust){
  if(z<-15&&eye[2]>-14.5&&!opening)continue;
  let p=project([x+.45*sin(t*.42+a),.12+(y+t*(.09+r*.25))%10,z+.24*cos(t*.4+a)]);
  if(!visible(p,10))continue;
  let k=r>.73?'#ffd479':r>.42?'#78fffb':'#d4b5ff',s=clamp(p[2]*(.006+r*r*.019),.5,4.2),u=(.65+.35*cos(t*1.82+a))*min(p[3],1);
  if(r>.65)bloom(p[0],p[1],s*4,k,u*.65);
  spark(p[0],p[1],r>.9?s*2.1:s,k,u)
 }
 if(home){
 for(let i=0;i<110;i++){
 let x=(.5+.5*sin(767*i+1)+.018*sin(i+t*.2))*W,y=((i*.317-t*.008+1000)%1)*H,l=.5+.48*sin(i+t*1.3);
 if(i%4===0)bloom(x,y,12,'#ffab39',l*.72);
 spark(x,y,i%7?1.5:5.4,'#ffe49c',l)
 }
 }
 for(let j=0;j<st.count;j++){
  let [x,z]=anchors[j],p=project([x,2.65,z]),k=st.solved.includes(j)?'#ffc04a':j%2?'#ac71ff':'#1af8ff';
  if(visible(p)){bloom(p[0],p[1],min(170,p[2]*1.55),k,.63);spark(p[0],p[1],min(32,p[2]*.18),k)}
  if(st.pulse===j&&rails[j]){
   for(let i=0;i<25;i++){
    let v=clamp((st.step-i*.008)*4,0,3.999),a=rails[j][Math.floor(v)],b=rails[j][Math.ceil(v)],r=project(a.map((l,h)=>l+(b[h]-l)*(v%1)+(h===1?.15:0)));
    if(visible(r))bloom(r[0],r[1],min(65,r[2]*.52),'#ffba34',.8-i*.03)
   }
  }
 }
 if(opening>0&&eye[2]>-15&&eye[2]<2){
 const p=project([0,2,-15]);if(visible(p))bloom(p[0],p[1],min(H,p[2]*4.8),'#ffae48',.63*opening)
 }
 if(st.solved.length===st.count&&!home&&opening>.82){
   let pts=st.solved.map((id,i)=>{let v=[[-1.86,3.22],[1.56,5.6],[-1.25,6.25],[1.85,2.7]][id];return project([v[0],v[1]+.08*sin(t+i),-20.5])});
   if(pts.every(p=>p[3]>.35)&&eye[2]<-12){
    line2(pts,'#ffaa32',4);line2(pts,'#fff8c3',1.5);
    pts.forEach(([x,y,f],i)=>{let hue=i===0?'#57fdeb':'#ffc661';bloom(x,y,f*1.29,hue,.89);spark(x,y,f*.46,hue);spark(x,y,f*.25);});
    let c=project([0,1.56,-20.2]);bloom(c[0],c[1],c[2]*2,'#fea634',.72)
   }
 }
 // Fireflies dance in paired spirals over the central inlay.
 if(!home&&eye[2]>-13){
  for(let j=0;j<10;j++){
   let a=t*.52+TAU*j/10,x=2.76*sin(a),z=-6+2.76*cos(a),y=1.45+sin(t*.76+j*2)*.78;
   let p=project([x,y,z]);if(!visible(p)||p[3]<.7)continue;
   let s=clamp(p[2]*.108,2,12),hue=j%2?'#ffcd67':'#62edff';
   bloom(p[0],p[1],s*3.2,hue,.53);
   for(let side of [-1,1]){C.save();C.translate(p[0],p[1]);C.rotate(side*.65);
    C.fillStyle=hue;C.beginPath();C.ellipse(0,-s*.45,s*(.13+.1*sin(9*t+j)),s*.58,0,0,TAU);C.fill();C.restore()}
  }
 }
 for(let i=glints.length-1;i>=0;i--){
  let a=glints[i],u=(t-a.at)/a.life;if(u>=1){glints.splice(i,1);continue}
  let x=a.x+a.vx*u,y=a.y+a.vy*u+80*u*u;
  bloom(x,y,14,a.hue,(1-u)*.61);spark(x,y,6*(1-u),a.hue,1-u)
 }
 // Vesper leaves a curled trail of gold
 let V,portrait=W/H<.9;
 if(home)V=[W*(portrait?.245:.492)+8*sin(t*.55),H*(portrait?.29:.42)+10*cos(t*1.25),min(W/(portrait?400:1120),H/610)];
 else{
  let target=st.next??0,[x,z]=anchors[target]||[0,-14],p=project(st.count===st.solved.length?[.52+sin(t*.6),2.6+.22*cos(t*1.7),eye[2]<-15?-20.6:-14.1]:[x*.72+.51*sin(t),2.72+.2*cos(t*1.6),z+.9]);
  if(visible(p))V=[p[0],p[1],min(.7,p[2]*.007)]
 }
 if(V){
  let [x,y,s]=V;
  for(let i=0;i<68;i++){
    let u=i/68,X=x+(132*u+36*sin(u*6.28))*s,Y=y+s*(92*u+30*sin(u*7+t*.8))+6*sin(i*12+t);
    bloom(X,Y,4.3*s,'#ffac2e',.78*(1-u));spark(X,Y,(i%8===0?6:2.1)*s,'#fff0ab',1-u)
  }
  bloom(x,y,s*94,'#ff9831',.36);C.globalCompositeOperation='source-over';vesper(x,y,s,t);
 }
 C.globalCompositeOperation='source-over';
}

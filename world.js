"use strict";
const el=id=>document.getElementById(id),sceneCanvas=el("world"),fx=el("magic"),ctx=fx.getContext("2d"),GL=sceneCanvas.getContext("webgl",{alpha:false,antialias:true});
const PI=Math.PI,TAU=2*PI,{sin,cos,sqrt,abs,min,max,hypot}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v)),smooth=v=>(v=clamp(v),v*v*(3-2*v));
const anchors=[[-6,7],[6,7],[-6,-5],[6,-5]],glyphs=['✦','◇','☾','⊞'],labels=['Light Grid','Cipher','Echo Chimes','Tumbler Tiles'];
let W,H,DPR,tt=0,eye=[0,2,13],yaw=0,pitch=0,zoom=1,shift=[0,0],opening=0;
let seedArt=8624;
const rand=()=>((seedArt=Math.imul(seedArt,1664525)+1013904223>>>0)/4294967296);
const lights=[],rails=[],gems=[],lanterns=[],parts=[],lockParts=[],dust=[];
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio,1.65,Math.sqrt(2600000/(W*H)));for(let c of [sceneCanvas,fx]){c.width=W*DPR;c.height=H*DPR}ctx.setTransform(DPR,0,0,DPR,0,0);GL?.viewport(0,0,fx.width,fx.height)}
window.addEventListener('resize',resize);resize();
function project(pos){
 let x=pos[0]-eye[0],y=pos[1]-eye[1],z=pos[2]-eye[2],r=x*cos(yaw)+z*sin(yaw),d=x*sin(yaw)-z*cos(yaw),v=y*cos(pitch)-d*sin(pitch),depth=y*sin(pitch)+d*cos(pitch);
 let f=H*zoom*.5/depth;
 return [W*(.5+shift[0])+r*f,H*(.5-shift[1])-v*f,f,depth];
}
let paintWorld;
function init3D(g){
const prog=g.createProgram();
for(let [typ,src] of [[g.VERTEX_SHADER,`
attribute vec3 pos,nor,col;
attribute float mat;
uniform vec3 eye,pivot,move;
uniform vec4 look,rot;
uniform vec2 focal,shift;
uniform float mirror;
varying vec3 P,N,C;
varying float M;
vec3 turn(vec3 p){
 p.xy=mat2(rot.x,rot.y,-rot.y,rot.x)*p.xy;
 p.xz=mat2(rot.z,-rot.w,rot.w,rot.z)*p.xz;
 return p;
}
void main(){
 P=turn(pos-pivot)+pivot+move;
 N=turn(nor);C=col;M=mat;
 vec3 a=P*vec3(1.,mirror,1.)-eye;
 float d=a.x*look.y-a.z*look.x;
 vec3 p=vec3(a.x*look.x+a.z*look.y,a.y*look.z-d*look.w,a.y*look.w+d*look.z);
 gl_Position=vec4(p.xy*focal+shift*p.z,p.z*1.0016-.1401,p.z);
}`],[g.FRAGMENT_SHADER,`
precision highp float;
varying vec3 P,N,C;
varying float M;
uniform vec3 eye;
uniform float mirror,t,release,day;
uniform sampler2D sky;
vec3 hd(vec3 n, vec3 a, vec3 b){return vec3(dot(n,a),dot(n,b),dot(a,b));}
float shine(vec3 v,vec3 l,vec3 n,float p){return pow(max(dot(normalize(l+v),n),0.),p);}
void main(){
 vec3 a=eye*vec3(1.,mirror,1.)-P;float dist=length(a);
 vec3 v=a/dist,n=normalize(N);if(dot(n,v)<0.)n=-n;
 float alpha=1.;
 vec3 color;
 if(M>8.5){
   vec3 dir=-v;
   vec2 uv=vec2(.5+atan(dir.x,dir.z)/6.283185,.5-asin(clamp(dir.y,-1.,1.))/3.14159);
   color=texture2D(sky,uv).rgb;
 }else if(M>7.5){
   vec2 uv=P.xz;
   vec2 tile=abs(fract(uv/2.)-.5);
   float edge=max(tile.x,tile.y);
   float ripple=texture2D(sky,fract(uv*.037)).r;
   vec3 floorBase=mix(vec3(.035,.055,.143),vec3(.09,.138,.265),ripple);
   floorBase+=.022*sin(floor(uv.x*.5)+floor(uv.y*.5)*5.);
   if(edge>.493)floorBase=vec3(.012,.017,.06);
   if(edge>.477&&edge<.481)floorBase+=vec3(.1,.081,.07);
   float radius=length(vec2(P.x,P.z+6.));
   float l=abs(radius-5.45);
   if(l<.025||abs(l-.15)<.012||abs(abs(P.x)-2.75)<.023)floorBase=vec3(.56,.4,.2);
   floorBase+=vec3(.01,.085,.135)*exp(-1.4*abs(abs(P.x)-2.));
   floorBase+=vec3(.34,.14,.04)*smoothstep(0.,6.,-P.z-13.);
   color=floorBase;alpha=.76+ripple*.13;
 }else if(M>2.5){
   float pulse=.93+.07*sin(t*2.+P.y*3.);
   color=C*pulse;
   if(M>3.5&&M<7.5){
    float u=smoothstep(-.25,.1,release*25.-(7.-P.z));
    color=mix(C,vec3(1.,.8,.34),u);
   }
 }else{
   vec3 k=normalize(vec3(-.42,.81,.43)), b=normalize(vec3(.7,.34,-.56));
   float ao=.49+.51*smoothstep(.0,2.,P.y);
   float fres=pow(1.-max(dot(v,n),0.),3.);
   float side=smoothstep(6.,10.,abs(P.x));
   float warm=smoothstep(14.9,18.,-P.z);
   vec3 r=reflect(-v,n);
   float high=pow(.5+.5*cos(12.*r.x+7.*r.z-2.*r.y),6.);
   float hl=shine(v,k,n,38.)+shine(v,b,n,40.)+shine(v,normalize(vec3(.55,-.25,.79)),n,80.);
   float sun=max(.0,dot(n,k));
   float back=max(.0,dot(n,b));
   float pool=exp(-.14*pow(length(P-vec3(0.,4.6,-13.5)),2.));
   vec3 blue=vec3(.17,.36,.94);
   vec3 diffuse=vec3(.39,.47,.74)+sun*vec3(.54,.63,.88)+back*vec3(.34,.18,.57);
   diffuse+=vec3(.57,.25,.09)*warm+vec3(.12,.059,.21)*side;
   color=C*diffuse*ao+blue*(fres*.24+hl*.26+pool*.22);
   if(M>.5&&M<1.5){
    float band=.5+.5*sin(9.*r.y+5.*r.x+2.*P.y);
    float env=.46+.52*sun+.27*back+high*.42+pow(band,5.)*.36+fres*.45;
    color=C*env*vec3(1.08,.98,.91)+hl*vec3(.95,.86,.58)+fres*vec3(.15,.19,.33);
   }
   if(M>1.5)color=C*(.55+sun*.5+high*.45)+hl*.63+fres*blue*.44;
   color+=vec3(.1,.18,.42)*max(0.,sin(P.z*.67+.2))*side*.48;
   color+=vec3(.43,.18,.04)*exp(-.5*length(P-vec3(0.,3.,-16.)))*day;
   color=mix(color,vec3(.18,.21,.46),smoothstep(7.,42.,dist)*.52);
 }
 if(mirror<0.)color*=vec3(.67,.76,.96);
 gl_FragColor=vec4(color,alpha);
}`]]){
 let sh=g.createShader(typ);g.shaderSource(sh,src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(sh));g.attachShader(prog,sh)
}
g.linkProgram(prog);if(!g.getProgramParameter(prog,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(prog));g.useProgram(prog);
const loc={};for(const key of ['eye','look','rot','pivot','move','mirror','t','focal','shift','release','day'])loc[key]=g.getUniformLocation(prog,key);
const attr=['pos','nor','col','mat'].map(k=>g.getAttribLocation(prog,k));attr.forEach(i=>g.enableVertexAttribArray(i));
function skyTexture(){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
 let c=canvas.getContext('2d');c.fillStyle='#040b27';c.fillRect(0,0,2048,1024);
 function glow(x,y,s,hue,l,a){let grad=c.createRadialGradient(x,y,0,x,y,s);grad.addColorStop(0,'hsla('+hue+',85%,'+l+'%,'+a+')');grad.addColorStop(1,'hsla('+hue+',90%,40%,0)');c.fillStyle=grad;c.fillRect(x-s,y-s,s*2,s*2)}
 c.globalCompositeOperation='lighter';
 for(let i=0;i<1150;i++){
  let x=rand()*2048,y=404+sin(x*.009)*104+(rand()-.5)*185,s=rand()**3*94+8;
  for(let p of [x,x+2048,x-2048])if(p+s>0&&p-s<2048)glow(p,y,s,207+rand()*82,44,.055+rand()*.12)
 }
 for(let i=0;i<6800;i++){let x=rand()*2048,y=rand()*700,r=.2+rand()**8*1.3;c.fillStyle='rgba(216,229,255,'+(.3+rand()*.7)+')';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();if(r>1.32)glow(x,y,9,210,75,.42)}
 let tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,canvas);g.generateMipmap(g.TEXTURE_2D)
}
skyTexture();
const gold='#c28943',brass='#89532c',pale='#ffd477',blue='#253366',lapis='#172451',navy='#0e142f',cyan='#63fffa',lilac='#b08bff',ice='#99ccff',ivory='#fff0ac',white='#ffffff';
const colors={};
let verts=[];
function color(k){return colors[k]||(colors[k]=[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)/255))}
function save(){let buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(verts),g.STATIC_DRAW);const geo={buf,num:verts.length/10};verts=[];return geo}
function face(a,b,c,d,k,m=0){
 let i=b[0]-a[0],j=b[1]-a[1],l=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2],nx=j*z-l*y,ny=l*x-i*z,nz=i*y-j*x,s=hypot(nx,ny,nz)||1,co=color(k);
 function add(v){verts.push(...v,nx/s,ny/s,nz/s,...co,m)}
 add(a);add(b);add(c);if(d){add(a);add(c);add(d)}
}
function box(x,y,z,w,h,d,k,m=0,r=0,u=0){
 let a=[];for(let i=0;i<8;i++){let X=(i&1?.5:-.5)*w,Y=(i&2?.5:-.5)*h,Z=(i&4?.5:-.5)*d,A=X*cos(r)-Y*sin(r);
 a.push([x+A*cos(u)+Z*sin(u),y+X*sin(r)+Y*cos(r),z+Z*cos(u)-A*sin(u)])}
 for(let [i,j,l,t] of [[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]])face(a[i],a[j],a[l],a[t],k,m)
}
function lathe(x,y,z,profile,k,m=0,n=64,axis=0,start=0,arc=TAU){
 const v=(i,j)=>{let a=start+arc*i/n,[r,h]=profile[j],X=r*cos(a),Y=r*sin(a);return axis===0?[x+X,y+Y,z+h]:axis===1?[x+X,y+h,z+Y]:[x+h,y+Y,z+X]};
 for(let i=0;i<n;i++)for(let j=0;j<profile.length-1;j++)face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),k,m)
}
function ring(x,y,z,r,w,d,k,m=1,n=96,axis=0,start=0,arc=TAU){
 const e=min(w*.25,d*.38),l=r-w*.5,h=r+w*.5;
 lathe(x,y,z,[[l,0],[l,d-e],[l+e,d],[h-e,d],[h,d-e],[h,0],[l,0]],k,m,n,axis,start,arc)
}
function pipe(a,b,r,k,m=0){
 let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],s=hypot(dx,dy,dz),p=hypot(dx,dz);
 if(p<.000001){box(a[0],(a[1]+b[1])/2,a[2],r,s,r,k,m);return}
 let q=[-dz/p*r,0,dx/p*r],v=[dy*dx/p/s*r,-p/s*r,dy*dz/p/s*r];
 function f(i,t){return t.map((x,j)=>x+cos(i*PI/3)*q[j]+sin(i*PI/3)*v[j])}
 for(let i=0;i<6;i++)face(f(i,a),f(i,b),f(i+1,b),f(i+1,a),k,m)
}
function star(x,y,z,r,k,m=3,points=4,angle=0){
 let a=i=>{let s=angle+i*PI/points,R=r*(i%2?.29:1);return [x+R*cos(s),y+R*sin(s),z]};
 for(let i=0;i<points*2;i++)face(a(i),a(i+1),[x,y,z+r*.23],null,k,m)
}
function gem(x,y,z,r,h,k){lathe(x,y,z,[[.001,-h],[r,-h*.12],[r*.85,h*.23],[.001,h]],k,2,6,1)}
function glow(x,y,z,size,k,alpha=.5){lights.push({pos:[x,y,z],size,k,alpha})}
function lamp(x,y,z,r){
 lathe(x,y,z,[[.001,-r*2.6],[r,-r],[r*.6,-.75*r],[r*.9,r],[.01,r*2.4]],gold,1,8,1);
 gem(x,y,z,r*1.2,1.64*r,ivory);glow(x,y,z,r*8,'#ffaf40',.84)
}
function column(x,z,mult=1){
 for(let [y,r,h,k,m] of [[0,1,.32,navy,0],[.32,.96,.09,gold,1],[.41,.81,.42,lapis,0],[.83,.84,.15,brass,1],[.98,.72,.13,pale,1],[1.11,.63,8.1,lapis,0],[1.37,.66,.08,gold,1],[8.67,.655,.09,gold,1],[9,.77,.23,brass,1],[9.23,.87,.14,gold,1],[9.37,.93,.41,blue,0],[9.78,1,.2,gold,1]]){
 r*=mult;lathe(x,y,z,[[r*.96,0],[r,h*.15],[r,h*.86],[r*.94,h],[.01,h]],k,m,16,1)}
 for(let j=0;j<12;j++){let a=j*TAU/12;box(x+.623*mult*cos(a),5.13,z+.623*mult*sin(a),.038,7.72,.038,j%3?blue:gold,1)}
}
lathe(0,0,0,Array.from({length:33},(_,i)=>[58*cos((i-16)*PI/33),58*sin((i-16)*PI/33)]),white,9,60,1);
const skyGeo=save();
face([-11.2,0,-24.2],[11.2,0,-24.2],[11.2,0,15.2],[-11.2,0,15.2],navy,8);
const floorGeo=save();
// The great hall and its glass barrel vault
for(let s of [-1,1]){
 for(let z of [-9,1,10])column(s*9,z);
 box(s*10.95,.72,0,.4,1.44,30,navy);box(s*10.76,1.44,0,.18,.13,30,gold,1);
 for(let i=0;i<=6;i++){
 let z=-15+5*i;
 column(s*10.88,z,.58);
 if(i===6)continue;
 for(let j of [0,1])ring(s*10.6,6,z+2.5,2.38-j*.23,.11,.16,j?gold:blue,1,32,2,0,PI);
 for(let d of [-1.48,0,1.48])pipe([s*10.77,1.4,z+2.5+d],[s*10.77,6+sqrt(4.62-d*d),z+2.5+d],.035,gold,1);
 ring(s*10.64,5,z+2.5,.96,.065,.12,gold,1,28,2);lamp(s*10.5,4.95,z+2.5,.225);
 }
 for(let j of [1.6,8.5,9,10])box(s*10.68,j,0,.34,.14,30,j==9?blue:gold,1);
 for(let z of [-9,1,10]){
 box(s*8.46,3.6,z,.62,.17,.53,brass,1);lamp(s*8.08,4.1,z,.29)
 }
}
for(let z=-15;z<=15;z+=5){
 ring(0,9.5,z,10.9,.38,.55,blue,0,56,0,0,PI);ring(0,9.5,z+.45,10.66,.09,.13,gold,1,56,0,0,PI);
 for(let s of [-1,1]){
 let x=s*6.8;
 pipe([x,17.85,z],[x,8.45,z],.022,gold,1);lamp(x,7.8,z,.29);
 }
}
for(let i=0;i<13;i++){let a=PI*i/12;pipe([10.8*cos(a),9.5+10.8*sin(a),-15],[10.8*cos(a),9.5+10.8*sin(a),15],.066,brass,1)}
for(let s of [-1,1]){
 // the far wall flanks the true walkable doorway
 box(s*6.75,4.76,-15.35,8.5,9.52,.64,navy);
 for(let j of [6.6,9.9])column(s*j,-14.95,j===6.6?.89:.75);
 for(let j of [7.4,8,8.6,9.2])box(s*j,4.66,-14.98,.28,8.7,.2,lapis);
 for(let j of [7.1,9.46])box(s*j,4.68,-14.8,.065,8,.1,gold,1);
 for(let j of [1.15,8.25])box(s*8.27,j,-14.62,2.45,.19,.2,gold,1);
 star(s*8.27,5.7,-14.52,.74,pale,1);star(s*8.27,5.7,-14.42,.46,ice);
 box(s*8.27,3,-14.4,1.1,.32,.73,brass,1);
 lamp(s*8.27,3.72,-14.26,.34);glow(s*8.27,5.7,-14,2.25,'#737dff',.74)
 for(let z of [-13,-11,-6,-4,3,5,9,11]){
 box(s*10.38,.1,z,.42,.2,.42,gold,1);gem(s*10.38,.66,z,.16,.49,lilac);glow(s*10.38,.6,z,1.32,'#974fff')
 }
}
box(0,8.55,-15.35,5,2.12,.64,navy);
for(let j of [9.52,9.8])box(0,j,-15,22,.12,.52,gold,1);
for(let i=0;i<7;i++){ring(0,4.6,-14.95,5.45+i*.25,.055,.06,i%2?gold:brass,1,80,0,0,PI)}
for(let i=0;i<=36;i++){
 let a=i*PI/36;box(5.98*cos(a),4.6+5.98*sin(a),-14.78,i%3?.34:.83,.055,.1,gold,1,a)
}
for(let s of [-1,1])for(let x of [2.55,2.72,2.94])box(x*s,3.64,-15,.16,7.28,.18,gold,1);
for(let i=0;i<8;i++)box(0,1.15*i,14.97,22,.1,.2,gold,1);
box(0,4.8,15.2,22,9.6,.34,lapis);
for(let i=0;i<3;i++){ring(0,4.9,14.74,2.65+i*.31,.08,.12,gold,1);star((i-1)*6,4.9,14.48,i===1?2.5:1.35,pale,1,8)}
// Engraved floor inlay
for(let j=0;j<84;j++){
 let a=j*TAU/84; box(5.23*cos(a),.009,-6+5.23*sin(a),j%7?.13:.41,.012,.036,gold,1,0,-a)
}
for(let x of [-2.6,2.6])for(let z=-13;z<14;z+=2)box(x,.012,z,.12,.018,.12,gold,1,0,PI/4);
for(let r of [2.21,2.35,2.55,2.69])ring(0,.008,8,r,.048,.02,brass,1,80,1);
// Observatory behind the hinged door
for(let s of [-1,1]){
 for(let z of [-16,-19.9,-23.8]){column(s*7.6,z,.69);lamp(s*7.1,3,z,.32)}
 column(s*4,-23.68,.67);
 for(let z of [-17,-22])for(let l=0;l<4;l++)for(let j=0;j<6-l;j++)box(s*5.6,l*.29+.14,z+(j-2.5+l*.5)*.52,1.4,.28,.49,gold,1)
 box(s*7.92,.4,-19.6,.3,.8,9,brass,1);
 lamp(s*3.2,2.5,-22,.46)
}
for(let r of [3.42,3.68,4.15,4.29])ring(0,5,-23.7,r,.09,.2,pale,1);
ring(0,.01,-20.2,3.2,.2,.06,gold,1,96,1);
for(let [r,h,y,k] of [[2,.22,0,gold],[1.72,.6,.22,navy],[1.87,.08,.82,pale],[2,.28,.9,brass],[2.1,.08,1.18,pale]])lathe(0,y,-20.2,[[r,0],[r,h],[0,h]],k,1,48,1);
for(let i=0;i<4;i++)ring(0,1.29+i*.09,-20.2,1.85-i*.2,.055,.07,pale,1,48,1);
for(let i=0;i<18;i++){
 let a=i*TAU/18;gem(2.4*cos(a),1.7+sin(i*3)*.5,-20.2+2.4*sin(a),.07,.17,ivory)
}
for(let s of [-1,1]){box(s*4.52,4,-16.1,3.9,8,1.08,navy);box(s*6.7,4,-16.1,.35,8,1.2,brass,1)}
const room=save();
const cy=4.65,cz=-14.41;
const rr=(r,w,z,d,k,m=1)=>ring(0,cy,cz+z,r,w,d,k,m,112);
lathe(0,cy,cz,[[.01,-.52],[4.41,-.52],[4.54,-.36],[4.54,.12],[4.39,.22],[.001,.22]],lapis,0,112);
for(let [r,w,z,d,k,m] of [[4.5,.13,-.12,.36,brass],[4.38,.16,.16,.15,gold],[4.24,.055,.22,.07,pale],[4.01,.34,.22,.052,navy,0],[3.77,.16,.23,.18,gold],[3.64,.045,.32,.09,pale],[3.48,.27,.22,.11,blue,2],[3.3,.067,.25,.13,gold],[3.16,.035,.23,.08,cyan,3],[3,.13,.25,.11,brass],[2.42,.055,.22,.09,gold],[2.18,.028,.22,.1,gold],[1.28,.12,.24,.15,pale]])rr(r,w,z,d,k,m);
for(let i=0;i<120;i++){
 let a=i*TAU/120,major=i%5===0;
 box(4.01*cos(a),cy+4.01*sin(a),cz+.294,major?.25:.105,major?.06:.033,.064,major?pale:gold,1,a);
 if(i%2===0)box(3.48*cos(a),cy+3.48*sin(a),cz+.35,.17,.09,.06,i%10?gold:pale,1,a+PI/4)
}
for(let i=0;i<16;i++){
 let a=i*TAU/16;
 box(2.13*cos(a),cy+2.13*sin(a),cz+.25,1.71,.04,.06,gold,1,a);
 if(i%2){
 star(2.7*cos(a),cy+2.7*sin(a),cz+.31,.21,gold,1,4,a);
 for(let d of [-1,1])box(2.72*cos(a+d*.118),cy+2.72*sin(a+d*.118),cz+.315,.08,.08,.06,pale,1,a+PI*.25)
 }else{
 box(4.04*cos(a),cy+4.04*sin(a),cz+.45,.95,.58,.39,brass,1,a);
 box(4.04*cos(a),cy+4.04*sin(a),cz+.66,.66,.43,.09,gold,1,a);
 star(4.04*cos(a),cy+4.04*sin(a),cz+.715,.185,ivory,3,4,a)
 }
}
const leaf=save();
for(let i=0;i<8;i++){
 let a=i*TAU/8;box(3.37*cos(a),cy+3.37*sin(a),cz+.49,.99,.265,.18,gold,1,a);
 box(3.05*cos(a),cy+3.05*sin(a),cz+.51,.23,.36,.21,pale,1,a);parts.push(save())
}
for(let i=0;i<8;i++){
 let a=i*TAU/8;box(1.7*cos(a),cy+1.7*sin(a),cz+.72,2.22,.194,.2,gold,1,a);
 for(let d of [1.01,2.31,2.64])box(d*cos(a),cy+d*sin(a),cz+.74,.12,.34,.29,pale,1,a)
}
rr(2.44,.2,.62,.27,gold);rr(2.32,.048,.74,.14,pale);rr(2.57,.043,.73,.12,pale);
lathe(0,cy,cz,[[.98,.57],[1.07,.77],[.95,1.04],[0,1.04]],gold,1,64);
rr(.86,.14,1,.12,pale);rr(.44,.77,1.03,.07,lapis,0);rr(.73,.028,1.13,.02,cyan,3);
star(0,cy,cz+1.18,.97,gold,1,8);star(0,cy,cz+1.3,.76,cyan,3);star(0,cy,cz+1.4,.39,white);
const wheel=save();
for(let j=0;j<4;j++){
 let [x,z]=anchors[j],s=Math.sign(x);
 for(let [r,y,h,k,m] of [[1.34,0,.12,navy,0],[1.29,.12,.08,gold,1],[1.09,.2,.18,blue,0],[.9,.38,.07,gold,1],[.73,.45,1.04,lapis,0],[.84,1.49,.1,pale,1],[.98,1.59,.27,blue,0],[1,1.86,.105,gold,1],[.88,1.965,.07,navy,0]])lathe(x,y,z,[[r*.96,0],[r,h*.15],[r,h],[.01,h]],k,m,8,1);
 for(let i=0;i<8;i++){let a=i*PI/4;box(x+.72*cos(a),.95,z+.72*sin(a),.075,1.13,.075,gold,1)}
 ring(x,2.05,z,.75,.056,.05,pale,1,32,1);
 for(let r of [1.54,1.67])ring(x,.02,z,r,.039,.02,gold,1,48,1);
 lockParts.push(save());
 const points=[[x,.053,z],[s*(j<2?3.4:4.45),.053,z-2.5],[s*(j<2?3.4:4.45),.053,-10],[s*(j<2?1.48:2.1),.053,-12.9],[s*(j<2?1.48:2.1),.053,-14.44]];
 rails.push(points);
 for(let active of [false,true]){
  let c=active?pale:j%2?lilac:cyan;
  for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i];pipe(a,b,.052,c,3);for(let d of [-.13,.13])pipe([a[0]+d,.04,a[2]],[b[0]+d,.04,b[2]],.022,gold,1)}
  for(let y of [.49,1.41,1.78])ring(x,y,z,y>1.5?1:.75,.04,.046,c,3,8,1);
  gem(x,2.62,z,.33,.57,c);gems.push(save())
 }
}
const origin=[0,0,0];
function draw(mesh,pivot=origin,y=0,z=0,move=origin,release=0){
 g.uniform3fv(loc.pivot,pivot);g.uniform3fv(loc.move,move);g.uniform4f(loc.rot,cos(z),sin(z),cos(y),sin(y));g.uniform1f(loc.release,release);
 g.bindBuffer(g.ARRAY_BUFFER,mesh.buf);
 for(let i=0;i<4;i++)g.vertexAttribPointer(attr[i],i===3?1:3,g.FLOAT,false,40,i*12);
 g.drawArrays(g.TRIANGLES,0,mesh.num)
}
g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clearColor(.03,.05,.14,1);
paintWorld=(state)=>{
 g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 g.uniform3fv(loc.eye,eye);g.uniform4f(loc.look,cos(yaw),sin(yaw),cos(pitch),sin(pitch));g.uniform2f(loc.focal,zoom*H/W,zoom);g.uniform2f(loc.shift,shift[0]*2,shift[1]*2);g.uniform1f(loc.t,tt);g.uniform1f(loc.day,opening);
 let hinge=-opening*1.535,center=[4.54*(1-cos(hinge)),cy,cz+4.54*sin(hinge)],offset=[center[0],0,center[2]-cz];
 function pass(ref){
  g.uniform1f(loc.mirror,ref);draw(room);
  draw(leaf,[4.54,cy,cz],hinge);
  for(let i=0;i<8;i++){
   let f=state.bolts[i]||0,a=i*TAU/8;
   draw(parts[i],[0,cy,cz],hinge,0,[offset[0]+cos(hinge)*cos(a)*.73*f,sin(a)*.73*f,offset[2]-sin(hinge)*cos(a)*.73*f])
  }
  draw(wheel,[0,cy,cz],hinge,state.spin,offset);
  for(let j=0;j<state.count;j++){draw(lockParts[j]);draw(gems[j*2+(state.solved.includes(j)?1:0)],[anchors[j][0],0,anchors[j][1]],0,0)}
 }
 g.uniform1f(loc.mirror,1);draw(skyGeo);
 if(state.reflect){pass(-1);g.clear(g.DEPTH_BUFFER_BIT)}
 if(state.reflect){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)}
 draw(floorGeo);g.disable(g.BLEND);pass(1)
}
}
if(GL)try{init3D(GL)}catch(e){console.error(e)}

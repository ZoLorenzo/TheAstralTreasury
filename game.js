"use strict";
const $=el,dlg=$('panel'),storeKey='astral-vault-1',levels=['Easy','Medium','Hard'];
let profile={routes:{},best:{},run:null,sound:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,reflect:true,sensitivity:1};
try{Object.assign(profile,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
let run=profile.run,home=true,active=-1,kind='',focusTarget=-1,pose=[0,13,0,0],held={},stick=[0,0],drag=null,audio=null,notifyUntil=0,echoId=0,echoReady=false,echoCursor=0,flash=false,storeOk=true,saveAt=0,gameClock=0,last=performance.now(),release=null,doorAt=null,doorOpen=false,near=-1,boarding=false,guide=null,viewKey='',flying=0,forceView=false,chosen=0;
const wonCount=()=>Object.keys(profile.routes).length;
const atStart=()=>[0,13,0,0.075];
function save(){
 if(!home&&run){run.pose=pose.slice();profile.run=run}
 try{localStorage.setItem(storeKey,JSON.stringify(profile))}catch{if(storeOk)notice('Progress is temporary on this device.',5500);storeOk=false}
}
function soundIcon(){
 $('audioBtn').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d="'+(profile.sound?'M16 8q4 4 0 8 M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
 $('audioBtn').setAttribute('aria-label',profile.sound?'Mute sound':'Enable sound')
}
function tone(hz=560,dur=.18,vol=.055,delay=0,type='sine',to){
 if(!profile.sound||!window.AudioContext)return;
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();let t=audio.currentTime+delay,g=audio.createGain(),o=audio.createOscillator();o.type=type;o.frequency.value=hz;if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur+.02)}catch{}
}
const notes=[391.995,493.88,587.33,783.99];
function chime(j,delay=0){tone(notes[j],.74,.074,delay);tone(notes[j]*2, .36,.015,delay)}
function notice(s,ms=3000){$('notice').textContent=s;$('notice').style.opacity='1';notifyUntil=performance.now()+ms}
function timeText(ms){let sec=Math.floor(ms/1000);return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
function button(text,act,cls='dark wide'){return '<button class="'+cls+'" data-act="'+act+'">'+text+'</button>'}
function choice(act,icon,title,sub,pick=false){return '<button class="choice '+(pick?'pick':'')+'" data-act="'+act+'"><i>'+icon+'</i><span><b>'+title+'</b><small>'+sub+'</small></span></button>'}
function clearInput(){held={};drag=null;stick=[0,0];guide=null;$('stick').firstElementChild.style.transform='none'}
function modal(k,cap,name,body){
 clearInput();kind=k;echoId++;dlg.className=k;
 dlg.innerHTML=button('×','close','close')+'<div class="caps">'+cap+'</div><h2 id="dialogTitle">'+name+'</h2>'+body;
 dlg.setAttribute('aria-labelledby','dialogTitle');dlg.querySelector('.close').setAttribute('aria-label','Close');if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function dismiss(){echoId++;echoReady=false;kind='';active=-1;dlg.close();last=performance.now();clearInput();save()}
function back(){
 if(kind==='settings'||kind==='archive'||kind==='how'){if(!home)return pauseGame()}
 dismiss()
}
dlg.oncancel=e=>{e.preventDefault();back()};
function title(){
 dismiss();home=true;gameClock=0;release=null;doorAt=null;guide=null;doorOpen=false;opening=0;viewKey='';$('home').hidden=$('toolbar').hidden=false;$('hud').hidden=true;document.body.classList.remove('playing');
 $('tag').textContent=run&&!run.done?run.title+' · '+run.order.length+' of '+run.count+' locks released':'Open the vault. Bring back the stars.';
 $('start').querySelector('span').textContent=run&&!run.done?'Continue':'Enter the vault';$('fresh').hidden=!run||run.done;$('notice').style.opacity='0';soundIcon()
}
function showSettings(){
 modal('settings','Preferences','Settings',[
 ['sound','Sound effects'],['reduced','Reduce motion'],['reflect','Floor reflections']].map(([key,name])=>'<label class="pair">'+name+'<input type="checkbox" data-pref="'+key+'" '+(profile[key]?'checked':'')+'></label>').join('')+'<label class="pair">Look sensitivity<input type="range" aria-label="Look sensitivity" min="0.4" max="2" step=".1" value="'+profile.sensitivity+'" data-pref="sensitivity"></label>'+button('Done','close','gold wide'))
}
dlg.oninput=e=>{let k=e.target.dataset.pref;if(k){profile[k]=e.target.type==='range'?+e.target.value:e.target.checked;viewKey='';soundIcon();save();tone(650)}};
function help(){
 modal('how','Vesper’s field guide','How to play','<p>Release every seal, then <strong>walk through the vault door</strong>. Your first two locks can reveal two different skies.</p><p><strong>Move</strong> with WASD or arrow keys. Hold Shift to run. Drag to look around. On touchscreens, use the left stick and drag on the right.</p><p><strong>Use</strong> a nearby console with E or Enter. Select a floating symbol to approach it, or choose Navigate for direct access. Escape closes a board or pauses.</p><p><strong>Follow Vesper</strong>, the golden moth, if you lose your way. Hints are free and discoveries are yours to keep.</p>'+button('Got it','close','gold wide'))
}
function showArchive(){
 let rows=Object.entries(profile.routes).reverse().map(([id,r])=>'<div class="pair"><span>'+r.name+'<br><small>'+r.order.map(i=>labels[i]).join(' · ')+'</small></span><span class="path">'+r.order.map(i=>glyphs[i]).join(' ')+'</span></div>').join('');
 modal('archive','Constellations · '+wonCount()+' / 32','Star map','<p>Each order of solved locks traces a different path through the stars.</p>'+rows+(!profile.routes['01']?'<p>✧ &nbsp; Dawn · Solve Light Grid before Cipher on Easy.</p>':'')+(!profile.routes['10']?'<p>✧ &nbsp; Dusk · Solve Cipher before Light Grid on Easy.</p>':'')+button('Back','close','gold wide'))
}
function selectLevel(){
 const opts=[['✦','First Light','Easy · 2 locks · Guided introduction'],['◇','Easy','Light Grid and Cipher · Fresh puzzles'],['☾','Medium','3 locks · Adds Echo Chimes'],['⊞','Hard','4 locks · Adds Tumbler Tiles'],['✧','Daily Vault','3 locks · Shared daily pattern']];
 modal('choose','New expedition','Choose a vault','<div class="choices">'+opts.map((o,i)=>choice('level'+i,...o,chosen===i)).join('')+'</div>'+(run&&!run.done?'<p>Beginning a new vault will replace your saved run.</p>':'')+button('Begin expedition','begin','gold wide'))
}
function gen(seed){
 let h=2166136261;for(let c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);
 return ()=>{h=(Math.imul(1664525,h)+1013904223)>>>0;return h/4294967296}
}
function neighbors(i,n){return [i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<n*n-n?i+n:-1].filter(v=>v>=0)}
function flip(a,i,n){for(let j of [i,...neighbors(i,n)])a[j]^=1}
function slide(a,i){let gap=a.indexOf(0);if(!neighbors(gap,4).includes(i))return false;a[gap]=a[i];a[i]=0;return true}
function solvedTiles(a){return a.every((v,i)=>v===(i+1)%16)}
function startNew(opt=0,replaySeed){
 let level=[0,0,1,2,1][opt],n=3+level,seed=replaySeed??(opt===0?'FirstLight':opt===4?new Date().toISOString().slice(0,10):Date.now().toString(36)),R=gen(seed);
 let a=Array(n*n).fill(0),press=opt===0?[0,8]:Array.from({length:n*n},(_,i)=>i).filter(()=>R()>.52);
 press.forEach(i=>flip(a,i,n));if(!a.some(Boolean)){press=[0,8];press.forEach(i=>flip(a,i,n))}
 let code='';while(code.length<n){let d=String(Math.floor(R()*10));if(level===2||!code.includes(d))code+=d}
 let seq=Array.from({length:level===2?8:6},()=>Math.floor(R()*4));
 let tiles=Array.from({length:16},(_,i)=>(i+1)%16),path=[],prev=-1;
 for(let i=0;i<140||solvedTiles(tiles);i++){let g=tiles.indexOf(0),opts=neighbors(g,4).filter(x=>x!==prev);let next=opts[Math.floor(R()*opts.length)];slide(tiles,next);path.push(g);prev=g}
 run={title:opt===0?'First Light':opt===4?'Daily Vault':levels[level],level,seed,opt,count:level+2,pose:atStart(),ms:0,moves:0,started:false,order:[],n,a,press,hist:[],code:opt===0?'427':code,input:'',guesses:[],seq,round:1,tiles,path,undo:[],done:false,hints:0,seen:!!replaySeed};
 enter(false)
}
function enter(resuming){
 home=false;gameClock=0;pose=run.pose.slice();dismiss();$('home').hidden=$('toolbar').hidden=true;$('hud').hidden=false;document.body.classList.add('playing');release=null;doorAt=null;opening=run.order.length===run.count?1:0;doorOpen=!!opening;focusTarget=-1;near=-1;viewKey='';chime(0);chime(2,.17);refresh();
 notice(!paintWorld?'2D mode · Select Navigate to reach each lock':resuming?'Welcome back, stargazer.':'Follow Vesper or select a console.',2800)
}
function refresh(){
 $('level').textContent=run.title;
 $('goal').textContent=run.done?'Treasury open':doorOpen?'Enter the treasury':run.order.length===run.count?'Opening the vault…':run.order.length+' / '+run.count+' locks released';
 $('lockstrip').innerHTML=glyphs.slice(0,run.count).map((g,i)=>'<b class="'+(run.order.includes(i)?'on':'')+'">'+g+'</b>').join('');
 $('targets').innerHTML=anchors.slice(0,run.count).map((_,i)=>!run.order.includes(i)?'<button class="marker" data-go="'+i+'"><b>'+glyphs[i]+'</b>'+labels[i]+'</button>':'').join('');$('travel').textContent=run.done?'View result':'✧  Navigate';
 $('moves').textContent=run.moves+' moves';$('time').textContent=timeText(run.ms);
}
function pauseGame(){modal('pause',run.title+' · '+timeText(run.ms),'Paused',button('Resume','close','gold wide')+button('Star map','archive')+button('How to play','how')+button('Settings','settings')+button('Save and exit','title'))}
function navigate(){
 if(run.done)return result();
 modal('nav','Travel','Navigate','<p>Choose a console to open its puzzle directly.</p><div class="choices">'+anchors.slice(0,run.count).map((a,i)=>run.order.includes(i)?'':choice('go'+i,glyphs[i],labels[i],'Sealed')).join('')+(doorOpen?choice('finish','✦','Enter treasury','Walk through the open doorway'):run.order.length===run.count?'<p>The wheel is turning. Close this guide to watch it open.</p>':'')+'</div>'+button('Return to hall','close'))
}
function go(i,direct=false){
 if(run.order.includes(i)||release||run.done)return;
 let [x,z]=anchors[i];focusTarget=i;
 if(direct||!paintWorld){pose=[x-Math.sign(x)*1.84,z+1.54,-Math.sign(x)*.14,.13];openPuzzle(i);return}
 if(hypot(pose[0]-x,pose[1]-z)<2.55)return openPuzzle(i);
 let dx=pose[0]-x,dz=pose[1]-z,s=hypot(dx,dz);
 guide={x:x-Math.sign(x)*1.84,z:z+1.54,i,start:gameClock};
 notice('Approaching '+labels[i]+' · Move to cancel',1800)
}
function winName(){
 let key=run.order.join('');
 return ({'01':'Dawn','10':'Dusk','201':'The Bell','3120':'The Crown'})[key]||['Aurora','Moonrise','Starfall','Solstice'][run.order[0]]+' '+(run.order.slice(1).map(x=>['I','II','III','IV'][x]).join('·'))
}
function finish(){
 if(!doorOpen||run.done)return;
 $('notice').style.opacity=0;if(!profile.reduced)fairyBurst(W*.32,H*.36,86);
 run.done=true;let id=run.order.join('');run.discovery=!profile.routes[id];profile.routes[id]={order:run.order,name:winName()};
 let key=run.opt+'/'+run.seed+'/'+!!run.hints+'/'+run.seen;run.previous=profile.best[key]||0;profile.best[key]=min(run.ms,run.previous||Infinity);
 run.order.forEach((v,i)=>chime(v,i*.21));pose=[0,-16.95,0,.48];refresh();save();result()
}
function result(){
 let extra=run.level===0&&(!profile.routes['01']||!profile.routes['10']),dusk=!profile.routes['10'];
 modal('result',run.discovery?'New constellation':'Treasury unlocked',winName(),'<p class="path">'+run.order.map(i=>glyphs[i]).join(' · ')+'</p><p>'+run.order.map(i=>labels[i]).join(' · ')+'</p><p><strong>'+timeText(run.ms)+'</strong> &nbsp; / &nbsp; '+run.moves+' moves'+(run.hints?' · Guided':'')+'</p>'+(run.previous?'<p>Previous best · '+timeText(run.previous)+'</p>':'')+'<p>'+(extra?'Solve '+(dusk?'Cipher':'Light Grid')+' first to discover '+(dusk?'Dusk':'Dawn')+'.':wonCount()+' of 32 paths in your star map.')+'</p>'+button(extra?'Find '+(dusk?'Dusk':'Dawn'):'New expedition',extra?'other':'new','gold wide')+button('Retry same vault','retry')+button('Stay in the treasury','close')+button('Title screen','title','plain wide'))
}
function openPuzzle(i){
 if(run.order.includes(i)||release||run.done)return;
 active=i;run.started=true;focusTarget=i;
 const intro=['Turn off every light. Each press flips the tile and its neighbors above, below, left and right.','Find the '+run.n+'-digit code. '+(run.level===2?'Digits may repeat.':'Use each digit at most once.')+' Exact means right place. Misplaced means right digit elsewhere.','Watch the shapes and repeat them in order. A new note joins each round.','Slide tiles beside the gap to put 1–15 in order, with the gap last.'][i];
 let body='<p>'+intro+'</p>';
 if(i===1)body+='<div class="history" id="history"></div><div id="digits" class="digits"></div><div class="pad">'+[1,2,3,4,5,6,7,8,9,'⌫',0,'Enter'].map(d=>button(d,'key'+d,'key')).join('')+'</div>';
 else{let n=[run.n,0,2,4][i];body+='<div class="board" style="grid-template-columns:repeat('+n+',1fr)">'+Array.from({length:n*n},(_,j)=>button('','cell'+j,'tile')).join('')+'</div>'}
 body+='<div class="feedback" aria-live="polite" id="feedback"></div><div class="row">'+(i===0||i===3?button('Undo','undo'):i===2?button('Replay','listen'):button('Clear','clear'))+button('Hint','hint','gold')+'</div>';
 modal('puzzle','Lock 0'+(i+1)+' / '+run.title,labels[i],body);repaint();if(i===2)listen();save()
}
function feedback(s){if($('feedback'))$('feedback').textContent=s}
function repaint(){
 if(active===1){
 $('digits').textContent=run.input.padEnd(run.n,'_');let h=$('history');
 h.innerHTML=run.guesses.map(([s,a,b])=>'<div><strong>'+s+'</strong> '+a+' exact · '+b+' misplaced</div>').join('');h.scrollTop=h.scrollHeight;
 }else dlg.querySelectorAll('.tile').forEach((e,j)=>{
  let value=active===0?run.a[j]:active===3?run.tiles[j]:j+1;
  e.textContent=active===0?(value?'✦':'○'):active===2?['◆','★','●','▲'][j]+' '+value:value||'';
  e.className='tile'+(active===0&&value?' lit':'');e.setAttribute('aria-label',active===0?'Tile '+(j+1)+(value?' lit':' off'):e.textContent||'Blank')
 });
 let undo=dlg.querySelector('[data-act="undo"]');if(undo)undo.disabled=!(active===0?run.hist:run.undo).length;
 refresh()
}
function listen(){
 if(active!==2)return;echoReady=false;echoCursor=0;let id=++echoId;
 feedback('Listen · Round '+run.round+' / '+run.seq.length);
 let speed=run.level===2?330:420;
 let tiles=[...dlg.querySelectorAll('.tile')];tiles.forEach(e=>e.classList.remove('flash'));
 for(let i=0;i<run.round;i++){
 let j=run.seq[i];setTimeout(()=>{if(id!==echoId)return;chime(j);tiles[j].classList.add('flash');setTimeout(()=>{if(id===echoId)tiles[j].classList.remove('flash')},speed*.7)},500+speed*i)
 }
 setTimeout(()=>{if(id===echoId){echoReady=true;feedback('Your turn · 0 / '+run.round)}},500+speed*run.round)
}
function solve(){
 let i=active;if(i<0||run.order.includes(i))return;
 if(!profile.reduced)fairyBurst(W*.5,H*.47,52);
 run.order.push(i);release={i,start:gameClock};if(run.order.length===run.count)doorAt=gameClock+.89;
 focusTarget=-1;dismiss();refresh();chime(i);tone(132,.22,.14,.5,'triangle',39);tone(145,.25,.12,.72,'triangle',33);
 notice(labels[i]+' released · '+(run.count-run.order.length?run.count-run.order.length+' remaining':'The vault is opening'),2750);
}
function cipherInput(d){
 if(active!==1)return;feedback('');
 if(d==='⌫')run.input=run.input.slice(0,-1);
 else if(d==='Enter'){
  let s=run.input;if(s.length!==run.n){feedback('Enter all '+run.n+' digits first.');return}
  run.moves++;if(s===run.code)return solve();
  let a=0,b=0,left=[],guess=[];[...run.code].forEach((x,i)=>{if(s[i]===x)a++;else{left.push(x);guess.push(s[i])}});
  for(let x of guess){let q=left.indexOf(x);if(q>=0){b++;left.splice(q,1)}}
  run.guesses.push([s,a,b]);run.input='';tone(215,.2);feedback(a+' exact · '+b+' misplaced')
 }else if(run.level!==2&&run.input.includes(d)){feedback('Use distinct digits.');return}
 else if(run.input.length<run.n)run.input+=d;
 repaint();save()
}
function gridPress(j){
 flip(run.a,j,run.n);
 if(run.press.includes(j))run.press.splice(run.press.indexOf(j),1);else run.press.push(j)
}
function cell(j){
 if(active<0||active===1)return;
 if(active===0){gridPress(j);run.hist.push(j);run.moves++;tone(run.a[j]?515:355);if(!run.a.some(Boolean))return solve()}
 if(active===3){
  let g=run.tiles.indexOf(0);if(!slide(run.tiles,j)){feedback('Choose a tile beside the gap.');return}
  run.undo.push(g);run.path.push(g);run.moves++;tone(270);if(solvedTiles(run.tiles))return solve()
 }
 if(active===2){
  if(!echoReady)return;run.moves++;chime(j);const e=dlg.querySelectorAll('.tile')[j];e.classList.add('flash');setTimeout(()=>e.classList.remove('flash'),180);
  if(j!==run.seq[echoCursor]){echoReady=false;tone(125,.28);feedback('Try this round again.');let id=++echoId;setTimeout(()=>{if(id===echoId)listen()},830)}
  else if(++echoCursor===run.round){if(run.round===run.seq.length)return solve();run.round++;listen()}
  else feedback('Your turn · '+echoCursor+' / '+run.round);
  save();refresh();return
 }
 feedback('');repaint();save()
}
function hint(){
 run.hints++;
 if(active===1){let i=(run.cipherHint||0)%run.code.length;run.cipherHint=i+1;feedback('Digit '+(i+1)+' is '+run.code[i]+'.')}
 else if(active===2){feedback('Sequence · '+run.seq.slice(0,run.round).map(x=>x+1).join(' '))}
 else{
  let j=run.press[0];
  if(active===3){
   let a=run.tiles.slice(),path=run.path.slice(),g=a.indexOf(0);
   while(path.length>1&&path[path.length-2]===g){path.pop();path.pop()}
   j=path.at(-1)
  }
  repaint();let e=dlg.querySelectorAll('.tile')[j];if(e)e.classList.add('hint');feedback(active===0?'Try the highlighted light.':'Move the outlined tile to retrace a valid path.')
 }
 save()
}
function undoMove(){
 if(active===0&&run.hist.length)gridPress(run.hist.pop());
 if(active===3&&run.undo.length){slide(run.tiles,run.undo.pop());run.path.pop()}
 repaint();feedback('Last move undone.');save()
}
function activate(act){
 if(act==='close')return back();
 if(act.startsWith('cell'))return cell(+act.slice(4));if(act.startsWith('key'))return cipherInput(act.slice(3));
 if(act.startsWith('go'))return go(+act.slice(2),true);
 if(act.startsWith('level')){chosen=+act.slice(5);dlg.querySelectorAll('.choice').forEach((b,i)=>b.classList.toggle('pick',i===chosen));tone(470+chosen*55);return}
 const actions={title,how:help,archive:showArchive,settings:showSettings,listen,hint,undo:undoMove,finish:()=>{dismiss();finish()},clear:()=>{run.input='';repaint()},other:()=>{startNew(1);focusTarget=profile.routes['01']?1:0},begin:()=>startNew(chosen),retry:()=>startNew(run.opt,run.seed),new:()=>{chosen=1;selectLevel()}};
 actions[act]?.()
}
dlg.onclick=e=>{let b=e.target.closest('button');if(b)activate(b.dataset.act)};
$('start').onclick=()=>{tone();if(run&&!run.done)enter(true);else{chosen=wonCount()?1:0;selectLevel()}};
$('fresh').onclick=selectLevel;$('settings').onclick=showSettings;$('audioBtn').onclick=()=>{profile.sound=!profile.sound;soundIcon();save();tone(620)};
$('how').onclick=help;$('archive').onclick=showArchive;$('pause').onclick=pauseGame;$('travel').onclick=navigate;$('targets').onclick=e=>{let b=e.target.closest('.marker');if(b)go(+b.dataset.go)};
function use(){if(near>=0)openPuzzle(near);else if(doorOpen&&!run.done)guide={x:0,z:-17.2,i:-1,start:gameClock};else if(run.done)result()}
$('use').onclick=use;
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.key.toLowerCase();
 if(dlg.open){
  if(active===1&&(/^[0-9]$/.test(k)||k==='backspace'||k==='enter'&&(run.input.length===run.n||!document.activeElement.closest('button')))){e.preventDefault();cipherInput(k==='backspace'?'⌫':k==='enter'?'Enter':k)}
  if(active===2&&/^[1-4]$/.test(k))cell(+k-1);
  if(active!==1&&active>=0&&k.startsWith('arrow')){
   e.preventDefault();let tiles=[...dlg.querySelectorAll('.tile')],n=sqrt(tiles.length),i=tiles.indexOf(document.activeElement);let j=i<0?0:i+({arrowup:-n,arrowdown:n,arrowleft:-1,arrowright:1})[k];tiles[j]?.focus()
  }
  return
 }
 if(home)return;
 if(k==='escape'||k==='p'){pauseGame();return}
 if(k==='e'||k==='enter'&&!e.target.closest('button')){e.preventDefault();use();return}
 if(k==='n'){navigate();return}
 if(['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){e.preventDefault();held[k]=true;guide=null}
});
window.addEventListener('keyup',e=>held[e.key.toLowerCase()]=false);
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(!home&&!dlg.open)pauseGame();save()}last=performance.now()});
window.addEventListener('pagehide',save);
let joyID=null;
const joy=$('stick');
function joystick(e){
 let r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=max(hypot(x,y),38);
 stick=[x/l,-y/l];joy.firstElementChild.style.transform='translate('+x/l*32+'px,'+y/l*32+'px)'
}
joy.onpointerdown=e=>{joyID=e.pointerId;guide=null;joy.setPointerCapture(joyID);joystick(e)};
joy.onpointermove=e=>{if(joyID===e.pointerId)joystick(e)};
joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>{stick=[0,0];joyID=null;joy.firstElementChild.style.transform='none'};
sceneCanvas.onpointerdown=e=>{if(dlg.open)return;if(!profile.reduced)fairyBurst(e.clientX,e.clientY);if(home)return;drag=[e.clientX,e.clientY,e.pointerId];guide=null;sceneCanvas.setPointerCapture(e.pointerId)};
sceneCanvas.onpointermove=e=>{if(!drag||drag[2]!==e.pointerId||dlg.open)return;let q=profile.sensitivity*(e.pointerType==='touch'?.0052:.004);pose[2]-=(e.clientX-drag[0])*q;pose[3]=clamp(pose[3]+(e.clientY-drag[1])*q,-1.25,1.25);drag[0]=e.clientX;drag[1]=e.clientY};
sceneCanvas.onpointerup=sceneCanvas.onpointercancel=sceneCanvas.onlostpointercapture=()=>drag=null;
function free(x,z){
 if(abs(x)>10.28||z>14.42||z< -23.24)return false;
 if(z< -14.1&&z> -17.1&&(!doorOpen||abs(x)>2.1))return false;
 if(z< -14.1&&!doorOpen)return false;
 if(z< -16.8&&abs(x)>7.04)return false;
 if(z< -17&&x>3.32)return false;
 if(hypot(x,z+20.2)<2.46)return false;
 if(abs(x)>4.38&&z< -15.7&&z> -23.3)return false;
 for(let p of [-9,1,10])if(hypot(abs(x)-9,z-p)<1.26)return false;
 return !anchors.slice(0,run.count).some(([u,v])=>hypot(x-u,z-v)<1.55)
}
function turnTo(a,b,f){return a+Math.atan2(sin(b-a),cos(b-a))*f}
function walk(dt){
 let [x,z,a,b]=pose;
 let r=stick[0]+(held.d||held.arrowright?1:0)-(held.a||held.arrowleft?1:0),v=stick[1]+(held.w||held.arrowup?1:0)-(held.s||held.arrowdown?1:0),s=dt*(held.shift?5.8:3.9)/max(1,hypot(r,v));
 let dx=s*(r*cos(a)+v*sin(a)),dz=s*(r*sin(a)-v*cos(a));
 if(guide){
  let tx=guide.x-x,tz=guide.z-z,len=hypot(tx,tz);
  if(len<.18||gameClock-guide.start>7){
   let j=guide.i;guide=null;if(j>=0)go(j,true);else if(doorOpen)finish();return
  }
  pose[2]=turnTo(a,Math.atan2(tx,-tz),min(1,dt*6));pose[3]+=(.095-b)*dt*4;
  let speed=min(len,dt*5.6);dx=tx/len*speed;dz=tz/len*speed;
 }
 if(free(x+dx,z))pose[0]+=dx;if(free(pose[0],z+dz))pose[1]+=dz;
 if(doorOpen&&!run.done&&pose[1]<-16.7&&abs(pose[0])<2.15)finish()
}
function hudUpdate(){
 let dist=2.56;near=-1;
 for(let b of $('targets').children){
  let j=+b.dataset.go,[x,z]=anchors[j],l=hypot(x-pose[0],z-pose[1]),p=project([x,3.64,z]);
  if(l<dist&&!release){near=j;dist=l}
  b.hidden=p[3]<.1||l<2.45||!!guide;
  if(!b.hidden){b.style.left=clamp(p[0],80,W-80)+'px';b.style.top=clamp(p[1],max(124,H*.26),H*.69)+'px'}
 }
 let u=$('use');u.hidden=!!guide||near===-1&&(!doorOpen||run.done);
 if(!u.hidden)u.textContent=near>=0?'Use '+labels[near]:'Enter treasury';
 let time=timeText(run.ms);if($('time').textContent!==time)$('time').textContent=time;
}
function frame(now){
 requestAnimationFrame(frame);
 let elapsed=(now-last)/1000,dt=clamp(elapsed,0,.085);last=now;
 if(document.hidden)return;
 if(now>notifyUntil)$('notice').style.opacity='0';
 if((!dlg.open||kind==='result')&&!profile.reduced)tt+=dt;
 let st={count:0,solved:[],bolts:Array(8).fill(0),spin:0,reflect:profile.reflect,next:0};
 if(home){
  const portrait=W/H<.9;
  eye=[-3,2.55,-2.4];pitch=.16;yaw=.235;shift=portrait?[0,.225]:[.215,.012];zoom=portrait?min(1.18,W/H*2.17):min(1.88,W/H*1.22);
 }else{
  if(!dlg.open||kind==='puzzle'){
   if(run.started&&run.order.length<run.count)run.ms+=max(0,elapsed*1000);
   if(now-saveAt>2000){save();saveAt=now}
  }
  if(!dlg.open){
   gameClock+=dt;
   walk(dt);if(now-saveAt>2000){save();saveAt=now}
  }
  let age=release?gameClock-release.start:10;
  if(release&&(age>.93||profile.reduced))release=null;
  if(release){st.pulse=release.i;st.step=clamp(age/.64)}
  if(doorAt!==null){
   let u=profile.reduced?3:gameClock-doorAt;
   st.spin=smooth(u/.94)*TAU*.75;opening=smooth((u-.73)/1.67);
   if(opening===1&&!doorOpen){doorOpen=true;refresh();notice('The way is clear. Enter the treasury.');[0,1,2,3].forEach((n,i)=>chime(n,i*.14))}
  }
  st.count=run.count;st.solved=run.order;st.next=focusTarget>=0?focusTarget:anchors.slice(0,run.count).findIndex((a,j)=>!run.order.includes(j));
  for(let i of run.order){
   let ia=[4,0,2,6][i];st.bolts[ia]=release&&release.i===i?smooth((age-.38)*3):1;st.bolts[ia+1]=release&&release.i===i?smooth((age-.52)*3):1
  }
  eye=[pose[0],1.66,pose[1]];yaw=pose[2];pitch=pose[3];zoom=1.43;shift=[0,0];
  if(kind==='result'){zoom=W/H<.9?W/H*1.32:1.16;shift=W/H<.9?[0,.286]:[-.181,0]}
  hudUpdate()
 }
 let vk=[...eye,pitch,yaw,zoom,W,H,opening,st.count,st.spin,...st.bolts,st.solved.join(''),home,profile.reflect].join('/');
 if(vk!==viewKey){viewKey=vk;if(paintWorld)paintWorld(st)}
 if(!dlg.open||forceView||kind==='result'||!flying){ambient(st,tt,home);flying=1;forceView=false}
}
sceneCanvas.addEventListener("webglcontextlost",e=>{e.preventDefault();paintWorld=null;notice('Graphics paused. Use Navigate to continue.');forceView=true});
sceneCanvas.addEventListener("webglcontextrestored",()=>{lights.length=rails.length=gems.length=parts.length=lockParts.length=0;init3D(GL);viewKey=''});
window.addEventListener('resize',()=>{viewKey='';forceView=true});
title();requestAnimationFrame(frame);

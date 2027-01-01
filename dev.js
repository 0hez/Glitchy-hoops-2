'use strict';
// Private developer tool. Leave this file OUT of any public upload and nobody else can have it.
(()=>{
const HASH=3139047768,KEY='ghh-dev',fnv=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
let auth=false,build='';
let S={until:0,build:'',on:true,t:{},court:{},speed:1,zoom:1,height:0,weather:'none'};try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},on=k=>auth&&S.on&&!!S.t[k];
window.DEV={on,speed:()=>auth&&S.on?S.speed:1};
// ---------- hooks: each one does nothing while developer mode is off
const oSet=setCourt;setCourt=id=>{const o=DATA.courts[id];if(auth&&S.on&&S.court[id])DATA.courts[id]={...o,...S.court[id]};oSet(id);DATA.courts[id]=o};
const live=()=>auth&&S.on,oUp=update;update=dt=>{oUp(dt*(live()?S.speed:1));if(on('vc'))me.profile.vc=999999};
const oGW=greenWindow;greenWindow=()=>on('green')&&!cpu?1:oGW();
const oP=updatePlayer;updatePlayer=dt=>{if(!(cpu&&on('freezeCpu')))oP(dt)};
const oR=updateRival;updateRival=dt=>{if(!(!cpu&&on('freezeCpu')))oR(dt)};
const oT=think;think=dt=>{oT(dt);if(on('noShoot')){ai.in.shoot=false;ai.in.dunk=false}};
const oC=cameraGoal;cameraGoal=()=>{const g=oC();if(live()&&game.mode!='menu'){g.eye=add(g.look,mul(sub(g.eye,g.look),S.zoom));g.eye[1]=max(.35,g.eye[1]+S.height)}return g};
// ---------- weather overlay
const fall=el('canvas');fall.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';document.body.append(fall);
const drops=Array.from({length:260},()=>[random(),random(),.5+random()]),x=fall.getContext('2d');
(function rain(){const k=live()?S.weather:'none';if(fall.width!=innerWidth||fall.height!=innerHeight){fall.width=innerWidth;fall.height=innerHeight}x.clearRect(0,0,fall.width,fall.height);
 if(k=='fog'){x.fillStyle='#cfd8e055';x.fillRect(0,0,fall.width,fall.height)}
 else if(k!='none'){x.strokeStyle='#bcd8ff99';x.fillStyle='#fffd';for(const d of drops){d[1]=(d[1]+d[2]*(k=='rain'?.022:.003))%1;const a=d[0]*fall.width,b=d[1]*fall.height;if(k=='rain'){x.beginPath();x.moveTo(a,b);x.lineTo(a-3,b+18*d[2]);x.stroke()}else{x.beginPath();x.arc(a+sin(b*.03)*8,b,2*d[2],0,7);x.fill()}}}
 requestAnimationFrame(rain)})();
// ---------- UI
document.head.insertAdjacentHTML('beforeend',`<style>#devb{position:fixed;right:8px;top:calc(env(safe-area-inset-top,0px) + 140px);z-index:1000;padding:9px 12px;border-radius:10px;border:2px solid #ffc21a;background:#17202e;color:#fff;font:800 13px system-ui;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
@media(orientation:landscape){#devb{right:auto;left:8px}}
#devp{position:fixed;left:8px;right:8px;bottom:8px;max-width:420px;max-height:65vh;overflow:auto;z-index:999;color:#f2f5fa;border:6px solid transparent;border-radius:18px;background:linear-gradient(#17202e,#17202e) padding-box,repeating-linear-gradient(45deg,#ffc21a 0 10px,#111 10px 20px) border-box;padding:0 10px 10px;font:13px system-ui}#devp[hidden],#devb[hidden]{display:none}
#devp::before{content:'🔨 devTool';display:block;position:sticky;top:0;z-index:2;background:#17202e;border-bottom:2px solid #ffc21a;padding:12px 2px 8px;font:900 18px system-ui}
#devp h4{margin:14px 0 0;padding:7px 10px;background:#ffc21a;color:#111;border-radius:8px 8px 0 0}
#devp div{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#devp h4+div,#devp details{background:#222e41;border-radius:0 0 8px 8px;padding:10px}
#devp details{border-radius:8px;margin-top:10px;border-left:4px solid #ffc21a}#devp summary{font-weight:800;padding:4px 0}
#devp button,#devp select,#devp input{background:#0f1622;color:#f2f5fa;border:1px solid #51627f;border-radius:8px;padding:8px 10px}#devp input[type=text],#devp input[type=number],#devp input[type=password]{font-size:16px}#devp input[type=range]{padding:0;accent-color:#ffc21a}#devp button.on{background:#ffc21a;color:#111;font-weight:800}</style>`);
const fab=el('button',{id:'devb',type:'button',textContent:'🔨 devTool','aria-label':'Developer tool'}),pane=el('div',{id:'devp',hidden:true});document.body.append(fab,pane);
const open_=()=>auth&&Date.now()<S.until&&S.build===build;
// a new deploy changes build.txt (written by render.yaml) or the code itself; either one asks for the password again
const ready=Promise.all(['build.txt','index.html','dev.js','game.js','animation.js','config.js','roster.js'].map(u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.text():'').catch(()=>''))).then(t=>{build=''+fnv(t.join('|'));auth=Date.now()<S.until&&S.build===build;if(auth)setCourt(profile.court)});
function loginForm(){const input=el('input',{type:'password',placeholder:'Password',autocapitalize:'none','aria-label':'Developer password'}),msg=el('span'),go=()=>ready.then(()=>{if(fnv(input.value.trim())!=HASH){msg.textContent='Wrong password';return}auth=true;S.until=Date.now()+18e5;S.build=build;save();setCourt(profile.court);draw()});
 input.onkeydown=e=>{if(e.key=='Enter')go()};pane.dataset.w='login';pane.replaceChildren(el('div',{},input,el('button',{type:'button',textContent:'Enter',onclick:go}),el('button',{type:'button',textContent:'Close',onclick:()=>pane.hidden=true}),msg))}
addEventListener('keydown',e=>{if(e.code=='Backquote'){pane.hidden=!pane.hidden;draw()}});
fab.onclick=()=>{pane.hidden=!pane.hidden;draw()};
const where=()=>$('sel')&&!$('sel').hidden?'select':ui.screen;
const btn=(t,fn,sel)=>el('button',{type:'button',textContent:t,className:sel?'on':'',onclick:()=>{fn();save();draw()}});
const sec=(t,...k)=>[el('h4',{textContent:t}),el('div',{},...k)];
const tog=(k,t)=>btn(t,()=>S.t[k]=!S.t[k],S.t[k]);
const pick=(t,entries,cur,fn)=>{const s=el('select',{'aria-label':t,onchange:()=>{fn(s.value);save();draw()}},...entries.map(([v,n])=>el('option',{value:v,textContent:n})));s.value=cur;return el('label',{},t+' ',s)};
const range=(t,lo,hi,step,v,fn)=>el('label',{},t+' ',el('input',{type:'range',min:lo,max:hi,step,value:v,oninput:e=>{fn(+e.target.value);save()}}));
const hex=a=>'#'+a.map(v=>Math.round(min(1,v)*255).toString(16).padStart(2,'0')).join(''),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// Colour control that stays open while you drag: square, hue / saturation / brightness sliders and hex
let openColor='';
const hsv2hex=(h,s,v)=>{const f=n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*max(0,min(k,4-k,1)))).toString(16).padStart(2,'0')};return'#'+f(5)+f(3)+f(1)};
const hex2hsv=x=>{const[r,g,b]=rgb(x),v=max(r,g,b),d=v-min(r,g,b);let h=!d?0:v==r?((g-b)/d)%6:v==g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,v?d/v:0,v]};
function picker(key,label,value,set){let[h,s,v]=hex2hsv(value),wait=0,cur=value;
 const chip=el('span'),dot=el('i'),pad=el('div'),code=el('input',{type:'text',maxLength:7,spellcheck:false});
 chip.style.cssText='display:inline-block;width:22px;height:22px;border-radius:5px;border:1px solid #fff8;vertical-align:middle;margin-right:8px';
 pad.style.cssText='position:relative;height:150px;border-radius:8px;touch-action:none;margin:6px 0';dot.style.cssText='position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 3px #000;pointer-events:none';pad.append(dot);
 const paint=typed=>{cur=hsv2hex(h,s,v);chip.style.background=cur;if(!typed)code.value=cur;pad.style.background=`linear-gradient(transparent,#000),linear-gradient(90deg,#fff,transparent),hsl(${h} 100% 50%)`;dot.style.left=s*100+'%';dot.style.top=(1-v)*100+'%'};
 const send=typed=>{paint(typed);wait||=setTimeout(()=>{wait=0;set(cur)},60)};
 const bars=[['Hue',360,()=>h,x=>h=x],['Saturation',100,()=>s*100,x=>s=x/100],['Brightness',100,()=>v*100,x=>v=x/100]].map(([name,hi,get,put])=>{const i=el('input',{type:'range',min:0,max:hi,value:get()});i.style.width='100%';i.oninput=()=>{put(+i.value);send()};return{i,get,row:el('label',{},name,i)}});
 const drag=e=>{const r=pad.getBoundingClientRect();s=clamp((e.clientX-r.left)/r.width,0,1);v=1-clamp((e.clientY-r.top)/r.height,0,1);bars.forEach(b=>b.i.value=b.get());send()};
 pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);drag(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))drag(e)};
 code.oninput=()=>{const x=code.value.trim().replace(/^#?/,'#');if(/^#[0-9a-f]{6}$/i.test(x)){[h,s,v]=hex2hsv(x);bars.forEach(b=>b.i.value=b.get());send(true)}};
 paint();return el('details',{open:openColor==key,ontoggle:e=>{if(e.target.open)openColor=key;else if(openColor==key)openColor=''}},el('summary',{},chip,label),pad,...bars.map(b=>b.row),el('label',{},'Hex ',code))}
function courtSec(){const id=profile.court,o=S.court[id]||{},c={...DATA.courts[id],...o},set=v=>{S.court[id]={...S.court[id],...v};save();setCourt(id)};
 const col=(t,k)=>picker('court-'+k,t,hex(c[k]),x=>set({[k]:rgb(x)}));
 const sky=(t,sun,sunColor,night,exposure)=>btn(t,()=>{set({sun,sunColor,night,exposure});window.sendWorld?.({Sunset:'sunset',Night:'night'}[t]||'clear')});
 return[...sec('Court',pick('Park',Object.entries(DATA.courts).map(([i,v])=>[i,v.name]),id,v=>{profile.court=v;setCourt(v);saveProfile()}),col('Floor','floorA'),col('Floor 2','floorB'),col('Lines and paint','paint'),
   pick('Floor design',[0,1,2,3].map(n=>[n,'Style '+n]),c.floorType,v=>set({floorType:+v})),pick('Scenery',[['','City'],['alps','Alps'],['halong','Ha Long Bay'],['iceland','Iceland']],c.pano||'',v=>set({pano:v||undefined})),btn('Reset court',()=>{delete S.court[id];setCourt(id)})),
  ...sec('Sky and weather',sky('Day',[-.35,.75,-.4],[1,.93,.82],0,1),sky('Sunset',[-.85,.2,.3],[1,.52,.28],0,1),sky('Night',[.3,.55,.6],[.22,.3,.52],1,1),sky('Overcast',[0,1,0],[.45,.48,.52],0,.85),
   range('Brightness',.4,1.8,.05,c.exposure,v=>set({exposure:v})),...['none','rain','snow','fog'].map(w=>btn(w=='none'?'Clear':w[0].toUpperCase()+w.slice(1),()=>S.weather=w,S.weather==w)))]}
function playerSec(){const c=me.character,an=me.profile.animations,T=DATA.anims,names=t=>Object.entries(t).map(([i,v])=>[i,v.name]);
 if(cpu)return sec('Player',el('span',{textContent:'Edit your player when you have the ball.'}));
 const ready=()=>{if(c.loaded!=c.model)usePlayer(c.model)},keep=()=>{keepPlayer();saveProfile()},set=(k,v)=>{ready();an[k]=v;keep()},body=(t,k)=>range(t,DATA.body[k][0],DATA.body[k][1],k=='shoulder'?.01:1,me.profile.body[k],v=>{ready();me.profile.body[k]=v;c.build(me.profile);keep()});
 return sec('Player: '+CHARS[c.model],pick('Model',Object.entries(CHARS),c.model,v=>{setPick(v);usePlayer(v);header()}),pick('Look',[['','Saved'],...[0,1,2,3,4,5,6].map(i=>[i,i+1])],c.devLook??'',v=>c.devLook=v===''?null:+v),
  body('Height','heightCm'),body('Weight','weightKg'),body('Wingspan','wingspanCm'),body('Shoulders','shoulder'),
  pick('Dribble',names(T.dribbleStyle),an.dribbleStyle,v=>set('dribbleStyle',v)),pick('Jumper',names(T.jumpBase),an.jumpBase,v=>set('jumpBase',v)),pick('Celebration',names(T.celebration),an.celebration,v=>{set('celebration',v);if(game.mode=='menu')setPreview('celebrate');else if(v!='auto'&&v!='none')game.celebrate={kind:v,t:0}}),...[window.parkMoveGroup?.(group,chips)].filter(Boolean))}
// put a level version on the player display
function view(id,i){if(cpu&&game.mode!='menu')return;usePlayer(id);me.character.previewLook=null;me.character.devLook=i;header()}
function draw(){if(pane.hidden)return;if(!open_())return loginForm();
 const P=window.GHH.picked;if(P){delete window.GHH.picked;S.ed=P.id;S.lv=P.i;S.open='model';save();setTimeout(()=>pane.querySelector('details[open]')?.scrollIntoView({block:'start'}),0)}
 const w=where(),top=pane.scrollTop;
 const master=sec('Developer mode',btn(S.on?'On':'Off',()=>{S.on=!S.on;c2();setCourt(profile.court)},S.on),btn('Close',()=>pane.hidden=true),btn('Log out',()=>{auth=false;S.until=0;pane.hidden=true;c2();setCourt(profile.court)}));
 const unlock=sec('Unlocks',tog('unlockAll','Unlock every level and model look'));
 const match=sec('Match',tog('green','Always green'),tog('freezeCpu','Freeze CPU'),tog('noShoot','CPU never shoots'),tog('freezeClock','Freeze shot clock'),
  btn('+2 me',()=>game.score+=2),btn('+2 CPU',()=>game.oppScore+=2),btn('Zero score',()=>game.score=game.oppScore=0),btn('Win now',()=>{if(game.mode!='menu'&&!game.over)endGame(true,'Dev win')}),btn('Lose now',()=>{if(game.mode!='menu'&&!game.over)endGame(false,'Dev loss')}),
  range('Game speed',.25,2,.05,S.speed,v=>S.speed=v),range('Camera distance',.5,2,.05,S.zoom,v=>S.zoom=v),range('Camera height',-2,4,.1,S.height,v=>S.height=v),btn('Reset camera',()=>{S.zoom=1;S.height=0}));
 const music=el('div',{}),fill=()=>music.replaceChildren(...(window.MUSIC?window.MUSIC.controls(fill):[]));fill();
 const misc=sec('General',tog('vc','Endless VC'),tog('noTags','Hide name banners'),btn('Home',goHome));
 const G=window.GHH,m=G.mods||{names:{},looks:{},players:{},tiles:{},rep:{},lvNames:{}},id=S.ed||'ch01',lv=S.lv||0,D0=DATA.models[id],T=DATA.anims;
 const text=(t,v,fn)=>el('label',{},t+' ',el('input',{type:'text',value:v,maxLength:40,onchange:e=>{fn(e.target.value.trim()||undefined);draw()}}));
 const num=(t,v,fn)=>el('label',{},t+' ',el('input',{type:'number',value:v,min:0,max:9999,style:'width:72px',onchange:e=>{fn(max(0,Math.round(+e.target.value)||0));draw()}}));
 const color=k=>{const cur=G.looks(id)[lv];return el('div',{},picker(id+lv+k,k,cur[k]||'#808080',x=>{if(me.character.model!=id||me.character.devLook!=lv)view(id,lv);G.edit('looks',id,{[lv]:{...G.looks(id)[lv],[k]:x}})}),btn('Reset '+k,()=>{const l={...G.looks(id)[lv]};delete l[k];G.edit('looks',id,{[lv]:l})}))};
 const dflt=(t,k,table)=>pick(t,Object.entries(table).map(([i,v])=>[i,v.name]),D0.anim[k],v=>{G.edit('players',id,{anim:{...D0.anim,[k]:v}});reset()});
 const size=(t,k)=>num(t,D0.body[k],v=>{const[lo,hi]=DATA.body[k];G.edit('players',id,{body:{...D0.body,[k]:clamp(v,lo,hi)}});reset()});
 const reset=()=>{const s=G.store[id];delete s.body;delete s.animations;G.persist();if(me.character.model==id&&!cpu)usePlayer(id)};
 const fold=(t,k,...kids)=>[el('details',{open:S.open==k},el('summary',{textContent:t,onclick:e=>{e.preventDefault();S.open=S.open==k?'':k;save();draw()}}),el('div',{},...kids))];
 const editor=[...fold('Edit models and levels','model',pick('Model',Object.entries(CHARS),id,v=>{S.ed=v;view(v,lv)}),text('Name',CHARS[id],v=>G.edit('names',id,v)),
  pick('Level',G.LV.map((l,i)=>[i,G.lvName(id,i)]),lv,v=>{S.lv=+v;view(id,+v)}),text('Level name',G.lvName(id,lv),v=>G.edit('lvNames',id,{[lv]:v||''})),num('REP needed (all models)',G.LV[lv][1],v=>G.edit('rep',lv,v)),
  ...['skin','shirt','pants','shoes','hair'].map(color),btn('Show on court',()=>{if(!cpu){usePlayer(id);me.character.devLook=lv}}),
  num('My REP with this model',G.store[id].rep||0,v=>{G.store[id].rep=v;G.persist();header()})),
  ...fold('Edit size and moves','moves',el('b',{textContent:CHARS[id]}),size('Height cm','heightCm'),size('Weight kg','weightKg'),size('Wingspan cm','wingspanCm'),dflt('Dribble','dribbleStyle',T.dribbleStyle),dflt('Jumper','jumpBase',T.jumpBase),dflt('Release 1','release1',T.release),dflt('Release 2','release2',T.release),dflt('Size-up','sizeUp',T.sizeUp),dflt('Celebration','celebration',T.celebration),dflt('Dunk','dunk',T.dunk)),
  ...fold('Edit main menu','menu',...[...$('carousel').children].flatMap((t,i)=>[text('Title',t.querySelector('b').textContent,v=>G.edit('tiles',i,{title:v||''})),text('Subtitle',t.querySelector('span').textContent,v=>G.edit('tiles',i,{sub:v||''})),btn(t.hidden?'Show tile':'Hide tile',()=>G.edit('tiles',i,{hidden:!t.hidden}))])),
  ...fold('Save edits for everyone','save',el('span',{textContent:'Edits stay on this phone until you upload mods.json to GitHub.'}),
   btn('Download mods.json',()=>el('a',{href:URL.createObjectURL(new Blob([G.exportMods()],{type:'application/json'})),download:'mods.json'}).click()),
   btn('Import',()=>{const t=prompt('Paste mods.json');if(t)try{G.importMods(t)}catch{alert('That file text is not valid')}}),btn('Erase my edits',()=>{if(confirm('Erase all edits on this phone?'))G.resetMods()}))];
 editor.push(...fold('Soundtrack songs','music',...window.MUSIC.controls(draw)));
 const parts=w=='play'?[match,courtSec(),playerSec(),unlock]:w=='courts'?[courtSec(),playerSec(),unlock]:w=='select'?[unlock,playerSec(),courtSec()]:[unlock,playerSec(),courtSec(),match];
 pane.replaceChildren(...[master,...(S.on?[...parts,editor,sec('Sound system (everyone)',music),misc]:[])].flat());pane.scrollTop=top;pane.dataset.w=w}
function c2(){me.character.devLook=rival.character.devLook=null}
setInterval(()=>{if(!pane.hidden&&(window.GHH.picked&&open_()||pane.dataset.w!=(open_()?where():'login')))draw()},400);
})();

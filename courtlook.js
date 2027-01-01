'use strict';
// My Court look editor (owner only). Done saves it on the server, and every player gets the new look.
(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let seen='',draft=null;
function apply(look){window.courtLook=look||{};const L=window.lodge;if(!L)return;if(look&&Number.isInteger(look.layout))L.idx=look.layout;L.built=-1}
function take(look){const s=JSON.stringify(look);if(!look||s==seen)return;seen=s;put('ghh-mclook',s);if(!draft)apply(look)}
try{const saved=JSON.parse(get('ghh-mclook'));if(saved){seen=JSON.stringify(saved);apply(saved)}}catch{}
const server=window.onServer;window.onServer=d=>{server?.(d);if(d.t=='state')take(d.mclook)};
const css=document.createElement('style');css.textContent=`#lookbtn{position:fixed;z-index:48;left:8px;top:calc(45% + 54px);width:44px;height:44px;border-radius:12px;border:1px solid #c084fc;background:#150f28e6;font-size:20px}
#look{position:fixed;z-index:2147483060;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);max-width:440px;margin:0 auto;max-height:44vh;overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px;border-radius:16px;border:2px solid #c084fc;background:#100c1ef2;color:#fff;font:700 12px system-ui}
#look label{display:flex;flex-direction:column;gap:4px}#look select,#look input{min-height:36px;width:100%;box-sizing:border-box;border-radius:8px;border:1px solid #fff4;background:#000a;color:#fff;font:600 16px system-ui}
#look b{grid-column:1/-1;font-size:14px}#look button{min-height:42px;border:0;border-radius:10px;font:800 14px system-ui;color:#fff;background:#39404f}#look button.done{background:#21a453}#lookbtn[hidden],#look[hidden]{display:none}`;document.head.append(css);
const panel=el('div',{id:'look',hidden:true}),open=el('button',{id:'lookbtn',type:'button',textContent:'🎨',hidden:true});open.setAttribute('aria-label','Edit My Court look');document.body.append(open,panel);
const set=(k,v)=>{draft={...draft,[k]:v};apply(draft)};
const pick=(title,key,list)=>{const s=el('select',{onchange:()=>set(key,key=='layout'?+s.value:s.value)},...list.map(([v,t])=>el('option',{value:v,textContent:t})));s.value=draft[key]??list[0][0];return el('label',{},title,s)};
const color=(title,key,start)=>el('label',{},title,el('input',{type:'color',value:draft[key]||start,oninput:e=>set(key,e.target.value)}));
function draw(){const logo=el('input',{value:draft.logo||'',maxLength:14,placeholder:'MYCOURT',onchange:()=>set('logo',logo.value)});
 panel.replaceChildren(el('b',{textContent:'My Court look (everyone sees this)'}),
  pick('Room','layout',[[0,'Cosmic Arena'],[1,'Grocery Store'],[2,'Penthouse Loft']]),
  pick('Floor style','pattern',[['','Default'],['wood','Wood'],['tile','Tiles'],['solid','Solid']]),
  color('Floor color','floor','#b9833f'),color('Paint color','paint','#1a2470'),color('Line color','lines','#ffffff'),color('Wall color','walls','#262626'),
  pick('Sky (Arena only)','sky',[['','Space'],['beach','Beach'],['sunset','Sunset'],['teal','Teal']]),
  pick('Lighting','light',[['','Default'],['bright','Bright'],['warm','Warm'],['cool','Cool'],['neon','Neon'],['dim','Dim']]),
  el('label',{},'Wall logo',logo),
  el('button',{type:'button',textContent:'Reset to default',onclick:()=>{draft={layout:draft.layout};apply(draft);draw()}}),
  el('button',{type:'button',textContent:'Cancel',onclick:cancel}),
  el('button',{type:'button',className:'done',textContent:'Done (go live)',onclick:done}))}
const court=()=>document.body.classList.contains('mycourt')&&game.mode!='menu';
function cancel(){let saved=null;try{saved=JSON.parse(seen)}catch{}draft=null;panel.hidden=true;apply(saved||{layout:window.lodge.idx})}
function done(){const key=get('ghh-admin');if(!key)return flash('Log in with your admin key in MOD first');
 if(!window.net?.ready())return flash('No connection to the server, not saved yet');
 const look={...draft,layout:draft.layout??window.lodge.idx},want=JSON.stringify(look);window.net.send({t:'admin',key,cmd:'mclook',look});draft=null;panel.hidden=true;apply(look);flash('Saving…');
 setTimeout(()=>{let s={};try{s=JSON.parse(seen)||{}}catch{}const ok=s.layout===look.layout&&['pattern','floor','paint','lines','walls','sky','light'].every(k=>(s[k]||'')===(look[k]||''));
  flash(ok?'Saved and live for everyone':'The server did not save it. Is the new server.js deployed?')},1500)}
open.onclick=()=>{if(!panel.hidden)return cancel();let saved={};try{saved=JSON.parse(seen)||{}}catch{}draft={...saved,layout:window.lodge.idx};draw();panel.hidden=false};
setInterval(()=>{open.hidden=!(court()&&get('ghh-admin'));if(!court()&&!panel.hidden)cancel()},300);
})();

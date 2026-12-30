'use strict';
// Accounts: one username everywhere, progress saved automatically, log in again after a cleared browser.
(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const SKIP=/^ghh-(admin|ban|live|cfg|uid|owner|pin|pinpos|props|code|acct)$/,MINE=k=>/^ghh[.-]/.test(k)&&!SKIP.test(k);
let acct=null;try{acct=JSON.parse(get('ghh-acct'))}catch{}
const collect=()=>{const o={};try{for(const k of Object.keys(localStorage))if(MINE(k))o[k]=get(k)}catch{}return o};
const ask=(op,o)=>window.net?.ready()?(window.net.send({t:'acct',op,...o}),true):false;
// write the username everywhere the game reads a name, then restart so every screen shows it
function become(name,token,data){clearTimeout(saveTimer);
 if(data&&Object.keys(data).length){for(const k of Object.keys(localStorage))if(MINE(k))localStorage.removeItem(k);for(const[k,v]of Object.entries(data))if(MINE(k))put(k,v)}
 else put('ghh.profile.v1',JSON.stringify(profile));
 const edit=(k,fn)=>{let o={};try{o=JSON.parse(get(k))||{}}catch{}fn(o);put(k,JSON.stringify(o))};
 edit('ghh.profile.v1',o=>o.name=name.toUpperCase());edit('ghh-chars',o=>o.custom={...o.custom,display:name});
 put('ghh-tag',name);put('ghh-named','1');put('ghh-acct',JSON.stringify({name,token}));location.reload()}
document.head.appendChild(document.createElement('style')).textContent=`
#acct{position:fixed;inset:0;z-index:2147483002;display:flex;overflow:auto;padding:20px;background:radial-gradient(circle at 50% 18%,#ff7a2f66,transparent 55%),linear-gradient(#1b1430f2,#0b0818fa);font-family:'Big Shoulders Display',Impact,sans-serif;color:#fff4e0}
#acct form{margin:auto;width:min(360px,100%);box-sizing:border-box;padding:26px 22px;border-radius:24px;border:2px solid #ff7a2f;background:#1b1430;box-shadow:0 0 40px #ff7a2f55,0 20px 50px #000a;display:flex;flex-direction:column;gap:12px;text-align:center}
#acct .ball{width:74px;height:74px;margin:0 auto;border-radius:50%;border:3px solid #2a1208;background:linear-gradient(90deg,transparent 47%,#2a1208 47% 53%,transparent 53%),linear-gradient(transparent 47%,#2a1208 47% 53%,transparent 53%),radial-gradient(circle at 35% 30%,#ffb06a,#d8581a 70%)}
#acct h1{margin:0;font-size:42px;font-weight:900;font-style:italic;letter-spacing:1px}#acct h1 b{color:#ff4a3d}#acct p{margin:0;font-size:18px;opacity:.85}
#acct label{text-align:left;font-size:15px;letter-spacing:2px;color:#ffb06a}
#acct input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:13px 14px;border-radius:12px;border:2px solid #fff3;background:#0d0a1c;color:#fff;font:700 18px system-ui;user-select:text;-webkit-user-select:text}
#acct input:focus{outline:0;border-color:#ff7a2f}
#acct button{font:900 24px 'Big Shoulders Display',Impact,sans-serif;padding:13px;border-radius:14px;border:0;background:linear-gradient(135deg,#ff9a3d,#e0481a);color:#fff;text-transform:uppercase}
#acct button.alt{background:none;font-size:17px;padding:6px;color:#fff4e0;text-decoration:underline;text-transform:none}
#acct .err{color:#ff8a7a;min-height:20px;font-size:17px}`;
const el_=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
let box=null,err=null,skipped=false,waiting=0;
const field=(label,o)=>{const i=el_('input',{required:true,autocapitalize:'off',spellcheck:false,...o});return[el_('label',{},label,i),i]};
const close=()=>{box?.remove();box=null};
// mode: 'signup', 'login' or 'rename'
function show_(mode){close();const ren=mode=='rename',log=mode=='login';
 const[uL,u]=field(ren?'NEW USERNAME':'USERNAME',{name:'username',autocomplete:'username',minLength:3,maxLength:12,value:ren?acct.name:log?'':get('ghh-tag')||''});
 const[pL,pw]=field('PASSWORD',{name:'password',type:'password',autocomplete:log?'current-password':'new-password',minLength:4,maxLength:64});
 err=el_('div',{className:'err'});
 const alt=(t,f)=>el_('button',{type:'button',className:'alt',textContent:t,onclick:f});
 const form=el_('form',{onsubmit:e=>{e.preventDefault();err.textContent='';
   const sent=ren?ask('rename',{name:acct.name,token:acct.token,next:u.value}):ask(mode,{name:u.value,pass:pw.value});
   if(!sent){err.textContent='Can’t reach the server yet.';if(!ren&&!form.querySelector('.skip')){const s=alt('Play without saving',()=>{skipped=true;close()});s.classList.add('skip');form.append(s)}}else err.textContent='One moment…'}},
  el_('div',{className:'ball'}),el_('h1',{},el_('b',{textContent:'GH '}),'HOOPS'),
  el_('p',{textContent:ren?'Change your username':log?'Welcome back. Log in to get your player.':'What’s your name? Make your player.'}),
  uL,...(ren?[]:[pL]),err,el_('button',{type:'submit',textContent:ren?'Save name':log?'Log in':'Create player'}),
  ren?alt('Cancel',close):alt(log?'New here? Create a player':'I already have a player',()=>show_(log?'signup':'login')));
 box=el_('div',{id:'acct'},form);for(const n of['keydown','keyup','pointerdown','touchstart'])box.addEventListener(n,e=>e.stopPropagation());document.body.append(box)}
window.nameGate=()=>show_(acct?'rename':'signup');
// automatic saving
let last='',pending='',checked=false;
window.onSaved=d=>{
 if(d.op=='save'){if(d.ok)last=pending}else if(d.op=='check'){if(d.ok)checked=true}
 if(d.auth){acct=null;try{localStorage.removeItem('ghh-acct')}catch{}return show_('login')}
 if(!['signup','login','rename'].includes(d.op))return;
 if(!d.ok){if(err)err.textContent=d.err;return}
 become(d.name,d.op=='rename'?acct.token:d.token,d.data)};
setInterval(()=>{if(!acct||!window.net?.ready())return;const who={name:acct.name,token:acct.token};
 if(!checked)return void(Date.now()-waiting>5000&&(waiting=Date.now(),ask('check',who)));
 const data=collect(),s=JSON.stringify(data);if(s!=last){pending=s;ask('save',{...who,data})}},3000);
if(!acct&&!skipped)show_('signup');
})();

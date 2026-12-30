'use strict';
// My save: the player's look, moves, VC and settings are copied to the server. A private code brings them back.
(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const SKIP=/^ghh-(admin|ban|live|cfg|uid|owner|pin|pinpos|props|code)$/,A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let code=get('ghh-code');if(!code){code=[...crypto.getRandomValues(new Uint8Array(16))].map(n=>A[n%32]).join('');put('ghh-code',code)}
const collect=()=>{const o={};try{for(const k of Object.keys(localStorage))if(/^ghh[.-]/.test(k)&&!SKIP.test(k))o[k]=get(k)}catch{}return o};
let last='',pending='',wanted='';
const upload=()=>{const data=collect(),s=JSON.stringify(data);if(wanted||s==last||!data['ghh.profile.v1']||!window.net?.ready())return;pending=s;window.net.send({t:'save',code,data})};
setInterval(upload,10000);
window.onSaved=d=>{if(d.cmd=='save'){if(d.ok)last=pending;return}
 if(d.code!=wanted)return;wanted='';if(!d.ok||!d.data)return alert(d.ok?'No save found for that code.':'Could not reach your save. Try again.');
 clearTimeout(saveTimer);for(const[k,v]of Object.entries(d.data))if(!SKIP.test(k))put(k,v);put('ghh-code',d.code);location.reload()};
const b=document.body.appendChild(Object.assign(document.createElement('button'),{type:'button',id:'mysave',textContent:'💾 My save'}));
b.style.cssText='position:fixed;z-index:60;left:8px;top:calc(env(safe-area-inset-top,0px) + 52px);padding:8px 10px;border-radius:10px;border:0;background:#000b;color:#fff';
b.onclick=()=>{upload();const typed=prompt('Your save code is below. Copy it somewhere safe and keep it private.\nTo load a save, replace it with that code and press OK.',code);
 const c=(typed||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(!c||c==code)return;
 if(c.length!=16)return alert('A save code has 16 characters.');
 if(!window.net?.ready())return alert('Not connected to the server.');
 if(confirm('Replace the player on this device with that save?')){wanted=c;window.net.send({t:'load',code:c})}};
setInterval(()=>{b.hidden=game.mode!='menu'},300);
})();

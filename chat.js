'use strict';
// Chat for My Park and My Court: a button, a text box, and bubbles over players' heads.
(()=>{
const css=document.createElement('style');css.textContent=`#chatbtn{position:fixed;z-index:48;left:8px;top:calc(45% - 54px);width:44px;height:44px;border-radius:12px;border:1px solid #fff6;background:#000b;font-size:20px;color:#fff}
#chatbox{position:fixed;z-index:2147483050;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 110px);display:flex;gap:6px;max-width:460px;margin:0 auto}
#chatbox input{flex:1;min-width:0;border:2px solid #fff8;border-radius:12px;background:#000d;color:#fff;font:600 16px system-ui;padding:10px 12px}
#chatbox button{border:0;border-radius:12px;background:#2f6bff;color:#fff;font:800 14px system-ui;padding:0 14px}#chatbox button.x{background:#444}#chatbox[hidden],#chatbtn[hidden]{display:none}
.bubble{position:fixed;left:0;top:0;z-index:24;pointer-events:none;width:max-content;max-width:190px;transform:translate(-50%,-100%);background:#fff;color:#111;border-radius:14px;padding:6px 11px;font:600 13px/1.25 system-ui;text-align:center;overflow-wrap:anywhere;box-shadow:0 2px 8px #0008}
.bubble::after{content:'';position:absolute;left:50%;bottom:-7px;translate:-50%;border:7px solid transparent;border-bottom:0;border-top-color:#fff}.bubble[hidden]{display:none}`;document.head.append(css);
const said=new Map(); // player id -> their bubble; 'me' is you
const btn=el('button',{id:'chatbtn',type:'button',textContent:'💬',hidden:true});btn.setAttribute('aria-label','Chat');
const input=el('input',{placeholder:'Say something…',maxLength:80,enterKeyHint:'send',autocomplete:'off'});
const box=el('form',{id:'chatbox',hidden:true},input,el('button',{type:'submit',textContent:'Send'}),el('button',{type:'button',className:'x',textContent:'✕',onclick:()=>shut()}));
const shut=()=>{box.hidden=true;input.blur()};
btn.onclick=()=>{box.hidden=!box.hidden;if(!box.hidden){input.value='';input.focus()}else input.blur()};
box.onsubmit=e=>{e.preventDefault();const text=input.value.trim();shut();if(!text)return;
 if(window.net?.ready())window.net.send({t:'chat',text});else{bubble('me',text);flash('Not connected: only you can see that')}};
// typing must not move your player or press game buttons
for(const n of['keydown','keyup','keypress'])input.addEventListener(n,e=>e.stopPropagation());
document.body.append(btn,box);
function bubble(id,text){let b=said.get(id);if(!b){b={e:el('div',{className:'bubble',hidden:true})};said.set(id,b);document.body.append(b.e)}
 b.e.textContent=text;b.until=performance.now()+Math.min(9000,4000+text.length*70)}
window.onChat=d=>bubble(d.you?'me':d.id,d.text);
window.chatPlace=(id,c,x,z)=>{const b=said.get(id);if(!b)return;const p=c.project([x,2.35,z]);b.seen=performance.now();b.e.hidden=!p;
 if(p){b.e.style.left=Math.max(70,Math.min(innerWidth-70,p[0]))+'px';b.e.style.top=Math.max(90,p[1])+'px'}};
const here=()=>game.mode!='menu'&&(document.body.classList.contains('mycourt')||document.body.classList.contains('inpark')||game.mode=='mypark');
const world=drawWorld;drawWorld=(c,s)=>{world(c,s);window.chatPlace('me',c,me.x,me.z)};
setInterval(()=>{const on=here()&&!document.body.classList.contains('repopen');btn.hidden=!on;if(!on&&!box.hidden)shut();const now=performance.now();
 for(const[id,b]of said)if(now>b.until||!here()){b.e.remove();said.delete(id)}else if(now-(b.seen||0)>300)b.e.hidden=true},200);
})();

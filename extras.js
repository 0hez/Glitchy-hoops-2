'use strict';
// Posed previews, locked-look preview, select-screen looks, vertical menu, and saved edits (mods.json).
(()=>{
const G=window.GHH,MK='ghh-mods',PARTS=['skin','shirt','pants','shoes','hair'],user=me.character,rivalC=rival.character;
// ---------- edits made in the dev tool
let local={};try{local=JSON.parse(localStorage.getItem(MK))||{}}catch{}
let shipped={};const tiles=[...$('carousel').children],tileText=tiles.map(t=>[t.querySelector('b').textContent,t.querySelector('span').textContent]),names={...CHARS};
const merged=()=>{const o={};for(const k of['names','looks','lvNames','rep','players','tiles']){o[k]={...shipped[k]};for(const i in local[k]){const v=local[k][i];o[k][i]=v&&typeof v=='object'&&!Array.isArray(v)?{...o[k][i],...v}:v}}return o};
function applyMods(){const m=merged();G.mods=m;for(const id in CHARS)CHARS[id]=m.names[id]||names[id];G.customName?.();
 G.LV.forEach((l,i)=>{if(m.rep[i]!=null)l[1]=m.rep[i]});
 for(const id in m.players){const p=m.players[id];Object.assign(DATA.models[id].body,p.body);Object.assign(DATA.models[id].anim,p.anim)}
 tiles.forEach((t,i)=>{const e=m.tiles[i]||{};t.querySelector('b').textContent=e.title||tileText[i][0];t.querySelector('span').textContent=e.sub||tileText[i][1];t.hidden=!!e.hidden});
 PANELS.looks.tabs=Object.fromEntries(Object.keys(CHARS).filter(i=>i!='custom').map(i=>[CHARS[i],['hero','dribble']]))}
G.edit=(k,i,v)=>{const o=local[k]||(local[k]={});if(v===undefined)delete o[i];else o[i]=v&&typeof v=='object'&&!Array.isArray(v)?{...o[i],...v}:v;try{localStorage.setItem(MK,JSON.stringify(local))}catch{}applyMods();cache.clear();header()};
G.exportMods=()=>JSON.stringify(merged(),null,1);
G.importMods=t=>{local=JSON.parse(t);localStorage.setItem(MK,t);applyMods();cache.clear()};
G.resetMods=()=>{localStorage.removeItem(MK);location.reload()};
fetch('mods.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(j=>{shipped=j;applyMods()}).catch(()=>{});
// ---------- posed thumbnails (arms down), drawn by the game's own renderer
const W=200,H=320,cache=new Map(),dolls={},queue=[];let fbo=null,busy=false;
function target(){fbo=gl.createFramebuffer();const t=gl.createTexture(),d=gl.createRenderbuffer();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0)}
function shot(id,look){let c=dolls[id];if(!c){c=dolls[id]=createCharacter();c.model=id;skinModel(c)}
 const body=DATA.models[id].body,raw=id=='custom'?{...profile,body:G.store.custom?.body||body}:{body},key=JSON.stringify(raw);if(c.key!==key){c.key=key;c.build(sanitize(raw))}
 const D=c.dims,k=D.k,a={x:0,z:0,yaw:0},feet=createFeet(0,0);for(const f of feet){f.p=toWorld(a,[f.s*.17*k,D.ankle,0]);f.pitch=0}
 const J=solveSkeleton(D,toRigPose(a,relaxedPose(k,0,0),0,0,feet)),view=makeCamera([0,1.05*k,4.2],[0,1.02*k,0],1.14*k/4.2,W/H,[0,0]);
 const keep=[[...sun],[...sunColor],night];sun.splice(0,3,...norm([.3,.7,.65]));sunColor.splice(0,3,1,.95,.9);night=0;
 if(!fbo)target();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(.2,.17,.29,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 tintFor=look;c.draw(view,J.bones);const px=new Uint8ClampedArray(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(px.buffer));gl.clearColor(0,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 sun.splice(0,3,...keep[0]);sunColor.splice(0,3,...keep[1]);night=keep[2];
 for(let i=3;i<px.length;i+=4)px[i]=255;const a1=el('canvas',{width:W,height:H}),b=el('canvas',{width:W,height:H});a1.getContext('2d').putImageData(new ImageData(px,W,H),0,0);const x=b.getContext('2d');x.translate(0,H);x.scale(1,-1);x.drawImage(a1,0,0);return b.toDataURL()}
let faceFbo=null;const faces=new Map(),heads={};
window.faceShot=(id,prof)=>{const key=id+JSON.stringify([prof.body,prof.look,prof.face,prof.equipped,prof.colors,prof.fabrics]);if(faces.has(key))return faces.get(key);
 loadModel(id);if(id!='custom'&&!models[id]?.ready)return null;const S=160;let c=heads[id];if(!c){c=heads[id]=createCharacter();c.model=id;skinModel(c)}c.build(sanitize(prof));
 const D=c.dims,k=D.k,a={x:0,z:0,yaw:0},feet=createFeet(0,0);for(const f of feet){f.p=toWorld(a,[f.s*.17*k,D.ankle,0]);f.pitch=0}
 const J=solveSkeleton(D,toRigPose(a,relaxedPose(k,0,0),0,0,feet)),y=J.head[1]-.02,view=makeCamera([0,y,3],[0,y,0],.25*k/3,1,[0,0]);
 const keep=[[...sun],[...sunColor],night,tintFor];sun.splice(0,3,...norm([.3,.6,.75]));sunColor.splice(0,3,1,.95,.9);night=0;tintFor={};
 if(!faceFbo){faceFbo=gl.createFramebuffer();const t=gl.createTexture(),d=gl.createRenderbuffer();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,S,S,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,S,S);gl.bindFramebuffer(gl.FRAMEBUFFER,faceFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,faceFbo);gl.viewport(0,0,S,S);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(.2,.17,.29,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);c.draw(view,J.bones);
 const px=new Uint8ClampedArray(S*S*4);gl.readPixels(0,0,S,S,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(px.buffer));gl.clearColor(0,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 sun.splice(0,3,...keep[0]);sunColor.splice(0,3,...keep[1]);night=keep[2];tintFor=keep[3];for(let i=3;i<px.length;i+=4)px[i]=255;
 const a1=el('canvas',{width:S,height:S}),b=el('canvas',{width:S,height:S});a1.getContext('2d').putImageData(new ImageData(px,S,S),0,0);const x=b.getContext('2d');x.translate(0,S);x.scale(1,-1);x.drawImage(a1,0,0);const url=b.toDataURL();faces.set(key,url);return url};
function pump(){if(busy||!queue.length)return;busy=true;const q=queue.shift();loadModel(q.id);
 const go=n=>{if(q.id!='custom'&&!models[q.id]?.ready&&n<300)return setTimeout(()=>go(n+1),100);
  try{if(q.id=='custom'||models[q.id]?.ready){let u=cache.get(q.key);if(!u){u=shot(q.id,q.look);cache.set(q.key,u)}q.img.src=u}}catch(e){console.error(e)}q.img.style.visibility='';busy=false;setTimeout(pump,0)};go(0)}
const equipped=id=>G.store[id]?.look||0;
function thumbs(){for(const img of document.querySelectorAll('img[src$="_card.png"]')){const id=img.getAttribute('src').replace('_card.png','');if(!CHARS[id])continue;
 const look=G.looks(id)[img.dataset.look??equipped(id)],key=id+JSON.stringify([look,DATA.models[id].body,id=='custom'&&[profile.look,profile.face,profile.equipped,profile.colors,profile.fabrics,G.store.custom?.body]]);
 if(cache.has(key)){img.src=cache.get(key);continue}img.style.visibility='hidden';img.setAttribute('src','');queue.push({img,id,look,key})}pump()}
// ---------- player select: every look of the highlighted model
const sel=$('sel');let seen=null;
const lvName=G.lvName;
function decorate(){const slot=$('sellevels');if(!sel||sel.hidden||!slot||slot.firstChild)return;
 const side=pick.side,mine=side=='p1',id=pick[side];
 if(!id){slot.append(el('div',{className:'cap',textContent:'CPU player and level will be random. Pick one below to choose.'}));return}
 const cur=mine?equipped(id):(rivalC.pickLook||0);if(seen&&(seen.id!=id||seen.side!=side))seen=null;
 const show=seen?seen.look:cur,big=sel.querySelector(`.side.${side} img`),l=G.level(id);
 if(big){big.dataset.look=show;big.setAttribute('src',id+'_card.png')}
 if(id!='custom')slot.append(el('div',{className:'repcard'},el('b',{textContent:`${CHARS[id]} · ${l.name}`}),G.bar(l.frac),el('small',{textContent:l.text})));
 slot.append(G.levelGrid(id,show,(i,open)=>{seen={id,side,look:i};if(open){if(mine){G.store[id].look=i;G.persist()}else rivalC.pickLook=i;user.devLook=rivalC.devLook=null}drawSelect()},cur))}
let due=0;new MutationObserver(()=>{due||=setTimeout(()=>{due=0;decorate();thumbs()},120)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
// ---------- lock beside a locked player on the court
const lock=el('div',{id:'courtlock',textContent:'🔒 Locked',hidden:true});document.body.append(lock);
let view=null;const oCam=makeCamera;makeCamera=(...a)=>view=oCam(...a);
const oRender=render;render=dt=>{oRender(dt);if(ui.screen!='looks'&&ui.screen!='builder')user.previewLook=null;
 const i=user.previewLook,on=(ui.screen=='looks'||ui.screen=='builder')&&i!=null&&!G.unlocked(user.model,i)&&me.J,p=on;lock.hidden=!p;
 if(p){const t=$('panel').getBoundingClientRect().top;lock.style.top=(t>innerHeight*.25?t:innerHeight)-lock.offsetHeight-10+'px'}};
const oGoal=cameraGoal;cameraGoal=()=>{const g=oGoal();if(game.mode=='menu'&&ui.screen=='home'&&innerWidth<innerHeight)g.shift=[0,.42];return g};
document.head.insertAdjacentHTML('beforeend',`<style>#carousel{flex-direction:column;overflow-x:hidden;overflow-y:auto;top:52%;perspective:none;gap:10px;padding:8px 14px;touch-action:pan-y;scroll-snap-type:none;-webkit-overflow-scrolling:touch}#carousel .tile{flex:0 0 auto;width:100%;height:76px;transform:none}#carousel .tile[hidden]{display:none}
@media (orientation:landscape){#carousel{left:auto;top:80px;width:min(44%,360px)}}
#courtlock{position:fixed;z-index:30;left:12px;background:#000c;color:#fff;border:2px solid #ffd23f;border-radius:20px;padding:5px 14px;font:800 16px 'Big Shoulders Display',Impact,sans-serif;pointer-events:none}</style>`);
applyMods();thumbs();
})();

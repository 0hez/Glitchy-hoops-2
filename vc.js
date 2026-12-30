'use strict';
// a tiny spinning 3D VC coin pops up whenever your VC goes up
(()=>{
const css=document.createElement('style');css.textContent=`#vcpop{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 150px);z-index:999;display:flex;align-items:center;gap:6px;pointer-events:none;color:#ffd84a;font:900 15px system-ui;text-shadow:0 1px 3px #000;animation:vcp 1.5s ease-out forwards;perspective:200px}
#vcpop i{width:20px;height:20px;position:relative;transform-style:preserve-3d;animation:vcs .7s linear infinite}
#vcpop i b{position:absolute;inset:0;border-radius:50%;background:#b87a08}#vcpop i b:first-child,#vcpop i b:last-child{background:radial-gradient(circle at 35% 30%,#fff3a8,#f5b820 60%,#b87a08);border:1px solid #8a5a00;box-sizing:border-box;font:900 8px/18px system-ui;text-align:center;color:#6b4500;text-shadow:none;backface-visibility:hidden}
@keyframes vcs{to{transform:rotateY(360deg)}}@keyframes vcp{0%{opacity:0;translate:-50% 10px;scale:.6}15%{opacity:1;translate:-50% 0;scale:1.1}75%{opacity:1;translate:-50% -6px;scale:1}100%{opacity:0;translate:-50% -22px}}`;
document.head.append(css);
const face=z=>{const b=el('b',{textContent:'$'});b.style.transform=z;return b};
const layer=z=>{const b=el('b');b.style.transform=`translateZ(${z}px)`;return b};
let had=profile.vc;
setInterval(()=>{const gain=profile.vc-had;had=profile.vc;if(gain<=0)return;$('vcpop')?.remove();
 const d=el('div',{id:'vcpop'},`+${gain}`,el('i',{},face('translateZ(2px)'),layer(1),layer(0),layer(-1),face('rotateY(180deg) translateZ(2px)')));
 document.body.append(d);setTimeout(()=>d.remove(),1500)},150);
})();

'use strict';
// Name banners under each player's feet, court only. Blank court name shows the player's name.
(()=>{
let name='';try{name=localStorage.getItem('ghh-tag')||''}catch{}
let view=null;const user=me.character;
document.head.insertAdjacentHTML('beforeend',`<style>.tag{position:fixed;left:0;top:0;z-index:20;pointer-events:none;display:flex;align-items:stretch;font:800 13px 'Big Shoulders Display',Impact,sans-serif;color:#fff;letter-spacing:.5px;white-space:nowrap;filter:drop-shadow(0 2px 3px #000a)}.tag[hidden]{display:none}.tag b{background:#ffd23f;color:#111;padding:3px 6px;border-radius:4px 0 0 4px}.tag span{background:linear-gradient(90deg,#10151ff2,#1d2a44e6);padding:3px 10px;border-radius:0 4px 4px 0;border-bottom:2px solid #49a3ff}.tag.cpu span{border-color:#ff4d4d}.tag::after{content:'';position:absolute;left:50%;bottom:100%;margin-left:-5px;border:5px solid transparent;border-bottom-color:#fff}</style>`);
const make=()=>{const d=el('div',{className:'tag',hidden:true},el('b'),el('span'));document.body.append(d);return d},tags=[make(),make()];
const oCam=makeCamera;makeCamera=(...a)=>view=oCam(...a);
const oRender=render;render=dt=>{oRender(dt);const sel=$('sel'),show=game.mode!='menu'&&(!sel||sel.hidden)&&!window.DEV?.on('noTags');
 [me,rival].forEach((a,i)=>{const t=tags[i],mine=a.character===user,p=show&&a.J&&(mine||hasDefender())&&view.project([a.x,0,a.z]);t.hidden=!p;if(!p)return;
  const c=a.character,id=c.model,look=c.devLook??(mine?window.GHH.store[id]?.look:c.pickLook)??0;
  t.classList.toggle('cpu',!mine);t.firstChild.textContent='LV '+window.GHH.LV[look][0];t.lastChild.textContent=(mine&&name.trim())||CHARS[id];
  t.style.transform=`translate(${clamp(p[0]-t.offsetWidth/2,4,innerWidth-t.offsetWidth-4)}px,${min(p[1]+10,innerHeight-t.offsetHeight-4)}px)`})};
const sel=$('sel');if(sel){const addInput=()=>{const slot=$('selname');if(!slot||slot.firstChild)return;slot.append(el('label',{htmlFor:'tagin',textContent:'Court name'}),el('input',{id:'tagin',type:'text',maxLength:14,value:name,placeholder:'Shown under you on the court',oninput:e=>{name=e.target.value;try{localStorage.setItem('ghh-tag',name)}catch{}}}))};
 new MutationObserver(addInput).observe(sel,{childList:true});addInput()}
})();

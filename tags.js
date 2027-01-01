'use strict';
// Name banners under each player's feet, court only. Blank court name shows the player's name.
(()=>{
let name='';try{name=localStorage.getItem('ghh-tag')||''}catch{}
let view=null;const user=me.character;
document.head.insertAdjacentHTML('beforeend',`<style>.tag{position:fixed;left:0;top:0;z-index:20;pointer-events:none;display:flex;gap:3px;font:800 10px/1 'Big Shoulders Display',Impact,sans-serif;color:#fff;white-space:nowrap;opacity:.7;text-shadow:0 1px 2px #000}.tag[hidden]{display:none}.tag b{color:#ffd23f}.tag.cpu span{color:#ffb3b3}</style>`);
const ban=el('div',{className:'cban',hidden:true,style:'position:fixed;left:0;top:0;width:96px;z-index:19;pointer-events:none;translate:-50% 0'});document.body.append(ban);
const make=()=>{const d=el('div',{className:'tag',hidden:true},el('b'),el('span'));document.body.append(d);return d},tags=[make(),make()];
const oCam=makeCamera;makeCamera=(...a)=>view=oCam(...a);
const oRender=render;render=dt=>{oRender(dt);const sel=$('sel'),show=game.mode!='menu'&&(!sel||sel.hidden)&&!window.DEV?.on('noTags');
 ban.hidden=true;[me,rival].forEach((a,i)=>{const t=tags[i],mine=a.character===user,p=show&&a.J&&(mine||(hasDefender()&&window.v1v1?.()))&&view.project([a.x,0,a.z]);t.hidden=!p;if(!p)return;
  const c=a.character,id=c.model,look=c.devLook??(mine?window.GHH.store[id]?.look:c.pickLook)??0;
  if(!mine){t.hidden=true;window.setBan(ban,window.foeName||'Player',1+(window.DIFF?.speed?Math.round((window.DIFF.speed-.9)*10):1));const v=ban.firstElementChild;if(v){v.style.width='100%';v.style.height='auto'}ban.style.left=p[0]+'px';ban.style.top=p[1]+4+'px';ban.hidden=false;return}
  t.classList.toggle('cpu',!mine);t.firstChild.textContent=!mine||id=='custom'?'':'LV'+window.GHH.LV[look][0];t.lastChild.textContent=!mine?'CPU':id=='custom'&&window.GHH.store.custom.display?CHARS[id]:(mine&&name.trim())||CHARS[id];
  const top=Math.min(innerHeight,...[...document.querySelectorAll('#pad button,#dpad button')].map(b=>b.getBoundingClientRect()).filter(r=>r.height).map(r=>r.top));
  t.style.transform=`translate(${clamp(p[0]-t.offsetWidth/2,4,innerWidth-t.offsetWidth-4)}px,${min(p[1]+3,top-t.offsetHeight-3)}px)`})};

})();

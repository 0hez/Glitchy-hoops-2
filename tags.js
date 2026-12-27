'use strict';
// Floating name banners. The player types a name on the select screen; blank shows "YOU".
(()=>{
let name='';try{name=localStorage.getItem('ghh-tag')||''}catch{}
let view=null,num=1;const user=me.character;
document.head.insertAdjacentHTML('beforeend',`<style>.tag{position:fixed;left:0;top:0;z-index:20;pointer-events:none;display:flex;align-items:stretch;font:800 13px 'Big Shoulders Display',Impact,sans-serif;color:#fff;letter-spacing:.5px;white-space:nowrap;filter:drop-shadow(0 2px 3px #000a)}.tag[hidden]{display:none}.tag b{background:#ffd23f;color:#111;padding:3px 6px;border-radius:4px 0 0 4px}.tag span{background:linear-gradient(90deg,#10151ff2,#1d2a44e6);padding:3px 10px;border-radius:0 4px 4px 0;border-bottom:2px solid #49a3ff}.tag.cpu span{border-color:#ff4d4d}.tag::after{content:'';position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:#fff}#tagin{margin:0 auto 8px;width:min(80%,260px);padding:8px;text-align:center;border-radius:6px;border:1px solid #49a3ff;background:#0008;color:#fff;font:inherit;font-size:16px}</style>`);
const make=()=>{const d=el('div',{className:'tag',hidden:true},el('b'),el('span'));document.body.append(d);return d},tags=[make(),make()];
const oCam=makeCamera;makeCamera=(...a)=>view=oCam(...a);
const oStart=startMode;startMode=m=>{num=1+(random()*10|0);oStart(m)};
const oRender=render;render=dt=>{oRender(dt);const sel=$('sel'),show=game.mode!='menu'&&(!sel||sel.hidden)&&!window.DEV?.on('noTags');
 [me,rival].forEach((a,i)=>{const t=tags[i],mine=a.character===user,p=show&&a.J&&(mine||hasDefender())&&view.project(add(a.J.head,[0,.42,0]));t.hidden=!p;if(!p)return;
  t.classList.toggle('cpu',!mine);t.firstChild.textContent=overall(a.profile);t.lastChild.textContent=mine?name.trim()||'YOU':'CPU #'+num;
  t.style.transform=`translate(${p[0]-t.offsetWidth/2}px,${p[1]-t.offsetHeight}px)`})};
const sel=$('sel');if(sel){const addInput=()=>{if($('tagin')||!sel.firstChild)return;sel.querySelector('.grid')?.before(el('input',{id:'tagin',type:'text',maxLength:14,value:name,placeholder:'Your banner name (blank = YOU)','aria-label':'Banner name',oninput:e=>{name=e.target.value;try{localStorage.setItem('ghh-tag',name)}catch{}}}))};
 new MutationObserver(addInput).observe(sel,{childList:true});addInput()}
})();

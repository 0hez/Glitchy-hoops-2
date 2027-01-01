'use strict';
// extra clothing and shoes, 20 faces, body types and a no-repeat randomiser
(()=>{
const C=[['Ember','#c4122f','#15151a','#ffb347'],['Ocean','#1763b6','#f4f4f4','#0b1f3a'],['Forest','#1f6b3a','#d9c9a3','#15151a'],['Royal','#5b2a86','#ffd23f','#f4f4f4'],['Sunset','#ff7a2f','#c2185b','#2a1030'],['Ice','#bfe6ff','#ffffff','#2b4a7a'],['Midnight','#101018','#35f2c8','#f4f4f4'],['Bone','#e8e0d0','#8a5a2b','#15151a'],['Rose','#ff6fa5','#ffffff','#5c1030'],['Volt','#c6ff00','#15151a','#ffffff'],['Smoke','#6d7078','#15151a','#ff3b30'],['Gold','#c9a227','#15151a','#fff3c4'],['Sky','#4fc3f7','#ff7043','#ffffff']];
const add=(slot,n,styles)=>{for(let i=0;i<n;i++){const[base,label]=styles[i%styles.length],[c,a,b,d]=C[i*5%C.length],turn=i/C.length|0;
 DATA.clothing[slot]['x'+slot+i]={name:`${c} ${label}${turn>6?' II':''}`,base,price:40+i%6*10,fabric:i%4,colors:[[a,b,d],[b,a,d],[d,b,a],[a,d,b],[b,d,a],[d,a,b],[a,a,b],[d,d,b]][turn%8]}}};
add('top',100,[['hoodie','Hoodie'],['varsity','Varsity Jacket'],['warmup','Track Jacket'],['tee','Tee'],['striped','Striped Tee'],['polo','Polo'],['cutoff','Sleeveless Hoodie'],['longsleeve','Long Sleeve']]);
add('shoes',50,[['low','Lows'],['high','Highs'],['mid','Mids'],['runner','Runners'],['retrokicks','Retros'],['boot950','Boots']]);
// m: jaw, nose, brow, cheek. eye spacing, eye size, nose width, mouth width, lips, brow weight, facial hair
DATA.faces=Array.from({length:20},(_,i)=>{const r=k=>((Math.sin((i+1)*k)*43758.5453)%1+1)%1,s=k=>r(k)*2-1;
 return{m:[s(3.1),s(5.7),s(7.3),s(9.9)],gap:1+s(11.3)*.13,eye:1+s(13.7)*.22,nose:1+s(17.1)*.35,mouth:1+s(19.9)*.22,lip:1+s(23.3)*.45,brow:1+s(29.1)*.5,beard:i%5}});
const B=[['Slim',190,77,.93,.35],['Athletic',193,93,1,.7],['Strong',198,108,1.08,.95],['Big Man',213,122,1.12,.6],['Heavy',196,125,1.1,.3],['Short Guard',178,75,.95,.55],['Lanky',208,88,.96,.25],['Stocky',183,100,1.1,.8]];
DATA.bodyTypes=B.map(([name,h,w,sh,mu])=>({name,body:{heightCm:h,weightKg:w,shoulder:sh,muscle:mu,wingspanCm:h+8}}));
const bags={};window.deal=(key,ids)=>{let b=(bags[key]||[]).filter(x=>ids.includes(x));if(!b.length)b=[...ids].sort(()=>Math.random()-.5);const x=b.pop();bags[key]=b;return x};
addEventListener('DOMContentLoaded',()=>{const draw=renderTab;renderTab=(...a)=>{draw(...a);if(ui.screen!='builder')return;
 const p=me.profile,pick=(label,names,value,set)=>{const s=el('select',{onchange:()=>{set(+s.value);saveProfile();me.character.build(p)}},el('option',{value:-1,textContent:label,disabled:true}),...names.map((n,i)=>el('option',{value:i,textContent:n})));s.value=value;s.style.cssText='margin:4px;padding:10px;font-size:16px;border-radius:10px';return s};
 $('pbody').prepend(el('div',{},pick('Face',DATA.faces.map((_,i)=>'Face '+(i+1)),p.look.face||0,v=>p.look.face=v),
  pick('Body type',DATA.bodyTypes.map(b=>b.name),-1,v=>Object.assign(p.body,DATA.bodyTypes[v].body))))}});
})();

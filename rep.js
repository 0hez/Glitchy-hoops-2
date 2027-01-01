'use strict';
// REP ranks (Rookie to Legend, I-VIII), the rewards screen, reward pictures and the effects you can wear.
(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const ROMAN=['I','II','III','IV','V','VI','VII','VIII'],B=[0,300,1500,4000,8000,14000],TIERS=window.RANK_TIERS;
const need=i=>Math.round(B[i>>3]+(B[(i>>3)+1]-B[i>>3])*(i%8)/8),total=()=>Object.keys(CHARS).reduce((t,k)=>t+(window.GHH.store[k]?.rep||0),0);
const step=()=>{let i=0;while(i<39&&total()>=need(i+1))i++;return i};
const name=i=>TIERS[i>>3].n+' '+ROMAN[i%8],lv=i=>(i>>3)+1+(i%8)/10;
const VC=[100,200,400,800,1600],vc=i=>i?VC[i>>3]:0;
// special rewards by level number (0-39)
const ITEMS={4:['sparks','Gold Sparks'],8:['neon','Neon Rings'],11:['flip','Backflip'],13:['ice','Frost Aura'],16:['flames','Flaming Body'],19:['lightning','Lightning Body'],21:['scooter','Scooter'],24:['galaxy','Galaxy Orbit'],26:['gscooter','Gold Scooter'],30:['wings','Fire Wings'],32:['jet','Jetpack'],39:['inferno','Blue Inferno']};
const AURAS=['sparks','neon','ice','flames','lightning','galaxy','wings','inferno'];
const dev=()=>!!window.DEV?.on?.('unlockAll'),owner=()=>!!get('ghh-admin');
const stepOf=id=>+Object.keys(ITEMS).find(k=>ITEMS[k][0]==id);
const owns=window.repOwns=id=>dev()||step()>=stepOf(id);
window.myBan=()=>{const b=Math.floor(+get('ghh-ban')||0),i=step();return b&&b<(i>>3)+1?b+.7:b>(i>>3)+1&&owner()?Math.min(5,b)+.7:lv(i)};
window.myAura=()=>{const a=get('ghh-aura');return AURAS.includes(a)&&(owns(a)||owner())?a:''};

// ---------- effects around a player: glowing blobs placed every frame
const blob=(p,r,c)=>drawObj(sphere,p,r,7,identity3,c);
function aura(id,x,z,k,t,y0){const ring=(n,rad,y,size,col,spin)=>{for(let i=0;i<n;i++){const a=i/n*6.283+t*spin;blob([x+Math.cos(a)*rad,y0+y,z+Math.sin(a)*rad],[size,size,size],col)}};
 const rise=(n,rad,top,w,h,cols,speed)=>{for(let i=0;i<n;i++){const u=(t*speed+i*.618)%1,a=i*2.4+Math.sin(t*3+i)*.3,r=rad*(1-u*.35),s=(1-u)*.8+.2;
  blob([x+Math.cos(a)*r,y0+u*top*k,z+Math.sin(a)*r],[w*s,h*s,w*s],cols[i%cols.length])}};
 if(id=='flames')rise(26,.36,2.1,.07,.17,[[1,.22,0],[1,.5,0],[1,.85,.12]],1.25);
 else if(id=='inferno'){rise(34,.42,2.5,.08,.22,[[.05,.25,1],[.1,.65,1],[.75,.95,1]],1.4);ring(18,.62,.05,.06,[.1,.5,1],2)}
 else if(id=='ice'){rise(22,.48,1.9,.045,.045,[[.7,.95,1],[.35,.7,1],[1,1,1]],.45);ring(16,.52,.04,.055,[.5,.85,1],-.7)}
 else if(id=='sparks')rise(18,.5,1.9,.028,.028,[[1,.8,.1],[1,.95,.6]],.9);
 else if(id=='neon'){[.06,1,1.85].forEach((y,j)=>ring(22,.5-j*.04,y*k+Math.sin(t*2+j*2)*.08,.03,[[.1,1,.7],[1,.15,.85],[.2,.75,1]][j],j%2?-1.6:1.6))}
 else if(id=='galaxy'){for(let i=0;i<24;i++){const a=t*(1.4+i%3*.4)+i*1.7,y=(.25+(i%8)*.23)*k;blob([x+Math.cos(a)*.6,y0+y+Math.sin(a*2)*.08,z+Math.sin(a)*.6],[.04,.04,.04],[[.65,.3,1],[.25,.55,1],[1,.5,.85],[1,1,1]][i%4])}}
 else if(id=='lightning'){const f=Math.floor(t*14);for(let b=0;b<3;b++){let a=(f*1.9+b*2.1)%6.283;for(let j=0;j<12;j++){a+=Math.sin(f*7.3+b*3+j*5.7)*.5;const r=.34+.16*Math.sin(f+j*2.9+b);blob([x+Math.cos(a)*r,y0+(2-j*.17)*k,z+Math.sin(a)*r],[.022,.11,.022],j%3?[.55,.85,1]:[1,1,1])}}}
 else if(id=='wings'){const F=actorFwd(window.__yaw||0),R=[F[2],0,-F[0]],flap=Math.sin(t*5)*.16;
  for(const s of[-1,1])for(let i=0;i<9;i++){const u=i/8,out=.18+u*.85,h=(1.35+Math.sin(u*2.2)*.45+flap*u)*k;
   for(let j=0;j<3;j++)blob([x+R[0]*s*out-F[0]*(.24+u*.1),y0+h-j*.17*(1+u*.5),z+R[2]*s*out-F[2]*(.24+u*.1)],[.075-j*.012,.13,.075-j*.012],[[1,.85,.15],[1,.5,0],[1,.18,0]][j])}}}
window.drawAura=(c,id,x,z,yaw=0,y0=0)=>{if(!AURAS.includes(id)||!c)return;window.__yaw=yaw;obj.use({VP:c.VP,eye:c.eye});aura(id,x,z,1,performance.now()/1000,y0)};
const world=drawWorld;drawWorld=(c,s)=>{world(c,s);const a=window.myAura();if(!a||game.mode=='menu'&&!document.body.classList.contains('repopen'))return;
 window.drawAura(c,a,me.x,me.z,me.yaw,0)};

// ---------- a picture of each reward
const FIRE={flames:['#ff3a00','#ff8a00','#ffe04a'],inferno:['#0a3cff','#18a8ff','#d8f6ff'],ice:['#8fd8ff','#e8fbff','#4aa8ff'],sparks:['#ffd23f','#fff3b0','#ffb000'],galaxy:['#a64dff','#4a8cff','#ff7ad9'],neon:['#1affb2','#ff27d9','#33c2ff'],lightning:['#ffffff','#8fd8ff','#4aa8ff'],wings:['#ffd23f','#ff7a00','#ff2a00']};
function man(g,fill,turn=0){g.save();g.translate(100,118);g.rotate(turn);g.fillStyle=g.strokeStyle=fill;g.lineCap='round';
 g.beginPath();g.arc(0,-54,14,0,7);g.fill();g.beginPath();g.roundRect(-17,-38,34,50,10);g.fill();g.lineWidth=11;
 for(const s of[-1,1]){g.beginPath();g.moveTo(s*15,-30);g.lineTo(s*30,8);g.stroke();g.beginPath();g.moveTo(s*9,10);g.lineTo(s*15,58);g.stroke()}g.restore()}
function picture(cv,id,t){const g=cv.getContext('2d');g.setTransform(cv.width/200,0,0,cv.height/200,0,0);g.clearRect(0,0,200,200);
 const dot=(x,y,rx,ry,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);g.fill();g.globalAlpha=1};
 const c=FIRE[id];
 if(id=='vc'){for(const[x,n]of[[55,5],[100,9],[145,3]])for(let i=0;i<n;i++){dot(x,160-i*12,28,10,'#8a5a00');dot(x,157-i*12,28,10,i%2?'#ffd23f':'#f0b000')}g.fillStyle='#fff';g.font='900 30px system-ui';g.textAlign='center';g.fillText('VC',100,40)}
 else if(id=='flip'){man(g,'#c9d4ea',(t*3)%6.283);g.strokeStyle='#ffd23f';g.lineWidth=5;g.setLineDash([10,9]);g.beginPath();g.arc(100,105,80,t*3,t*3+4.5);g.stroke();g.setLineDash([])}
 else if(id=='scooter'||id=='gscooter'){const col=id=='scooter'?'#e0243a':'#f6c030';g.strokeStyle=col;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(45,150);g.lineTo(140,150);g.lineTo(155,55);g.moveTo(135,55);g.lineTo(175,55);g.stroke();for(const x of[45,150]){dot(x,162,19,19,'#111');dot(x,162,8,8,'#cfd6e4')}
  if(id=='gscooter')for(let i=0;i<8;i++)dot(40+i*19,100+Math.sin(t*4+i*2)*45,2.5,2.5,'#fff3b0')}
 else if(id=='jet'){for(const x of[68,132]){for(let i=0;i<7;i++)dot(x+Math.sin(t*14+i)*4,140+i*9,16-i*2,12,['#ffe04a','#ff8a00','#ff3a00'][i%3],1-i/9);g.fillStyle='#aab4c1';g.beginPath();g.roundRect(x-22,35,44,98,20);g.fill();dot(x,45,18,14,'#e0243a')}g.fillStyle='#3f4854';g.fillRect(82,60,36,50)}
 else if(c){
  if(id=='wings')for(const s of[-1,1])for(let i=0;i<9;i++)for(let j=0;j<3;j++)dot(100+s*(20+i*9),86-Math.sin(i/8*2.2)*36-Math.sin(t*5)*i+j*13,8-j,14,c[j]);
  if(id=='flames'||id=='inferno'||id=='sparks'||id=='ice')for(let i=0;i<60;i++){const u=(t*(id=='ice'?.35:.9)+i*.618)%1,x=100+Math.cos(i*2.4)*48*(1-u*.4)+Math.sin(t*4+i)*3,big=id=='flames'||id=='inferno';
   dot(x,182-u*(id=='inferno'?175:155),(big?11:3.5)*(1-u*.8),(big?20:3.5)*(1-u*.8),c[i%3],.85)}
  man(g,'#182033');
  if(id=='neon')[70,118,168].forEach((y,j)=>{g.strokeStyle=c[j];g.lineWidth=5;g.beginPath();g.ellipse(100,y+Math.sin(t*2+j*2)*7,56,13,0,0,7);g.stroke()});
  if(id=='galaxy')for(let i=0;i<22;i++){const a=t*(1.2+i%3*.4)+i*1.7;dot(100+Math.cos(a)*62,48+(i%8)*18+Math.sin(a*2)*6,4,4,c[i%3])}
  if(id=='lightning'){const f=Math.floor(t*10);g.lineWidth=3;for(let b=0;b<4;b++){g.strokeStyle=c[b%3];g.beginPath();let x=50+b*33;g.moveTo(x,30);for(let j=1;j<9;j++){x+=Math.sin(f*7.3+b*3+j*5.7)*18;g.lineTo(x,30+j*19)}g.stroke()}}}
 else man(g,'#c9d4ea')}
const pic=(id,size,locked)=>{const c=el('canvas',{className:'rpic'+(locked?' locked':''),width:size*2,height:size*2});c.dataset.id=id;c.style.cssText=`position:static;width:${size}px;height:${size}px;background:none`;picture(c,id,1);return c};
let last=0;(function loop(now){requestAnimationFrame(loop);if(now-last<66)return;last=now;for(const c of document.querySelectorAll('canvas.rpic'))if(c.getClientRects().length)picture(c,c.dataset.id,now/1000)})(0);

// ---------- the screen
const css=document.createElement('style');css.textContent=`#rep{position:fixed;inset:0;z-index:2147483200;overflow:auto;color:#fff;font:700 13px system-ui;background:#151922;padding:0 10px calc(env(safe-area-inset-bottom,0px) + 16px)}
#rep header{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;background:#151922;font:900 20px system-ui;padding:calc(env(safe-area-inset-top,0px) + 10px) 0 10px}
#rep header button{border:0;border-radius:8px;background:#e0243a;color:#fff;font:800 15px system-ui;padding:12px 20px;touch-action:manipulation}
#rep h3{margin:14px 0 8px;font-size:15px;text-align:center;background:#07090d;padding:8px}
.track{display:flex;gap:14px;overflow-x:auto;background:#07090d;padding:8px}.tier{flex:none;text-align:center}.tier>b{display:block;font-size:12px;border-bottom:1px solid #fff6;margin-bottom:6px;padding-bottom:3px}.tier>div{display:flex;gap:3px}
.lvl{padding:2px 0 12px;width:38px;border:2px solid transparent;border-radius:8px;background:none;position:relative}.lvl::after{content:'';position:absolute;left:-3px;right:-3px;bottom:4px;height:2px;background:#444}.lvl::before{content:'';position:absolute;left:14px;bottom:1px;width:7px;height:7px;border-radius:50%;background:#555;z-index:1}
.lvl.got::after,.lvl.got::before{background:#3ee06a}.lvl.now{border-color:#3ee06a}.lvl:not(.got) svg{filter:grayscale(1) brightness(.6)}
.prog{display:flex;align-items:center;gap:8px;margin-top:8px}.prog .bar{position:relative;flex:1;background:#0a1458;height:28px;line-height:28px;text-align:center;overflow:hidden}.prog .bar i{position:absolute;inset:0 auto 0 0;background:#1226d8}.prog .bar span{position:relative;font-size:12px}
.rgrid{display:grid;gap:10px}@media(orientation:landscape){.rgrid{grid-template-columns:3fr 2fr}}
.peds{display:flex;gap:8px;overflow-x:auto;justify-content:safe center}.ped{flex:0 0 96px;text-align:center;font-size:11px;border:0;background:none;color:#fff;padding:0}.ped u{display:block;text-decoration:none;border-radius:50%/35%;background:linear-gradient(#eee,#555 30%,#08090c);padding:12px 2px;margin-top:-6px;color:#fff;text-shadow:0 1px 3px #000}
canvas.rpic.locked{filter:grayscale(1) brightness(.5)}
.row{display:flex;gap:10px;align-items:center;background:#07090d;margin:3px 0;padding:6px 8px}.row span{flex:1}.row.me{background:#fff;color:#111}
.bans{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
#rpop{position:fixed;inset:0;z-index:2147483201;display:flex;align-items:center;justify-content:center;background:#000b;padding:20px}
#rpop>div{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(320px,90vw);background:#10141f;border:2px solid #fff5;border-radius:16px;padding:16px;text-align:center}
#rpop button{width:100%;border:0;border-radius:10px;padding:13px;font:800 15px system-ui;background:#2f6bff;color:#fff}#rpop button.close{background:#39404f}
#rpop .lock{background:#666;border-radius:8px;padding:6px 14px;letter-spacing:2px}
#rank{position:fixed;inset:0;z-index:2147483100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:radial-gradient(#2140a8,#05060c 70%);color:#fff;font:900 italic 28px system-ui;text-align:center;padding:20px}
#rank .ban{width:min(340px,90vw)}#rank button{font:800 16px system-ui;padding:12px 30px;border-radius:24px;border:0;background:#fff;color:#111}`;document.head.append(css);
const h=(tag,cls,...k)=>el(tag,{className:cls},...k),btn=(text,fn,cls='')=>el('button',{type:'button',textContent:text,onclick:fn,className:cls});
const label=i=>[vc(i)?vc(i).toLocaleString()+' VC':'',ITEMS[i]?.[1]].filter(Boolean).join(' + ')||'Starting rank';
function preview(i){document.getElementById('rpop')?.remove();const got=step()>=i||dev(),it=ITEMS[i],id=it?.[0]||'vc',card=h('div','');
 const pop=el('div',{id:'rpop',onclick:e=>{if(e.target==pop)pop.remove()}},card);
 const b=el('div');b.innerHTML=repBadge(i>>3,ROMAN[i%8],54);
 card.append(b,h('b','',name(i)),pic(id,190,!got),h('div','',label(i)),got?h('div','',it?'Unlocked':'Earned'):h('div','lock','🔒 LOCKED'),h('small','',need(i).toLocaleString()+' REP needed'));
 if(it&&AURAS.includes(id)&&(got||owner())){const on=get('ghh-aura')==id;card.append(btn(on?'Take it off':got?'Wear it':'Try it (owner)',()=>{put('ghh-aura',on?'':id);pop.remove();flash(on?'Effect removed':it[1]+' equipped')}))}
 card.append(btn('Close',()=>pop.remove(),'close'));document.body.append(pop)}
const screen=el('div',{id:'rep',hidden:true});document.getElementById('rep')?.remove();document.body.append(screen);
const close=()=>{screen.hidden=true;document.getElementById('rpop')?.remove();document.body.classList.remove('repopen')};
const badge=(i,size)=>{const s=el('span');s.innerHTML=repBadge(i>>3,ROMAN[i%8],size);return s};
window.openRep=()=>{const i=step(),r=total(),pct=i>=39?100:(r-need(i))/(need(i+1)-need(i))*100,me_=me.profile.name||'Player';
 const track=h('div','track',...TIERS.map((t,ti)=>h('div','tier',h('b','',t.n),h('div','',...ROMAN.map((_,s)=>{const j=ti*8+s,b=btn('',()=>preview(j),'lvl'+(j<=i?' got':'')+(j==i?' now':''));b.setAttribute('aria-label',name(j));b.append(badge(j,30));return b})))));
 const bar=h('div','bar',el('i'),el('span',{textContent:`${name(i)}  (${pct.toFixed(1)}%)  ${r.toLocaleString()} REP`}));bar.firstChild.style.width=pct+'%';
 const next=Object.keys(ITEMS).map(Number),peds=h('div','peds',...next.map(j=>{const b=btn('',()=>preview(j),'ped');b.append(pic(ITEMS[j][0],88,j>i&&!dev()),el('u',{textContent:j<=i?'Earned':'🔒 Locked'}),h('div','',ITEMS[j][1]));return b}));
 const players=[{name:me_,lv:window.myBan(),me:1},...(window.ghPlayers?.()||[])].sort((a,b)=>b.lv-a.lv).slice(0,10);
 const top=h('div','',h('h3','','Top REP Players (online now)'),...players.map((p,j)=>{const ti=Math.min(4,Math.max(0,Math.floor(p.lv||1)-1)),s=Math.min(7,Math.max(0,Math.round((p.lv||1)%1*10))),row=h('div','row'+(p.me?' me':''),String(j+1),el('span',{textContent:p.name}));row.append(badge(ti*8+s,24));return row}));
 const mine=el('div');mine.innerHTML=window.banSVG(me_,window.myBan(),'rpme');
 screen.replaceChildren(el('header',{},btn('‹ Back',close),'REP Rewards'),track,h('div','prog',badge(i,34),bar,badge(Math.min(39,i+1),34)),
  h('div','rgrid',h('div','',h('h3','','Earnable Rewards'),peds,el('p',{textContent:'Move up in REP to earn rewards. Tap one to see it.'})),top),h('h3','','Your banner'),mine);
 screen.hidden=false;screen.scrollTop=0;document.body.classList.add('repopen');const now=track.querySelector('.now');if(now)track.scrollLeft=now.offsetLeft-track.clientWidth/2};
addEventListener('keydown',e=>{if(!screen.hidden&&e.key=='Escape')close()},true);
// hide the owner's MOD button while this screen is up, it sat on top of the Back button
css.textContent+='body.repopen #stdock{display:none!important}';

// ---------- rank up
setInterval(()=>{if(document.getElementById('rank')||game.mode!='menu'&&game.mode!='mypark'&&!game.over)return;
 let had=get('ghh-claim40');if(had==null){put('ghh-claim40',step());return} // levels already earned were paid by the old system
 const i=+had+1;if(i>step())return;put('ghh-claim40',i);profile.vc+=vc(i);saveProfile();header();
 const art=h('div','ban');art.innerHTML=window.banSVG(name(i),lv(i),'up'+i);
 const o=el('div',{id:'rank'},'RANK UP',art,pic(ITEMS[i]?.[0]||'vc',150),el('span',{textContent:label(i)}),btn('Collect',()=>o.remove()));document.body.append(o);sfx.green()},700);
})();

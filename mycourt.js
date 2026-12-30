// My Court: its own offline place (no online, no MyCAREER)
(()=>{let on=false,shooting=false,cut=false;
const make=(tag,text,css,fn)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;if(fn)e.onclick=fn;document.body.append(e);e.hidden=true;return e};
const BTN='position:fixed;left:50%;transform:translateX(-50%);z-index:30;padding:7px 14px;border-radius:16px;border:1px solid #fff6;background:#000a;color:#fff;font:600 13px sans-serif;';
const shoot=make('button','Shoot Around',BTN+'top:64px',()=>{if(game.mode=='park')return go();shooting=!shooting;go(shooting)});
const vs=make('button','Add Defender (1v1)',BTN+'top:104px',()=>{const n=parseInt(prompt('1v1: play to how many points?','11'));if(!(n>0))return;shooting=true;arcadeTarget=n;begin('park');arm()});
const sign=make('div','MY PARK','position:fixed;z-index:25;transform:translate(-50%,-100%);padding:4px 12px;background:#111c;color:#6ef;border:2px solid #6ef;border-radius:8px;font:800 15px sans-serif;pointer-events:none');
const film=make('div','MY PARK','position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:radial-gradient(#6ef,#013 60%,#000);color:#fff;font:900 42px sans-serif');
const begin=startMode;
startMode=m=>{on=false;begin(m)};
const arm=()=>{on=true;window.ghOnline=null;selecting=false;$('select')&&($('select').hidden=true)};
function go(s=false){shooting=s;arcadeTarget=0;show('play');begin('practice');arm();if(!s)flash('My Court')}
const end=endGame;
endGame=(won,title)=>{if(!on)return end(won,title);game.over=true;flash(won?'You win!':'Defender wins');setTimeout(()=>on&&go(true),2500)};
function portal(){cut=true;sign.hidden=shoot.hidden=vs.hidden=true;film.hidden=false;film.style.display='flex';
 film.animate([{clipPath:'circle(0%)'},{clipPath:'circle(100%)'}],900);
 setTimeout(()=>{startMode('mypark');selecting=false;film.animate([{opacity:1},{opacity:0}],700).onfinish=()=>{film.style.display='none';cut=false}},2200)}
film.style.display='none';
const upd=update;
update=dt=>{if(on&&game.mode=='menu')on=false;
 if(on&&!shooting)input.shoot=false;
 upd(dt);
 shoot.hidden=vs.hidden=sign.hidden=!on||cut;
 shoot.textContent=game.mode=='park'?'Remove Defender':shooting?'End Shootaround':'Shoot Around';
 if(game.mode=='park')sign.hidden=true;
 if(on&&!cut&&game.mode=='practice'&&Math.hypot(me.x+6.4,me.z-3.6)<.8)portal()};
const box=(x,y,z,w,h,d,c,id=6)=>drawObj(cube,[x,y,z],[w,h,d],id,identity3,c);
const G=[.015,.065,.04],M=[.06,.015,.02],R=[.55,.02,.02],W=[.7,.7,.72],TEAL=[.03,.27,.32],DARK=[.018,.02,.026],SOFA=[.25,.29,.34],WOOD=[.28,.13,.04],FLOOR=[.14,.14,.17];
const line=(x,z,w,d)=>box(x,.018,z,w,.004,d,W);
const ring=(cx,cz,r,a0,a1)=>{for(let i=0;i<30;i++){const a=a0+(a1-a0)*(i+.5)/30,s=r*(a1-a0)/30;drawObj(cube,[cx+Math.cos(a)*r,.019,cz+Math.sin(a)*r],[.05,.004,s*1.1],6,[Math.cos(a),0,Math.sin(a),0,1,0,-Math.sin(a),0,Math.cos(a)],W)}};
function sofa(x,z){box(x,.3,z,2.6,.3,.8,SOFA);box(x,.65,z-.32,2.6,.6,.2,SOFA);for(const s of[-1,1]){box(x+s*1.35,.45,z,.15,.45,.8,SOFA);box(x+s*.9,.62,z-.12,.45,.35,.15,TEAL);box(x+s*1.8,.25,z,.5,.5,.5,DARK)}}
const world=drawWorld;
drawWorld=(cam,sh)=>{world(cam,sh);if(!on){return}
 obj.use({VP:cam.VP,eye:cam.eye||[0,4,11],ball:sh.ball,pl:sh.a,pl2:sh.b});
 box(0,-.03,-.4,17,.08,12.4,G);box(0,-.02,-9,24,.08,4.8,FLOOR);box(0,.0,-6.7,17,.1,.35,DARK);
 box(0,.014,-3.6,4.9,.004,5.6,M);for(const s of[-1,1]){line(s*2.45,-3.6,.07,5.6);line(s*1.9,-3.6,.05,5.6);for(let i=0;i<4;i++)line(s*2.65,-5+i*.9,.3,.05)}
 line(0,-.8,4.9,.07);line(0,-6.4,17,.07);ring(0,-.8,1.8,0,Math.PI);ring(0,-5.9,6.7,.22,Math.PI-.22);
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2;box(Math.cos(a)*1.1,.02,4.6+Math.sin(a)*1.1,.9,.004,.9,R)}
 box(0,.024,4.6,2.1,.004,1.3,R);box(0,.028,4.6,.35,.004,1.4,W);ring(0,4.6,2,0,Math.PI*2);line(0,4.6,17,.05);
 box(0,3,-11.3,24,6,.2,TEAL);for(let i=-11;i<=11;i++){const a=(i%2?.45:-.35);drawObj(cube,[i,3,-11.15],[.08,6.6,.05],6,[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1],DARK)}
 for(const s of[-1,1]){box(s*11.5,3,-4,.3,6,15,DARK);box(s*1.9,4,-6.5,.08,4,.08,DARK)}
 box(4.6,1.6,-10,4.6,3.2,.5,DARK);box(4.6,1.6,-9.7,3.4,1.7,.1,WOOD);for(let i=0;i<8;i++){box(3.4+i*.35,3.1-(i%2)*.2,-9.4,.07,.14,.07,[1,.8,.5],1)}
 box(-4.6,.6,-10.4,6,1.2,.4,DARK);for(const x of[-4,-2.4])box(x,.75,-10,.7,1.5,.5,DARK);
 sofa(4.6,-9);sofa(-5.6,-9);box(-4,.42,-8.5,.8,.12,1.3,SOFA);box(-5.8,.3,-7.8,1.6,.4,.7,SOFA);for(const x of[3.7,5.5])box(x,.35,-7.8,.8,.45,.7,[.02,.025,.06]);
 for(const s of[-1,1])box(-6.4+s*.75,1.1,3.6,.14,2.2,.14,[.1,.8,1],1);box(-6.4,2.2,3.6,1.64,.14,.14,[.1,.8,1],1);box(-6.4,1.05,3.6,1.3,2.05,.03,[.02,.15,.3]);
 const m=cam.VP,p=[-6.4,2.5,3.6,1],v=[0,1,2,3].map(r=>p.reduce((a,c,i)=>a+m[i*4+r]*c,0));
 sign.style.left=(v[0]/v[3]*.5+.5)*innerWidth+'px';sign.style.top=(.5-v[1]/v[3]*.5)*innerHeight+'px';sign.style.visibility=v[3]>0?'':'hidden'};
const tile=document.createElement('button');tile.type='button';tile.innerHTML='<b>My Court</b><span>Your own private gym</span>';tile.onclick=()=>{unlockAudio();go()};$('carousel').append(tile);
})();

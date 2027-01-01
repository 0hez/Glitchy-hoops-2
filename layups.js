'use strict';
// Layup package. Everything is authored right-handed, then mirrored for left-side drives.
(()=>{
// name, ball at gather / rise / release [side, height, forward] (release height is relative to full reach),
// palm (1 under the ball, -1 over it), chest turn, side tilt, lean, two-foot jump, euro side step
const P=[
 ['High Finger Roll',[.3,1.15,.25],[.26,1.9,.3],[.14,.08,.42],1,0,0,-.06],
 ['Reverse',[.25,1.15,.3],[-.05,1.8,.25],[-.38,-.04,-.08],1,-1.1,-.15,-.2],
 ['Euro Step',[-.34,1.2,.32],[.3,1.5,.3],[.18,.02,.38],1,.25,.12,.08,false,.38],
 ['Scoop',[.42,.85,.18],[.4,1.05,.52],[.18,-.22,.6],1,0,.1,.2],
 ['Up and Under',[.14,1.75,.34],[-.22,.95,.46],[-.16,-.16,.52],1,-.5,-.18,.18],
 ['Floater',[.2,1.2,.24],[.18,1.75,.22],[.14,.04,.24],1,0,0,-.1,true],
 ['Hook',[.34,1.15,.16],[.62,1.55,.06],[.28,.02,.14],1,.75,-.22,0],
 ['Double Clutch',[.22,1.8,.36],[.1,.95,.3],[.16,-.06,.46],1,.35,.08,.14,true],
 ['Windmill',[.42,.75,.05],[.5,1.6,-.36],[.16,.04,.38],-1,.45,-.1,-.12],
 ['Power Two-Foot',[0,1.05,.26],[.1,1.65,.14],[.12,-.04,.4],-1,0,0,.12,true]];
const get=()=>{try{return localStorage.getItem('ghh.lay')||'mix'}catch{return'mix'}};
window.layupRow=(slot,chooser,changed)=>{const list=[['mix','All 10 mixed'],...P.map((p,i)=>[String(i),p[0]]),['classic','Classic']];
 return slot('Layup package',(list.find(l=>l[0]==get())||list[0])[1],()=>{window.pvLay=null;setPreview('layup');chooser('Layup package',()=>list,get,id=>{try{localStorage.setItem('ghh.lay',id)}catch{}changed();window.pvLay=id;setPreview('layup')})})};
const base=layupFrame,flip=v=>[-v[0],v[1],v[2]],turned=h=>({w:flip(h.w),f:flip(h.f),n:flip(h.n),pole:h.pole&&flip(h.pole)});
layupFrame=(D,u,from,side)=>{const menu=game.mode=='menu',d=menu?game.preview:game.drive,pick=menu&&window.pvLay!=null?window.pvLay:get();if(!d||pick=='classic'||(typeof cpu!='undefined'&&cpu))return base(D,u,from,side);
 d.pkg??=pick=='mix'?random()*P.length|0:+pick;const[name,a,b,c,palm,twist,tilt,lean,two,euro]=P[d.pkg]||P[0];
 const k=D.k,f=base(D,u,flipFrom(from,side),1),jump=f.jump,hip=f.pose.b[0],lift=jump-hip,w=sin(PI*clamp((u-.22)/.66,0,1));
 const ball=keyedV([[0,flipFrom(from,side)],[.2,[.22,1.04*k-hip,.3]],[.4,[a[0],a[1]*k-hip,a[2]]],[.54,[b[0],b[1]*k+lift,b[2]]],[LAYUP_RELEASE,[c[0],D.reach+lift+c[1],c[2]]]],u);
 const main=grip(ball,palm>0?[0,-.9,-.35]:[.25,.5,-.8],1,[0,.55,.8]);main.pole=[.6,-.5,.4];
 const follow={w:[c[0],D.reach+lift+c[1]-.08,c[2]],f:norm([0,.4,.9]),n:norm([0,.8,-.55]),pole:[.6,-.4,.5]};
 let h0=mixHand(mixHand(main,follow,smooth((u-.68)/.07)),restHand(1,k,hip),smooth((u-.84)/.16)),h1=f.pose.h[1];
 if(u<.52){const g=grip(ball,[-.95,.15,.1],-1,[0,.2,1]);g.pole=[1,-.6,-.3];h1=g}
 const p=f.pose.b.slice();p[3]+=lean*w;p[4]+=tilt*w;p[5]+=twist*w;
 let legs=two?TWO.map(q=>keyedV(q,u)):f.legs,out=ball;
 if(euro){const x=keyed([[0,0],[.2,euro],[.4,-euro],[.68,0],[1,0]],u);legs=legs.map(l=>[l[0]+x,l[1],l[2]]);p[4]-=x*.5}
 let h=[h0,h1];
 if(side<0){p[1]*=-1;p[4]*=-1;p[5]*=-1;p[6]*=-1;h=[turned(h1),turned(h0)];legs=[flip(legs[1]),flip(legs[0])];out=flip(ball)}
 return{pose:{b:p,h},ball:out,jump,legs}};
// the start point arrives in real coordinates; author space is right-handed
function flipFrom(v,side){return side<0?flip(v):v}
window.layupName=()=>P[game.drive?.pkg]?.[0]||'Layup';
// keep the player visible above any open list
document.head.insertAdjacentHTML('beforeend','<style>#pick{max-height:44%!important}</style>');
})();

'use strict';
// My Court rules: you always keep the ball, and name text replaces the banners.
(()=>{
const inMC=()=>document.body.classList.contains('mycourt')&&game.mode=='park'&&!window.v1v1?.();
// the CPU never takes the offense
const swap=swapRoles;swapRoles=()=>{if(inMC()&&!cpu)return;swap()};
// don't wait for a dunked-on defender to get up
const quick=window.quickBall;window.quickBall=()=>quick()||inMC();
const next=endPossession;endPossession=(...a)=>{
 if(!inMC())return next(...a);
 // let the backflip and celebration finish first (7s safety limit)
 if((window.flipping?.()||game.celebrate)&&game.ball.age<7)return;
 const ball=game.ball,rag=rival.rag,spot=[me,rival].map(p=>[p,p.x,p.z,p.yaw]);
 next(...a);
 if(game.over||game.ball===ball)return;
 for(const[p,x,z,yaw]of spot)p.place(x,z,yaw);
 rival.rag=rag;ball.locked=false;
 Object.assign(game,{ball,phase:'pass',pass:{t:0,from:[...ball.p]}})};
// your backflip after a made three
const events=onBallEvents;onBallEvents=ev=>{const s=game.score;events(ev);
 if(inMC()&&game.score-s==3&&window.backflipMove?.on()&&!window.flipping())window.startFlip()};
const ban=window.setBan;window.setBan=(e,name,lv)=>{
 if(!document.body.classList.contains('mycourt')){e.style.font=e.style.color=e.style.textAlign=e.style.textShadow='';return ban(e,name,lv)}
 const k='text|'+name;if(e.dataset.k==k)return;e.dataset.k=k;e.textContent=name;
 Object.assign(e.style,{font:'700 13px sans-serif',color:'#fff',textAlign:'center',textShadow:'0 1px 3px #000'})};
})();

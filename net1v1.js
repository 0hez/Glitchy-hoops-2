'use strict';
// Real online 1v1. The host phone runs the game; the guest sends its controls and draws what the host sends back.
(()=>{
let v=null,starting=false;
// on defence show only Steal and Block
document.head.insertAdjacentHTML('beforeend','<style>html body #hud.def #pad{display:none!important}body.match #dpad [data-d=auto]{display:none}</style>');
window.v1v1=()=>!!v;window.duel1v1=()=>v;
const blank=()=>({x:0,y:0,shoot:false,dunk:false,queue:null,sizeUp:false,block:false,steal:false});
const tell=d=>window.net.send({t:'r',d});
window.start1v1=(host,opp)=>{
 const model=opp?.character.model||'ch01';window.foeName=opp?.name;
 starting=true;window.parkJoin('park');starting=false;
 greens=0;greenBy='';v={host,mine:me,theirs:rival,pad:blank(),snap:null,sent:0,flags:{},off:null};
 rival.character.model=model;loadModel(model);flash(host?'Your ball':'Defense!','#ffd23f')};
window.on1v1=d=>{if(!v)return;
 if(v.host){const q=v.pad,once={dunk:q.dunk,sizeUp:q.sizeUp,block:q.block,steal:q.steal,queue:q.queue};v.pad=d;for(const k in once)v.pad[k]=d[k]||once[k]}
 else v.snap=d};
addEventListener('pointerdown',e=>{const k=e.target.dataset?.d;if(v&&!v.host&&(k=='block'||k=='steal'))v.flags[k]=true},true);
const used=()=>Object.assign(v.pad,{dunk:false,sizeUp:false,queue:null,block:false,steal:false});
// guest on offence drives the attacker
const cpuThink=think;think=dt=>{if(!v?.host)return cpuThink(dt);ai.in={...v.pad};used()};
// guest on defence drives the defender, using the same code your own defence uses
const oldRival=updateRival;updateRival=dt=>{if(!v?.host||cpu)return oldRival(dt);
 const mine={...input};Object.assign(input,v.pad,{dunk:false,queue:null,sizeUp:false});cpu=true;
 try{if(v.pad.block)window.doBlock();if(v.pad.steal)window.doSteal();oldRival(dt)}finally{cpu=false;Object.assign(input,mine);used()}};
const pack=a=>({b:Array.from(a.J.bones,n=>+n.toFixed(2)),x:+a.x.toFixed(2),z:+a.z.toFixed(2)});
let greenAt=-99,greens=0,greenBy='';
const seeGreen=onGreen;onGreen=()=>{greenAt=game.clock;if(v?.host){greens++;greenBy=cpu?'G':'H'}seeGreen()};
window.greenBusy=()=>game.clock-greenAt<5&&!!(window.flipping?.()||game.celebrate||window.greenLive?.());
const oldUpdate=update;update=dt=>{
 if(!v)return oldUpdate(dt);
 $('hud').hidden=false; // the shoot and dribble buttons
 const now=performance.now(),send=now-v.sent>45;
 if(v.host){oldUpdate(dt);if(v&&send&&v.mine.J&&v.theirs.J){v.sent=now;tell({H:pack(v.mine),G:pack(v.theirs),ball:game.ball.p.map(n=>+n.toFixed(2)),s:[game.score,game.oppScore],off:cpu?'G':'H',g:greens,gby:greenBy})}return}
 if(!me.J||!rival.J)oldUpdate(dt);
 game.clock+=dt;
 if(send){v.sent=now;tell({...blank(),...v.flags,x:input.x,y:input.y,shoot:input.shoot,dunk:!!input.dunk,queue:input.queue||null,sizeUp:!!input.sizeUp});v.flags={};input.dunk=input.sizeUp=false;input.queue=null}
 const s=v.snap;if(!s||s.over||!me.J||!rival.J)return;
 const def=s.off!='G';if(cpu!==def)swapRoles(); // same roles as the host, so the camera follows the ball handler
 for(const[a,p]of[[v.mine,s.G],[v.theirs,s.H]]){a.x=p.x;a.z=p.z;a.J.bones=Float32Array.from(p.b)}
 game.ball.p=s.ball;if(s.g>(v.g||0)){v.g=s.g;if(s.gby=='G')fx.burst('smoke')}if(s.s[1]>game.score&&s.s[1]-game.score<=3){if(s.s[1]-game.score==3){profile.vc+=3;saveProfile()}}
 game.score=s.s[1];game.oppScore=s.s[0];
 if(v.off!==null&&v.off!==def)flash(def?'Defense!':'Your ball','#ffd23f');v.off=def;
 $('hud').classList.toggle('def',def);$('dpad').style.display=def?'':'none';
 const n=$('sb').querySelectorAll('b');n[0].textContent=s.s[0];n[1].textContent=s.s[1];$('sb').style.display='flex'};
// winner stays on the court, loser walks off
const win=()=>{saveProfile();v=null;window.winNet();flash('You win','#3ddc6e');setTimeout(()=>{if(game.mode!='menu'&&game.mode!='mypark')window.shootAround()},1500)};
const oldEnd=endGame;endGame=(won,title)=>{if(!v?.host)return oldEnd(won,title);
 tell({over:won?'H':'G'});if(won)win();else game.over=true};
const oldOn=window.on1v1;window.on1v1=d=>{if(v&&!v.host&&d.over){if(d.over=='G')win();return}oldOn(d)};
window.left1v1=()=>{if(!v)return;v=null;window.shootAround()};
const oldStart=startMode;startMode=m=>{if(!starting)v=null;oldStart(m)};
})();

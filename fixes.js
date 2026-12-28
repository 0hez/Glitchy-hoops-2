'use strict';
DATA.anims.meter.none={name:'None'};
addEventListener('DOMContentLoaded',()=>{
// no shot meter at all when "None" is picked
const meter=drawMeter;drawMeter=info=>meter(me.profile.animations.meter==='none'?null:info);
// MyPLAYER tabs stay where you scrolled when you tap something
const body=document.getElementById('pbody');body.style.overflowAnchor='none';
body.addEventListener('click',()=>{const top=body.scrollTop;setTimeout(()=>{body.scrollTop=top},0);requestAnimationFrame(()=>{body.scrollTop=top})},true);
// shooting on the move is a fadeaway: lean back, lead leg out, higher release, drifting off the rim
const attack=startAttack;startAttack=(...a)=>{const vx=me.vx,vz=me.vz,sp=Math.hypot(vx,vz);attack(...a);const s=game.shot;
 if(game.phase!=='shot'||!s||s.u>0||sp<1)return;
 const bx=me.x-hoop[0],bz=me.z-hoop[2],l=Math.hypot(bx,bz)||1,st=s.st;
 s.st={...st,lean:.42,kick:.55,spread:0,jump:st.jump*1.08,setF:st.setF-.1,relF:st.relF-.14,relU:st.relU+.06};
 s.fade=[bx/l*1.5+vx*.2,bz/l*1.5+vz*.2]};
const move=movePlayer;movePlayer=(dt,locked)=>{move(dt,locked);const s=game.shot;
 if(game.phase==='shot'&&s&&s.fade&&s.u>.22&&s.u<.86){const k=Math.sin(Math.PI*(s.u-.22)/.64)*dt*1.35;
  me.x=clamp(me.x+s.fade[0]*k,-7,7);me.z=clamp(me.z+s.fade[1]*k,-5,5.2);me.yaw=Math.atan2(hoop[0]-me.x,hoop[2]-me.z)}};
});

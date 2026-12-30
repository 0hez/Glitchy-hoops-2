'use strict';
// Catwalk Idle everywhere the player stands still (the park already uses the IDLE clip from idle_data.js)
addEventListener('DOMContentLoaded',()=>{
const frame=D=>window.clipFrame(IDLE,D,(game.clock/IDLE.dur)%1);
const relaxed=relaxedPose;
relaxedPose=(k,sp,clock)=>{if(sp>=.3||game.mode==='mypark')return relaxed(k,sp,clock);
 const D=(rival.character.dims&&rival.character.dims.k===k&&me.character.dims.k!==k?rival:me).character.dims;return frame(D).pose};
idlePose=()=>({...frame(me.character.dims).pose,ballLocal:[0,-20,0]});
const menu=updateMenu;
updateMenu=dt=>{menu(dt);if(game.preview.kind!=='idle')return;const D=me.character.dims,W=frame(D);placeLegs(me,D,W.legs,0);me.J=solveSkeleton(D,toRigPose(me,W.pose,0,0,me.feet))};
});

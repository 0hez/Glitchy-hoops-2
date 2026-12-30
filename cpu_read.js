// CPU defender reacts late to where you were, and gives space unless you shoot
(()=>{const base=updateRival;let seen=null;
updateRival=function(dt){
 if(cpuBall()||game.phase!='dribble'||game.shot||game.drive||rival.rag||rival.ankle){seen=null;return base(dt)}
 const x=me.x,z=me.z,vx=me.vx,vz=me.vz;
 seen=seen||{x,z,vx,vz};
 const k=Math.min(1,dt/.32);for(const n of['x','z','vx','vz'])seen[n]+=(me[n]-seen[n])*k;
 const dx=hoop[0]-seen.x,dz=hoop[2]-seen.z,L=Math.hypot(dx,dz)||1,sag=Math.min(.7,L*.3);
 me.x=seen.x+dx/L*sag;me.z=seen.z+dz/L*sag;me.vx=seen.vx;me.vz=seen.vz;
 try{base(dt)}finally{me.x=x;me.z=z;me.vx=vx;me.vz=vz}
}})();

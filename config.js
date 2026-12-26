'use strict';
// Data-driven tables. Edit numbers here; no game code needs to change.
const DATA={
 body:{heightCm:[175,221,193],weightKg:[70,135,95],wingspanCm:[175,235,203],shoulder:[.9,1.15,1],muscle:[0,1,.4]},
 face:['jaw','nose','brow','cheek'],
 courts:{
  golden:{name:'Golden Hour Downtown',sun:[-.85,.3,-.45],sunColor:[1,.64,.38],night:0,exposure:1.02,rays:1,scenery:'downtown',hill:.8,sea:0,urban:1,snowy:0,g1:[.13,.21,.08],g2:[.26,.29,.1],dirt:[.29,.22,.2],floorType:0,floorA:[.5,.26,.12],floorB:[.61,.35,.16],paint:[.11,.18,.36]},
  neon:{name:'Midnight Neon',sun:[.3,.55,-1],sunColor:[.22,.3,.52],night:1,exposure:1.06,rays:0,scenery:'neon',hill:.3,sea:0,urban:1,snowy:0,g1:[.07,.08,.09],g2:[.1,.1,.11],dirt:[.1,.09,.1],floorType:1,floorA:[.09,.13,.22],floorB:[.09,.13,.22],paint:[.34,.07,.32]},
  beach:{name:'Sunrise Beach',sun:[.82,.24,-.5],sunColor:[1,.74,.58],night:0,exposure:1.02,rays:.8,scenery:'beach',hill:0,sea:1,urban:0,snowy:0,g1:[.72,.58,.38],g2:[.84,.71,.49],dirt:[.6,.48,.32],floorType:1,floorA:[.08,.38,.42],floorB:[.08,.38,.42],paint:[.82,.34,.24]},
  mountain:{name:'Mountain Noon',sun:[.4,.82,-.42],sunColor:[1,.95,.86],night:0,exposure:.94,rays:0,scenery:'mountain',hill:1.3,sea:0,urban:0,snowy:1,g1:[.11,.22,.07],g2:[.24,.33,.11],dirt:[.3,.25,.22],floorType:1,floorA:[.16,.34,.2],floorB:[.16,.34,.2],paint:[.5,.16,.12]}},
 // cap = base + h*(height-193) + w*(weight-95) + s*(wingspan - height - 10)
 attributes:{
  close:{name:'Close Shot',base:90,h:.3,w:.05,s:.2},
  mid:{name:'Mid-Range',base:90,h:-.15,w:-.05,s:-.25},
  three:{name:'3PT Shot',base:90,h:-.35,w:-.08,s:-.4},
  handle:{name:'Ball Handle',base:88,h:-.8,w:-.12,s:-.15},
  speed:{name:'Speed',base:87,h:-.55,w:-.35,s:0},
  dunk:{name:'Driving Dunk',base:86,h:.35,w:-.18,s:.55},
  stamina:{name:'Stamina',base:90,h:-.15,w:-.22,s:0}},
 badgeTiers:[['Bronze',60],['Silver',70],['Gold',80],['Hall of Fame',88],['Legend',95]],
 badges:{deadeye:{name:'Deadeye',attr:'three',info:'Contests shrink your green less'},
  midrange:{name:'Middy Magician',attr:'mid',info:'Bigger green inside the arc'},
  ankles:{name:'Ankle Breaker',attr:'handle',info:'Crossovers can freeze the defender'},
  step:{name:'Quick First Step',attr:'speed',info:'Harder burst out of moves'},
  posterizer:{name:'Posterizer',attr:'dunk',info:'Dunk through contact'},
  tireless:{name:'Tireless',attr:'stamina',info:'Slower stamina drain'}},
 anims:{
  jumpBase:{set:{name:'Smooth',len:1.15,dip:.24,jump:.42},quick:{name:'Quick Trigger',len:.98,dip:.19,jump:.34},high:{name:'High Riser',len:1.28,dip:.3,jump:.58}},
  release:{classic:{name:'Classic',setU:2.08,setF:.2,side:.15,relU:2.36,relF:.42},
   high:{name:'High Point',setU:2.24,setF:.1,side:.14,relU:2.52,relF:.3},
   push:{name:'Set Shot Push',setU:1.86,setF:.3,side:.08,relU:2.22,relF:.52}},
  dribbleStyle:{basic:{name:'Balanced',rate:1,height:1,wide:1},tight:{name:'Tight Handle',rate:1.22,height:.84,wide:.86},loose:{name:'Loose Rhythm',rate:.85,height:1.1,wide:1.12}},
  sizeUp:{cross:{name:'Double Cross',moves:['cross','cross']},rhythm:{name:'Legs to Cross',moves:['between','cross']},showtime:{name:'Showtime',moves:['hesi','behind','between','cross']}},
  dunk:{one:{name:'One Hand'},two:{name:'Two Hand Power'},tomahawk:{name:'Tomahawk'},cradle:{name:'Cradle'},windmill:{name:'Windmill'}},
  celebration:{auto:{name:'Random'},fist:{name:'Fist Pump'},goggles:{name:'3-Point Goggles'},turn:{name:'Turn Away'}},
  greenFx:{ring:{name:'Neon Shockwave'},flame:{name:'Flame Trail'},bolt:{name:'Lightning'}}},
 // hide = body regions masked while the item is worn (see REGION in character.js)
 clothing:{
  top:{tank:{name:'Game Jersey',price:0,colors:['#f2f2f7','#1c2a6b','#ff7a2f'],fabric:1},
   tee:{name:'Practice Tee',price:0,colors:['#20242e','#ff7a2f','#f2f2f7'],fabric:0},
   hoodie:{name:'City Hoodie',price:300,colors:['#5b2a86','#ffd23f','#f2f2f7'],fabric:0}},
  bottom:{shorts:{name:'Game Shorts',price:0,colors:['#1c2a6b','#f2f2f7','#ff7a2f'],fabric:1},
   joggers:{name:'Joggers',price:200,colors:['#23232b','#ff7a2f','#f2f2f7'],fabric:0},
   tights:{name:'Shorts + Tights',price:150,colors:['#111116','#3ddc6e','#f2f2f7'],fabric:1}},
  shoes:{low:{name:'Court Low',price:0,colors:['#e8481f','#f4f4f4','#15151a'],fabric:0},
   high:{name:'Sky High',price:250,colors:['#f4f4f4','#c4122f','#15151a'],fabric:2},
   runner:{name:'Knit Flyer',price:200,colors:['#1fb6c9','#15151a','#f4f4f4'],fabric:3}},
  socks:{crew:{name:'Crew Socks',price:0,colors:['#f4f4f4','#ff7a2f','#15151a'],fabric:0}},
  sleeve:{none:{name:'None',price:0},right:{name:'Shooting Sleeve',price:100,colors:['#111116','#f4f4f4','#ff7a2f'],fabric:1},left:{name:'Off-Arm Sleeve',price:100,colors:['#f4f4f4','#111116','#ff7a2f'],fabric:1}},
  head:{none:{name:'None',price:0},band:{name:'Headband',price:80,colors:['#f4f4f4','#ff7a2f','#15151a'],fabric:0}}},
 fabrics:['Cotton','Mesh','Patent Leather','Knit'],
 hair:['Bald','Waves','Afro','High Top','Locs'],
 skins:['#f1c7a3','#d9a070','#b3754a','#8a5433','#6b3f27','#4a2a1b']
};

const TEST_MAX=true; // set to false when testing is over
'use strict';
// Data-driven tables. Edit numbers here; no game code needs to change.
const DATA={
 body:{heightCm:[175,221,193],weightKg:[70,135,95],wingspanCm:[175,235,203],shoulder:[.9,1.15,1],muscle:[0,1,.4]},
 face:['jaw','nose','brow','cheek'],
 courts:{
  city:{name:'City Street Court',sun:[-.35,.75,-.4],sunColor:[1,.93,.82],night:0,exposure:1,rays:0,map:[1,0,0,0],scenery:'downtown',hill:.8,sea:0,urban:1,snowy:0,g1:[.13,.21,.08],g2:[.26,.29,.1],dirt:[.29,.22,.2],floorType:1,floorA:[.5,.26,.12],floorB:[.61,.35,.16],paint:[.11,.18,.36]},
  night:{name:'City Night',sun:[.3,.55,.6],sunColor:[.22,.3,.52],night:1,exposure:1,rays:0,map:[1,0,0,0],scenery:'downtown',hill:.8,sea:0,urban:1,snowy:0,g1:[.13,.21,.08],g2:[.26,.29,.1],dirt:[.29,.22,.2],floorType:1,floorA:[.5,.26,.12],floorB:[.61,.35,.16],paint:[.11,.18,.36]},
  brick:{name:'Brickside Park',sun:[-.85,.3,.3],sunColor:[1,.62,.34],night:0,exposure:1,rays:0,map:[0,-1,-4.9,6.4],scenery:'downtown',hill:.8,sea:0,urban:1,snowy:0,g1:[.13,.21,.08],g2:[.26,.29,.1],dirt:[.29,.22,.2],floorType:1,floorA:[.5,.26,.12],floorB:[.61,.35,.16],paint:[.11,.18,.36]},
  alps:{name:'Swiss Alps Court',sun:[-.35,.75,-.4],sunColor:[1,.93,.82],night:0,exposure:1,rays:0,map:[1,0,0,0],pano:'alps',scenery:'downtown',hill:.8,sea:0,urban:1,snowy:0,g1:[.13,.21,.08],g2:[.26,.29,.1],dirt:[.29,.22,.2],floorType:1,floorA:[.34,.09,.1],floorB:[.42,.12,.13],paint:[.08,.1,.16]},
  halong:{name:'Ha Long Bay, Vietnam',sun:[-.35,.75,-.4],sunColor:[1,.93,.82],night:0,exposure:1,rays:0,map:[1,0,0,0],pano:'halong',scenery:'downtown',hill:.8,sea:0,urban:1,snowy:0,g1:[.13,.21,.08],g2:[.26,.29,.1],dirt:[.29,.22,.2],floorType:1,floorA:[.62,.58,.5],floorB:[.7,.66,.58],paint:[.04,.2,.5]},
  iceland:{name:'Iceland Highlands',sun:[-.35,.75,-.4],sunColor:[1,.93,.82],night:0,exposure:1,rays:0,map:[1,0,0,0],pano:'iceland',scenery:'downtown',hill:.8,sea:0,urban:1,snowy:0,g1:[.13,.21,.08],g2:[.26,.29,.1],dirt:[.29,.22,.2],floorType:1,floorA:[.42,.18,.08],floorB:[.5,.24,.1],paint:[.08,.24,.26]}},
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
  dunk:{mix:{name:'Mix (random every dunk)'},one:{name:'Two-Hand Back Scratcher'},two:{name:'Westbrook Cock-Back'},tomahawk:{name:'One-Hand Tomahawk'},cradle:{name:'Rock the Cradle'},windmill:{name:'Windmill'},power:{name:'Two-Hand Power Slam'},side:{name:'Side Tomahawk'},one_scratch:{name:'One-Hand Back Scratcher'},statue:{name:'Straight-Arm Hammer'},pump:{name:'Double Pump'}},
  celebration:{auto:{name:'Random'},fist:{name:'Fist Pump'},goggles:{name:'3-Point Goggles'},turn:{name:'Turn Away'}},
  meter:{bar:{name:'Vertical Bar'},arc:{name:'Curve'},ring:{name:'Ring'},flat:{name:'Overhead Bar'}},
  greenFx:{ring:{name:'Neon Shockwave'},flame:{name:'Flame Trail'},bolt:{name:'Lightning'}}},
 // hide = body regions masked while the item is worn (see REGION in character.js)
 clothing:{
  top:{tank:{name:'Game Jersey',price:0,colors:['#f2f2f7','#1c2a6b','#ff7a2f'],fabric:1},
   retro:{name:'Retro Jersey',price:0,colors:['#c4122f','#f4f4f4','#15151a'],fabric:1},
   tee:{name:'Practice Tee',price:0,colors:['#20242e','#ff7a2f','#f2f2f7'],fabric:0},
   striped:{name:'Striped Tee',price:0,colors:['#1c2a6b','#f2f2f7','#ff7a2f'],fabric:0},
   polo:{name:'Polo',price:0,colors:['#0b5d4a','#f4f4f4','#ffd23f'],fabric:3},
   longsleeve:{name:'Long Sleeve',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:0},
   compression:{name:'Compression Top',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:1},
   warmup:{name:'Warm-Up Jacket',price:0,colors:['#c4122f','#f4f4f4','#15151a'],fabric:2},
   varsity:{name:'Varsity Jacket',price:0,colors:['#23408e','#e8e8ef','#ffd23f'],fabric:0},
   cutoff:{name:'Sleeveless Hoodie',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:0},
   hoodie:{name:'City Hoodie',price:300,colors:['#5b2a86','#ffd23f','#f2f2f7'],fabric:0}},
  bottom:{shorts:{name:'Game Shorts',price:0,colors:['#1c2a6b','#f2f2f7','#ff7a2f'],fabric:1},
   longshorts:{name:'Long Shorts',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:1},
   retroshorts:{name:'Retro Short Shorts',price:0,colors:['#c4122f','#f4f4f4','#15151a'],fabric:1},
   compresspants:{name:'Compression Pants',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:1},
   jeans:{name:'Jeans',price:0,colors:['#2b4a7a','#d9a441','#15151a'],fabric:0},
   cargo:{name:'Cargo Pants',price:0,colors:['#5a5f3a','#474b2e','#15151a'],fabric:0},
   baggy:{name:'Baggy Sweats',price:0,colors:['#8a8d94','#5c5f66','#f4f4f4'],fabric:3},
   joggers:{name:'Joggers',price:200,colors:['#23232b','#ff7a2f','#f2f2f7'],fabric:0},
   tights:{name:'Shorts + Tights',price:150,colors:['#111116','#3ddc6e','#f2f2f7'],fabric:1}},
  shoes:{low:{name:'Court Low',price:0,colors:['#e8481f','#f4f4f4','#15151a'],fabric:0},
   high:{name:'Sky High',price:250,colors:['#f4f4f4','#c4122f','#15151a'],fabric:2},
   runner:{name:'Knit Flyer',price:200,colors:['#1fb6c9','#15151a','#f4f4f4'],fabric:3},
   mid:{name:'Mid Tops',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:0},
   retrokicks:{name:'Retro Highs',price:0,colors:['#c4122f','#f4f4f4','#15151a'],fabric:2},
   boot:{name:'Boots',price:0,colors:['#b9813f','#4a3220','#d9a441'],fabric:0}},
  socks:{crew:{name:'Crew Socks',price:0,colors:['#f4f4f4','#ff7a2f','#15151a'],fabric:0},
   tall:{name:'Tall Socks',price:0,colors:['#f4f4f4','#ff7a2f','#15151a'],fabric:0},
   ankle:{name:'Ankle Socks',price:0,colors:['#f4f4f4','#ff7a2f','#15151a'],fabric:0},
   none:{name:'None',price:0}},
  sleeve:{none:{name:'None',price:0},right:{name:'Shooting Sleeve',price:100,colors:['#111116','#f4f4f4','#ff7a2f'],fabric:1},left:{name:'Off-Arm Sleeve',price:100,colors:['#f4f4f4','#111116','#ff7a2f'],fabric:1},
   both:{name:'Both Arms',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:1}},
  head:{none:{name:'None',price:0},band:{name:'Headband',price:80,colors:['#f4f4f4','#ff7a2f','#15151a'],fabric:0},
   snapback:{name:'Snapback',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:0},
   backcap:{name:'Backwards Cap',price:0,colors:['#c4122f','#f4f4f4','#15151a'],fabric:0},
   beanie:{name:'Beanie',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:3},
   durag:{name:'Durag',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:2}},
  extra:{none:{name:'None',price:0},
   chain:{name:'Gold Chain',price:0,colors:['#e0b12f','#fff0b0','#e0b12f'],fabric:2},
   goggles:{name:'Sport Goggles',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:2},
   wristbands:{name:'Wristbands',price:0,colors:['#f4f4f4','#ff7a2f','#15151a'],fabric:0},
   kneepads:{name:'Knee Pads',price:0,colors:['#15151a','#f4f4f4','#ff7a2f'],fabric:3}}},
 fabrics:['Cotton','Mesh','Patent Leather','Knit'],
 hair:['Bald','360 Waves','Afro','High Top','Locs','Buzz Cut','Caesar','Curly Fade','Twists','Short Dreads','Long Dreads','Cornrows','Box Braids','Long Braids','Braided Bun','Man Bun','Ponytail','Slick Back','Straight Medium','Long Straight','Mohawk'],
 skins:['#f1c7a3','#d9a070','#b3754a','#8a5433','#6b3f27','#4a2a1b']
};

// ---------- Signature packs. hip=crouch, lean/roll/turn=torso, sw/sf=stance, arm=free hand [out,height,forward]
{const S=(name,rate,height,wide,o)=>({name,rate,height,wide,...o});Object.assign(DATA.anims.dribbleStyle,{
 shadow:S('Shadow Low',1.3,.62,1,{hip:.2,lean:.25,arm:[.3,.8,.5]}),
 tall:S('Tall Sway',.78,1.22,1,{hip:-.09,lean:-.16,sway:.07,sw:.75,arm:[.55,.95,.05]}),
 side:S('Side Shield',1,.85,1.05,{turn:.55,sf:.22,hip:.08,front:-.14,arm:[.12,1.25,.62]}),
 hostage:S('Hostage',1.15,.8,.9,{hold:3,lean:-.1,roll:.12,front:-.1,arm:[.6,1.1,.25]}),
 yoyo:S('Yo-Yo',1,.9,.95,{yoyo:.3,sf:.28,hip:.07,lean:.08,arm:[.5,1,-.1]}),
 pendulum:S('Pendulum',.9,.95,1.3,{swing:.18,sway:.14,sw:1.2,arm:[.62,1.15,.1]}),
 rocker:S('Rocker',.95,1,1,{rock:.22,sf:.2,hip:.05,arm:[.42,.85,.3]}),
 base:S('Wide Base',1.1,.75,1.25,{hip:.16,lean:-.14,sw:1.55,arm:[.7,1.05,.2]}),
 general:S('Floor General',1.35,.9,.75,{hip:-.05,lean:-.08,sw:.7,arm:[.25,1.4,.55]}),
 shifty:S('Shifty Bounce',1.2,.9,1.1,{bob:.09,sway:.05,turn:-.22,hip:.06,arm:[.5,1.2,.35]})});
const J=(name,len,dip,jump,o={})=>({name,len,dip,jump,...o});Object.assign(DATA.anims.jumpBase,{
 fade:J('Fadeaway',1.18,.24,.46,{lean:.34,kick:.34}),hop:J('Leg Kick',1.1,.22,.44,{kick:.5,lean:.14}),slow:J('Slow Motion',1.5,.32,.5),
 rocket:J('Rocket',.9,.16,.66),set2:J('Flat Foot',1.02,.14,.14),split:J('Splay',1.16,.27,.45,{spread:.24}),turnj:J('Shoulder Turn',1.2,.25,.47,{tw:.45,kick:.12})});
const R=(name,setU,setF,side,relU,relF)=>({name,setU,setF,side,relU,relF});Object.assign(DATA.anims.release,{
 sling:R('Side Sling',2.02,.14,.34,2.34,.38),behind:R('Behind Head',2.2,-.12,.12,2.48,.2),low:R('Chest Load',1.62,.34,.1,2.3,.5)});
Object.assign(DATA.anims.celebration,Object.fromEntries(Object.entries({bow:'Bow and Arrow',sleep:'Goodnight',small:'Too Small',shrug:'Shrug',three:'Three to the Dome',ice:'Ice in the Veins',shimmy:'Shimmy',flex:'Flex',crown:'Crown Me',heart:'Heart Tap',airplane:'Airplane',salute:'Salute'}).map(([k,name])=>[k,{name}])));}
// per model: [height, weight, wingspan, shoulders, muscle], dribble, jumpshot, releases, blend, size-up, celebration, look colours
DATA.models=Object.fromEntries(Object.entries({
 ch01:[[191,88,200,1,.4],'general','quick','classic','high',.3,'rhythm','ice',['#c4122f','#1c2a6b','#ffd23f']],
 ch16:[[213,112,229,1.06,.5],'tall','high','high','behind',.4,'cross','salute',['#1fb6c9','#f2f2f7','#0b5d4a']],
 ch17:[[203,130,214,1.15,.9],'base','set2','push','low',.5,'cross','flex',['#ff7a2f','#3a3a42','#ffd23f']],
 parasite:[[218,104,235,1.1,1],'pendulum','slow','behind','sling',.5,'showtime','crown',['#5b2a86','#3ddc6e','#e0305a']],
 ch02:[[183,78,188,.92,.2],'shifty','hop','classic','sling',.6,'showtime','shimmy',['#ffd23f','#ff6fa5','#1fb6c9']],
 ch23:[[196,92,210,1.02,.6],'shadow','rocket','high','classic',.2,'rhythm','bow',['#e8481f','#15151a','#4aa8ff']],
 ch32:[[188,95,193,1.05,.5],'yoyo','turnj','sling','push',.35,'rhythm','shrug',['#2f7d32','#d9a441','#8a5cff']],
 copzombie:[[206,118,220,1.12,.7],'hostage','split','low','behind',.6,'cross','sleep',['#23408e','#7a1022','#9aa0a8']],
 survivor:[[178,74,183,.95,.3],'rocker','fade','classic','low',.3,'rhythm','heart',['#7a5c36','#3f5f4a','#c4122f']],
 yaku:[[199,100,208,1.08,.8],'side','split','push','high',.7,'showtime','three',['#111116','#c4122f','#e8e8ef']]
}).map(([id,[b,ds,jb,r1,r2,bl,su,ce,c]])=>[id,{colors:c,body:{heightCm:b[0],weightKg:b[1],wingspanCm:b[2],shoulder:b[3],muscle:b[4]},anim:{dribbleStyle:ds,jumpBase:jb,release1:r1,release2:r2,releaseBlend:bl,sizeUp:su,celebration:ce}}]));

// the built-in coded character: fully customisable, no levels
DATA.models.custom={colors:['#1c2a6b','#f2f2f7','#ff7a2f'],body:Object.fromEntries(Object.entries(DATA.body).map(([k,v])=>[k,v[2]])),anim:{dribbleStyle:'basic',jumpBase:'set',release1:'classic',release2:'high',releaseBlend:.3,sizeUp:'rhythm',celebration:'auto',dunk:'one'}};

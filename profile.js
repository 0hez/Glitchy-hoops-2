'use strict';
const SAVE_KEY='ghh.profile.v1';
function defaultProfile(){
 const d=DATA,body={},colors={},fabrics={},equipped={top:'tank',bottom:'shorts',shoes:'low',socks:'crew',sleeve:'none',head:'none',extra:'none'};
 for(const k in d.body)body[k]=d.body[k][2];
 for(const slot in d.clothing)for(const id in d.clothing[slot]){const it=d.clothing[slot][id];if(it.colors&&!it.drip){colors[id]=[...it.colors];fabrics[id]=it.fabric}}
 return{version:1,name:'ROOKIE',number:7,body,face:{jaw:0,nose:0,brow:0,cheek:0},look:{skin:'#8a5433',hair:1,hairColor:'#17110e'},
  attributes:{close:75,mid:72,three:72,handle:75,speed:74,dunk:72,stamina:75},
  animations:{jumpBase:'set',release1:'classic',release2:'high',releaseBlend:.3,jumpShot:'classic',layup:'finger',dribbleStyle:'mocap',sizeUp:'rhythm',dunk:'mine',celebration:'auto',greenFx:'ring',meter:'bar'},
  equipped,colors,fabrics,owned:[],vc:3000,grant:1,court:'city',stats:{makes:0,greens:0,careerWins:0}}}
// Never trust a payload: copy only known keys with the right type and range.
function sanitize(raw){
 const p=defaultProfile();if(!raw||typeof raw!='object')return p;
 const num=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d;
 const color=(v,d)=>typeof v=='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
 const pick=(v,table,d)=>typeof v=='string'&&Object.hasOwn(table,v)?v:d;
 if(typeof raw.name=='string')p.name=raw.name.replace(/[^\w .'-]/g,'').slice(0,12).toUpperCase()||p.name;
 p.number=Math.round(num(raw.number,0,99,p.number));
 for(const k in p.body)p.body[k]=num(raw.body?.[k],DATA.body[k][0],DATA.body[k][1],p.body[k]);
 for(const k in p.face)p.face[k]=num(raw.face?.[k],-1,1,0);
 p.look.skin=color(raw.look?.skin,p.look.skin);p.look.hairColor=color(raw.look?.hairColor,p.look.hairColor);
 p.look.hair=Math.round(num(raw.look?.hair,0,DATA.hair.length-1,p.look.hair));
 for(const k in p.attributes)p.attributes[k]=Math.round(num(raw.attributes?.[k],40,99,p.attributes[k]));
 const A=raw.animations||{},a=p.animations,T=DATA.anims;
 for(const[k,t]of[['jumpBase','jumpBase'],['release1','release'],['release2','release'],['dribbleStyle','dribbleStyle'],['sizeUp','sizeUp'],['dunk','dunk'],['celebration','celebration'],['meter','meter'],['greenFx','greenFx']])a[k]=pick(A[k],T[t],a[k]);
 a.jumpShot=typeof JUMPSHOTS!='undefined'&&JUMPSHOTS[A.jumpShot]?A.jumpShot:'classic';
 a.layup=typeof LAYUPS!='undefined'&&LAYUPS[A.layup]?A.layup:'finger';
 if(a.dribbleStyle!='mocap'&&a.dribbleStyle!='mocap4')a.dribbleStyle='mocap';
 a.releaseBlend=num(A.releaseBlend,0,1,a.releaseBlend);
 for(const slot in p.equipped)p.equipped[slot]=pick(raw.equipped?.[slot],DATA.clothing[slot],p.equipped[slot]);
 for(const id in p.colors){p.colors[id]=p.colors[id].map((d,i)=>color(raw.colors?.[id]?.[i],d));p.fabrics[id]=Math.round(num(raw.fabrics?.[id],0,DATA.fabrics.length-1,p.fabrics[id]))}
 for(const id of[...Object.values(p.equipped),...Object.keys(raw.colors||{}).filter(k=>raw.owned?.includes?.(k))]){const it=Object.values(DATA.clothing).find(s=>Object.hasOwn(s,id))?.[id];if(it?.drip){p.colors[id]=it.colors.map((d,i)=>color(raw.colors?.[id]?.[i],d));p.fabrics[id]=Math.round(num(raw.fabrics?.[id],0,DATA.fabrics.length-1,it.fabric))}}
 if(Array.isArray(raw.owned))p.owned=raw.owned.filter(x=>typeof x=='string').slice(0,1500);
 p.vc=Math.round(num(raw.vc,0,1e7,p.vc));
 if(raw.grant!==1)p.vc=max(p.vc,3000); // one-time top-up for players saved before the 3,000 VC start
 p.court=pick(raw.court,DATA.courts,p.court);
 for(const k in p.stats)p.stats[k]=Math.round(num(raw.stats?.[k],0,1e9,0));
 clampAttributes(p);return p}
function attrCap(p,key){const a=DATA.attributes[key],b=p.body;
 return Math.round(clamp(a.base+a.h*(b.heightCm-193)+a.w*(b.weightKg-95)+a.s*(b.wingspanCm-b.heightCm-10),55,99))}
function clampAttributes(p){for(const k in p.attributes)p.attributes[k]=min(p.attributes[k],attrCap(p,k))}
function badgeTier(value){if(TEST_MAX)value=99;let t=-1;DATA.badgeTiers.forEach(([,need],i)=>{if(value>=need)t=i});return t}
const badge=(p,id)=>badgeTier(p.attributes[DATA.badges[id].attr]); // -1 none .. 4 legend
function overall(p){const a=p.attributes,w={close:1,mid:1.2,three:1.4,handle:1.3,speed:1.1,dunk:1,stamina:.8};let s=0,n=0;for(const k in w){s+=a[k]*w[k];n+=w[k]}return Math.round(clamp(s/n+4,60,99))}
function loadProfile(){try{return sanitize(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{return defaultProfile()}}
let profile=loadProfile(),saveTimer=0;
function saveProfile(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile))}catch{}},250)}

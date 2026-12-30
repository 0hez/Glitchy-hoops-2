'use strict';
// Drip catalog: 600 items (100 each of tees, hoodies, jackets, shirts, jeans, sneakers). All brands are original.
// Loaded straight after config.js so saved outfits that use these ids are accepted by profile.js.
const DRIP=(()=>{
const BRANDS=['Glitch Supply','0HEZ Studio','Maison Verre','Kova','Nightshift','Sundial Club','Blockworks','Aurel'];
// [name, main, trim, accent]
const PAL=[['Onyx','#17171b','#e9e7e0','#d8412f'],['Bone','#e8e2d3','#2b2b30','#b5863c'],['Royal','#1f3fa8','#f2f2f4','#ffc933'],['Crimson','#9d1b2c','#f1e9da','#141416'],
 ['Forest','#1f4a35','#e6dcc0','#e07a2c'],['Plum','#4a2466','#e9d9f2','#3fe0a0'],['Sky','#7db7e0','#17263f','#ffffff'],['Mocha','#6a4a37','#eadbc4','#1f1a17'],
 ['Volt','#c6f23a','#15161a','#ffffff'],['Rose','#e58aa6','#2a1a22','#fff3e6']];
const DENIM=[['Indigo','#27406b','#d29a4a','#8fa9cf'],['Midnight','#1a2440','#c9913f','#5e739c'],['Vintage Blue','#4f7199','#d9a85a','#b9cbe0'],['Ice Blue','#8fafcb','#b98b4c','#e3edf5'],['Washed Black','#2c2d31','#8a8d93','#6c6e75'],
 ['Jet','#141417','#3a3b40','#44464d'],['Stone Grey','#75787e','#d0c4a8','#b7b9bd'],['Sand','#b49a72','#5c4a32','#ddcbab'],['Olive','#55583a','#c8b47a','#8b8e68'],['Raw','#152a52','#e0862f','#3d5688']];
const PUFF={tee:['tee',['Signature Tee','Varsity Arch Tee','Box Label Tee','Tie-Dye Tee','Breton Stripe Tee','Camo Tee','Flame Tee','Sunset Graphic Tee','Checker Tee','Speckle Tee']],
 hoodie:['hoodie',['Signature Hoodie','Varsity Arch Hoodie','Colour Block Hoodie','Tie-Dye Hoodie','Camo Hoodie','Star Patch Hoodie','Split Hoodie','Racer Stripe Hoodie','Flame Hoodie','Monogram Hoodie']],
 jacket:[null,['Letterman Jacket','Flight Bomber','Denim Trucker','Leather Moto','Down Puffer','Track Jacket','Coach Jacket','Camo Field Jacket','Cord Jacket','Racing Jacket']],
 shirt:[null,['Flannel','Oxford Shirt','Pinstripe Shirt','Camp Collar Floral','Denim Work Shirt','Bowling Shirt','Gingham Shirt','Baseball Jersey Shirt','Cord Overshirt','Monogram Silk Shirt']],
 jeans:['jeans',['Straight Jeans','Stonewash Jeans','Ripped Jeans','Carpenter Jeans','Coated Jeans','Painter Jeans','Patchwork Jeans','Embroidered Jeans','Acid Wash Jeans','Two-Tone Jeans']],
 shoe:[null,['Court Low','Court High','Retro High','Knit Runner','Mid','Patent Low','Speckle High','Camo Mid','Fade Runner','Crackle Low']]};
const JACKET_BASE=['varsity','bomber','warmup','bomber','puffer','warmup','coach','bomber','coach','warmup'];
const SHIRT_BASE=['shirt','shirt','shirt','shirtss','shirt','shirtss','shirtss','shirtss','shirt','shirt'];
const SHOE_BASE=['low','high','retrokicks','runner','mid','low','high','mid','runner','low'];
const PRICE={tee:240,hoodie:520,jacket:880,shirt:440,jeans:560,shoe:720};
const items={},list=[];
for(const[cat,[base,names]]of Object.entries(PUFF))names.forEach((design,d)=>(cat=='jeans'?DENIM:PAL).forEach(([cname,...colors],c)=>{
 const b=(d*3+c)%BRANDS.length,slot=cat=='jeans'?'bottom':cat=='shoe'?'shoes':'top',id=`dr_${cat}_${d}_${c}`;
 const it={name:`${BRANDS[b]} ${cname} ${design}`,drip:1,cat,design:d,brand:b,brandName:BRANDS[b],colorName:cname,short:design,colors,price:PRICE[cat]+(d%4)*60+(b==2||b==7?240:0),
  base:cat=='jacket'?JACKET_BASE[d]:cat=='shirt'?SHIRT_BASE[d]:cat=='shoe'?SHOE_BASE[d]:cat=='jeans'&&(d==3||d==6)?'baggy':base,
  fabric:(cat=='jacket'&&d==3)||(cat=='shoe'&&d==5)?2:0};
 DATA.clothing[slot][id]=it;items[id]={...it,id,slot};list.push(items[id])}));
// park_moves.js multiplies every price by 8 once, so store them divided
for(const it of list)DATA.clothing[it.slot][it.id].price=Math.round(it.price/8);
return{BRANDS,items,list}})();

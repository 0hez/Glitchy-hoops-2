'use strict';
// Paints each drip item (fabric, seams, hardware, prints) on a canvas. The same art skins the 3D player and the store cards.
// Layout on a 1024x1024 sheet: top half wraps the body (front centre x=256, back x=768), bottom left = chest print, bottom right = back print.
// Sneakers use the top half as a side view.
(()=>{
const TAU=Math.PI*2;
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const tone=(h,k)=>`rgb(${hexRgb(h).map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k))})`;
const alpha=(h,a)=>`rgba(${hexRgb(h)},${a})`;
const tile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
const grain={};
function tex_(kind){return grain[kind]||(grain[kind]=tile(128,128,x=>{const r=rng(kind.length*977);
 if(kind=='twill')for(let i=-128;i<256;i+=4){x.strokeStyle=`rgba(255,255,255,${.07+r()*.08})`;x.lineWidth=1.4;x.beginPath();x.moveTo(i,0);x.lineTo(i+128,128);x.stroke()}
 if(kind=='knit')for(let i=0;i<128;i+=4)for(let j=0;j<128;j+=4){x.fillStyle=r()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';x.fillRect(i,j,2,3)}
 if(kind=='leather')for(let i=0;i<700;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.14)';x.beginPath();x.ellipse(r()*128,r()*128,1+r()*3,1+r()*2,r()*3,0,TAU);x.fill()}
 if(kind=='cord')for(let i=0;i<128;i+=8){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(i,0,3,128);x.fillStyle='rgba(255,255,255,.09)';x.fillRect(i+4,0,2,128)}
 for(let i=0;i<900;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.07)';x.fillRect(r()*128,r()*128,1.5,1.5)}}))}
const cloth=(x,kind,y=0,h=512)=>{x.fillStyle=x.createPattern(tex_(kind),'repeat');x.fillRect(0,y,1024,h)};
const fill=(x,c,X,y,w,h)=>{x.fillStyle=c;x.fillRect(X,y,w,h)};
function line(x,pts,c,w,dash){x.save();x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';if(dash)x.setLineDash(dash);x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.stroke();x.restore()}
const stitch=(x,pts,c)=>{line(x,pts,'rgba(0,0,0,.35)',9);line(x,pts,c,3,[9,6])};
const dot=(x,X,y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,y,r,0,TAU);x.fill()};
const button=(x,X,y,c)=>{dot(x,X+2,y+3,11,'rgba(0,0,0,.35)');dot(x,X,y,10,c);dot(x,X-3,y-2,2,'#222');dot(x,X+3,y+2,2,'#222');dot(x,X-3,y-4,3,'rgba(255,255,255,.5)')};
function zipper(x,X,y0,y1){fill(x,'#26272b',X-9,y0,18,y1-y0);for(let y=y0;y<y1;y+=9){fill(x,'#cfd2d8',X-6,y,6,4);fill(x,'#9a9da5',X,y+4,6,4)}fill(x,'#d9dce2',X-6,y0+8,12,20);fill(x,'#8b8e96',X-3,y0+28,6,26)}
function text(x,s,X,y,size,c,max=460,edge,font='"Big Shoulders Display",Impact,"Arial Narrow",sans-serif'){x.save();x.font=`900 ${size}px ${font}`;x.textAlign='center';x.textBaseline='middle';if(edge){x.strokeStyle=edge;x.lineWidth=size*.16;x.lineJoin='round';x.strokeText(s,X,y,max)}x.fillStyle=c;x.fillText(s,X,y,max);x.restore()}
// one emblem per brand
function emblem(x,b,X,y,r,c,c2){x.save();x.translate(X,y);x.fillStyle=x.strokeStyle=c;x.lineWidth=r*.16;x.lineJoin='round';const poly=p=>{x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0]*r,q[1]*r));x.closePath()};
 if(b==0){fill(x,c,-r,-r*.55,r*1.5,r*.3);fill(x,c2,-r*.5,-r*.15,r*1.5,r*.3);fill(x,c,-r*.8,r*.25,r*1.3,r*.3)}
 if(b==1){x.beginPath();x.arc(0,0,r*.85,0,TAU);x.stroke();line(x,[[-r*.6,r*.6],[r*.6,-r*.6]],c2,r*.18);text(x,'0H',0,r*.05,r*.8,c,r*1.4)}
 if(b==2){poly([[0,-1],[.8,0],[0,1],[-.8,0]]);x.stroke();poly([[0,-.5],[.4,0],[0,.5],[-.4,0]]);x.fill()}
 if(b==3){poly([[-1,.7],[-.35,-.7],[0,0],[.35,-.7],[1,.7],[.55,.7],[.35,.2],[0,.8],[-.35,.2],[-.55,.7]]);x.fill()}
 if(b==4){x.beginPath();x.arc(0,0,r*.9,.6,TAU-.6);x.arc(r*.45,0,r*.62,TAU-.95,.95,true);x.fill();dot(x,r*.55,-r*.1,r*.14,c2)}
 if(b==5){dot(x,0,0,r*.42,c);for(let i=0;i<10;i++){const a=i/10*TAU;line(x,[[Math.cos(a)*r*.62,Math.sin(a)*r*.62],[Math.cos(a)*r,Math.sin(a)*r]],c,r*.14)}}
 if(b==6){for(const[i,j,k]of[[-1,0,c],[0,0,c2],[-.5,-1,c]])fill(x,k,i*r*.75,j*r*.65,r*.68,r*.6)}
 if(b==7){poly([[-.9,.6],[-.9,-.5],[-.45,0],[0,-.85],[.45,0],[.9,-.5],[.9,.6]]);x.fill();fill(x,c,-r*.9,r*.72,r*1.8,r*.18)}
 x.restore()}
// ---- all-over cloth prints, drawn on the wrap area
function camo(x,cols,r,h=512){const k=[tone(cols[0],-.45),tone(cols[0],.3),tone(cols[1],-.35)];for(let n=0;n<150;n++){const X=r()*1024,y=r()*h,c=k[n%3];x.fillStyle=c;for(const off of[-1024,0,1024]){const q=rng(n*31+7);x.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,m=18+q()*44;x[i?'lineTo':'moveTo'](X+off+Math.cos(a)*m*1.4,y+Math.sin(a)*m*.8)}x.closePath();x.fill()}}}
function tieDye(x,cols,r){for(let n=0;n<60;n++){const X=r()*1024,y=r()*512,R=40+r()*120,c=cols[1+n%2];for(const o of[-1024,0,1024]){const g=x.createRadialGradient(X+o,y,4,X+o,y,R);g.addColorStop(0,alpha(c,.85));g.addColorStop(.55,alpha(c,.25));g.addColorStop(.75,alpha(c,.6));g.addColorStop(1,alpha(c,0));x.fillStyle=g;x.fillRect(X+o-R,y-R,R*2,R*2)}}}
function flames(x,cols,base){for(const[c,h,off]of[[cols[2],190,0],[cols[1],120,32]]){x.fillStyle=c;x.beginPath();x.moveTo(0,base);for(let X=0;X<1024;X+=64){const q=X+off;x.bezierCurveTo(q-10,base-h*.45,q+60,base-h*.55,q+24,base-h*(X%128?1:.72));x.bezierCurveTo(q+90,base-h*.45,q+20,base-h*.25,X+64,base-18)}x.lineTo(1024,base+80);x.lineTo(0,base+80);x.fill()}}
function plaid(x,cols){for(const[c,w,off]of[[alpha(cols[1],.35),46,10],[alpha('#000000',.35),22,66],[alpha(cols[2],.9),6,100]]){for(let X=off;X<1024;X+=128)fill(x,c,X,0,w,512);for(let y=off;y<512;y+=128)fill(x,c,0,y,1024,w)}}
function floral(x,cols,r){for(let n=0;n<80;n++){const X=(n%10)*102.4+r()*50+20,y=Math.floor(n/10)*66+r()*30+20,R=14+r()*16,a0=r()*6;
 for(let i=0;i<4;i++){const a=a0+i*1.7;x.save();x.translate(X+Math.cos(a)*R*1.6,y+Math.sin(a)*R*1.6);x.rotate(a);x.fillStyle=alpha('#2f7d4a',.85);x.beginPath();x.ellipse(0,0,R*.9,R*.32,0,0,TAU);x.fill();x.restore()}
 for(let i=0;i<5;i++){const a=a0+i/5*TAU;dot(x,X+Math.cos(a)*R*.62,y+Math.sin(a)*R*.62,R*.55,n%2?cols[1]:cols[2])}dot(x,X,y,R*.3,tone(cols[0],-.4))}}
function quilt(x){for(let y=70;y<512;y+=74){const g=x.createLinearGradient(0,y-74,0,y);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.3,'rgba(255,255,255,.22)');g.addColorStop(.65,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.4)');fill(x,g,0,y-74,1024,74);line(x,[[0,y],[1024,y]],'rgba(0,0,0,.55)',5)}}
function monogram(x,it,c){for(let j=0;j<7;j++)for(let i=0;i<12;i++){const X=i*86+(j%2)*43+20,y=j*80+30;if(j%2==i%2)emblem(x,it.brand,X,y,19,c,c);else text(x,it.brandName[0],X,y,38,c,60)}}
const patch=(x,it,X,y,w,h,bg,fg)=>{fill(x,'rgba(0,0,0,.3)',X+3,y+4,w,h);fill(x,bg,X,y,w,h);x.save();x.strokeStyle=alpha(fg,.8);x.lineWidth=2;x.setLineDash([6,4]);x.strokeRect(X+4,y+4,w-8,h-8);x.restore();text(x,it.brandName.toUpperCase(),X+w/2,y+h/2+2,h*.46,fg,w-14)};
const pocket=(x,X,y,w,h,thread,flap)=>{const p=[[X,y],[X+w,y],[X+w,y+h*.8],[X+w/2,y+h],[X,y+h*.8],[X,y]];x.save();x.fillStyle='rgba(0,0,0,.14)';x.beginPath();p.forEach(q=>x.lineTo(...q));x.fill();x.restore();stitch(x,p,thread);if(flap){fill(x,'rgba(0,0,0,.22)',X,y,w,h*.24);stitch(x,[[X,y+h*.24],[X+w/2,y+h*.34],[X+w,y+h*.24]],thread)}};
const hem=(x,c)=>{fill(x,c,0,452,1024,60);for(let X=0;X<1024;X+=10)fill(x,'rgba(0,0,0,.28)',X,452,4,60)};
function placket(x,c,thread,btn){fill(x,c,236,30,40,482);stitch(x,[[240,34],[240,510]],thread);stitch(x,[[272,34],[272,510]],thread);for(let y=110;y<490;y+=72)button(x,256,y,btn)}
// ---- garments
function tee(x,it,[a,b,c],r,hood){const d=it.design,n=it.brandName.toUpperCase();fill(x,a,0,0,1024,512);
 const P=256,Q=768,logoBack=()=>{emblem(x,it.brand,Q,640,60,b,c);text(x,n,Q,750,66,b,430);text(x,`${it.colorName.toUpperCase()} SERIES`,Q,812,34,c,380)};
 if(!hood){
  if(d==0){emblem(x,it.brand,P+92,640,38,b,c);text(x,n,P,780,44,b,330);logoBack()}
  if(d==1){const s=n.split(' ');text(x,s[0],P,650,96,b,440,c);text(x,s[1]||'CLUB',P,752,96,b,440,c);text(x,'EST. 2026',P,832,36,b,300);text(x,String(it.brand*11+3),Q,770,230,b,400,c)}
  if(d==2){fill(x,c,P-190,672,380,116);text(x,n,P,732,64,b,350);logoBack()}
  if(d==3){tieDye(x,[a,b,c],r);text(x,n,P,720,62,b,360,tone(a,-.5));emblem(x,it.brand,Q,700,80,b,c)}
  if(d==4){for(let y=40;y<512;y+=56){fill(x,b,0,y,1024,22);fill(x,c,0,y+30,1024,5)}emblem(x,it.brand,P+95,640,34,c,a)}
  if(d==5){camo(x,[a,b,c],r);patch(x,it,P-150,690,300,80,a,b)}
  if(d==6){flames(x,[a,b,c],512);text(x,n,P,668,70,b,430,tone(a,-.5));logoBack()}
  if(d==7){for(const[X,Y,R]of[[P,710,130],[Q,740,165]]){x.save();x.beginPath();x.arc(X,Y,R,0,TAU);x.clip();const g=x.createLinearGradient(0,Y-R,0,Y+R);g.addColorStop(0,'#ffd23f');g.addColorStop(.55,c);g.addColorStop(1,'#5b2a86');fill(x,g,X-R,Y-R,R*2,R*2);for(let i=0;i<7;i++)fill(x,a,X-R,Y+8+i*R*.15,R*2,3+i*2);x.fillStyle=tone(a,-.55);for(const s of[-.6,.55]){line(x,[[X+s*R,Y+R],[X+s*R*.85,Y]],tone(a,-.55),9);for(let k=0;k<6;k++){const q=k/6*TAU;line(x,[[X+s*R*.85,Y],[X+s*R*.85+Math.cos(q)*40,Y+Math.sin(q)*24+8]],tone(a,-.55),8)}}x.restore();text(x,n,X,Y-R-30,48,b,400)}}
  if(d==8){for(let i=0;i<16;i++)for(let j=0;j<8;j++)if((i+j)%2&&j>4)fill(x,b,i*64,j*64,64,64);emblem(x,it.brand,P,660,74,b,c);text(x,n,P,770,46,b,350);logoBack()}
  if(d==9){for(let i=0;i<2600;i++)dot(x,r()*1024,r()*512,1+r()*3.5,[b,c,tone(a,-.4)][i%3]);patch(x,it,P-130,690,260,72,b,a)}
 }else{
  if(d==0){emblem(x,it.brand,P,650,70,b,c);text(x,n,P,760,58,b,400);logoBack()}
  if(d==1){const s=n.split(' ');text(x,s[0],P,665,104,c,450,b);text(x,s[1]||'ATHLETIC',P,765,80,b,420);text(x,'26',Q,740,260,b,420,c)}
  if(d==2){fill(x,b,0,190,1024,130);fill(x,c,0,320,1024,192);fill(x,tone(a,-.2),0,184,1024,10);text(x,n,P,672,54,a,400);emblem(x,it.brand,Q,640,66,b,c)}
  if(d==3){tieDye(x,[a,b,c],r);emblem(x,it.brand,P,690,78,b,c);text(x,n,Q,700,66,b,430,tone(a,-.5))}
  if(d==4){camo(x,[a,b,c],r);text(x,n,P,700,60,b,380,tone(a,-.6));emblem(x,it.brand,Q,700,90,b,c)}
  if(d==5){for(const[X,y,R]of[[P+80,645,62],[Q,715,150]]){x.fillStyle=c;x.strokeStyle=b;x.lineWidth=R*.12;x.beginPath();for(let i=0;i<10;i++){const q=i/10*TAU-TAU/4,m=i%2?R*.45:R;x[i?'lineTo':'moveTo'](X+Math.cos(q)*m,y+Math.sin(q)*m)}x.closePath();x.fill();x.stroke()}text(x,n,Q,890,56,b,420)}
  if(d==6){fill(x,b,256,0,512,512);for(const X of[256,768])line(x,[[X,0],[X,512]],c,8);text(x,n,Q,740,62,c,400);emblem(x,it.brand,P+96,640,36,c,a)}
  if(d==7){for(const X of[0,512,1024]){fill(x,b,X-44,0,30,512);fill(x,c,X-8,0,30,512)}text(x,n,P,700,66,b,400,a);logoBack()}
  if(d==8){flames(x,[a,b,c],456);emblem(x,it.brand,P,660,72,b,c);logoBack()}
  if(d==9){monogram(x,it,alpha(b,.55));patch(x,it,P-150,720,300,82,c,a)}
 }
 cloth(x,'knit');hem(x,d==4&&!hood?b:tone(a,-.12));
 if(hood&&d!=6)line(x,[[140,512],[190,400],[322,400],[372,512]],'rgba(0,0,0,.32)',6)}
function jacket(x,it,[a,b,c],r){const d=it.design,n=it.brandName.toUpperCase(),P=256,Q=768,dark=tone(a,-.45);
 const base=k=>{fill(x,a,0,0,1024,512);cloth(x,k)},back=(col,edge)=>{text(x,n,Q,640,78,col,440,edge);emblem(x,it.brand,Q,780,90,col,c)};
 if(d==0){base('knit');placket(x,dark,b,'#e8e8ec');hem(x,a);fill(x,b,0,462,1024,10);fill(x,c,0,486,1024,10);text(x,n[0],P+108,190,110,b,120,c);back(b,c);for(const X of[110,402])line(x,[[X,330],[X+22,420]],b,14)}
 if(d==1){base('twill');zipper(x,256,40,455);for(const X of[96,344]){stitch(x,[[X,310],[X+68,372]],dark);line(x,[[X,314],[X+68,376]],'rgba(0,0,0,.5)',10)}hem(x,dark);patch(x,it,310,160,120,52,c,a);back(b)}
 if(d==2){base('twill');placket(x,tone(a,-.1),b,'#b98a4a');for(const X of[96,316]){pocket(x,X,160,100,110,b,true);button(x,X+50,196,'#b98a4a')}for(const X of[60,200,312,452,572,768,964]){stitch(x,[[X,140],[X+(X<256?30:-20),452]],b)}stitch(x,[[0,130],[1024,130]],b);fill(x,'rgba(0,0,0,.18)',0,456,1024,56);stitch(x,[[0,462],[1024,462]],b);patch(x,it,350,465,96,38,'#b6874f','#2a1c10');back(b,dark)}
 if(d==3){base('leather');for(const X of[120,330,640,880]){const g=x.createLinearGradient(X-60,0,X+60,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');fill(x,g,X-60,0,120,512)}
  line(x,[[310,30],[196,455]],'#111',20);for(let i=0;i<48;i++)fill(x,'#d5d8de',310-114*i/48-6,30+425*i/48,11,5);zipper(x,120,250,380);zipper(x,392,250,380);for(const X of[190,322]){button(x,X,120,'#c9ccd2')}fill(x,dark,0,456,1024,56);fill(x,'#d5d8de',226,464,60,38);fill(x,'#16161a',240,474,32,18);stitch(x,[[0,135],[1024,135]],tone(a,.25));emblem(x,it.brand,Q,700,110,b,c)}
 if(d==4){fill(x,a,0,0,1024,512);quilt(x);cloth(x,'knit');zipper(x,256,30,500);patch(x,it,320,180,126,50,b,a);text(x,n,Q,610,64,b,400)}
 if(d==5){base('knit');fill(x,b,0,120,1024,54);fill(x,c,0,184,1024,18);zipper(x,256,30,460);hem(x,dark);for(const X of[10,522])for(const k of[0,18])fill(x,b,X+k-20,200,9,252);emblem(x,it.brand,370,250,38,b,c);text(x,n,Q,790,70,b,420,dark)}
 if(d==6){base('twill');fill(x,'rgba(255,255,255,.08)',0,0,1024,512);placket(x,a,tone(a,.4),b);for(const X of[100,348])line(x,[[X,300],[X+50,400]],dark,12);hem(x,dark);text(x,n,370,200,44,b,170);back(b)}
 if(d==7){fill(x,a,0,0,1024,512);camo(x,[a,b,c],r);cloth(x,'twill');zipper(x,256,30,500);for(const X of[96,316]){pocket(x,X,150,100,100,tone(a,.45),true);pocket(x,X-6,320,112,120,tone(a,.45),true)}patch(x,it,324,108,110,36,dark,b);patch(x,it,Q-140,640,280,72,dark,b)}
 if(d==8){base('cord');placket(x,tone(a,-.08),b,'#5a3b22');for(const X of[96,316])pocket(x,X,160,100,108,tone(a,.4),false);fill(x,'rgba(0,0,0,.2)',0,460,1024,52);patch(x,it,330,175,76,30,b,a);back(b)}
 if(d==9){base('twill');for(const X of[0,512,1024]){fill(x,b,X-60,0,120,512);fill(x,c,X-60,0,14,512);fill(x,c,X+46,0,14,512)}zipper(x,256,30,460);fill(x,c,0,240,200,44);fill(x,c,312,240,400,44);fill(x,c,824,240,200,44);hem(x,dark);text(x,n,370,180,54,b,170,dark);text(x,'GH RACING',142,180,40,b,170,dark);patch(x,it,112,330,96,40,b,a);text(x,n,Q,150,80,b,430,dark);text(x,String(it.brand*7+10),Q,780,240,b,400,c)}}
function shirt(x,it,[a,b,c],r){const d=it.design,n=it.brandName.toUpperCase(),P=256,Q=768;fill(x,a,0,0,1024,512);
 if(d==0)plaid(x,[a,b,c]);
 if(d==2)for(let X=8;X<1024;X+=28){fill(x,b,X,0,4,512);fill(x,alpha(c,.7),X+9,0,2,512)}
 if(d==3)floral(x,[a,b,c],r);
 if(d==5){fill(x,b,90,0,80,512);fill(x,b,342,0,80,512);fill(x,c,80,0,8,512);fill(x,c,424,0,8,512)}
 if(d==6){for(let X=0;X<1024;X+=48)fill(x,alpha(b,.5),X,0,24,512);for(let y=0;y<512;y+=48)fill(x,alpha(b,.5),0,y,1024,24)}
 if(d==7){for(let X=20;X<1024;X+=54)fill(x,b,X,0,6,512)}
 if(d==9)monogram(x,it,alpha(b,.4));
 cloth(x,d==4?'twill':d==8?'cord':'knit');
 placket(x,d==7?c:tone(a,d==3?-.1:.05),d==4?c:alpha(b,.8),d==8||d==4?'#8a5a2e':d==1?tone(b,.3):b);
 if(d==0||d==4||d==8)for(const X of[100,320]){pocket(x,X,155,92,104,d==4?b:tone(a,.45),true);button(x,X+46,188,b)}
 else if(d!=3&&d!=7){pocket(x,322,165,90,96,tone(b,d==1?-.1:0),false);emblem(x,it.brand,367,205,20,d==2?c:b,c)}
 if(d==5){text(x,n.split(' ')[0],367,140,44,c,160,b);text(x,n,Q,650,78,b,430,c);emblem(x,it.brand,Q,790,88,c,b)}
 if(d==7){text(x,n.split(' ')[0],P,640,90,b,440,c);text(x,String(it.brand*9+4),P+95,760,130,b,200,c);text(x,n.split(' ')[0],Q,620,80,b,440,c);text(x,String(it.brand*9+4),Q,800,250,b,420,c)}
 if(d==1||d==4||d==8)patch(x,it,Q-90,585,180,48,tone(a,-.25),b);
 stitch(x,[[0,96],[1024,96]],alpha(b,.35));fill(x,'rgba(0,0,0,.18)',0,492,1024,20);stitch(x,[[0,492],[1024,492]],alpha(b,.6))}
// jeans wrap: y 0 = waistband, about 470 = ankle. Each leg wraps once; side seams at x 0 and 512.
function jeans(x,it,[a,b,c],r){const d=it.design,two=d==9;fill(x,a,0,0,1024,512);if(two){fill(x,c,0,0,256,512);fill(x,c,768,0,256,512)}
 if(d==6){const k=[tone(a,.2),tone(a,-.3),c,a];for(let j=0;j<6;j++)for(let i=0;i<9;i++){const X=i*128-(j%2)*60,y=60+j*76;fill(x,k[(i*3+j*5+it.brand)%4],X,y,128,76);stitch(x,[[X,y],[X+128,y],[X+128,y+76]],b)}}
 const soft=(X,y,rx,ry,col,al)=>{for(const o of[-1024,0,1024]){x.save();x.translate(X+o,y);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,alpha(col,al));g.addColorStop(1,alpha(col,0));x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()}};
 const fade=d==1?.75:d==4||d==5?.12:.5;for(const X of[256,768]){soft(X,190,150,150,c,fade);soft(X,285,110,50,c,fade*.6)}
 if(d==1)for(let i=0;i<500;i++)soft(r()*1024,r()*512,6+r()*22,5+r()*14,c,.22);
 if(d==8)for(let i=0;i<420;i++){const X=r()*1024,y=r()*512,s=12+r()*46;soft(X,y,s,s*.6,i%3?'#e9eef6':a,i%3?.45:.7)}
 cloth(x,'twill');
 if(d==4){const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');for(const X of[140,400,650,910]){x.save();x.translate(X-128,0);fill(x,g,0,0,256,512);x.restore()}}
 for(let X=0;X<1024;X+=1024/6)for(const s of[1])for(let i=0;i<4;i++)line(x,[[X+r()*60,190+i*9+r()*8],[X+60+r()*50,200+i*11+r()*10]],alpha(c,.35),3); // whiskers
 for(let i=0;i<34;i++){const X=r()*1024,y=400+r()*70;line(x,[[X,y],[X+30+r()*60,y+r()*16-8]],i%2?alpha(c,.35):'rgba(0,0,0,.3)',4)} // ankle stacking
 fill(x,tone(a,-.14),0,0,1024,42);stitch(x,[[0,6],[1024,6]],b);stitch(x,[[0,38],[1024,38]],b);for(let X=64;X<1024;X+=146){fill(x,tone(a,.06),X,0,20,58);stitch(x,[[X+3,2],[X+3,55]],b)}
 button(x,256,22,'#c58f4c');stitch(x,[[256,44],[256,120],[232,148]],b);stitch(x,[[282,44],[282,104],[258,142]],b);
 for(const X of[0,512,1024]){line(x,[[X,40],[X,512]],'rgba(0,0,0,.35)',8);stitch(x,[[X-9,44],[X-9,470]],b);stitch(x,[[X+9,44],[X+9,470]],b)}
 for(const s of[1,-1]){stitch(x,[[256+s*180,44],[256+s*150,100],[256+s*70,118]],b)}
 pocket(x,626,100,116,120,b,false);pocket(x,794,100,116,120,b,false);patch(x,it,802,48,108,34,'#b6874f','#2a1c10');
 for(const X of[640,808])line(x,d==7?[[X,165],[X+45,135],[X+90,165]]:[[X,160],[X+44,182],[X+88,160]],d==7?c:b,6);
 fill(x,'rgba(0,0,0,.2)',0,480,1024,32);stitch(x,[[0,484],[1024,484]],b);stitch(x,[[0,500],[1024,500]],b);
 if(d==2)for(const[X,y,w]of[[256,285,100],[768,262,70],[210,190,54],[300,345,64],[730,380,46]]){x.fillStyle=tone(a,-.55);x.beginPath();x.ellipse(X,y,w*.6,16,0,0,TAU);x.fill();for(let i=0;i<26;i++){const q=X-w*.55+r()*w*1.1;line(x,[[q,y-13+r()*8],[q+r()*8-4,y+9+r()*8]],i%3?'#dfe6ee':c,2.5)}}
 if(d==3){for(const X of[0,512,1024]){pocket(x,X-50,230,100,110,b,true);line(x,[[X+60,170],[X+105,166],[X+105,250]],tone(a,.3),12)}for(const X of[256,768]){stitch(x,[[X-80,240],[X+80,240],[X+80,340],[X-80,340],[X-80,240]],b)}}
 if(d==5){const paint=['#f4f4f0','#e5482f','#ffd23f','#3f8cff','#3fd089'];for(let i=0;i<46;i++){const X=r()*1024,y=60+r()*420,k=paint[(it.brand+i%3)%5];dot(x,X,y,4+r()*11,k);for(let j=0;j<9;j++)dot(x,X+r()*60-30,y+r()*60-30,1+r()*3,k)}}
 if(d==7){for(const X of[256,768]){emblem(x,it.brand,X-46,250,34,c,b);text(x,it.brandName.toUpperCase(),X,452,30,b,190)}}}
// ---- sneakers: side view, toe to the right. t (-0.1..0.23) -> x, height (0..0.14) -> y
const sx=t=>(t+.1)/.33*1024,sy=h=>512-h/.14*512;
function shoe(x,it,[a,b,c],r){const d=it.design;const shape=(pts,col)=>{x.fillStyle=col;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](sx(p[0]),sy(p[1])));x.closePath();x.fill();stitch(x,[...pts,pts[0]].map(p=>[sx(p[0]),sy(p[1])]),'rgba(255,255,255,.35)')};
 const upper=d==1||d==2?b:a,over=d==1||d==2?a:b;fill(x,upper,0,0,1024,512);
 if(d==6)for(let i=0;i<1500;i++)dot(x,r()*1024,r()*512,2+r()*6,[b,c,'#111'][i%3]);
 if(d==7)camo(x,[a,b,c],r);
 if(d==8){const g=x.createLinearGradient(0,0,1024,0);g.addColorStop(.1,b);g.addColorStop(.5,a);g.addColorStop(.9,c);fill(x,g,0,0,1024,512)}
 if(d==9)for(let i=0;i<420;i++){let X=r()*1024,y=r()*512;const p=[[X,y]];for(let j=0;j<4;j++)p.push([X+=r()*80-40,y+=r()*60-30]);line(x,p,alpha(b,.75),2.5)}
 cloth(x,d==3||d==8?'knit':'leather');
 if(d==3||d==8){for(let y=200;y<400;y+=22)line(x,[[sx(.04),y],[sx(.2),y+30]],'rgba(255,255,255,.14)',5)}
 shape([[.135,.024],[.14,.05],[.175,.056],[.23,.046],[.23,.024]],d==8?a:over);for(let i=0;i<20;i++)dot(x,sx(.158+(i%5)*.01),sy(.05-Math.floor(i/5)*.007),4,'rgba(0,0,0,.5)'); // toe cap + perforations
 shape([[-.1,.024],[-.1,.096],[-.05,.092],[-.025,.055],[-.02,.024]],over); // heel counter
 shape([[-.06,.115],[-.02,.12],[.03,.095],[.11,.072],[.105,.058],[.02,.078],[-.05,.092]],d==1||d==2?a:tone(b,.05)); // eyestay
 if(d==1||d==2||d==6)shape([[-.1,.096],[-.1,.14],[-.02,.14],[-.035,.1]],d==6?b:a); // ankle flap
 // original side mark: a double lightning slash
 shape([[-.06,.066],[.04,.046],[.035,.06],[.14,.052],[.03,.033],[.036,.047]],d==8?'#ffffff':c);
 line(x,[[sx(-.085),sy(.08)],[sx(-.03),sy(.072)]],c,9);emblem(x,it.brand,sx(-.062),sy(.052),30,d==8?'#fff':c,b);
 text(x,it.brandName.toUpperCase(),sx(.075),sy(.034),28,d==3||d==8?'#fff':tone(upper==a?b:a,0),180);
 if(d==5){const g=x.createLinearGradient(0,150,0,400);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');fill(x,g,0,0,1024,512)}
 // midsole and outsole
 const sole=d==2?'#e8dcc0':d==7||d==9?tone(b,.6):'#efeee9';fill(x,sole,0,sy(.027),1024,sy(.008)-sy(.027));stitch(x,[[0,sy(.022)],[1024,sy(.022)]],'rgba(120,120,120,.9)');
 if(d==3||d==8)for(let X=sx(-.09);X<sx(.0);X+=34){x.fillStyle=alpha(c,.9);x.beginPath();x.ellipse(X,sy(.017),13,20,0,0,TAU);x.fill()}
 fill(x,d==3||d==8?tone(a,-.3):c,0,sy(.008),1024,512-sy(.008));for(let X=0;X<1024;X+=26)fill(x,'rgba(0,0,0,.35)',X,sy(.006),9,30)}
function paintItem(it,cols,size){const cv=document.createElement('canvas');cv.width=cv.height=size;const x=cv.getContext('2d'),r=rng(it.design*101+it.brand*13+7);x.scale(size/1024,size/1024);
 if(it.cat=='tee')tee(x,it,cols,r);else if(it.cat=='hoodie')tee(x,it,cols,r,true);else if(it.cat=='jacket')jacket(x,it,cols,r);else if(it.cat=='shirt')shirt(x,it,cols,r);else if(it.cat=='jeans')jeans(x,it,cols,r);else shoe(x,it,cols,r);
 return cv}
// GPU textures, a small cache so only worn items stay in memory
const cache=new Map();
function texture(id,cols){const key=id+cols.join();let t=cache.get(key);if(t){cache.delete(key);cache.set(key,t);return t}
 const art=paintItem(DRIP.items[id],cols,1024);gl.activeTexture(gl.TEXTURE7);t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 cache.set(key,t);if(cache.size>32){const[k,old]=cache.entries().next().value;gl.deleteTexture(old);cache.delete(k)}return t}
// flat product shot for the store cards
const SHAPES={
 tee:'M82 30 Q120 52 158 30 L208 52 L228 98 L192 112 L182 92 L182 214 Q120 222 58 214 L58 92 L48 112 L12 98 L32 52Z',
 long:'M84 30 Q120 50 156 30 L196 46 Q212 90 228 190 L198 200 L176 100 L180 214 Q120 222 60 214 L64 100 L42 200 L12 190 Q28 90 44 46Z',
 jeans:'M68 18 L172 18 L186 90 L188 224 L138 226 L121 90 L119 90 L102 226 L52 224 L54 90Z',
 baggy:'M66 18 L174 18 L194 90 L206 224 L134 226 L121 92 L119 92 L106 226 L34 224 L46 90Z'};
function thumb(cv,it,cols=it.colors){const x=cv.getContext('2d'),W=240;x.setTransform(cv.width/W,0,0,cv.width/W,0,0);x.clearRect(0,0,W,W);const art=paintItem(it,cols,512),shoe_=it.cat=='shoe';
 let p;if(shoe_){p=new Path2D('M18 168 L16 112 Q18 96 34 98 L66 108 Q82 92 100 88 L150 128 Q214 138 228 160 Q234 176 224 186 L26 188 Q16 184 18 168Z');if(it.base=='high'||it.base=='retrokicks')p=new Path2D('M18 168 L18 70 Q22 56 40 60 L90 66 L150 128 Q214 138 228 160 Q234 176 224 186 L26 188 Q16 184 18 168Z')}
 else p=new Path2D(SHAPES[it.cat=='jeans'?(it.base=='baggy'?'baggy':'jeans'):it.cat=='tee'||it.base=='shirtss'?'tee':'long']);
 x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=10;x.shadowOffsetY=6;x.fillStyle=cols[0];x.fill(p);x.restore();x.save();x.clip(p);
 if(shoe_){const top=it.base=='high'||it.base=='retrokicks'?30:62;x.drawImage(art,0,0,512,256,14,top,220,190-top)}
 else if(it.cat=='jeans'){x.drawImage(art,0,0,256,256,46,18,74,210);x.drawImage(art,0,0,256,256,120,18,74,210)}
 else{x.drawImage(art,0,0,256,256,10,26,110,194);x.drawImage(art,256,0,256,256,120,26,110,194);x.drawImage(art,0,256,256,256,68,42,104,125)}
 const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(.3,'rgba(255,255,255,.1)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=g;x.fillRect(0,0,W,W);x.restore();
 x.lineWidth=1.5;x.strokeStyle='rgba(0,0,0,.55)';x.stroke(p);
 const L=(d,c='rgba(0,0,0,.35)',w=2)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke(new Path2D(d))};
 if(it.cat=='hoodie'){x.fillStyle=cols[0];const h=new Path2D('M82 32 Q78 6 120 6 Q162 6 158 32 Q120 78 82 32Z');x.fill(h);x.fillStyle='rgba(0,0,0,.22)';x.fill(h);L('M92 30 Q120 62 148 30 Q120 16 92 30');L('M110 54 L106 96 M130 54 L134 96','#eee',2.5)}
 else if(it.cat=='jacket'||it.cat=='shirt'){x.fillStyle=cols[it.cat=='jacket'&&it.design==0?1:0];const k=new Path2D('M84 30 L104 26 L120 48 L98 58Z M156 30 L136 26 L120 48 L142 58Z');x.fill(k);L('M84 30 L104 26 L120 48 L98 58Z M156 30 L136 26 L120 48 L142 58Z')}
 else if(it.cat=='tee')L('M84 32 Q120 56 156 32','rgba(0,0,0,.4)',7);
 else if(shoe_){L('M108 100 L98 116 M122 110 L112 126 M136 120 L126 136',cols[2],4);L('M26 188 L222 187','rgba(0,0,0,.5)',3)}}
// colour of one mesh triangle, read from the art with the same mapping the 3D shader uses (for the 2D shop preview)
const pixels=new Map(),clamp01=v=>v<.004?.004:v>.996?.996:v;
function sampler(id,cols,D){const key=id+cols.join();let img=pixels.get(key);if(!img){img=paintItem(DRIP.items[id],cols,512).getContext('2d').getImageData(0,0,512,512).data;pixels.set(key,img);if(pixels.size>12)pixels.delete(pixels.keys().next().value)}
 const it=DRIP.items[id],top=D.pelvis+.47*D.k,at=(u,v)=>{const o=((Math.min(511,v*512|0))*512+Math.min(511,u*512|0))*4;return[img[o],img[o+1],img[o+2],img[o+3]]};
 return(v,t)=>{const avg=k=>(v[t[0]+k]+v[t[1]+k]+v[t[2]+k])/3,bx=avg(0),by=avg(1),nz=avg(5),zone=Math.round(v[t[0]+10]),s=v[t[0]+30];let c;
  if(it.cat=='shoe'){if(zone)return cols[zone==2?2:0];c=at(clamp01((avg(31)+.1)/.33),clamp01(1-by/.9/.14)*.5)}
  else{const u=(((s/6.2831853)%1)+1)%1;c=at(u,clamp01(it.cat=='jeans'?(top-.33-by)/1.12:(top+.13-by)/.66)*.5);
   if(it.cat!='jeans'&&zone==0&&Math.abs(nz)>.3){const f=nz>0,qx=.5+(f?bx:-bx)/(f?.3:.32),qy=(top+(f?.07:.09)-by)/(f?.36:.4);
    if(qx>0&&qx<1&&qy>0&&qy<1){const pr=at(qx*.5+(f?0:.5),.5+qy*.5),a=pr[3]/255;c=c.map((n,i)=>n*(1-a)+pr[i]*a)}}}
  return'#'+[0,1,2].map(i=>(c[i]|0).toString(16).padStart(2,'0')).join('')}}
window.DripArt={texture,thumb,paintItem,sampler};
})();

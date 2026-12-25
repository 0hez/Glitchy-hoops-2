// Profile (JSON save), menus, builder, locker, menu camera
const DEF={version:1,body:{height:77,wingspan:82,weight:200,shoulders:100},attr:{three:70,handle:70,speed:70},gear:{skin:'#8a5a3c',top:'#eeeef5',shorts:'#141a4d',shoes:'#e64d1a',hoodie:false,sleeve:true},vc:5000};
let profile=structuredClone(DEF);try{const d=JSON.parse(localStorage.getItem('hoops'));if(d&&d.version==1)for(const key in DEF)profile[key]=typeof DEF[key]=='object'?{...DEF[key],...d[key]}:d[key]??DEF[key]}catch{}
const BODY=profile.body,ATTR=profile.attr,GEAR=profile.gear;let mode='menu';
const save=()=>{try{localStorage.setItem('hoops',JSON.stringify(profile))}catch{}};
// Body limits the attribute caps
const caps=()=>{const tall=BODY.height-77,long=BODY.wingspan-BODY.height,heavy=BODY.weight-200,f=v=>Math.round(clamp(v,40,99));
 return{three:f(92-tall-(long-5)*1.5),handle:f(90-tall*2.5-(long-5)),speed:f(90-tall*1.5-heavy*.2)}};
const tier=v=>v>=95?'Legend':v>=90?'Hall of Fame':v>=83?'Gold':v>=75?'Silver':v>=65?'Bronze':'No badge';
const NAMES={height:['Height (in)',70,87],wingspan:['Wingspan (in)',70,92],weight:['Weight (lb)',160,280],shoulders:['Shoulders (%)',85,120],three:['Three-point'],handle:['Ball handle'],speed:['Speed']};
const cam={az:0,v:0,d:4.6,vd:0,y:1.6,vy:0,l:1,vl:0},view={hero:[4.6,1.6,1],face:[1.7,1.85,1.62],feet:[2.2,.8,.25],court:[9,4.5,1]};let shotView='hero',spinV=0,zoom=1;
function menuCam(dt){const[d,y,l]=view[shotView],K=BODY.height/77;spinV*=Math.exp(-3*dt);cam.az+=spinV*dt;
 spring(cam,'d','vd',d*zoom,6,dt);spring(cam,'y','vy',y*K,6,dt);spring(cam,'l','vl',l*K,6,dt);
 eye=[P.x+sin(cam.az)*cam.d,cam.y,P.z-cos(cam.az)*cam.d];look=[P.x,cam.l-cam.d*.2,P.z]}
const slider=(group,key,max)=>{const[n,lo=40,hi=99]=NAMES[key];return`<label><span>${n}</span><input type="range" min="${lo}" max="${group=='attr'?max:hi}" value="${profile[group][key]}" data-g="${group}" data-key="${key}"><b>${profile[group][key]}</b></label>`};
function show(page,tab){const C=caps();for(const a in ATTR)ATTR[a]=min(ATTR[a],C[a]);save();
 mode=page=='play'?'play':'menu';document.body.classList.toggle('menu',mode=='menu');
 input.x=input.y=0;input.shoot=false;input.queue=null;P.x=0;P.z=.5;P.vx=P.vz=0;cr=shot=move=null;state='dribble';ball=palm();vel=[0,-2,0];eye=null;
 if(page=='play'){ui.innerHTML='<button id="home" data-go="home">Menu</button>';return}
 const ovr=Math.round((ATTR.three+ATTR.handle+ATTR.speed)/3);shotView=tab||'hero';
 let body=`<div class="tiles"><button data-go="play">Practice court</button><button data-go="build">MyPLAYER builder</button><button data-go="locker">Locker room</button></div>`;
 if(page=='build')body=['height','wingspan','weight','shoulders'].map(q=>slider('body',q)).join('')+Object.keys(ATTR).map(q=>slider('attr',q,C[q])+`<div>Cap ${C[q]}, ${tier(ATTR[q])}</div>`).join('');
 if(page=='locker')body=['skin','top','shorts','shoes'].map(q=>`<label><span>${q[0].toUpperCase()+q.slice(1)}</span><input type="color" value="${GEAR[q]}" data-g="gear" data-key="${q}"></label>`).join('')+
  `<button data-wear="hoodie">${GEAR.hoodie?'Take off hoodie set':'Wear hoodie set'}</button><button data-wear="sleeve">${GEAR.sleeve?'Remove arm sleeve':'Add arm sleeve'}</button><br><button data-view="hero">Full body</button><button data-view="face">Face</button><button data-view="feet">Sneakers</button><button data-view="court">Court</button><button data-go="export">Show save data</button>`;
 if(page=='export')body=`<textarea rows="8" style="width:100%" readonly>${JSON.stringify(profile,null,1)}</textarea>`;
 ui.innerHTML=`<header><span>${ovr} OVR</span><span>${profile.vc} VC</span></header><section>${page!='home'?'<button data-go="home">Back</button>':''}${body}</section>`;ui.dataset.page=page}
ui.onclick=e=>{const d=e.target.dataset;if(d.go)show(d.go);if(d.wear){GEAR[d.wear]=!GEAR[d.wear];save();show('locker')}if(d.view)shotView=d.view};
ui.oninput=e=>{const d=e.target.dataset;if(!d.g)return;profile[d.g][d.key]=e.target.type=='range'?+e.target.value:e.target.value;if(e.target.type=='range')e.target.nextElementSibling.textContent=e.target.value;save()};
ui.onchange=e=>{if(e.target.type=='range'){const y=ui.querySelector('section').scrollTop;show(ui.dataset.page,shotView);ui.querySelector('section').scrollTop=y}};
// Turntable with inertia and pinch zoom in menus; joystick in practice
const touches=new Map(),play=[c.onpointerdown,c.onpointermove,c.onpointerup];
c.onpointerdown=e=>{if(mode=='play')return play[0](e);touches.set(e.pointerId,[e.clientX,e.clientY]);spinV=0;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(mode=='play')return play[1](e);const old=touches.get(e.pointerId);if(!old)return;const now=[e.clientX,e.clientY];
 if(touches.size==2){const o=[...touches].find(q=>q[0]!=e.pointerId)[1];zoom=clamp(zoom*hypot(old[0]-o[0],old[1]-o[1])/max(1,hypot(now[0]-o[0],now[1]-o[1])),.6,1.6)}
 else{const dx=(now[0]-old[0])*.01;cam.az+=dx;spinV=dx*40}touches.set(e.pointerId,now)};
c.onpointerup=c.onpointercancel=e=>{touches.delete(e.pointerId);if(mode=='play')play[2](e)};
show('home');requestAnimationFrame(frame);

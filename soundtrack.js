'use strict';
// Official soundtrack: plays back to back through menus and games, with a tab to pick a song.
(()=>{
const BUILT=[['I Know There’s Gonna Be (Good Times)','Jamie xx ft. Young Thug, Popcaan','music1.mp3'],['Addicted','OsamaSon','music2.mp3'],['The Whole World Is Free','OsamaSon','music3.mp3'],
 ['Batman (prod. dadanny)','dadanny','music4.mp3'],['Celine','SK8STAR','music5.mp3'],['ForMyFolks','SK8STAR','music6.mp3'],['No Opps','SK8STAR','music7.mp3']];
const KEY='ghh-music';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
let off=!!saved.off,gone=Array.isArray(saved.gone)?saved.gone:[],last=saved.last||'',i=0,wired=false,fails=0;
const a=new Audio();a.preload='auto';
// Stream mode: the game makes no sound at all, so it never takes the device's audio from a stream
let quiet=false;try{quiet=localStorage.getItem('ghh-stream')=='1'}catch{}
if(quiet){off=true;a.preload='none';
 // stand-in that loads the sound files but is not connected to the speakers
 const Off=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 window.AudioContext=window.webkitAudioContext=function(){const c=new Off(1,1,44100);c.resume=c.suspend=()=>Promise.resolve();return c}}
const stream=on=>{try{localStorage.setItem('ghh-stream',on?'1':'')}catch{}location.reload()};
// with the music paused, game sounds mix with YouTube, Twitch or Kick instead of cutting them off (iPhone / iPad)
const mix=()=>{try{if(navigator.audioSession)navigator.audioSession.type=off?'ambient':'auto'}catch{}};mix();
const save=()=>{mix();try{localStorage.setItem(KEY,JSON.stringify({off,gone,last}))}catch{}};
// built-in songs that were not removed, plus songs added on this phone, in a random order
let TRACKS=BUILT.filter(t=>!gone.includes(t[2]));
function shuffle(){for(let n=TRACKS.length-1;n>0;n--){const m=Math.random()*(n+1)|0;[TRACKS[n],TRACKS[m]]=[TRACKS[m],TRACKS[n]]}
 if(TRACKS.length>1&&TRACKS[0][2]==last)TRACKS.push(TRACKS.shift());if(TRACKS[0]){last=TRACKS[0][2];save()}}
function load(n){if(!TRACKS.length){a.pause();a.removeAttribute('src');draw();return}i=(n+TRACKS.length)%TRACKS.length;a.src=TRACKS[i][2];draw()}
function start(){if(quiet){off=false;save();return stream(false)}off=false;save();if(TRACKS.length)a.play().then(draw,draw)}
a.addEventListener('ended',()=>{load(i+1);start()});
a.addEventListener('playing',()=>{fails=0;draw()});a.addEventListener('pause',()=>draw());
a.addEventListener('error',()=>{if(++fails<TRACKS.length){load(i+1);if(!off)start()}else draw()});
const make=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const open=make('button',{id:'mbtn',type:'button',textContent:'♫ Soundtrack'}),panel=make('div',{id:'mpanel',hidden:true});
document.head.insertAdjacentHTML('beforeend',`<style>#mbtn{position:fixed;z-index:60;left:8px;top:calc(env(safe-area-inset-top) + 92px);background:#000a;color:#fff;border:1px solid #ffffff55;border-radius:10px;padding:7px 10px;font:700 12px system-ui}
body:has(#sel:not([hidden])) #mbtn{display:none}body:has(#carousel:not([hidden])) #mbtn{top:calc(env(safe-area-inset-top) + 102px)}
#mpanel{position:fixed;z-index:61;left:8px;right:8px;max-width:420px;top:calc(env(safe-area-inset-top) + 132px);background:#14101ff5;border:2px solid #8a5cff;border-radius:14px;padding:10px;color:#fff;font:600 14px system-ui;max-height:60vh;overflow:auto}#mpanel[hidden]{display:none}
#mpanel button{display:block;width:100%;text-align:left;margin:6px 0;padding:10px;border-radius:9px;border:1px solid #ffffff33;background:#ffffff14;color:#fff;font:inherit}#mpanel button.on{background:#8a5cff}#mpanel small{display:block;opacity:.75}</style>`);
function draw(){if(panel.hidden)return;
 panel.replaceChildren(make('b',{textContent:!TRACKS.length?'No songs. Add some in the mod tool.':fails>=TRACKS.length?'Songs not found. Add music1.mp3, music2.mp3 and music3.mp3.':'Official soundtrack'}),
  ...TRACKS.map(([title,artist],n)=>make('button',{type:'button',className:n==i?'on':'',onclick:()=>{fails=0;load(n);start()}},title,make('small',{textContent:artist}))),
  make('button',{type:'button',textContent:a.paused?'▶ Play':'❚❚ Pause',onclick:()=>{if(a.paused)start();else{off=true;a.pause();save()}}}),
  make('button',{type:'button',className:quiet?'on':'',textContent:quiet?'Stream mode: ON (tap for game sound)':'Stream mode: silence the game',onclick:()=>{if(quiet){stream(false)}else{off=true;a.pause();save();stream(true)}}}),
  make('button',{type:'button',textContent:'Next song',onclick:()=>{load(i+1);start()}}),
  make('button',{type:'button',textContent:'Close',onclick:()=>{panel.hidden=true}}))}
open.onclick=()=>{panel.hidden=!panel.hidden;draw()};
// taps inside the player must not also reach the game underneath
for(const e of[open,panel])for(const t of['pointerdown','touchstart'])e.addEventListener(t,v=>v.stopPropagation());
document.body.append(open,panel);shuffle();load(0);
// coming back to the game deals a new order without cutting off the song that is playing
document.addEventListener('visibilitychange',()=>{if(document.hidden||!TRACKS.length)return;const now=TRACKS[i];shuffle();i=Math.max(0,TRACKS.indexOf(now));draw()});
// ---------- songs added from a file are kept in this phone's storage
const db=new Promise((ok,no)=>{const r=indexedDB.open('ghh-songs',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(mode,fn)=>db.then(d=>new Promise((ok,no)=>{const t=d.transaction('s',mode),r=fn(t.objectStore('s'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)}));
let live=null;
function include(id,song){if(live)return;TRACKS.splice(Math.random()*(TRACKS.length+1)|0,0,[song.name,'Added on this phone',URL.createObjectURL(song.blob),id])}
function current(change){const now=TRACKS[i];change();const n=TRACKS.indexOf(now);if(n>=0){i=n;draw()}else{load(Math.min(i,TRACKS.length-1));if(!off)start()}}
db.then(()=>tx('readonly',s=>s.getAllKeys())).then(async ids=>{for(const id of ids){const song=await tx('readonly',s=>s.get(id));const now=TRACKS[i];include(id,song);if(now)i=TRACKS.indexOf(now);else load(0)}draw()}).catch(()=>{});
window.MUSIC={
 live(list){list=list||null;if(JSON.stringify(list)==JSON.stringify(live))return;live=list;const now=TRACKS[i]?.[2];
  TRACKS=list?list.map(t=>[t.title,t.artist,t.src]):BUILT.filter(t=>!gone.includes(t[2]));shuffle();fails=0;
  const n=TRACKS.findIndex(t=>t[2]==now);if(n>=0){i=n;draw()}else{load(0);if(!off&&TRACKS.length)a.play().catch(()=>{})}},
 async add(files){for(const f of files){const song={name:f.name.replace(/\.[^.]+$/,''),blob:f},id=await tx('readwrite',s=>s.add(song));current(()=>include(id,song))}},
 async remove(t){if(t[3]!==undefined)await tx('readwrite',s=>s.delete(t[3]));else{gone.push(t[2]);save()}current(()=>TRACKS.splice(TRACKS.indexOf(t),1))},
 restore(){current(()=>{for(const t of BUILT)if(gone.includes(t[2]))TRACKS.push(t);gone=[];save()})},
 // owner tools: every change here reaches all players
 controls(redraw){const msg=make('div',{}),key=()=>{try{return localStorage.getItem('ghh-admin')||''}catch{return''}};
  const current=()=>live||BUILT.map(([title,artist,src])=>({title,artist,src}));
  const publish=list=>{if(!key()||!window.net?.ready()){msg.textContent='Connect with your admin key first (MOD button).';return}window.net.send({t:'admin',key:key(),cmd:'music',list});msg.textContent='Sent to everyone…';setTimeout(redraw,800)};
  const input=make('input',{type:'file',accept:'audio/mpeg,.mp3',multiple:true,onchange:async()=>{const added=[];
   for(const f of input.files){msg.textContent='Uploading '+f.name+'…';try{const r=await fetch('api/song?title='+encodeURIComponent(f.name.replace(/\.[^.]+$/,'')),{method:'POST',headers:{'x-admin-key':encodeURIComponent(key())},body:f}),d=await r.json();if(!r.ok)throw Error(d.err);added.push(d)}catch(e){msg.textContent=f.name+': '+e.message;break}}
   if(added.length)publish([...current(),...added])}});
  return[make('label',{},'Add MP3s for everyone ',input),msg,...current().map(t=>make('button',{type:'button',textContent:'✕ Remove '+t.title,onclick:()=>publish(current().filter(o=>o.src!=t.src))})),
   make('button',{type:'button',textContent:'Remove ALL songs',onclick:()=>{if(confirm('Remove every song for all players?'))publish([])}}),
   make('button',{type:'button',textContent:'Bring back original songs',onclick:()=>publish(null)})]}};
// phones only allow sound after a tap, so the first one starts the music
function first(){if(!wired){wired=true;try{unlockAudio();if(audio){const g=audio.createGain();g.gain.value=.45;audio.createMediaElementSource(a).connect(g).connect(audio.destination)}}catch{}}
 if(audio&&audio.state!='running')audio.resume();if(!off&&a.paused)a.play().catch(()=>{})}
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,first,true);
// switching tabs or apps pauses the music and game sounds; coming back picks up where it left off
let held=false;
const away=()=>{if(!a.paused){held=true;a.pause()}if(audio&&audio.state=='running')audio.suspend().catch(()=>{})};
const back=()=>{if(audio&&audio.state!='running')audio.resume().catch(()=>{});if(held){held=false;if(!off)a.play().catch(()=>{})}};
document.addEventListener('visibilitychange',()=>document.hidden?away():back());
addEventListener('pagehide',away);addEventListener('pageshow',e=>{if(e.persisted)back()});
})();

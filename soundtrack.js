'use strict';
// Official soundtrack: plays back to back through menus and games, with a tab to pick a song.
(()=>{
const TRACKS=[['I Know There’s Gonna Be (Good Times)','Jamie xx ft. Young Thug, Popcaan','music1.mp3'],['Addicted','OsamaSon','music2.mp3'],['The Whole World Is Free','OsamaSon','music3.mp3']];
const KEY='ghh-music';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
let i=saved.i>=0&&saved.i<TRACKS.length?saved.i|0:0,off=!!saved.off,wired=false,fails=0;
const a=new Audio();a.preload='auto';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({i,off}))}catch{}};
function load(n){i=(n+TRACKS.length)%TRACKS.length;a.src=TRACKS[i][2];save();draw()}
function start(){off=false;save();a.play().then(draw,draw)}
a.addEventListener('ended',()=>{load(i+1);start()});
a.addEventListener('playing',()=>{fails=0;draw()});a.addEventListener('pause',()=>draw());
a.addEventListener('error',()=>{if(++fails<TRACKS.length){load(i+1);if(!off)start()}else draw()});
const make=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const open=make('button',{id:'mbtn',type:'button',textContent:'♫ Soundtrack'}),panel=make('div',{id:'mpanel',hidden:true});
document.head.insertAdjacentHTML('beforeend',`<style>#mbtn{position:fixed;z-index:60;left:8px;top:calc(env(safe-area-inset-top) + 92px);background:#000a;color:#fff;border:1px solid #ffffff55;border-radius:10px;padding:7px 10px;font:700 12px system-ui}
#mpanel{position:fixed;z-index:61;left:8px;right:8px;max-width:420px;top:calc(env(safe-area-inset-top) + 132px);background:#14101ff5;border:2px solid #8a5cff;border-radius:14px;padding:10px;color:#fff;font:600 14px system-ui}#mpanel[hidden]{display:none}
#mpanel button{display:block;width:100%;text-align:left;margin:6px 0;padding:10px;border-radius:9px;border:1px solid #ffffff33;background:#ffffff14;color:#fff;font:inherit}#mpanel button.on{background:#8a5cff}#mpanel small{display:block;opacity:.75}</style>`);
function draw(){if(panel.hidden)return;
 panel.replaceChildren(make('b',{textContent:fails>=TRACKS.length?'Songs not found. Add music1.mp3, music2.mp3 and music3.mp3.':'Official soundtrack'}),
  ...TRACKS.map(([title,artist],n)=>make('button',{type:'button',className:n==i?'on':'',onclick:()=>{fails=0;load(n);start()}},title,make('small',{textContent:artist}))),
  make('button',{type:'button',textContent:a.paused?'▶ Play':'❚❚ Pause',onclick:()=>{if(a.paused)start();else{off=true;a.pause();save()}}}),
  make('button',{type:'button',textContent:'Next song',onclick:()=>{load(i+1);start()}}),
  make('button',{type:'button',textContent:'Close',onclick:()=>{panel.hidden=true}}))}
open.onclick=()=>{panel.hidden=!panel.hidden;draw()};
// taps inside the player must not also reach the game underneath
for(const e of[open,panel])for(const t of['pointerdown','touchstart'])e.addEventListener(t,v=>v.stopPropagation());
document.body.append(open,panel);load(i);
// phones only allow sound after a tap, so the first one starts the music
function first(){if(!wired){wired=true;try{unlockAudio();if(audio){const g=audio.createGain();g.gain.value=.45;audio.createMediaElementSource(a).connect(g).connect(audio.destination)}}catch{}}
 if(audio&&audio.state!='running')audio.resume();if(!off&&a.paused)a.play().catch(()=>{})}
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,first,true);
})();

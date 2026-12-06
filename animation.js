'use strict';
// Browser port of FloatingCirclesFlow/src/ofApp.cpp and ofApp.h.
// Audio time is the master clock, replacing native ofSoundPlayer / live OSC.
const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d'), music = $('music');
const baseRadii = [.13,.10,.077,.035,.026,.043];
const orbitX = [.17,.15,.145], orbitY = [.20,.18,.19];
const orbitSpeed = [.27,-.235,.205], orbitPhase = [2.4,.2,4.6];
const palettes = [['#c6b1ea','#f2b49b','#a7cfc4','#e7ce82'],['#83b5e5','#b6a0e1','#82c9cf','#b9ceda'],['#eca39e','#ebc58f','#d5a0c5','#efbcac']];
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
let w=1,h=1,bar=0,phase=2,visualTime=0,active=0,pending=0;
let colors=Array(6).fill('#8a858f'), guideX=0,guideY=0,targetX=0,targetY=0,spread=1,targetSpread=1;
let started=false,finished=false,busy=false,hidden=false,last=performance.now(),lastStatus='';
music.volume=.85;
function resize(){const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const dpr=window.devicePixelRatio||1;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);}
function centerAt(i,t){const paths=[[.47+.18*Math.sin(t*.16+.2)+.035*Math.sin(t*.51),.47+.13*Math.sin(t*.19+1)],[.70+.12*Math.sin(t*.135+2.5),.38+.17*Math.sin(t*.16+2.1)],[.29+.16*Math.sin(t*.145+4.2),.61+.14*Math.sin(t*.21+4)]];const p=i%3;let [x,y]=paths[p];if(i>=3){const a=t*orbitSpeed[p]+orbitPhase[p];x+=orbitX[p]*Math.cos(a);y+=orbitY[p]*Math.sin(a);}const breathing=.96+.04*Math.cos(t*Math.PI/16),steering=i<3?.105:.13;x=w*(.5+(x-.5)*spread*breathing+guideX*steering);y=h*(.5+(y-.5)*spread*breathing+guideY*steering);const edge=Math.min(w,h)*(baseRadii[i]*1.06+.025);return [clamp(x,edge,w-edge),clamp(y,edge,h-edge)];}
function beginBar(n){bar=n;active=pending;colors=baseRadii.map((_,i)=>palettes[active][(n-1+i)%4]);phase=0;}
function sync(){const t=clamp(music.currentTime||0,0,96);const next=Math.min(48,Math.floor(t/2)+1);if(next!==bar)beginBar(next);phase=t-(bar-1)*2;visualTime=t;}
function updateUI(){const state=finished?'ENDED':!started?'READY':music.paused?'PAUSED':'PLAYING';const status=`LOCAL AUDIO / ${state} / 120 BPM / 4/4 / BAR ${bar} OF 48`;if(status!==lastStatus){$('status').textContent=status;lastStatus=status;}$('detail').textContent=`Palette ${active+1}${pending!==active?' → '+(pending+1)+' next bar':''} / Spread ${targetSpread.toFixed(1)}`;$('play').textContent=finished?'Replay':started&&!music.paused?'Pause':'Play';document.querySelectorAll('[data-palette]').forEach(b=>{const i=Number(b.dataset.palette);b.setAttribute('aria-pressed',String(i===active));b.dataset.pending=String(i===pending&&i!==active);});}
function frame(now){const dt=Math.min(.25,(now-last)/1000);last=now;if(started&&!music.paused&&!finished){sync();const ease=1-Math.exp(-dt*4);guideX+=(targetX-guideX)*ease;guideY+=(targetY-guideY)*ease;spread+=(targetSpread-spread)*ease;}ctx.fillStyle='#18191c';ctx.fillRect(0,0,w,h);const pulse=bar===0?1:1+.055*Math.exp(-phase*6);for(let i=0;i<6;i++){const [x,y]=centerAt(i,visualTime);ctx.beginPath();ctx.arc(x,y,Math.min(w,h)*baseRadii[i]*pulse,0,Math.PI*2);ctx.fillStyle=colors[i];ctx.fill();}updateUI();requestAnimationFrame(frame);}
function error(msg){$('error').textContent=msg;$('error').hidden=false;}
async function play(restart=false){if(busy)return;busy=true;try{if(restart||!started||finished){music.pause();music.currentTime=0;finished=false;visualTime=0;beginBar(1);}await music.play();started=true;sync();$('start').hidden=true;$('error').hidden=true;}catch(e){error('Could not start audio. Click Play again or reload the page.');console.error(e);}finally{busy=false;updateUI();}}
function toggle(){if(busy)return;if(started&&!music.paused&&!finished){sync();music.pause();updateUI();}else play();}
music.addEventListener('ended',()=>{finished=true;visualTime=96;if(bar!==48)beginBar(48);phase=2;updateUI();});music.addEventListener('error',()=>error('Audio file could not be loaded. Make sure music.mp3 is beside index.html.'));
function point(e){const r=canvas.getBoundingClientRect();targetX=clamp((e.clientX-r.left)/r.width*2-1,-1,1);targetY=clamp((e.clientY-r.top)/r.height*2-1,-1,1);}
canvas.addEventListener('pointermove',point);canvas.addEventListener('pointerdown',point);
function changeSpread(d){targetSpread=clamp(Math.round((targetSpread+d)*10)/10,.6,1.6);updateUI();}
function selectPalette(p){pending=p;updateUI();}
async function fullscreen(){try{if(document.fullscreenElement){await document.exitFullscreen();}else if($('stage').requestFullscreen){await $('stage').requestFullscreen();}else{error('Fullscreen is not available in this browser.');}}catch(e){error('Fullscreen is not available in this browser.');}}
function toggleUI(){hidden=!hidden;$('info').hidden=hidden;$('controls').hidden=hidden;$('show').hidden=!hidden;}
$('startButton').onclick=()=>play();$('play').onclick=toggle;$('restart').onclick=()=>play(true);$('less').onclick=()=>changeSpread(-.1);$('more').onclick=()=>changeSpread(.1);$('fullscreen').onclick=fullscreen;$('hide').onclick=toggleUI;$('show').onclick=toggleUI;document.querySelectorAll('[data-palette]').forEach(b=>b.onclick=()=>selectPalette(Number(b.dataset.palette)));
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;const k=e.key.toLowerCase();if(k===' '&&e.target instanceof HTMLButtonElement)return;if([' ','arrowup','arrowdown'].includes(k))e.preventDefault();if(k===' ')toggle();else if(k==='r')play(true);else if(['1','2','3'].includes(k))selectPalette(Number(k)-1);else if(k==='arrowup')changeSpread(.1);else if(k==='arrowdown')changeSpread(-.1);else if(k==='f')fullscreen();else if(k==='h')toggleUI();});
window.addEventListener('resize',resize);resize();requestAnimationFrame(frame);

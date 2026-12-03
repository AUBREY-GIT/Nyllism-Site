var Ne=Object.defineProperty;var Ce=(o,s,a)=>s in o?Ne(o,s,{enumerable:!0,configurable:!0,writable:!0,value:a}):o[s]=a;var E=(o,s,a)=>Ce(o,typeof s!="symbol"?s+"":s,a);import{ak as d,a as Me,r as k,j as e,al as Pe,am as ee,O as G,l as te,m as se,V as Y,W as ae,_ as Ee,S as Te,e as ie,T as ne,ac as Re,ad as re,D as ze,an as le,ao as Ae,ap as me,aq as Ie,ar as $e,X as We,as as oe}from"./index-ZV9b13Fb.js";import{B as ce}from"./box-zRnRM5sa.js";const de=new Map;function Le(o){let s=de.get(o);return s||(s=new Image,s.src=o,de.set(o,s)),s}const $=(o,s)=>o.x<s.x+s.w&&o.x+o.w>s.x&&o.y<s.y+s.h&&o.y+o.h>s.y;class O{constructor(s){E(this,"project");E(this,"entities");E(this,"player",null);E(this,"score",0);E(this,"totalCollectibles",0);E(this,"status","playing");E(this,"message","");E(this,"time",0);E(this,"input",{left:!1,right:!1,jump:!1});E(this,"jumpQueued",!1);E(this,"scripts",new Map);E(this,"messageTimer",0);E(this,"camera",{x:0,y:0,scale:1});var a;this.project=structuredClone(s),this.entities=this.project.entities.map(p=>({...p,vx:0,vy:0,baseX:p.x,baseY:p.y,dir:1,collected:!1,onGround:!1,clock:0})),this.totalCollectibles=this.entities.filter(p=>p.behavior==="collect").length,this.player=this.entities.find(p=>p.behavior==="player")??null;for(const p of this.entities)if((a=p.script)!=null&&a.trim())try{this.scripts.set(p.id,new Function("self","ctx",p.script))}catch{}}reset(){for(const s of this.entities)s.x=s.baseX,s.y=s.baseY,s.vx=0,s.vy=0,s.dir=1,s.collected=!1,s.onGround=!1,s.clock=0;this.score=0,this.status="playing",this.message="",this.messageTimer=0,this.time=0}pressJump(){this.jumpQueued=!0}say(s){this.message=s,this.messageTimer=1.4}respawn(){this.player&&(this.player.x=this.player.baseX,this.player.y=this.player.baseY,this.player.vx=0,this.player.vy=0,this.say("Back to the start"))}step(s){if(this.status!=="playing")return;this.time+=s,this.messageTimer>0&&(this.messageTimer-=s,this.messageTimer<=0&&(this.message=""));const a=this.player,p=this.entities.filter(n=>n.solid&&n.visible&&n!==a);for(const n of this.entities)if(n.clock+=s,!(!n.visible||n.collected)){if(n!==a){if(n.behavior==="patrol")n.x+=n.dir*n.speed*s,n.x>n.baseX+n.range?(n.x=n.baseX+n.range,n.dir=-1):n.x<n.baseX-n.range&&(n.x=n.baseX-n.range,n.dir=1);else if(n.behavior==="spin")n.rotation+=n.speed*s;else if(n.behavior==="bob")n.y=n.baseY+Math.sin(n.clock*2)*n.amplitude;else if(n.behavior==="follow"&&a){const m=a.x+a.w/2-(n.x+n.w/2),h=a.y+a.h/2-(n.y+n.h/2),g=Math.hypot(m,h)||1,f=Math.min(n.speed,420);n.x+=m/g*f*s,n.y+=h/g*f*s}}if(n.script){const m=this.scripts.get(n.id);if(m)try{m(n,{input:this.input,dt:s,score:this.score,player:a,project:this.project,win:()=>{this.status="won",this.say("You win!")},respawn:()=>this.respawn()})}catch{this.scripts.delete(n.id)}}}if(a){const n=(this.input.right?1:0)-(this.input.left?1:0);a.vx=n*a.speed,n!==0&&(a.dir=n>0?1:-1),this.jumpQueued&&a.onGround&&(a.vy=-a.jump,a.onGround=!1),this.jumpQueued=!1,a.gravity&&(a.vy+=this.project.gravity*s),a.vy=Math.min(a.vy,1600),a.x+=a.vx*s;for(const m of p)$(a,m)&&(a.vx>0?a.x=m.x-a.w:a.vx<0&&(a.x=m.x+m.w),a.vx=0);a.y+=a.vy*s,a.onGround=!1;for(const m of p)$(a,m)&&(a.vy>0?(a.y=m.y-a.h,a.vy=0,a.onGround=!0):a.vy<0&&(a.y=m.y+m.h,a.vy=0));a.y>this.project.height+260&&this.respawn(),a.x=Math.max(-80,Math.min(a.x,this.project.width-a.w+80))}for(const n of this.entities)!n.visible||n.collected||(n.behavior==="collect"&&a&&$(a,n)?(n.collected=!0,this.score+=1,this.score===this.totalCollectibles&&this.totalCollectibles>0&&this.say("All coins collected")):n.behavior==="goal"&&a&&$(a,n)?(this.status="won",this.say("You win!")):(n.behavior==="patrol"||n.behavior==="follow")&&a&&$(a,n)&&this.respawn())}transformFor(s,a,p=1,n={x:0,y:0}){const{width:m,height:h}=s;if(a==="edit")return{x:n.x,y:n.y,scale:p};if(this.project.cameraFollow&&this.player){const f=Math.max(m/this.project.width,h/this.project.height),P=this.player.x+this.player.w/2-m/(2*f),S=this.player.y+this.player.h/2-h/(2*f),x=Math.max(0,this.project.width-m/f),y=Math.max(0,this.project.height-h/f);return this.camera.scale=f,this.camera.x=Math.max(0,Math.min(P,x)),this.camera.y=Math.max(0,Math.min(S,y)),{x:-this.camera.x*f,y:-this.camera.y*f,scale:f}}const g=Math.min(m/this.project.width,h/this.project.height);return this.camera.scale=g,{x:(m-this.project.width*g)/2,y:(h-this.project.height*g)/2,scale:g}}draw(s,a,p,n=1,m={x:0,y:0},h=null){const{width:g,height:f,dpr:P}=a;s.setTransform(P,0,0,P,0,0),s.clearRect(0,0,g,f),s.fillStyle="#07090e",s.fillRect(0,0,g,f);const S=this.transformFor(a,p,n,m);if(s.save(),s.translate(S.x,S.y),s.scale(S.scale,S.scale),s.fillStyle=this.project.background,s.fillRect(0,0,this.project.width,this.project.height),p==="edit"){s.strokeStyle="rgba(140, 160, 200, .10)",s.lineWidth=1/S.scale,s.beginPath();for(let y=0;y<=this.project.width;y+=100)s.moveTo(y,0),s.lineTo(y,this.project.height);for(let y=0;y<=this.project.height;y+=100)s.moveTo(0,y),s.lineTo(this.project.width,y);s.stroke(),s.strokeStyle="rgba(160, 141, 255, .55)",s.lineWidth=2/S.scale,s.strokeRect(0,0,this.project.width,this.project.height)}for(const x of this.entities)!x.visible||x.collected||this.drawEntity(s,x,p);if(p==="edit"&&h){const x=this.entities.find(y=>y.id===h);if(x){s.strokeStyle="#a08dff",s.lineWidth=2/S.scale,s.setLineDash([6/S.scale,4/S.scale]),s.strokeRect(x.x-1,x.y-1,x.w+2,x.h+2),s.setLineDash([]);const y=7/S.scale;s.fillStyle="#a08dff";for(const[z,R]of[[x.x,x.y],[x.x+x.w,x.y],[x.x,x.y+x.h],[x.x+x.w,x.y+x.h]])s.fillRect(z-y/2,R-y/2,y,y)}}if(s.restore(),p==="play"){s.setTransform(P,0,0,P,0,0),s.fillStyle="rgba(8, 10, 16, .72)",s.strokeStyle="rgba(120, 135, 170, .3)",s.lineWidth=1;const x=`★ ${this.score} / ${this.totalCollectibles}`;s.font="600 13px Inter, system-ui, sans-serif";const y=s.measureText(x).width+22;if(s.beginPath(),s.roundRect(14,14,y,30,8),s.fill(),s.stroke(),s.fillStyle="#ffd166",s.fillText(x,25,34),this.message){s.fillStyle="rgba(8, 10, 16, .8)",s.font="700 20px Inter, system-ui, sans-serif";const z=s.measureText(this.message).width+36;s.beginPath(),s.roundRect((g-z)/2,60,z,46,10),s.fill(),s.fillStyle="#fff",s.textAlign="center",s.fillText(this.message,g/2,90),s.textAlign="left"}}}drawEntity(s,a,p){s.save(),s.globalAlpha=a.opacity;const n=a.x+a.w/2,m=a.y+a.h/2;if(s.translate(n,m),s.rotate(a.rotation*Math.PI/180),s.translate(-n,-m),a.kind==="text"){s.fillStyle=a.color,s.font=`700 ${a.fontSize??28}px Inter, system-ui, sans-serif`,s.textBaseline="top",s.fillText(a.text||"Text",a.x,a.y),s.restore();return}if(a.behavior==="collect"){const h=Math.min(a.w,a.h)/2,g=s.createRadialGradient(n,m,1,n,m,h*2.2);g.addColorStop(0,"rgba(255, 209, 102, .45)"),g.addColorStop(1,"rgba(255, 209, 102, 0)"),s.fillStyle=g,s.fillRect(n-h*2.2,m-h*2.2,h*4.4,h*4.4),s.beginPath(),s.arc(n,m,h,0,Math.PI*2),s.fillStyle=a.color,s.fill(),s.strokeStyle="rgba(255, 255, 255, .6)",s.lineWidth=2,s.stroke(),s.restore();return}if(a.kind==="sprite"&&a.image){const h=Le(a.image);h.complete&&h.naturalWidth?s.drawImage(h,a.x,a.y,a.w,a.h):(s.fillStyle="#1a2030",s.fillRect(a.x,a.y,a.w,a.h))}else s.fillStyle=a.color,s.beginPath(),s.roundRect(a.x,a.y,a.w,a.h,Math.min(8,a.w/5,a.h/5)),s.fill();if(a.behavior==="goal"&&(s.strokeStyle="rgba(255,255,255,.85)",s.lineWidth=4,s.beginPath(),s.moveTo(a.x+8,a.y),s.lineTo(a.x+8,a.y+a.h),s.stroke()),a.behavior==="player"){const h=a.y+a.h*.32,g=Math.max(2,a.w*.09),f=a.dir*a.w*.08;s.fillStyle="#07131d",s.beginPath(),s.arc(a.x+a.w*.36+f,h,g,0,Math.PI*2),s.arc(a.x+a.w*.64+f,h,g,0,Math.PI*2),s.fill(),p==="edit"&&(s.strokeStyle="rgba(92, 200, 255, .45)",s.lineWidth=2,s.strokeRect(a.x,a.y,a.w,a.h))}s.restore()}}function Be(o){const s=JSON.stringify(o).replace(/</g,"\\u003c");return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${De(o.name)} — made with Nyllism Engine</title>
<style>
  html, body { height: 100%; margin: 0; background: #05070c; overflow: hidden; }
  #wrap { position: fixed; inset: 0; display: grid; place-items: center; }
  canvas { display: block; width: 100%; height: 100%; }
  #hint { position: fixed; left: 50%; bottom: 14px; transform: translateX(-50%);
    font: 500 11px Inter, system-ui, sans-serif; color: rgba(200,210,228,.55);
    background: rgba(8,10,16,.6); padding: 6px 12px; border-radius: 20px;
    border: 1px solid rgba(80,90,112,.35); pointer-events: none; }
  #over { position: fixed; inset: 0; display: none; place-items: center;
    background: rgba(4,6,10,.72); backdrop-filter: blur(6px); z-index: 5; }
  #over.show { display: grid; }
  #card { text-align: center; padding: 26px 32px; border-radius: 16px;
    background: #10141d; border: 1px solid #2a3242; color: #fff;
    font: 600 14px Inter, system-ui, sans-serif; }
  #card h1 { margin: 0 0 6px; font-size: 24px; }
  #card p { margin: 0 0 16px; color: #8f97ab; font-weight: 500; }
  #card button { height: 34px; padding: 0 16px; border: 0; border-radius: 8px;
    background: linear-gradient(100deg,#7c6bff,#3f8ee8); color: #fff; font-weight: 700; cursor: pointer; }
</style>
</head>
<body>
<div id="wrap"><canvas id="game"></canvas></div>
<div id="hint">Arrows / WASD to move · Space to jump · R to restart</div>
<div id="over"><div id="card"><h1>You win!</h1><p>Every coin collected.</p><button id="again">Play again</button></div></div>
<script>
const P = ${s};
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const over = document.getElementById('over');
let W = 0, H = 0, dpr = 1;
const keys = {};
let ents = [], player = null, score = 0, status = 'playing', message = '', messageTimer = 0, cam = { x: 0, y: 0, scale: 1 };
const images = {};
function img(src) { if (!images[src]) { const i = new Image(); i.src = src; images[src] = i; } return images[src]; }
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
}
function reset() {
  ents = P.entities.map(function (e) {
    return Object.assign({}, e, { vx: 0, vy: 0, baseX: e.x, baseY: e.y, dir: 1, collected: false, onGround: false, clock: 0 });
  });
  ents.forEach(function (e) {
    e.fn = null;
    if (e.script) { try { e.fn = new Function('self', 'ctx', e.script); } catch (_) { e.fn = null; } }
  });
  player = ents.filter(function (e) { return e.behavior === 'player'; })[0] || null;
  score = 0; status = 'playing'; message = ''; messageTimer = 0; over.classList.remove('show');
}
function say(text) { message = text; messageTimer = 1.4; }
function respawn() {
  if (!player) return;
  player.x = player.baseX; player.y = player.baseY; player.vx = 0; player.vy = 0; say('Back to the start');
}
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function step(dt) {
  if (status !== 'playing') return;
  if (messageTimer > 0) { messageTimer -= dt; if (messageTimer <= 0) message = ''; }
  const solids = ents.filter(function (e) { return e.solid && e.visible && e !== player; });
  const input = {
    left: !!(keys.ArrowLeft || keys.KeyA),
    right: !!(keys.ArrowRight || keys.KeyD),
    jump: !!(keys.Space || keys.ArrowUp || keys.KeyW),
  };
  for (const e of ents) {
    if (!e.visible || e.collected) continue;
    e.clock += dt;
    if (e !== player) {
      if (e.behavior === 'patrol') {
        e.x += e.dir * e.speed * dt;
        if (e.x > e.baseX + e.range) { e.x = e.baseX + e.range; e.dir = -1; }
        else if (e.x < e.baseX - e.range) { e.x = e.baseX - e.range; e.dir = 1; }
      } else if (e.behavior === 'spin') { e.rotation += e.speed * dt; }
      else if (e.behavior === 'bob') { e.y = e.baseY + Math.sin(e.clock * 2) * e.amplitude; }
      else if (e.behavior === 'follow' && player) {
        const dx = player.x + player.w / 2 - (e.x + e.w / 2);
        const dy = player.y + player.h / 2 - (e.y + e.h / 2);
        const len = Math.hypot(dx, dy) || 1;
        e.x += dx / len * Math.min(e.speed, 420) * dt;
        e.y += dy / len * Math.min(e.speed, 420) * dt;
      }
    }
    if (e.fn) {
      try {
        e.fn(e, { input: input, dt: dt, score: score, player: player, win: function () { status = 'won'; over.classList.add('show'); }, respawn: respawn });
      } catch (_) { e.fn = null; }
    }
  }
  if (player) {
    const axis = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    player.vx = axis * player.speed;
    if (axis) player.dir = axis;
    if ((keys.Space || keys.ArrowUp || keys.KeyW) && player.onGround) { player.vy = -player.jump; player.onGround = false; }
    if (player.gravity) player.vy += P.gravity * dt;
    player.vy = Math.min(player.vy, 1600);
    player.x += player.vx * dt;
    for (const s of solids) { if (s === player || !overlap(player, s)) continue;
      if (player.vx > 0) player.x = s.x - player.w; else if (player.vx < 0) player.x = s.x + s.w; player.vx = 0; }
    player.y += player.vy * dt;
    player.onGround = false;
    for (const s of solids) { if (s === player || !overlap(player, s)) continue;
      if (player.vy > 0) { player.y = s.y - player.h; player.vy = 0; player.onGround = true; }
      else if (player.vy < 0) { player.y = s.y + s.h; player.vy = 0; } }
    if (player.y > P.height + 260) respawn();
  }
  for (const e of ents) {
    if (!e.visible || e.collected) continue;
    if (e.behavior === 'collect' && player && overlap(player, e)) { e.collected = true; score++; }
    else if (e.behavior === 'goal' && player && overlap(player, e)) { status = 'won'; over.classList.add('show'); }
    else if ((e.behavior === 'patrol' || e.behavior === 'follow') && player && overlap(player, e)) respawn();
  }
}
function camera() {
  if (P.cameraFollow && player) {
    const scale = Math.max(W / P.width, H / P.height);
    const cx = player.x + player.w / 2 - W / (2 * scale);
    const cy = player.y + player.h / 2 - H / (2 * scale);
    cam.scale = scale;
    cam.x = Math.max(0, Math.min(cx, P.width - W / scale));
    cam.y = Math.max(0, Math.min(cy, P.height - H / scale));
  } else {
    cam.scale = Math.min(W / P.width, H / P.height);
    cam.x = (P.width - W / cam.scale) / 2;
    cam.y = (P.height - H / cam.scale) / 2;
  }
}
function drawEntity(e) {
  ctx.globalAlpha = e.opacity;
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(e.rotation * Math.PI / 180); ctx.translate(-cx, -cy);
  if (e.kind === 'text') {
    ctx.fillStyle = e.color; ctx.font = '700 ' + (e.fontSize || 28) + 'px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'top'; ctx.fillText(e.text || 'Text', e.x, e.y); ctx.restore(); return;
  }
  if (e.behavior === 'collect') {
    const r = Math.min(e.w, e.h) / 2;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 2.2);
    g.addColorStop(0, 'rgba(255,209,102,.4)'); g.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - r * 2.2, cy - r * 2.2, r * 4.4, r * 4.4);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = e.color; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); return;
  }
  if (e.kind === 'sprite' && e.image) { const i = img(e.image); if (i.complete) ctx.drawImage(i, e.x, e.y, e.w, e.h); }
  else { ctx.fillStyle = e.color; ctx.beginPath(); ctx.roundRect(e.x, e.y, e.w, e.h, Math.min(8, e.w / 5, e.h / 5)); ctx.fill(); }
  if (e.behavior === 'goal') { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(e.x + 8, e.y); ctx.lineTo(e.x + 8, e.y + e.h); ctx.stroke(); }
  if (e.behavior === 'player') {
    const ey = e.y + e.h * 0.32, er = Math.max(2, e.w * 0.09), off = e.dir * e.w * 0.08;
    ctx.fillStyle = '#07131d'; ctx.beginPath(); ctx.arc(e.x + e.w * 0.36 + off, ey, er, 0, Math.PI * 2); ctx.arc(e.x + e.w * 0.64 + off, ey, er, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, W, H);
  camera();
  ctx.save(); ctx.translate(-cam.x * cam.scale, -cam.y * cam.scale); ctx.scale(cam.scale, cam.scale);
  ctx.fillStyle = P.background; ctx.fillRect(0, 0, P.width, P.height);
  for (const e of ents) { if (e.visible && !e.collected) drawEntity(e); }
  ctx.restore();
  const label = '★ ' + score;
  ctx.font = '600 13px Inter, system-ui, sans-serif';
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(8,10,16,.72)'; ctx.beginPath(); ctx.roundRect(14, 14, w, 30, 8); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillText(label, 25, 34);
  if (message) {
    ctx.font = '700 20px Inter, system-ui, sans-serif';
    const mw = ctx.measureText(message).width + 36;
    ctx.fillStyle = 'rgba(8,10,16,.8)'; ctx.beginPath(); ctx.roundRect((W - mw) / 2, 60, mw, 46, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(message, W / 2, 90); ctx.textAlign = 'left';
  }
}
let last = 0, acc = 0;
function frame(now) {
  if (!last) last = now;
  const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
  while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; }
  draw();
  requestAnimationFrame(frame);
}
window.addEventListener('resize', resize);
window.addEventListener('keydown', function (e) {
  keys[e.code] = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
  if (e.code === 'KeyR') { reset(); }
});
window.addEventListener('keyup', function (e) { keys[e.code] = false; });
document.getElementById('again').addEventListener('click', reset);
// Small read-only API so the game can be embedded or automated.
window.NyllismGame = {
  restart: reset,
  get score() { return score; },
  get status() { return status; },
  get player() { return player ? { x: player.x, y: player.y, onGround: player.onGround } : null; },
};
resize(); reset(); requestAnimationFrame(frame);
<\/script>
</body>
</html>
`}function De(o){return o.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}const he=o=>o.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"nyllism-game";async function pe(o,s,a){const p=window.electronAPI;if(p!=null&&p.saveBinary)return p.saveBinary(o,s,a);const n=new Blob([o],{type:"application/octet-stream"}),m=URL.createObjectURL(n),h=document.createElement("a");return h.href=m,h.download=s,h.click(),URL.revokeObjectURL(m),s}function j({label:o,children:s}){return e.jsxs("label",{className:"game-field",children:[e.jsx("span",{children:o}),s]})}function M({value:o,onChange:s,step:a=1}){return e.jsx("input",{className:"game-number",type:"number",step:a,value:Number.isFinite(o)?o:0,onChange:p=>{const n=Number.parseFloat(p.target.value);Number.isFinite(n)&&s(n)}})}const Fe=Object.fromEntries(me.map(o=>[o.id,o.label]));function Oe(){const o=d(t=>t.project),s=d(t=>t.selectedId),a=d(t=>t.tool),p=d(t=>t.zoom),n=d(t=>t.pan),m=d(t=>t.snap),h=d(t=>t.playing),g=Me(t=>t.showToast),f=k.useRef(null),P=k.useRef(null),S=k.useRef(null),x=k.useRef(null),y=k.useRef({zoom:p,pan:n}),z=k.useRef(null),R=k.useRef(null),[ue,A]=k.useState(!1),[W,xe]=k.useState({w:800,h:600}),[H,L]=k.useState(!1),[ge,I]=k.useState(!1),r=o.entities.find(t=>t.id===s)??null,fe=k.useMemo(()=>[...o.entities].reverse(),[o.entities]);k.useEffect(()=>{y.current={zoom:p,pan:n}},[p,n]),k.useEffect(()=>{h||(P.current=new O(o))},[o,h]),k.useEffect(()=>{const t=f.current;if(!t)return;const l=t.parentElement;if(!l)return;const i=()=>{const u=l.getBoundingClientRect(),w=Math.min(window.devicePixelRatio||1,2);t.width=Math.round(u.width*w),t.height=Math.round(u.height*w),xe({w:u.width,h:u.height})};i();const c=new ResizeObserver(i);return c.observe(l),()=>c.disconnect()},[]);const K=()=>{const t=f.current,l=t==null?void 0:t.parentElement;if(!l)return;const i=l.getBoundingClientRect(),c=Math.min(i.width/o.width,i.height/o.height)*.92;d.getState().setZoom(c),d.getState().setPan({x:(i.width-o.width*c)/2,y:(i.height-o.height*c)/2}),L(!0)};k.useEffect(()=>{!H&&W.w>10&&W.h>10&&K()},[W.w,W.h,H]),k.useEffect(()=>{let t=0,l=performance.now(),i=0,c=!1;const u=w=>{const N=f.current,v=P.current;if(N&&v){const T=N.getContext("2d");if(T){const C=Math.min(window.devicePixelRatio||1,2),Q={width:N.width/C,height:N.height/C,dpr:C},_=d.getState();if(_.playing){const X=Math.min(.05,(w-l)/1e3);i+=X;let D=0;for(;i>=1/60&&D<6;)v.step(1/60),i-=1/60,D+=1;v.draw(T,Q,"play"),v.status==="won"&&!c&&(c=!0,I(!0))}else{c=!1,I(!1);const{zoom:X,pan:D}=y.current;v.draw(T,Q,"edit",X,D,_.selectedId)}}}l=w,t=requestAnimationFrame(u)};return t=requestAnimationFrame(u),()=>cancelAnimationFrame(t)},[]);const U=()=>{var l;const t=new O(o);t.reset(),P.current=t,I(!1),d.getState().setPlaying(!0),d.getState().tool!=="select"&&d.getState().setTool("select"),(l=f.current)==null||l.focus()},B=()=>{d.getState().setPlaying(!1),P.current=new O(o),I(!1)},F=()=>{const t=P.current;t&&(t.reset(),I(!1))};k.useEffect(()=>{const t=i=>{const c=i.target;if(["INPUT","TEXTAREA","SELECT"].includes(c.tagName)||c.isContentEditable)return;const u=d.getState();if(u.playing){if(i.key==="Escape"){i.preventDefault(),B();return}if(i.code==="KeyR"){F();return}const C=P.current;if(!C)return;(i.code==="ArrowLeft"||i.code==="KeyA")&&(C.input.left=!0),(i.code==="ArrowRight"||i.code==="KeyD")&&(C.input.right=!0),(i.code==="Space"||i.code==="ArrowUp"||i.code==="KeyW")&&(C.pressJump(),C.input.jump=!0),["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(i.code)&&i.preventDefault();return}const w=u.selectedId;if(i.ctrlKey||i.metaKey){i.key.toLowerCase()==="d"&&w&&(i.preventDefault(),u.duplicateEntity(w));return}if(i.key==="Delete"||i.key==="Backspace"){w&&(i.preventDefault(),u.removeEntity(w));return}(i.key==="v"||i.key==="V")&&u.setTool("select"),(i.key==="b"||i.key==="B")&&u.setTool("box"),(i.key==="t"||i.key==="T")&&u.setTool("text");const N=i.shiftKey?8:1,v=u.project.entities.find(C=>C.id===w);if(!v)return;const T={ArrowLeft:{x:v.x-N},ArrowRight:{x:v.x+N},ArrowUp:{y:v.y-N},ArrowDown:{y:v.y+N}};T[i.key]&&(i.preventDefault(),u.updateEntity(v.id,T[i.key],`nudge:${v.id}`))},l=i=>{const c=P.current;c&&((i.code==="ArrowLeft"||i.code==="KeyA")&&(c.input.left=!1),(i.code==="ArrowRight"||i.code==="KeyD")&&(c.input.right=!1),(i.code==="Space"||i.code==="ArrowUp"||i.code==="KeyW")&&(c.input.jump=!1))};return window.addEventListener("keydown",t),window.addEventListener("keyup",l),()=>{window.removeEventListener("keydown",t),window.removeEventListener("keyup",l)}},[o]),k.useEffect(()=>{const t=()=>A(!0);return window.addEventListener("nyllism:game-export",t),()=>window.removeEventListener("nyllism:game-export",t)},[]);const Z=(t,l)=>{const i=f.current;if(!i)return{x:0,y:0};const c=i.getBoundingClientRect(),u=d.getState();return{x:(t-c.left-u.pan.x)/u.zoom,y:(l-c.top-u.pan.y)/u.zoom}},ye=(t,l)=>{for(let i=o.entities.length-1;i>=0;i-=1){const c=o.entities[i];if(c.visible&&t>=c.x&&t<=c.x+c.w&&l>=c.y&&l<=c.y+c.h)return c}return null},je=t=>{var u;const l=d.getState();if(l.playing){(u=f.current)==null||u.focus();return}try{t.currentTarget.setPointerCapture(t.pointerId)}catch{}if(t.button===1){R.current={x:t.clientX,y:t.clientY,panX:l.pan.x,panY:l.pan.y};return}if(t.button!==0)return;const i=Z(t.clientX,t.clientY);if(l.tool==="box"||l.tool==="text"){const w=oe({name:l.tool==="box"?"Box":"Text",kind:l.tool==="box"?"box":"text",x:Math.round(i.x/l.snap)*l.snap,y:Math.round(i.y/l.snap)*l.snap,w:l.tool==="box"?120:220,h:(l.tool==="box",40),color:l.tool==="box"?"#7c6bff":"#e9ecf4",text:l.tool==="text"?"Text":void 0,fontSize:l.tool==="text"?32:void 0});l.addEntity(w),l.setTool("select");return}const c=ye(i.x,i.y);l.select(c?c.id:null),c&&(z.current={id:c.id,dx:i.x-c.x,dy:i.y-c.y,moved:!1})},be=t=>{const l=d.getState();if(l.playing)return;if(R.current){l.setPan({x:R.current.panX+(t.clientX-R.current.x),y:R.current.panY+(t.clientY-R.current.y)});return}const i=z.current;if(!i)return;i.moved||(i.moved=!0,l.beginGesture());const c=Z(t.clientX,t.clientY),u=Math.round((c.x-i.dx)/l.snap)*l.snap,w=Math.round((c.y-i.dy)/l.snap)*l.snap;l.updateEntity(i.id,{x:u,y:w},`drag:${i.id}`)},q=()=>{z.current=null,R.current=null},we=t=>{if(d.getState().playing)return;t.preventDefault();const l=d.getState(),i=f.current;if(!i)return;const c=i.getBoundingClientRect(),u=t.clientX-c.left,w=t.clientY-c.top,N=Math.min(3,Math.max(.15,l.zoom*Math.exp(-t.deltaY*.0015))),v=(u-l.pan.x)/l.zoom,T=(w-l.pan.y)/l.zoom;l.setZoom(N),l.setPan({x:u-v*N,y:w-T*N})},ve=async t=>{if(t.size>2*1024*1024){g("Images up to 2 MB can be embedded","error");return}const l=await new Promise((v,T)=>{const C=new FileReader;C.onload=()=>v(String(C.result)),C.onerror=()=>T(new Error("Could not read that image")),C.readAsDataURL(t)}),i=new Image;await new Promise(v=>{i.onload=()=>v(),i.onerror=()=>v()});const c=i.naturalWidth&&i.naturalHeight?i.naturalWidth/i.naturalHeight:1,u=c>=1?160:Math.round(160*c),w=c>=1?Math.round(160/c):160,N={x:o.width/2-u/2,y:o.height/2-w/2};d.getState().addEntity(oe({name:t.name.replace(/\.[^.]+$/,"")||"Sprite",kind:"sprite",image:l,x:Math.round(N.x),y:Math.round(N.y),w:u,h:w,color:"#ffffff"}))},ke=async()=>{try{const t=Be(o),l=new TextEncoder().encode(t);await pe(l,`${he(o.name)}.html`,[{name:"HTML game",extensions:["html"]}])&&(g("Playable HTML exported","ok"),A(!1))}catch(t){g(t.message,"error")}},J=async()=>{try{const t=new TextEncoder().encode(JSON.stringify(o,null,2));await pe(t,`${he(o.name)}.nyllismgame.json`,[{name:"Nyllism Engine project",extensions:["json"]}])&&(g("Project saved","ok"),A(!1))}catch(t){g(t.message,"error")}},Se=async t=>{try{const l=await t.text(),i=JSON.parse(l);if((i==null?void 0:i.version)!==1||!Array.isArray(i.entities))throw new Error("That file is not a Nyllism Engine project");d.getState().loadProject(i),L(!1),g("Project opened","ok")}catch(l){g(l.message,"error")}},b=(t,l,i)=>d.getState().updateEntity(t,l,i),V=ge;return e.jsxs("div",{className:"game-studio",children:[e.jsxs("aside",{className:"game-rail","aria-label":"Game tools",children:[e.jsx("button",{className:`game-rail-btn${a==="select"?" active":""}`,title:"Select (V)",onClick:()=>d.getState().setTool("select"),children:e.jsx(Pe,{size:18})}),e.jsx("button",{className:`game-rail-btn${a==="box"?" active":""}`,title:"Box (B)",onClick:()=>d.getState().setTool("box"),children:e.jsx(ce,{size:18})}),e.jsx("button",{className:`game-rail-btn${a==="text"?" active":""}`,title:"Text (T)",onClick:()=>d.getState().setTool("text"),children:e.jsx(ee,{size:18})}),e.jsx("button",{className:"game-rail-btn",title:"Import image",onClick:()=>{var t;return(t=S.current)==null?void 0:t.click()},children:e.jsx(G,{size:17})}),e.jsx("div",{className:"game-rail-sep"}),e.jsx("button",{className:`game-rail-btn${h?" active":""}`,title:h?"Stop (Esc)":"Play",onClick:()=>h?B():U(),children:h?e.jsx(te,{size:18}):e.jsx(se,{size:18})}),e.jsx("button",{className:"game-rail-btn",title:"Restart",onClick:F,disabled:!h,children:e.jsx(Y,{size:17})}),e.jsx("div",{className:"game-rail-spacer"}),e.jsx("button",{className:"game-rail-btn",title:"Save project",onClick:()=>void J(),children:e.jsx(ae,{size:17})}),e.jsx("button",{className:"game-rail-btn",title:"Open project",onClick:()=>{var t;return(t=x.current)==null?void 0:t.click()},children:e.jsx(Ee,{size:17})})]}),e.jsxs("aside",{className:"game-outliner",children:[e.jsxs("header",{className:"game-outliner-head",children:[e.jsx("span",{children:"Entities"}),e.jsx("b",{children:o.entities.length})]}),e.jsx("div",{className:"game-outliner-list",children:fe.map(t=>e.jsxs("div",{className:`game-entity${s===t.id?" active":""}${t.visible?"":" is-hidden"}`,onClick:()=>d.getState().select(t.id),role:"button",tabIndex:0,onKeyDown:l=>{l.key==="Enter"&&d.getState().select(t.id)},children:[e.jsx("span",{className:`game-entity-icon is-${t.behavior==="collect"?"coin":t.behavior==="player"?"player":t.kind}`,children:t.kind==="text"?e.jsx(ee,{size:12}):t.behavior==="collect"?e.jsx("span",{className:"game-dot"}):t.kind==="sprite"?e.jsx(G,{size:12}):e.jsx(Te,{size:11})}),e.jsx("span",{className:"game-entity-name",children:t.name}),e.jsx("span",{className:"game-entity-behavior",children:Fe[t.behavior]})]},t.id))}),e.jsxs("footer",{className:"game-outliner-foot",children:[e.jsxs("button",{onClick:()=>{const t=d.getState().selectedId;t&&d.getState().duplicateEntity(t)},children:[e.jsx(ie,{size:12})," Duplicate"]}),e.jsxs("button",{onClick:()=>{const t=d.getState().selectedId;t&&d.getState().removeEntity(t)},children:[e.jsx(ne,{size:12})," Delete"]})]})]}),e.jsxs("div",{className:"game-center",children:[e.jsxs("header",{className:"game-topbar",children:[e.jsxs("div",{className:"game-doc",children:[e.jsx("input",{className:"game-doc-name",value:o.name,onChange:t=>d.getState().renameProject(t.target.value),"aria-label":"Game name",spellCheck:!1}),e.jsxs("span",{className:"game-doc-meta",children:[o.width," × ",o.height," · ",o.entities.length," entities"]})]}),e.jsxs("div",{className:"game-top-actions",children:[e.jsxs("div",{className:"game-zoom",children:[e.jsx("button",{onClick:()=>d.getState().setZoom(p/1.2),title:"Zoom out",children:e.jsx(Re,{size:14})}),e.jsxs("span",{children:[Math.round(p*100),"%"]}),e.jsx("button",{onClick:()=>d.getState().setZoom(p*1.2),title:"Zoom in",children:e.jsx(re,{size:14})}),e.jsx("button",{onClick:K,title:"Fit world",children:"Fit"})]}),e.jsx("span",{className:"game-sep"}),e.jsxs("button",{className:`game-play-btn${h?" playing":""}`,onClick:()=>h?B():U(),children:[h?e.jsx(te,{size:14}):e.jsx(se,{size:14})," ",h?"Stop":"Play"]}),e.jsxs("button",{className:"game-export-btn",onClick:()=>A(!0),children:[e.jsx(ze,{size:14})," Export"]})]})]}),e.jsxs("div",{className:"game-stage",children:[e.jsx("canvas",{ref:f,className:"game-canvas",tabIndex:0,style:{cursor:h||a==="select"?"default":"crosshair"},onPointerDown:je,onPointerMove:be,onPointerUp:q,onPointerCancel:q,onWheel:we}),!h&&e.jsxs("div",{className:"game-edit-badge",children:[e.jsx(le,{size:12})," Editing · ",a==="select"?"drag to move":a==="text"?"click to place text":"click to place a box"]}),h&&!V&&e.jsxs("div",{className:"game-play-badge",children:[e.jsx("span",{})," Running"]}),V&&e.jsx("div",{className:"game-win",children:e.jsxs("div",{children:[e.jsx("h2",{children:"You win!"}),e.jsx("p",{children:"Every coin collected."}),e.jsxs("div",{children:[e.jsxs("button",{onClick:F,children:[e.jsx(Y,{size:14})," Play again"]}),e.jsx("button",{className:"ghost",onClick:B,children:"Back to editor"})]})]})}),o.entities.length===0&&!h&&e.jsxs("div",{className:"game-empty",children:[e.jsx(ce,{size:26}),e.jsx("strong",{children:"An empty world."}),e.jsx("p",{children:"Add a box or import a sprite, then press Play."})]})]})]}),e.jsx("aside",{className:"game-inspector",children:r?e.jsxs(e.Fragment,{children:[e.jsxs("section",{className:"game-section",children:[e.jsxs("div",{className:"game-section-head",children:[e.jsx("h3",{children:"Entity"}),e.jsx("button",{className:"game-delete",title:"Delete",onClick:()=>d.getState().removeEntity(r.id),children:e.jsx(ne,{size:13})})]}),e.jsx(j,{label:"Name",children:e.jsx("input",{className:"game-text",value:r.name,onChange:t=>b(r.id,{name:t.target.value},`name:${r.id}`),spellCheck:!1})}),e.jsx(j,{label:"Type",children:e.jsxs("select",{className:"game-select",value:r.kind,onChange:t=>b(r.id,{kind:t.target.value}),children:[e.jsx("option",{value:"box",children:"Box"}),e.jsx("option",{value:"sprite",children:"Sprite"}),e.jsx("option",{value:"text",children:"Text"})]})})]}),e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"Transform"}),e.jsxs("div",{className:"game-grid2",children:[e.jsx(j,{label:"X",children:e.jsx(M,{value:Math.round(r.x),onChange:t=>b(r.id,{x:t},`x:${r.id}`)})}),e.jsx(j,{label:"Y",children:e.jsx(M,{value:Math.round(r.y),onChange:t=>b(r.id,{y:t},`y:${r.id}`)})}),e.jsx(j,{label:"Width",children:e.jsx(M,{value:Math.round(r.w),onChange:t=>b(r.id,{w:Math.max(1,t)},`w:${r.id}`)})}),e.jsx(j,{label:"Height",children:e.jsx(M,{value:Math.round(r.h),onChange:t=>b(r.id,{h:Math.max(1,t)},`h:${r.id}`)})}),e.jsx(j,{label:"Rotation",children:e.jsx(M,{value:Math.round(r.rotation),onChange:t=>b(r.id,{rotation:t},`rot:${r.id}`)})}),e.jsx(j,{label:"Opacity",children:e.jsx("input",{type:"range",min:.1,max:1,step:.01,value:r.opacity,onChange:t=>b(r.id,{opacity:Number(t.target.value)},`op:${r.id}`)})})]})]}),e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"Appearance"}),e.jsx(j,{label:"Colour",children:e.jsx("input",{type:"color",className:"game-color",value:r.color,onChange:t=>b(r.id,{color:t.target.value},`color:${r.id}`)})}),r.kind==="sprite"&&e.jsxs("button",{className:"game-small-btn",onClick:()=>{var t;return(t=S.current)==null?void 0:t.click()},children:[e.jsx(G,{size:12})," ",r.image?"Replace image":"Add image"]}),r.kind==="text"&&e.jsxs(e.Fragment,{children:[e.jsx(j,{label:"Text",children:e.jsx("input",{className:"game-text",value:r.text??"",onChange:t=>b(r.id,{text:t.target.value},`text:${r.id}`)})}),e.jsx(j,{label:"Size",children:e.jsx(M,{value:r.fontSize??28,onChange:t=>b(r.id,{fontSize:t},`font:${r.id}`)})})]}),e.jsx("div",{className:"game-swatches",children:Ae.map(t=>e.jsx("button",{style:{background:t},className:r.color.toLowerCase()===t.toLowerCase()?"active":"",onClick:()=>b(r.id,{color:t},`swatch:${r.id}`),title:t},t))})]}),e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"Behavior"}),e.jsx("select",{className:"game-select",value:r.behavior,onChange:t=>b(r.id,{behavior:t.target.value}),children:me.map(t=>e.jsxs("option",{value:t.id,children:[t.label," — ",t.blurb]},t.id))}),r.behavior==="player"&&e.jsxs("div",{className:"game-grid2",children:[e.jsx(j,{label:"Speed",children:e.jsx(M,{value:Math.round(r.speed),onChange:t=>b(r.id,{speed:t},`speed:${r.id}`)})}),e.jsx(j,{label:"Jump",children:e.jsx(M,{value:Math.round(r.jump),onChange:t=>b(r.id,{jump:t},`jump:${r.id}`)})})]}),(r.behavior==="patrol"||r.behavior==="follow"||r.behavior==="spin")&&e.jsxs("div",{className:"game-grid2",children:[e.jsx(j,{label:"Speed",children:e.jsx(M,{value:Math.round(r.speed),onChange:t=>b(r.id,{speed:t},`speed:${r.id}`)})}),r.behavior==="patrol"&&e.jsx(j,{label:"Range",children:e.jsx(M,{value:Math.round(r.range),onChange:t=>b(r.id,{range:t},`range:${r.id}`)})})]}),r.behavior==="bob"&&e.jsx(j,{label:"Float amplitude",children:e.jsx(M,{value:Math.round(r.amplitude),onChange:t=>b(r.id,{amplitude:t},`amp:${r.id}`)})})]}),e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"Physics"}),e.jsxs("label",{className:"game-switch",children:[e.jsx("input",{type:"checkbox",checked:r.solid,onChange:t=>b(r.id,{solid:t.target.checked},`solid:${r.id}`)}),e.jsx("span",{children:"Solid (platform / wall)"})]}),e.jsxs("label",{className:"game-switch",children:[e.jsx("input",{type:"checkbox",checked:r.gravity,onChange:t=>b(r.id,{gravity:t.target.checked},`gravity:${r.id}`)}),e.jsx("span",{children:"Affected by gravity"})]}),e.jsx(j,{label:"Bounce",children:e.jsx(M,{value:r.bounce,onChange:t=>b(r.id,{bounce:t},`bounce:${r.id}`)})})]}),e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"Order"}),e.jsxs("div",{className:"game-order",children:[e.jsx("button",{onClick:()=>d.getState().moveEntityInOrder(r.id,1),title:"Bring forward",children:e.jsx(Ie,{size:13})}),e.jsx("button",{onClick:()=>d.getState().moveEntityInOrder(r.id,-1),title:"Send back",children:e.jsx($e,{size:13})}),e.jsxs("button",{onClick:()=>d.getState().duplicateEntity(r.id),children:[e.jsx(ie,{size:13})," Duplicate"]})]})]}),e.jsxs("section",{className:"game-section",children:[e.jsxs("h3",{children:["Script ",e.jsx("span",{className:"game-advanced",children:"advanced"})]}),e.jsx("textarea",{className:"game-script",placeholder:`// Runs every frame while playing
// self.x += 10 * ctx.dt`,value:r.script??"",onChange:t=>b(r.id,{script:t.target.value},`script:${r.id}`),spellCheck:!1}),e.jsxs("p",{className:"game-note",children:["JS body with ",e.jsx("code",{children:"self"})," and ",e.jsx("code",{children:"ctx"})," (input, dt, score, player, win(), respawn())."]})]})]}):e.jsxs(e.Fragment,{children:[e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"World"}),e.jsx(j,{label:"Name",children:e.jsx("input",{className:"game-text",value:o.name,onChange:t=>d.getState().renameProject(t.target.value),spellCheck:!1})}),e.jsxs("div",{className:"game-grid2",children:[e.jsx(j,{label:"Width",children:e.jsx(M,{value:o.width,onChange:t=>d.getState().setProjectSetting({width:Math.max(320,t)})})}),e.jsx(j,{label:"Height",children:e.jsx(M,{value:o.height,onChange:t=>d.getState().setProjectSetting({height:Math.max(240,t)})})})]}),e.jsx(j,{label:"Gravity",children:e.jsx(M,{value:o.gravity,onChange:t=>d.getState().setProjectSetting({gravity:t})})}),e.jsx(j,{label:"Background",children:e.jsx("input",{type:"color",className:"game-color",value:o.background,onChange:t=>d.getState().setProjectSetting({background:t.target.value})})}),e.jsxs("label",{className:"game-switch",children:[e.jsx("input",{type:"checkbox",checked:o.cameraFollow,onChange:t=>d.getState().setProjectSetting({cameraFollow:t.target.checked})}),e.jsx("span",{children:"Camera follows the player"})]}),e.jsx(j,{label:"Snap",children:e.jsx("select",{className:"game-select",value:m,onChange:t=>d.getState().setSnap(Number(t.target.value)),children:[1,4,8,16,32].map(t=>e.jsxs("option",{value:t,children:[t," px"]},t))})})]}),e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"Quick actions"}),e.jsxs("button",{className:"game-small-btn",onClick:()=>{d.getState().newProject(),L(!1)},children:[e.jsx(Y,{size:12})," Reset to starter platformer"]}),e.jsxs("button",{className:"game-small-btn",onClick:()=>L(!1),children:[e.jsx(re,{size:12})," Fit world"]})]}),e.jsxs("section",{className:"game-section",children:[e.jsx("h3",{children:"Shortcuts"}),e.jsxs("ul",{className:"game-keys",children:[e.jsxs("li",{children:[e.jsx("kbd",{children:"V"})," select · ",e.jsx("kbd",{children:"B"})," box · ",e.jsx("kbd",{children:"T"})," text"]}),e.jsxs("li",{children:[e.jsx("kbd",{children:"Ctrl"}),"+",e.jsx("kbd",{children:"D"})," duplicate · ",e.jsx("kbd",{children:"Del"})," delete"]}),e.jsxs("li",{children:[e.jsx("kbd",{children:"Arrows"})," nudge (Shift = 8px)"]}),e.jsxs("li",{children:[e.jsx("kbd",{children:"Space"})," jump · ",e.jsx("kbd",{children:"Esc"})," stop while playing"]})]})]})]})}),e.jsx("input",{ref:S,type:"file",accept:"image/*",hidden:!0,onChange:t=>{var i;const l=(i=t.target.files)==null?void 0:i[0];l&&ve(l),t.target.value=""}}),e.jsx("input",{ref:x,type:"file",accept:".json,application/json",hidden:!0,onChange:t=>{var i;const l=(i=t.target.files)==null?void 0:i[0];l&&Se(l),t.target.value=""}}),ue&&e.jsx("div",{className:"game-modal",role:"dialog","aria-modal":"true","aria-label":"Export game",children:e.jsxs("div",{className:"game-modal-card",children:[e.jsxs("header",{children:[e.jsxs("div",{children:[e.jsx("span",{className:"game-modal-kicker",children:"Export"}),e.jsx("h2",{children:o.name})]}),e.jsx("button",{className:"game-modal-close",onClick:()=>A(!1),"aria-label":"Close",children:e.jsx(We,{size:16})})]}),e.jsxs("div",{className:"game-export-grid",children:[e.jsxs("button",{onClick:()=>void ke(),children:[e.jsx("span",{className:"game-export-icon",children:e.jsx(le,{size:18})}),e.jsx("strong",{children:"Playable HTML"}),e.jsx("small",{children:"One self-contained file. Double-click to play in any browser — no install, no server."}),e.jsx("em",{children:"Export game"})]}),e.jsxs("button",{onClick:()=>void J(),children:[e.jsx("span",{className:"game-export-icon",children:e.jsx(ae,{size:18})}),e.jsx("strong",{children:"Project file"}),e.jsx("small",{children:"The full scene as .nyllismgame.json, ready to reopen in Nyllism Engine."}),e.jsx("em",{children:"Save project"})]})]}),e.jsxs("footer",{children:[e.jsxs("span",{children:[o.entities.length," entities · ",o.width,"×",o.height]}),e.jsx("span",{children:"Arrows/WASD · Space jump · R restart"})]})]})})]})}export{Oe as GameStudio};

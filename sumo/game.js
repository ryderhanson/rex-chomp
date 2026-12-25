// Belly bump: two wrestlers, one button each. A wrestler turns on the spot; hold to run the way it faces, let go to turn again.
// ---------- Things to tweak ----------
const WINS = 3;              // rounds needed to win
const RING = 300;            // how big the ring is (the wrestlers are about 100 wide)
const SMALL = 100;           // how small it gets
const CALM = 14;             // seconds before the ring starts to shrink
const SHRINK = 22;           // seconds it takes to get small
const TURN = 2.5;            // how fast they turn
const RUN = [150,430];       // speed at the start of a run and at full speed
const CHARGE = .75;          // seconds to get to full speed
const BUMP = .88;           // how hard a bump is
const HELP = .55;            // pressing when the arrow is nearly right turns it to the other wrestler (0 = no help)
const PAL = .9;              // the computer's speed compared with yours (one player)
const SNACK = [4,7];         // seconds between snacks
const MAGIC = {broccoli:7, pepper:6, icecream:1.8}; // seconds each works: giant, super fast, the other one frozen
// Four rings, a new one every round. grip: low = slippery. bump: how bouncy. air: how high a bump throws them
const PLACES = [
  {name:'', grip:1, bump:1, air:90, sea:'#4fb4d8', sea2:'#66c4e4', top:'#f0cf8c', top2:'#e6bf74', rope:'#d99a45', side:'#b5793a', tile:'g_sand', under:'g_water', drops:['#d8f4ff','#8fd8f2','#ffffff'], decor:'lily'},
  {name:'Slippery ice!', grip:.36, bump:.8, air:90, sea:'#3f8fc4', sea2:'#5aa6d6', top:'#eaf8ff', top2:'#cdeaf8', rope:'#8fcbe8', side:'#9fd0e8', tile:'g_snow', wash:['rgba(225,246,255,.5)','#c4e6f8'], under:'g_water', drops:['#d8f4ff','#8fd8f2','#ffffff'], decor:'floe'},
  {name:'Bouncy candy!', grip:1, bump:1.4, air:170, sea:'#8a5638', sea2:'#9c6644', top:'#ffc3dc', top2:'#ffb0d0', rope:'#ff5f8e', side:'#e890b8', tile:'g_candy', wash:['rgba(255,240,246,.45)','#ffb4d0'], under:'g_choc', drops:['#8a5638','#6d3f26','#b57a52'], decor:'gum'},
  {name:'Floaty moon!', grip:.6, bump:1, air:330, sea:'#2c2550', sea2:'#3a3168', top:'#d3cfe0', top2:'#bcb6ce', rope:'#8d84aa', side:'#8d84aa', tile:'g_moon', space:1, drops:['#ffe98a','#ffffff','#c9b8ff'], decor:'star'},
];

const $ = i => document.getElementById(i), cv = $('c'), g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a,b) => a+Math.random()*(b-a), pick = a => a[Math.random()*a.length|0], clamp = (v,a,b) => Math.max(a,Math.min(b,v)), mix = (a,b,t) => a+(b-a)*t, TAU = Math.PI*2;
const near = a => { a = (a+Math.PI)%TAU; return (a<0 ? a+TAU : a)-Math.PI; }; // an angle between -half and +half a turn
const store = (k,v) => { try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };

// ---------- Screen: the ring is round on the ground and drawn squashed, as seen from above at an angle ----------
let W = 1, H = 1, DPR = 1, K = 1, cx = 0, cy = 0, bg = null, disc = null, place = Math.random()*PLACES.length|0, decor = [];
const EDGE = 16, DEEP = 46; // rope outside the ring, and how thick the ring is
function resize(){
  DPR = Real.dpr(); W = innerWidth; H = innerHeight; cv.width = Math.round(W*DPR); cv.height = Math.round(H*DPR);
  const top = 86, wide = W-16, tall = H-top-24; K = Math.min(wide/(2*(RING+EDGE)),tall/(2*(RING+EDGE)*LEAN+DEEP+70)); cx = W/2; cy = top+70*K+(RING+EDGE)*LEAN*K+Math.max(0,(tall-(2*(RING+EDGE)*LEAN+DEEP+70)*K)/2)*.8;
  setPlace();
}
const X = x => x*K, Y = y => y*LEAN*K;
const DECOR = { // cartoon things floating around the ring
  lily(x,i){ x.scale(1,.7); shape(x,'M0 0L38 -16A41 41 0 1 0 38 16Z','#5fbf52',5); if(i%2) for(let j=0;j<6;j++){ const a = j*1.047; dot(x,-4+Math.cos(a)*11,Math.sin(a)*11,8,'#ffb0d0',3); } if(i%2) dot(x,-4,0,6,'#ffe14d',3); },
  floe(x,i){ shape(x,'M-48 4L-30 -20L12 -26L46 -10L40 12L4 22L-34 18Z','#bfe4f4',5); shape(x,'M-48 -2L-30 -26L12 -32L46 -16L40 6L4 16L-34 12Z','#fff',5); },
  gum(x,i){ const c = ['#ff4f6e','#6cc544','#4fb8f0','#ffd23c'][i%4]; shape(x,'M-32 14C-36 -44 36 -44 32 14C18 24 -18 24 -32 14Z',c,5); x.lineWidth = 6; x.strokeStyle = '#ffffffaa'; x.lineCap = 'round'; x.stroke(path('M-17 -4C-16 -16 -8 -21 0 -22')); },
  star(x,i){ if(i%4===0){ dot(x,0,0,30,['#ff9f5a','#8fd6c0','#e89adf'][i/4%3],5); x.lineWidth = 9; x.strokeStyle = INK; x.beginPath(); x.ellipse(0,0,52,13,-.3,-.35,3.5); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#ffe9a8'; x.stroke(); } else { x.fillStyle = '#ffe98a'; x.beginPath(); for(let j=0;j<10;j++){ const a = j*.628, q = j%2 ? 5 : 12; x.lineTo(Math.sin(a)*q,-Math.cos(a)*q); } x.fill(); } },
};
const PICS = {lily:['t_lily','t_lily2'], floe:['t_rocksnow'], gum:['t_gum0','t_gum1','t_gum2'], star:[]};
function setPlace(){
  const p = PLACES[place]; let k = bg||(bg = document.createElement('canvas')); k.width = cv.width; k.height = cv.height; let x = k.getContext('2d'); x.scale(DPR,DPR); decor = [];
  x.fillStyle = p.sea; x.fillRect(0,0,W,H);
  if(REAL && p.space && Real.has('k_space2')) Real.cover(x,'k_space2',0,0,W,H); else { const f = REAL && p.under && Real.fill(x,p.under,420*Math.max(.7,K)); if(f){ x.fillStyle = f; x.fillRect(0,0,W,H); } else if(!p.space){ x.strokeStyle = p.sea2; x.lineCap = 'round'; x.lineWidth = 7; for(let i=0;i<W*H/11000;i++){ const a = rnd(0,W), b = rnd(0,H), q = rnd(16,34); x.beginPath(); x.moveTo(a,b); x.quadraticCurveTo(a+q/2,b-10,a+q,b); x.quadraticCurveTo(a+q*1.5,b+10,a+q*2,b); x.stroke(); } } else for(let i=0;i<W*H/6000;i++){ x.fillStyle = i%3 ? '#ffffff88' : '#ffe98a'; x.beginPath(); x.arc(rnd(0,W),rnd(0,H),rnd(1,2.6),0,7); x.fill(); } }
  for(let n=0,i=0;n<300 && i<12;n++){ const a = rnd(20,W-20), b = rnd(90,H-20), e = Math.hypot((a-cx)/K,(b-cy-DEEP*K/2)/K/LEAN); if(e<RING+95 || decor.some(d => Math.hypot(d.x-a,d.y-b)<120)) continue; decor.push({x:a,y:b,i:i++}); } // the big buttons cover the bottom corners
  for(const d of decor.sort((a,b) => a.y-b.y)){ const n = PICS[p.decor], s = clamp(K,.6,1.1); x.save(); x.translate(d.x,d.y); x.scale(s,s); x.lineJoin = 'round'; if(!(REAL && n.length && Real.draw(x,n[d.i%n.length],0,p.decor==='gum' ? .7 : 1)) && !(REAL && p.space)) DECOR[p.decor](x,d.i); x.restore(); }
  // The ring, painted once; it is drawn smaller as it shrinks
  k = disc||(disc = document.createElement('canvas')); const R = RING+EDGE, q = K*DPR; k.width = Math.ceil((2*R+20)*q); k.height = Math.ceil((2*R*LEAN+DEEP+24)*q); x = k.getContext('2d'); x.scale(q,q); x.translate(R+10,R*LEAN+8); x.lineJoin = 'round';
  const oval = (r,y = 0) => { x.beginPath(); x.ellipse(0,y,r,r*LEAN,0,0,TAU); }, wall = new Path2D(); wall.ellipse(0,DEEP,R,R*LEAN,0,0,Math.PI); wall.ellipse(0,0,R,R*LEAN,0,Math.PI,0,true); wall.closePath();
  x.fillStyle = p.side; x.fill(wall); if(REAL){ const f = Real.fill(x,p.tile,260), h = x.createLinearGradient(-R,0,R,0); if(f){ x.fillStyle = f; x.fill(wall); } h.addColorStop(0,'rgba(0,0,0,.25)'); h.addColorStop(.35,'rgba(20,10,5,.35)'); h.addColorStop(1,'rgba(0,0,0,.72)'); x.fillStyle = h; x.fill(wall); } else { x.lineWidth = 7; x.strokeStyle = INK; x.stroke(wall); }
  oval(R); x.fillStyle = p.top; x.fill();
  if(REAL){ const f = Real.fill(x,p.tile,330); if(f){ x.save(); x.scale(1,LEAN); x.fillStyle = f; x.beginPath(); x.arc(0,0,R,0,TAU); x.fill(); x.restore(); } const h = x.createLinearGradient(-R,-R*LEAN,R*.6,R*LEAN); h.addColorStop(0,'rgba(255,250,225,.30)'); h.addColorStop(1,'rgba(30,15,20,.22)'); oval(R); x.fillStyle = h; x.fill(); if(p.wash){ x.fillStyle = p.wash[0]; x.fill(); x.globalCompositeOperation = 'multiply'; x.fillStyle = p.wash[1]; x.fill(); x.fill(wall); x.globalCompositeOperation = 'source-over'; } }
  else { oval(R*.72); x.fillStyle = p.top2; x.fill(); oval(R*.64); x.fillStyle = p.top; x.fill(); }
  x.lineCap = 'round'; for(const s of [-1,1]){ x.lineWidth = REAL ? 10 : 12; x.strokeStyle = REAL ? 'rgba(255,255,255,.75)' : '#fff'; x.beginPath(); x.moveTo(s*44,-52*LEAN); x.lineTo(s*44,52*LEAN); x.stroke(); }
  if(!REAL){ x.lineWidth = 34; x.strokeStyle = INK; oval(R-9); x.stroke(); } // the thick rope around it
  const rope = REAL ? {g_sand:'#b98d4c',g_snow:'#a9cfe4',g_candy:'#e0466f',g_moon:'#857d92'}[p.tile] : p.rope;
  for(let i=0,n=64;i<n;i++){ const a = i/n*TAU, b = (i+1.05)/n*TAU; x.beginPath(); x.ellipse(0,0,R-9,(R-9)*LEAN,0,a,b); x.lineCap = 'butt'; x.lineWidth = 24; x.strokeStyle = i%2 ? rope : Real.shade(rope,REAL ? .16 : .3); x.stroke(); }
  if(REAL){ x.lineWidth = 7; x.strokeStyle = 'rgba(255,255,255,.32)'; oval(R-13,-3); x.stroke(); x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.35)'; oval(R-23); x.stroke(); }
}

// ---------- The two wrestlers ----------
let players = [], bits = [], words = [], mode = 'pick', solo = false, time = 0, clock = 0, R = RING, snack = null, snackT = 5, shake = 0, sayT = 0, wait = 0, winner = null, last = 0, slow = 1, first = true;
let kind = ['panda','dino']; try{ const s = JSON.parse(store('sumo1')); if(Array.isArray(s) && s.length===2 && s[0]!==s[1] && s.every(k => WRESTLERS[k])) kind = s; }catch(e){}
const held = [false,false], fingers = {}, score = [0,0];
const newPlayer = i => ({i,k:kind[i],x:i ? 150 : -150,y:0,vx:0,vy:0,z:0,vz:0,a:i ? Math.PI : 0,spin:i ? -1 : 1,run:0,going:false,used:false,stun:0,teeter:0,big:0,fast:0,cold:0,size:1,out:0,hop:rnd(0,6),think:rnd(.5,1.2),squash:0,ox:0,oy:0}); // ox, oy: only for two screens
let say = (text,sec) => { if(text) $('say').textContent = text; $('say').classList.toggle('on',!!text); sayT = sec; };
let word = (t,x,y,c) => words.push({t,x,y,c,l:.8});
const sprite = p => .88*p.size;
const body = p => 50*p.size, mass = p => p.big>0 ? 2.6 : 1;

function stars(){ for(const i of [0,1]) [...$('n'+i).querySelectorAll('svg')].forEach((s,j) => s.classList.toggle('on',j<score[i])); }
for(const i of [0,1]) for(let j=0;j<WINS;j++) $('n'+i).insertAdjacentHTML('beforeend','<svg viewBox="0 0 32 32"><path d="M16 3l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z"/></svg>');
function icon(k,i,face){ const q = k.getContext('2d'), w = k.width; q.setTransform(1,0,0,1,0,0); q.clearRect(0,0,w,w); q.translate(w/2,w*(face ? 1.18 : .86)); q.scale(w/(face ? 132 : 225),w/(face ? 132 : 225)); wrestler(q,kind[i],i,Math.PI/2,face ? 0 : 0); }
let loading = Promise.resolve();
function load(){ // only the two wrestlers being used stay in memory
  if(!REAL) return loading; const want = [...wrestlerPics(kind[0],0),...wrestlerPics(kind[1],1)]; for(const n in Real.pics) if(n.startsWith('sumo_') && !want.includes(n) && Real.pics[n].ok) delete Real.pics[n];
  return loading = Real.load(want);
}
function cards(){ for(const i of [0,1]){ icon($('k'+i).firstElementChild,i); icon($('n'+i).firstElementChild,i,true); $('k'+i).children[1].textContent = WRESTLERS[kind[i]].name; } }
function choose(){ mode = 'pick'; say('',0); R = RING; players = []; bits = []; snack = null; score.fill(0); stars(); $('end').hidden = $('b0').hidden = $('b1').hidden = true; $('start').hidden = false; cards(); }
for(const i of [0,1]) $('k'+i).onclick = () => { audio(); do kind[i] = KINDS[(KINDS.indexOf(kind[i])+1)%KINDS.length]; while(kind[i]===kind[1-i]); store('sumo1',JSON.stringify(kind)); sfx.pop(); speak(voice(i)); load().then(() => { if(mode==='pick') cards(); }); };
const voice = i => WRESTLERS[kind[i]].name.replace('T. rex','Tyrannosaurus rex');
function match(n){ solo = n===1; mode = 'ready'; wait = 9; players = []; score.fill(0); stars(); first = true; $('start').hidden = $('end').hidden = true; buttons(); for(const i of [0,1]){ $('b'+i).classList.add('hint'); $('b'+i).classList.remove('down'); } loading.then(() => { cards(); round(); }); }
const buttons = () => { for(const i of [0,1]) $('b'+i).hidden = mode==='end' || (Link.on ? i!==Link.me : solo && i===1); };
function round(){
  place = (place+1)%PLACES.length; setPlace(); players = [newPlayer(0),newPlayer(1)]; bits = []; words = []; snack = null; snackT = rnd(...SNACK); clock = 0; R = RING; winner = null; slow = 1; held.fill(false); for(const k in fingers) held[fingers[k]] = true;
  mode = 'ready'; wait = first ? 2.6 : 1.5; const p = PLACES[place]; say(p.name||'Ready?',wait-.2); speak(first ? (solo ? 'Hold the button to run. Let go to turn!' : 'Hold your button to run. Let go to turn!') : p.name||'Ready?'); sfx.drum(); first = false;
}
$('p1').onclick = () => { audio(); match(1); }; $('p2').onclick = () => { audio(); match(2); }; $('next').onclick = () => { audio(); Link.me ? Link.send({again:1}) : match(solo ? 1 : 2); }; $('swap').onclick = () => { audio(); Link.on ? Link.leave() : choose(); }; $('net').onclick = () => { audio(); Link.open('sumo',TWO); };

// ---------- Buttons: anywhere on your half of the screen works ----------
const count = i => { held[i] = Object.values(fingers).includes(i); };
cv.addEventListener('pointerdown',e => { audio(); if(mode==='pick'||mode==='end') return; const i = Link.on ? Link.me : solo||e.clientX<W/2 ? 0 : 1; fingers[e.pointerId] = i; held[i] = true; });
for(const n of ['pointerup','pointercancel']) addEventListener(n,e => { audio(); const i = fingers[e.pointerId]; if(i===undefined) return; delete fingers[e.pointerId]; count(i); });
addEventListener('blur',() => { for(const k in fingers) delete fingers[k]; held.fill(false); });
const KEY = {a:0,' ':0,l:1,enter:1}; // for trying it on a computer
addEventListener('keydown',e => { let i = KEY[e.key.toLowerCase()]; if(i!==undefined && Link.on) i = Link.me; if(i===undefined||e.metaKey||e.ctrlKey||mode==='pick'||mode==='end') return; e.preventDefault(); if(!e.repeat){ audio(); held[solo ? 0 : i] = true; fingers['key'+e.key] = solo ? 0 : i; } });
addEventListener('keyup',e => { const i = fingers['key'+e.key]; if(i===undefined) return; delete fingers['key'+e.key]; count(i); });
function robot(p,o,dt){ // the computer waits for its arrow to come around, is a bit slow, and takes it easy when it is ahead
  p.think -= dt; if(p.pressing){ if(p.think<0){ p.pressing = false; p.think = rnd(.8,1.8)+Math.max(0,score[1]-score[0])*.5; } return p.pressing; }
  const off = Math.abs(near(Math.atan2(o.y-p.y,o.x-p.x)-p.a)); if(p.think<0 && off<HELP*.8){ p.pressing = true; p.think = rnd(.3,.8); } return p.pressing;
}

// ---------- Every frame ----------
let burst = (x,y,z,n,colors,v = 260,up = 1) => { if(calm) n = n/3|0; for(let i=0;i<n;i++){ const a = rnd(0,TAU), r = rnd(.3,1)*v; bits.push({x,y,z,vx:Math.cos(a)*r,vy:Math.sin(a)*r,vz:rnd(.3,1)*v*up,s:rnd(5,12),c:colors[i%colors.length],l:rnd(.4,.9),g:700}); } };
function step(dt){
  time += dt; shake *= Math.exp(-dt*7); if(sayT>0 && (sayT -= dt)<=0) $('say').classList.remove('on');
  for(const b of bits){ b.l -= dt; b.vz -= b.g*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.z += b.vz*dt; } bits = bits.filter(b => b.l>0); for(const w of words) w.l -= dt; words = words.filter(w => w.l>0);
  if(mode==='pick') return;
  const pl = PLACES[place], [a,b] = players; if(!a) return; if(Link.me) return copy(dt,pl);
  if(mode==='ready'){ wait -= dt; for(const p of players){ p.hop += dt*7; p.z = Math.max(0,Math.sin(p.hop))*9; } if(wait<=0){ mode = 'play'; a.z = b.z = 0; say('Bump!',.8); sfx.go(); } return; }
  if(mode==='play'){
    clock += dt; const was = R; R = RING-(RING-SMALL)*clamp((clock-CALM)/SHRINK,0,1); if(clock>=CALM && clock-dt<CALM){ say('Shrinking!',1); sfx.crumble(); }
    if(R<was && Math.random()<dt*14){ const q = rnd(0,TAU); bits.push({x:Math.cos(q)*(R+EDGE),y:Math.sin(q)*(R+EDGE),z:0,vx:Math.cos(q)*50,vy:Math.sin(q)*50,vz:40,s:rnd(6,13),c:pl.side,l:.7,g:700}); }
    if(!snack && (snackT -= dt)<0){ const q = rnd(0,TAU), r = rnd(0,R*.55), k = pick(Object.keys(MAGIC)), low = score[0]===score[1] ? null : players[score[0]<score[1] ? 0 : 1]; snack = {k,x:Math.cos(q)*r,y:Math.sin(q)*r,z:420,t:0}; if(low){ snack.x = mix(snack.x,low.x*.6,.6); snack.y = mix(snack.y,low.y*.6,.6); } sfx.whistle(); } // it lands a little closer to whoever is behind
    if(snack){ snack.t += dt; snack.z = Math.max(0,snack.z-dt*520); if(Math.hypot(snack.x,snack.y)>R-20){ snack.x *= .97; snack.y *= .97; } }
  }
  for(const p of players){
    const o = players[1-p.i], on = p.cold<=0 && !p.out && (mode==='play') && (solo&&p.i ? robot(p,o,dt) : held[p.i]); if(Link.on ? p.i===Link.me : !(solo&&p.i)) $('b'+p.i).classList.toggle('down',held[p.i]);
    if(p.big>0 && (p.big -= dt)<=0) sfx.shrink(); p.fast = Math.max(0,p.fast-dt); p.cold = Math.max(0,p.cold-dt); p.stun = Math.max(0,p.stun-dt); p.teeter = Math.max(0,p.teeter-dt); p.squash *= Math.exp(-dt*9); p.size = mix(p.size,p.big>0 ? 1.5 : 1,1-Math.exp(-dt*7));
    if(p.out){ fall(p,dt,pl); continue; }
    if(!on){ if(p.going){ p.spin = -p.spin; p.going = false; } p.used = false; }
    else if(!p.going && !p.stun && !p.used){ // a new run; one press is one run, but a finger that stays down gets another go after a moment
      p.going = true; p.run = 0; p.squash = -.12; $('b'+p.i).classList.remove('hint'); const d = near(Math.atan2(o.y-p.y,o.x-p.x)-p.a); if(Math.abs(d)<HELP && !o.out) p.a += d; sfx.dash(); }
    if(p.teeter>0) p.a += near(Math.atan2(-p.y,-p.x)-p.a)*Math.min(1,dt*6); // turns back to the middle, so a finger that never lets go isn't stuck at the edge
    if(p.used && !p.stun && (p.usedT -= dt)<0) p.used = false;
    const cos = Math.cos(p.a), sin = Math.sin(p.a);
    if(p.going && !p.stun){
      p.run = Math.min(1,p.run+dt/CHARGE); const v = mix(RUN[0],RUN[1],p.run)*(p.fast>0 ? 1.45 : 1)*(p.big>0 ? .85 : 1)*(solo&&p.i ? PAL : 1), k = 1-Math.exp(-dt*9*Math.sqrt(pl.grip)); p.vx = mix(p.vx,cos*v,k); p.vy = mix(p.vy,sin*v,k); p.hop += dt*(9+p.run*9);
      if(!o.out){ const d = near(Math.atan2(o.y-p.y,o.x-p.x)-p.a); if(Math.abs(d)<1) p.a += clamp(d,-1,1)*dt*.9; } // leans a little toward the other one
      if(Math.random()<dt*22*p.run) bits.push(p.fast>0 ? {x:p.x-cos*40,y:p.y-sin*40,z:20,vx:0,vy:0,vz:70,s:rnd(9,16),c:pick(['#ffb01f','#ff6a1f','#ffd23c']),l:.4,g:0,fire:1} : {x:p.x-cos*40,y:p.y-sin*40,z:6,vx:-cos*40,vy:-sin*40,vz:30,s:rnd(7,13),c:pl.top2,l:.35,g:0,fire:1});
    } else { if(!p.stun && p.cold<=0 && mode==='play') p.a += p.spin*TURN*dt; const k = Math.exp(-dt*(p.stun ? 3.3 : 6.5)*pl.grip*(p.z>4 ? .4 : 1)); p.vx *= k; p.vy *= k; }
    p.x += p.vx*dt; p.y += p.vy*dt; if(p.z>0||p.vz>0){ p.vz -= (pl.space ? 520 : 1100)*dt; p.z += p.vz*dt; if(p.z<=0){ p.z = p.vz = 0; p.squash = .12; } }
    const d = Math.hypot(p.x,p.y)||1, nx = p.x/d, ny = p.y/d, out = p.vx*nx+p.vy*ny; // the edge: nobody runs off alone, only a bump gets you over
    if(d>R-6 && !p.shoved){ if(d>R-6){ p.x = nx*(R-6); p.y = ny*(R-6); } if(out>0){ p.vx -= nx*out; p.vy -= ny*out; if(p.going && p.run>.3 && !p.teeter){ p.teeter = .7; p.stun = .55; p.used = true; p.usedT = .2; p.going = false; p.spin = -p.spin; sfx.whoa(); word('Whoa!',p.x,p.y,'#fff6dc'); } } }
    else if(d>R && p.shoved){ if(out>40 || d>R+12) go(p,nx,ny,Math.max(out,150)); else p.shoved = false; }
    if(p.shoved && !p.stun && Math.hypot(p.vx,p.vy)<70) p.shoved = false;
    if(snack && !p.out && snack.z<50 && Math.hypot(snack.x-p.x,snack.y-p.y)<body(p)+26) eat(p,o);
  }
  if(!a.out && !b.out) bump(a,b,pl);
  if(mode==='play' && (a.out||b.out)){
    mode = 'over'; wait = 2.3; slow = calm ? 1 : .35; if(a.out && b.out){ winner = null; say('Both in! Again!',1.8); speak('Both of you! Again!'); }
    else { winner = a.out ? b : a; score[winner.i]++; stars(); winner.going = false; winner.cold = 0; say(`${WRESTLERS[winner.k].name}!`,1.7); }
  }
  if(mode==='over'){ slow = mix(slow,1,dt*3); wait -= dt; cheer(dt); if(wait<=0){ if(winner && score[winner.i]>=WINS) finish(); else round(); } }
  if(mode==='end'){ cheer(dt); const l = players[1-winner.i]; if(l.wet && W>H){ const k = 1-Math.exp(-dt*3); l.x = mix(l.x,Math.sign(l.x||1)*Math.min(RING+95,(W/2-60)/K),k); l.y = mix(l.y,40,k); } } // swims to where the buttons don't hide it
}
function cheer(dt){ if(!winner||winner.out) return; const p = winner; p.vx *= .9; p.vy *= .9; p.x = mix(p.x,0,dt*1.5); p.y = mix(p.y,mode==='end' ? 40 : 0,dt*1.5); p.a += near(Math.PI/2-p.a)*Math.min(1,dt*7); p.hop += dt*8; p.z = Math.abs(Math.sin(p.hop))*30; p.vz = 0; }
function bump(a,b,pl){
  const x = b.x-a.x, y = b.y-a.y, d = Math.hypot(x,y)||1, need = body(a)+body(b); if(d>=need || Math.abs(a.z-b.z)>70) return;
  const nx = x/d, ny = y/d, ma = mass(a), mb = mass(b), over = need-d, wa = mb/(ma+mb); a.x -= nx*over*wa; a.y -= ny*over*wa; b.x += nx*over*(1-wa); b.y += ny*over*(1-wa);
  const va = Math.max(0,a.vx*nx+a.vy*ny), vb = Math.max(0,-(b.vx*nx+b.vy*ny)), hit = va+vb; if(hit<50) return;
  const toB = (va*(a.shoved ? .5 : BUMP)*Math.sqrt(ma/mb)+45)*pl.bump, toA = (vb*(b.shoved ? .5 : BUMP)*Math.sqrt(mb/ma)+45)*pl.bump; // each one gets what the other was running with
  const luck = rnd(.75,1.25); for(const [p,s,q] of [[a,-1,toA*luck],[b,1,toB*(2-luck)]]){ const v = Math.min(q,620); // never quite even, so two charges at once still end somewhere
   
    p.vx = nx*s*v; p.vy = ny*s*v; const hard = clamp(v/500,0,1); p.stun = .16+.34*hard; p.shoved = v>130; p.squash = .1+.2*hard; if(p.going) p.spin = -p.spin; p.going = false; p.used = true; p.usedT = .35; p.vz = pl.air*hard+30; p.z += 1; if(v>130) p.a += rnd(-.7,.7);
  }
  const hard = clamp(hit/500,.2,1.2); shake = calm ? 0 : 12*hard; const mx = a.x+nx*body(a), my = a.y+ny*body(a); burst(mx,my,70,6+10*hard|0,['#ffd23c','#fff','#ff8a3c'],230*hard+80); sfx.boing(hard); if(hard>.55) word(pick(['BOING!','BUMP!','BONK!','WHOMP!']),mx,my-20,'#ffe14d');
}
function eat(p,o){
  const k = snack.k; burst(snack.x,snack.y,40,12,FOOD[k].bits); snack = null; snackT = rnd(...SNACK); sfx.chomp();
  if(k==='broccoli'){ p.big = MAGIC.broccoli; word('GIANT!',p.x,p.y,'#b6f078'); sfx.grow(); speak('Giant!'); } else if(k==='pepper'){ p.fast = MAGIC.pepper; word('SUPER FAST!',p.x,p.y,'#ffb01f'); sfx.zoom(); speak('Super fast!'); }
  else { o.cold = MAGIC.icecream; o.going = false; o.vx = o.vy = 0; word('FREEZE!',o.x,o.y,'#bdefff'); sfx.freeze(); speak('Freeze!'); }
}
function go(p,nx,ny,v){ p.out = .001; p.going = false; p.cold = 0; v = clamp(v,170,420); p.vx = nx*v; p.vy = ny*v; p.vz = PLACES[place].space ? 190 : 330; p.z = Math.max(p.z,1); p.back = ny<-.1; sfx.fall(); }
function fall(p,dt,pl){
  p.out += dt; if(pl.space){ p.x += p.vx*.55*dt; p.y += p.vy*.55*dt; p.z += p.vz*.5*dt; p.a += dt*5; p.tilt = (p.tilt||0)+dt*1.4; return; }
  if(p.wet){ p.wet += dt; p.a += near(Math.PI/2-p.a)*Math.min(1,dt*4); const s = Math.exp(-dt*3); p.vx *= s; p.vy *= s; p.x += p.vx*dt; p.y += p.vy*dt; return; }
  p.vz -= 1000*dt; p.z += p.vz*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.a += dt*9;
  if(p.z<-DEEP && p.vz<0){ p.wet = .001; p.z = -DEEP; p.vx *= .3; p.vy *= .3; const q = (R+EDGE+62)/Math.hypot(p.x,p.y); if(q>1){ p.x *= q; p.y *= q; } inSight(p); burst(p.x,p.y,-DEEP,34,pl.drops,330,1.6); word('SPLASH!',p.x,p.y,'#fff'); shake = calm ? 0 : 10; sfx.splash(); }
}
function inSight(p){ const lim = (W/2-60)/K, low = (H-cy-40)/K/LEAN; /* in sight, and not under the big buttons */ p.x = clamp(p.x,-lim,lim); p.y = Math.min(p.y,low); if(W>700 && cy+Y(p.y)>H-320 && Math.abs(X(p.x))>W/2-240) p.y = (H-320-cy)/K/LEAN; }
function finish(){
  mode = 'end'; buttons(); const n = WRESTLERS[winner.k].name; say(`${n} wins!`,9999); speak(`${voice(winner.i)} wins! Great match!`); sfx.win(); snack = null;
  confetti(); ending();
}
let confetti = () => { for(let i=0;i<(calm ? 20 : 110);i++) bits.push({x:rnd(-60,60),y:0,z:120,vx:rnd(-420,420),vy:rnd(-260,260),vz:rnd(200,700),s:rnd(6,12),c:pick(['#ffd23c','#ff5f7e','#4fc3f0','#8be04e','#b87aff','#fff']),l:rnd(1.2,2.4),g:560}); };
const ending = () => setTimeout(() => { if(mode==='end') $('end').hidden = false; },1300);

// ---------- Drawing ----------
const foods = {}; for(const k in MAGIC){ const q = document.createElement('canvas'), x = q.getContext('2d'); q.width = q.height = 285; x.scale(1.5,1.5); x.translate(95,95); x.lineJoin = 'round'; FOOD[k].draw(x); foods[k] = q; }
const foodPic = (x,k,s) => { if(!Real.draw(x,'food_'+k,0,s)) x.drawImage(foods[k],-95*s,-95*s,190*s,190*s); };
const shadow = (x,y,r,a = .22) => { if(REAL) Real.shadow(g,X(x),Y(y),r*1.3*K,r*1.3*LEAN*K,a*2.2); else { g.fillStyle = `rgba(43,26,46,${a})`; g.beginPath(); g.ellipse(X(x),Y(y),r*K,r*LEAN*K,0,0,7); g.fill(); } };
function mark(p){ // a ring in the player's color under the feet, and the arrow
  const r = 66*p.size, c = BELT[p.i]; g.save(); g.scale(K,K*LEAN); g.translate(p.x+p.ox,p.y+p.oy); g.globalAlpha = .45; g.fillStyle = c; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); g.globalAlpha = 1; g.lineWidth = 6; g.strokeStyle = c; g.stroke();
  if(p.big>0||p.fast>0){ const q = p.big>0 ? p.big/MAGIC.broccoli : p.fast/MAGIC.pepper; g.lineWidth = 9; g.strokeStyle = '#ffffffdd'; g.beginPath(); g.arc(0,0,r+12,Math.PI/2-Math.PI*q,Math.PI/2+Math.PI*q); g.stroke(); }
  if(p.cold<=0 && !p.stun && (mode==='play'||mode==='ready')){ g.rotate(p.a); const s = p.going ? 26*p.run : Math.sin(time*7)*4; g.translate(r+16+s,0); g.beginPath(); g.moveTo(0,-15); g.lineTo(26,-15); g.lineTo(26,-36); g.lineTo(66,0); g.lineTo(26,36); g.lineTo(26,15); g.lineTo(0,15); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = REAL ? 'rgba(255,255,255,.9)' : INK; g.stroke(); g.fillStyle = c; g.fill(); }
  g.restore();
}
function drawPlayer(p){
  const s = sprite(p)*K*(p.out && PLACES[place].space ? Math.max(.25,1-p.out*.22) : 1), won = p===winner && (mode==='over'||mode==='end'), pose = won||p.out||p.teeter>0 ? 2 : p.going||mode==='ready'&&Math.sin(p.hop)>.4 ? 1 : 0;
  g.save(); g.translate(X(p.x+p.ox),Y(p.y+p.oy)-p.z*RISE*K);
  if(p.wet){ // bobbing in the water: only the top half shows
    const up = Math.sin(p.wet*4)*5, sink = 60*Math.min(1,p.wet*5); g.strokeStyle = REAL ? 'rgba(255,255,255,.5)' : '#ffffffcc'; g.lineWidth = 5*K; for(const q of [0,.5]){ const t = (p.wet*.8+q)%1; g.globalAlpha = 1-t; g.beginPath(); g.ellipse(0,0,(50+50*t)*K,(50+50*t)*LEAN*K,0,0,7); g.stroke(); } g.globalAlpha = 1; g.beginPath(); g.ellipse(0,0,62*K,30*K,0,0,Math.PI); g.lineTo(-150*K,0); g.lineTo(-150*K,-260*K); g.lineTo(150*K,-260*K); g.lineTo(150*K,0); g.clip(); g.translate(0,(sink-up)*K); g.scale(s,s); wrestler(g,p.k,p.i,p.a,2); g.restore(); return; }
  const waddle = p.going ? Math.sin(p.hop)*.12 : p.teeter>0 ? Math.sin(time*26)*.16 : 0; g.rotate(waddle+(p.tilt||0)); if(p.going) g.translate(0,-Math.abs(Math.sin(p.hop))*7*K); const q = p.squash+(p.going||p.out ? 0 : Math.sin(time*4+p.i*2)*.015); g.scale(s*(1+q),s*(1-q)); if(p.cold>0) g.translate(Math.sin(time*60)*1.5,0);
  wrestler(g,p.k,p.i,p.a,pose,{shut:p.stun>.15||p.out>0});
  if(p.cold>0){ g.globalAlpha = Math.min(1,p.cold*3)*.62; g.fillStyle = REAL ? '#bfe6f8' : '#a8e6ff'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.roundRect(-78,-150,156,178,22); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-58,-100); g.lineTo(-30,-130); g.moveTo(-58,-66); g.lineTo(-10,-118); g.stroke(); g.globalAlpha = 1; }
  if(mode==='end' && won) crown(0,-128,1.05);
  g.restore();
}
function crown(x,y,s){ g.save(); g.translate(x,y); g.scale(s,s); if(!Real.draw(g,'rex_crown',0,.34)){ shape(g,'M-26 0L-32 -30L-14 -16L0 -38L14 -16L32 -30L26 0Z','#ffd23c',5); dot(g,0,-9,5,'#e8402f',3); } g.restore(); }
function drawSnack(){ const f = snack, up = 34+Math.sin(time*4)*6; g.save(); g.translate(X(f.x),Y(f.y)-(f.z+up)*RISE*K); g.scale(K,K); const r = 50+Math.sin(time*6)*5; if(REAL) Real.puff(g,0,0,r*1.25,'#ffe27a'); else { g.fillStyle = '#fff3a0'; g.globalAlpha = .8; g.beginPath(); for(let i=0;i<24;i++){ const a = i*.2618+time*.8, q = i%2 ? r*.78 : r; g.lineTo(Math.cos(a)*q,Math.sin(a)*q); } g.fill(); g.globalAlpha = 1; } foodPic(g,f.k,.62); g.restore(); }
function text(t,x,y,size,c){ if(REAL){ g.font = `${size}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; Real.text(g,t,x,y,size,c); return; } g.font = `${size}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size*.24; g.strokeStyle = INK; g.strokeText(t,x,y); g.fillStyle = c; g.fillText(t,x,y); }
function drawBits(under){ for(const b of bits){ if((b.z<-5&&Math.hypot(b.x,b.y)>R)!==under) continue; const x = X(b.x), y = Y(b.y)-b.z*RISE*K, r = b.s*K; g.globalAlpha = Math.min(1,b.l*3); if(REAL){ if(b.fire) Real.puff(g,x,y,r*1.5,b.c); else Real.bead(g,x,y,r*.8,b.c); } else { g.fillStyle = b.c; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } } g.globalAlpha = 1; }
function draw(){
  g.setTransform(1,0,0,1,0,0); g.drawImage(bg,0,0); g.setTransform(DPR,0,0,DPR,cx*DPR,cy*DPR); if(shake>.4) g.translate(rnd(-shake,shake)*K,rnd(-shake,shake)*K);
  const lost = players.filter(p => p.out); for(const p of lost) if(p.back && !p.wet) drawPlayer(p); // fell off the far side, so the ring hides them
  for(const p of lost) if(p.wet && p.y<0) drawPlayer(p); drawBits(true);
  const s = (R+EDGE)/(RING+EDGE), w = disc.width/DPR, h = disc.height/DPR, ox = (RING+EDGE+10)*K, oy = ((RING+EDGE)*LEAN+8)*K; g.drawImage(disc,-ox*s,-oy*s,w*s,h*s);
  const on = players.filter(p => !p.out); for(const p of on) shadow(p.x,p.y,58*p.size*(1-Math.min(.5,p.z/400))); if(snack) shadow(snack.x,snack.y,30,.2); for(const p of on) if(!(p===winner && mode!=='play')) mark(p);
  const all = on.map(p => [p.y,() => drawPlayer(p)]); if(snack) all.push([snack.y,drawSnack]); all.sort((a,b) => a[0]-b[0]).forEach(o => o[1]());
  for(const p of lost) if(p.wet ? p.y>=0 : !p.back) drawPlayer(p); drawBits(false);
  for(const w of words){ const t = 1-w.l/.8, z = 1-Math.pow(1-Math.min(1,t*4),3); g.globalAlpha = Math.min(1,w.l*4); const size = Math.round(54*Math.max(.7,K)); g.save(); const side = W/2-size*2.6; g.translate(clamp(X(w.x),-side,side),Y(w.y)-(135+t*50)*K); g.scale(z,z); text(w.t,0,0,size,w.c); g.restore(); } g.globalAlpha = 1;
}
function frame(now){ requestAnimationFrame(frame); const dt = Math.min(.05,(now-last)/1000||.016); last = now; if(window.HOLD) return; try{ if(!Link.wait) step(dt*slow); draw(); if(Link.on) report(); }catch(e){ console.error(e); } }

// ---------- Sound, all made in code ----------
let ac, out, hiss, muted = store('sumomute')==='1';
function audio(){
  if(!ac){ const A = window.AudioContext||window.webkitAudioContext; if(!A) return; ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : .45; const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination);
    hiss = ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate); const d = hiss.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
  if(ac.state!=='running') ac.resume().catch(() => {});
}
function tone(f,f2,len,vol,type = 'sine',at = 0){ if(!ac||muted) return; const t = ac.currentTime+at, a = ac.createOscillator(), v = ac.createGain(); a.type = type; a.frequency.setValueAtTime(f,t); a.frequency.exponentialRampToValueAtTime(f2,t+len); v.gain.setValueAtTime(.0001,t); v.gain.linearRampToValueAtTime(vol,t+.012); v.gain.exponentialRampToValueAtTime(.0001,t+len); a.connect(v); v.connect(out); a.start(t); a.stop(t+len+.02); }
function noise(f,len,vol,at = 0){ if(!ac||muted) return; const t = ac.currentTime+at, a = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); a.buffer = hiss; a.loop = true; b.type = 'bandpass'; b.frequency.value = f; v.gain.setValueAtTime(vol,t); v.gain.exponentialRampToValueAtTime(.0001,t+len); a.connect(b); b.connect(v); v.connect(out); a.start(t,Math.random()*.2); a.stop(t+len); }
const sfx = {
  pop(){ tone(520,880,.09,.25); }, dash(){ noise(900,.12,.25); tone(210,330,.09,.12,'triangle'); },
  drum(){ for(const t of [0,.35,.6,.8,.95,1.07]){ tone(150,60,.2,.6,'sine',t); noise(300,.06,.4,t); } }, go(){ for(const t of [0,.13]){ tone(1300,1250,.07,.2,'square',t); noise(2400,.05,.5,t); } }, // drum, then two wooden clappers
  boing(h){ tone(120+60*h,48,.22,.8*h+.2); noise(260,.12,.9*h); tone(190,520,.13,.2*h+.05,'triangle',.05); tone(520,240,.16,.16*h+.05,'triangle',.18); },
  whoa(){ tone(330,620,.16,.18,'triangle'); tone(620,300,.25,.18,'triangle',.16); }, fall(){ tone(1150,240,.6,.2); }, splash(){ noise(700,.6,1.2); noise(1900,.4,.7,.05); tone(170,50,.3,.6); },
  crumble(){ for(let i=0;i<6;i++) noise(rnd(200,500),.14,.6,i*.09); }, whistle(){ tone(1500,500,.7,.1); }, chomp(){ noise(1300,.09,.9); noise(800,.1,.8,.1); tone(280,120,.13,.35,'triangle'); },
  zoom(){ tone(200,1400,.5,.22,'sawtooth'); noise(2200,.5,.4); }, grow(){ for(let i=0;i<6;i++) tone(180*1.2**i,220*1.2**i,.12,.28,'triangle',i*.07); }, shrink(){ for(let i=0;i<4;i++) tone(440/1.2**i,400/1.2**i,.1,.16,'triangle',i*.06); },
  freeze(){ for(const [i,n] of [1568,2093,1760,2637].entries()) tone(n,n*.98,.35,.13,'sine',i*.07); }, win(){ for(const [i,n] of [0,4,7,12,16,19,24].entries()) tone(523*2**(n/12),523*2**(n/12),.4,.2,'triangle',i*.09); },
};
let speak = text => { if(muted||!window.speechSynthesis) return; try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.pitch = 1.2; speechSynthesis.speak(u); }catch(e){} };
const snd = $('snd'); snd.setAttribute('aria-pressed',!muted);
snd.onclick = () => { muted = !muted; store('sumomute',muted ? '1' : '0'); audio(); if(out) out.gain.value = muted ? 0 : .45; if(muted && window.speechSynthesis) speechSynthesis.cancel(); snd.setAttribute('aria-pressed',!muted); };
document.addEventListener('visibilitychange',() => { if(ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {}); });

// ---------- Two screens. Screen 0 plays the whole game; screen 1 sends whether its button is down, and shows what it is told ----------
({say,word,burst,confetti,speak} = Link.share({say,word,burst,confetti,speak})); Object.assign(sfx,Link.share({...sfx},false,'sound '));
let sent = 0, seen = 0, began = false, own = null; const n2 = v => Math.round(v*100)/100;
const NUMS = ['x','y','vx','vy','z','a','run','stun','teeter','big','fast','cold','size','out','squash','tilt','wet'];
function report(){
  if(Link.me){ if(!Link.wait) Link.send({c:++sent,held:held[1]}); return; }
  const e = Link.said(); if(!began) return;
  Link.send({c:++sent,e:e.length ? e : undefined,mode:players.length ? mode : 'ready',place,kind,score,R:n2(R),slow:n2(slow),shake:shake>2 ? n2(shake) : 0,win:winner ? winner.i : -1,snack:snack && {k:snack.k,x:n2(snack.x),y:n2(snack.y),z:n2(snack.z)},
    p:players.map(p => { const o = {k:p.k,going:p.going,back:!!p.back}; for(const k of NUMS) o[k] = n2(p[k]||0); return o; })});
}
function copy(dt,pl){ // screen 1, between two messages
  const ease = Math.exp(-dt*14); $('b1').classList.toggle('down',held[1]); if(held[1]) $('b1').classList.remove('hint');
  for(const p of players){ p.ox *= ease; p.oy *= ease; if(!p.wet){ p.x += p.vx*dt; p.y += p.vy*dt; } else p.wet += dt; p.hop += dt*(p.going ? 9+p.run*9 : 7);
    if(p.going && Math.random()<dt*22*p.run){ const cos = Math.cos(p.a), sin = Math.sin(p.a); bits.push(p.fast>0 ? {x:p.x-cos*40,y:p.y-sin*40,z:20,vx:0,vy:0,vz:70,s:rnd(9,16),c:pick(['#ffb01f','#ff6a1f','#ffd23c']),l:.4,g:0,fire:1} : {x:p.x-cos*40,y:p.y-sin*40,z:6,vx:-cos*40,vy:-sin*40,vz:30,s:rnd(7,13),c:pl.top2,l:.35,g:0,fire:1}); } }
}
const TWO = {
  start(me){ own = [...kind]; seen = 0; began = false; solo = false; $('start').hidden = $('end').hidden = true; for(const k in fingers) delete fingers[k]; held.fill(false); if(me){ mode = 'ready'; players = [newPlayer(0),newPlayer(1)]; winner = snack = null; score.fill(0); stars(); buttons(); $('b1').classList.add('hint'); Link.send({face:own}); } },
  back(me){ seen = 0; if(me) Link.send({face:own}); else held[1] = false; },
  stop(){ kind = own||kind; slow = 1; winner = null; held.fill(false); choose(); load().then(() => { if(mode==='pick') cards(); }); },
  got(o){
    if(!Link.me){
      if('face' in o && !began){ const k = Array.isArray(o.face) && o.face.find(k => KINDS.includes(k) && k!==own[0]); kind = [own[0],k||own[1]]; began = true; load(); match(2); } // everyone brings the animal from their own left card, or the right one if both have the same
      if(o.again && mode==='end') match(2); if('held' in o && o.c>seen){ seen = o.c; held[1] = !!o.held; } return; }
    if(o.c>seen){
      seen = o.c; if(o.kind.join()!==kind.join()){ kind = o.kind; load().then(cards); cards(); } if(o.place!==place){ place = o.place; setPlace(); }
      if(o.mode!==mode){ const was = mode; mode = o.mode; buttons(); if(mode==='end') ending(); else $('end').hidden = true; if(mode==='ready'){ bits = []; words = []; if(was==='end') $('b1').classList.add('hint'); } }
      if(o.score.join()!==score.join()){ score[0] = o.score[0]; score[1] = o.score[1]; stars(); }
      R = o.R; slow = o.slow; if(o.shake) shake = Math.max(shake,calm ? 0 : o.shake); snack = o.snack;
      o.p.forEach((q,i) => { const p = players[i], x = p.x+p.ox-q.x, y = p.y+p.oy-q.y, far = Math.hypot(x,y)>150; if(p.wet && q.wet) q.wet = p.wet; Object.assign(p,q); if(p.wet) inSight(p); p.ox = far||p.wet ? 0 : x; p.oy = far||p.wet ? 0 : y; }); winner = players[o.win]||null;
    }
    Link.replay(o.e);
  },
};

// ---------- Start ----------
function start(){ resize(); addEventListener('resize',resize); choose(); requestAnimationFrame(frame); Link.asked('sumo',TWO); }
if(!REAL) start(); else Real.load(['rex_crown','k_space2',...Object.keys(MAGIC).map(k => 'food_'+k),...Object.values(PICS).flat(),...PLACES.flatMap(p => [p.tile,p.under]).filter(Boolean),...wrestlerPics(kind[0],0),...wrestlerPics(kind[1],1)],true).then(start);

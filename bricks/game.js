// Say and build: say what you want, and it gets built out of bricks.
//   things.js: what can be built   words.js: what a sentence means   ears.js: the microphone   man.js: the little man who walks around   hands.js: how he takes and puts bricks   scene.js: the 3D bricks   sculpt.js: shapes into bricks
import {THREE,makeScene,Build,Photos,PLATE} from './scene.js?v=4';
import {THINGS,sculpt,wordThing} from './things.js?v=4';
import {bricks,recolor,pile} from './sculpt.js?v=4';
import {understand,read,title,wish,find} from './words.js?v=4';
import {makeMan} from './man.js?v=4';
import {makeHands,MINE,FULL} from './hands.js?v=4';
import {ears,wakeEars,listen,stopListening} from './ears.js?v=4';

// ---------- Things to tweak ----------
const BUILDTIME = [2.6,.016,7.5]; // seconds: at least, more for every brick, at most
const MOST = 14;                  // this many things on the plate, then the oldest one makes room
const real = typeof REAL!=='undefined' && REAL, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const $ = i => document.getElementById(i), body = document.body, canvas = $('gl'), S = makeScene(canvas), photos = new Photos(S.gl), rnd = (a,b) => a+Math.random()*(b-a), pick = a => a[Math.floor(Math.random()*a.length)];
const store = v => { try{ if(v===undefined) return JSON.parse(localStorage.getItem('bricks1')||'[]'); localStorage.setItem('bricks1',JSON.stringify(v)); }catch(e){ return []; } };

// ---------- Sound and voice ----------
let ac = null, noise = null, lastClick = 0;
function sound(){ if(!ac){ ac = new (window.AudioContext||window.webkitAudioContext)(); noise = ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate); const d = noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; } if(ac.state!=='running') ac.resume(); }
function tone(f,t,len,v,type='triangle',to=f){ if(!ac) return; const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime+t; o.type = type; o.frequency.setValueAtTime(f,a); o.frequency.exponentialRampToValueAtTime(to,a+len); g.gain.setValueAtTime(0,a); g.gain.linearRampToValueAtTime(v,a+.006); g.gain.exponentialRampToValueAtTime(.0004,a+len); o.connect(g).connect(ac.destination); o.start(a); o.stop(a+len+.02); }
function hiss(t,len,v,f,q=1){ if(!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), a = ac.currentTime+t; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v,a); g.gain.exponentialRampToValueAtTime(.0004,a+len); s.connect(b).connect(g).connect(ac.destination); s.start(a,Math.random()*.2,len); }
function click(p){ const n = performance.now(); if(n-lastClick<48) return; lastClick = n; hiss(0,.035,.3,2600+p*1500,2); tone(420+p*420+rnd(-20,20),0,.05,.1,'square'); }
const tada = () => [523,659,784,1047].forEach((f,i) => tone(f,i*.09,.45,.16)), boom = () => { hiss(0,.45,.6,500,.6); for(let i=0;i<14;i++) hiss(.04+Math.random()*.7,.04,.25,rnd(1800,4200),2); };
let voice = null; const voices = () => { const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); voice = v.find(v => /samantha|ava|allison/i.test(v.name)) || v.find(v => v.default) || v[0] || null; };
if('speechSynthesis' in window){ voices(); speechSynthesis.addEventListener?.('voiceschanged',voices); }
function speak(t){ if(!('speechSynthesis' in window)) return; try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; if(voice) u.voice = voice; u.pitch = 1.25; u.rate = .98; speechSynthesis.speak(u); }catch(e){} }
const say = (t,aloud) => { $('say').textContent = t; $('say').classList.remove('gone'); hush = 2.8; if(aloud) speak(aloud===true ? t : aloud); };

// ---------- The plate ----------
let world = [], queue = [], focus = null, dirty = true, busyUntil = 0; const wake = (s=.3) => { busyUntil = Math.max(busyUntil,performance.now()+s*1000); dirty = true; };
const cache = new Map(); // bricks of a thing, so that the same one isn't worked out twice
function made(w){ if(w.own) return w.own; const key = [w.thing.id,w.thing.word ? w.thing.name : '',w.color,w.size].join(); let m = cache.get(key); if(!m){ const g = sculpt(w.thing,w.size); if(w.color) recolor(g,w.color); m = bricks(g); if(cache.size>60) cache.delete(cache.keys().next().value); cache.set(key,m); } return m; }
// A new thing is always built at the front, in the middle. Whatever stood there hops to a free place behind it.
const STAGE = 24, H2 = PLATE/2, odd = v => (v%2)/2, clear = (x,z,w,d,skip) => world.every(b => b===skip || b.leaving || Math.abs(b.x-x)>=(b.build.w+w)/2+2 || Math.abs(b.z-z)>=(b.build.d+d)/2+2);
function room(o,edge){ // the free place nearest to the stage, lined up with the studs, all of it behind the edge
  const {w,d} = o.build; let best = null; for(let gx=-H2;gx<=H2;gx+=2) for(let gz=-H2;gz<=edge;gz+=2){ const x = gx+odd(w), z = gz+odd(d); if(Math.abs(x)+w/2>H2 || z-d/2<-H2 || z+d/2>edge) continue; const q = Math.hypot(x*.8,edge-z-d/2); if((!best || q<best.q) && clear(x,z,w,d,o)) best = {q,x,z}; } return best;
}
function near(w,d){ // while the little man is out: the free place that is nearest to the front of him
  const m = man, r = Math.hypot(w,d)/2+5, fx = m.x-Math.sin(goal.a)*r, fz = m.z-Math.cos(goal.a)*r; let best = null; for(let gx=-H2;gx<=H2;gx+=2) for(let gz=-H2;gz<=H2;gz+=2){ const x = gx+odd(w), z = gz+odd(d); if(Math.abs(x)+w/2>H2 || Math.abs(z)+d/2>H2 || (Math.abs(x-m.x)<w/2+2.5 && Math.abs(z-m.z)<d/2+2.5)) continue; const q = Math.hypot(x-fx,z-fz); if((!best || q<best.q) && clear(x,z,w,d)) best = {q,x,z}; } return best;
}
const big = () => world.filter(o => !o.leaving && o.wish.thing!==MINE); // a few loose bricks don't count
function put(w,at,time){
  if(!at && man.out){ const here = () => world.filter(o => !o.leaving), {lo,hi} = made(w), size = [hi[0]-lo[0],hi[1]-lo[1]]; while(big().length>=MOST) away(big()[0]); at = near(...size); while(!at && here().length){ away(here()[0]); at = near(...size); } }
  const b = new Build(made(w),{time}), p = at || {x:odd(b.w),z:Math.min(STAGE,Math.floor(H2-b.d/2-1))+odd(b.d)}, edge = p.z-b.d/2-2;
  if(!at){ const here = () => world.filter(o => !o.leaving); while(big().length>=MOST) away(big()[0]);
    for(const o of here().reverse()){ if(o.z+o.build.d/2<=edge) continue; o.x = 999; let r = room(o,edge); while(!r && here().length>1){ away(here().find(q => q!==o)); r = room(o,edge); } if(!r){ away(o); continue; } const g = o.build.group; o.act = null; g.rotation.set(0,0,0); g.scale.setScalar(1); o.move = {t:calm ? 1 : 0,x:g.position.x,z:g.position.z}; o.x = r.x; o.z = r.z; } }
  b.group.position.set(p.x,0,p.z); S.scene.add(b.group); const o = {wish:w,build:b,x:p.x,z:p.z,act:null}; world.push(o); return o;
}
function away(o){ if(!o || o.leaving) return; o.leaving = true; o.act = null; o.build.group.rotation.set(0,0,0); o.build.group.scale.setScalar(1); o.build.group.position.y = 0; o.move = null; if(!o.build.done) o.build.finish(); o.build.smash(); if(focus===o) focus = null; wake(2); }
const pack = l => l.map(b => [b.x,b.y,b.z,b.size,b.turn,b.c].join()).join(';'), unpack = s => s.split(';').map(t => { const [x,y,z,size,turn,c] = t.split(','); return {x:+x,y:+y,z:+z,size:+size,turn:+turn,c}; }); // bricks as text
const keep = () => store(world.filter(o => !o.leaving).map(o => ({b:o.wish.own ? pack(o.wish.own.all) : undefined,t:o.wish.thing.word ? null : o.wish.thing.id,word:o.wish.thing.word ? o.wish.thing.name : undefined,c:o.wish.color,k:o.wish.size,x:o.x,z:o.z,s:o.wish.said||undefined})));

function make(w,quiet){ // builds it, or several of it
  sound(); setMode(''); for(const o of world) if(!o.build.done) o.build.finish(); const name = title(w); say(name[0].toUpperCase()+name.slice(1)+'!',quiet ? false : name); queue = [];
  for(let i=0;i<w.n;i++) queue.push(w); next();
}
function next(){ const w = queue.shift(); if(!w) return; const n = made(w).list.length, t = Math.min(BUILDTIME[2],BUILDTIME[0]+n*BUILDTIME[1])/(w.n>1 ? 1.6 : 1), o = put(w,null,calm ? .01 : t); o.last = !queue.length; look(o,w.n>1 ? 1.45 : 1); wake(t+1); }
function finished(o){ click(1); if(!queue.length){ tada(); act(o,'hop'); const w = o.wish; if(o.last) setTimeout(() => { if(focus===o) speak(w.n>1 ? 'Ta-da!' : w.thing.yell ? 'Ta-da! '+w.thing.yell : 'Ta-da!'); },350); ideas(); } keep(); if(queue.length) next(); }

// ---------- What things do when tapped ----------
const ACTS = {hop:[1.1,(g,p) => { const h = Math.abs(Math.sin(p*Math.PI*2))*(1-p*.5); g.position.y = h*5; const s = 1-Math.max(0,.12-h)*.9; g.scale.set(2-s,s,2-s); g.rotation.y = Math.sin(p*Math.PI)*.25; }],
  drive:[2.8,(g,p,o) => { const d = Math.sin(p*Math.PI)**2*11; g.position.z = o.z+d; g.position.y = Math.abs(Math.sin(p*46))*.16; g.rotation.x = Math.cos(p*Math.PI*2)*-.05*Math.sin(p*Math.PI); }],
  fly:[3.6,(g,p,o) => { const u = Math.sin(p*Math.PI), a = p*Math.PI*2; g.position.set(o.x+Math.sin(a)*8*u,u*13+Math.sin(p*20)*.6*u,o.z+(1-Math.cos(a))*5*u); g.rotation.set(0,Math.sin(p*Math.PI)*.7*Math.cos(a),-Math.cos(a)*.3*u); }],
  launch:[4.2,(g,p,o) => { const s = p<.14 ? 1 : 0; g.position.x = o.x+(s ? Math.sin(p*400)*.2 : 0); g.position.y = p<.14 ? 0 : p<.55 ? ((p-.14)/.41)**2.4*46 : 46*(1-(p-.55)/.45)**2; }],
  spin:[1.8,(g,p) => { const e = p<.5 ? 4*p**3 : 1-(2-2*p)**3/2; g.rotation.y = e*Math.PI*4; g.position.y = Math.sin(p*Math.PI)*3; }],
  wobble:[1.7,(g,p) => { const f = (1-p)*.22; g.rotation.z = Math.sin(p*26)*f; g.position.y = Math.abs(Math.sin(p*26))*f*4; }],
  swim:[3,(g,p,o) => { const u = Math.sin(p*Math.PI); g.position.y = u*4+Math.sin(p*19)*1.1*u; g.position.z = o.z+u*8; g.rotation.set(Math.sin(p*19+1)*-.14*u,Math.sin(p*13)*.22*u,Math.sin(p*9)*.12*u); }],
  grow:[1.4,(g,p) => { const s = 1+Math.sin(p*Math.PI)*.16+Math.sin(p*Math.PI*5)*.05*(1-p); g.scale.set(2-s>.8 ? 1+(s-1)*.4 : 1,s,1+(s-1)*.4); }]};
function act(o,kind){ if(!o || o.leaving || !o.build.done || o.act) return; const k = kind || (ACTS[o.wish.thing.act] ? o.wish.thing.act : 'wobble'), [len,f] = ACTS[k]; if(man.out && man.on===o && man.ground) man.ride = o; o.act = {t:0,len:calm ? Math.min(len,1) : len,f:calm ? ACTS.grow[1] : f}; wake(len+.3); if(k==='launch') hiss(0,2.2,.5,320,.5); if(k==='drive') tone(90,0,2.4,.14,'sawtooth',150); if(k==='hop'||k==='spin') tone(300,0,.25,.16,'sine',760); if(k==='fly') hiss(0,1.6,.2,900,.8); if(k==='swim') for(let i=0;i<5;i++) tone(rnd(300,500),i*.3,.12,.12,'sine',rnd(800,1100)); }

// ---------- Looking around: one finger turns, two fingers zoom ----------
const eye = {x:0,y:6,z:0,d:70,a:.55,p:.42}, goal = {...eye}, fingers = new Map(); let W = 0, H = 0, DPR = 1, moved = 0, pinch = 0, slow = 0, seen = 0;
function look(o,near=1){ focus = o; if(man.out){ watch = o && !o.build.done ? o : null; wake(1); return; } if(o && o.z<STAGE-14) goal.p = Math.max(goal.p,.72); else if(o && goal.p>.7) goal.p = .42; if(!o){ Object.assign(goal,{x:0,z:STAGE-6,y:4,d:far(22)}); wake(1.5); return; } const b = o.build, r = Math.hypot(b.w,b.h,b.d)/2; Object.assign(goal,{x:o.x,z:o.z,y:b.h/2-r*.3,d:far(Math.max(10,r))*near}); wake(1.6); }
const far = r => r/Math.sin(17*Math.PI/180)/Math.min(1,W/H*1.02)*1.22;
function resize(){ W = innerWidth; H = innerHeight; S.gl.setPixelRatio(DPR); S.gl.setSize(W,H,false); S.cam.aspect = W/H; S.cam.updateProjectionMatrix(); if(focus && !man.out) look(focus,focus.wish.n>1 ? 1.45 : 1); wake(); }
function aim(){ const c = S.cam, d = eye.d, h = Math.cos(eye.p); c.position.set(eye.x+Math.sin(eye.a)*h*d,Math.max(1.5,eye.y+Math.sin(eye.p)*d),eye.z+Math.cos(eye.a)*h*d); c.lookAt(eye.x,eye.y,eye.z); }
const ray = new THREE.Raycaster(), box = new THREE.Box3();
function under(x,y){ ray.setFromCamera(new THREE.Vector2(x/W*2-1,1-y/H*2),S.cam); let best = null, near = 1e9; const hit = new THREE.Vector3(); for(const o of world){ if(o.leaving) continue; const b = o.build, g = b.group.position; box.min.set(g.x-b.w/2,g.y,g.z-b.d/2); box.max.set(g.x+b.w/2,g.y+b.h,g.z+b.d/2); if(ray.ray.intersectBox(box,hit)){ const d = hit.distanceTo(ray.ray.origin); if(d<near){ near = d; best = o; } } } return best; }
canvas.addEventListener('pointerdown',e => { sound(); if(man.out) body.classList.remove('ask'); canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY}); if(fingers.size===1) moved = 0; else moved = 99; pinch = 0; });
canvas.addEventListener('pointermove',e => { const f = fingers.get(e.pointerId); if(!f) return; const dx = e.clientX-f.x, dy = e.clientY-f.y; f.x = e.clientX; f.y = e.clientY; moved += Math.abs(dx)+Math.abs(dy);
  if(man.out){ if(f!==[...fingers.values()][0]){ goal.a -= dx*.0075; wake(); return; } const d = Math.hypot(f.x-f.ox,f.y-f.oy); if(d>REACH){ f.ox = f.x-(f.x-f.ox)*REACH/d; f.oy = f.y-(f.y-f.oy)*REACH/d; } wake(); return; }
  if(fingers.size===1){ if(moved>9){ goal.a -= dx*.0075; goal.p = Math.max(.08,Math.min(1.35,goal.p+dy*.006)); wake(); } } else { const [a,b] = [...fingers.values()], d = Math.hypot(a.x-b.x,a.y-b.y); if(pinch) goal.d = Math.max(16,Math.min(210,goal.d*pinch/d)); pinch = d; wake(); } });
const up = e => { if(!fingers.delete(e.pointerId)) return; pinch = 0; if(e.type==='pointerup' && moved<10){ const o = under(e.clientX,e.clientY); if(o){ if(!o.build.done){ o.build.finish(); wake(); return; } if(!o.act && !o.move){ if(focus!==o) look(o); act(o); speak(o.wish.thing.yell||title(o.wish)); } } } moved = fingers.size ? 99 : 0; };
canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',e => { if(man.out) return; goal.d = Math.max(16,Math.min(210,goal.d*Math.exp(e.deltaY*.0012))); wake(); },{passive:true});

// ---------- The little man: one finger walks him, a second finger turns the view, the button makes him jump (twice, if you like) ----------
const REACH = 62, keys = new Set(), stick = $('stick'), man = makeMan(S.scene,world,PLATE/2,w => { if(w==='jump') tone(260,0,.18,.16,'sine',620); if(w==='land'){ hiss(0,.07,.35,700,1); tone(140,0,.09,.2,'sine',80); } if(w==='foot') hiss(0,.03,.12,1900,2); });
let watch = null, still = 0, hush = 0;
function outside(on){
  sound(); if(on===man.out) return; fingers.clear(); watch = null; body.classList.toggle('walking',on); $('walk').setAttribute('aria-pressed',on); body.classList.remove('ask');
  if(on){ const o = focus && !focus.leaving ? focus : null; for(const b of world) if(!b.build.done) b.build.finish(); man.show(o ? o.x : 0,o ? o.z+o.build.d/2+7 : STAGE); goal.a = Math.round(goal.a/Math.PI/2)*Math.PI*2; still = 0; say('Slide your finger to walk!',true); wake(1); }
  else { man.hide(); hands.step(0); stick.style.display = 'none'; goal.p = .42; look(focus && !focus.leaving ? focus : world.filter(b => !b.leaving).pop()||null); say(HINT); }
}
function walk(dt){
  const f = [...fingers.values()][0]; let x = 0, y = 0; if(f){ x = (f.x-f.ox)/REACH; y = (f.oy-f.y)/REACH; const d = Math.hypot(x,y); if(d<.16) x = y = 0; else { const k = Math.min(1,(d-.1)/.6)/d; x *= k; y *= k; } }
  if(keys.has('ArrowLeft')) x = -1; if(keys.has('ArrowRight')) x = 1; if(keys.has('ArrowUp')) y = 1; if(keys.has('ArrowDown')) y = -1; const l = Math.hypot(x,y); if(l>1){ x /= l; y /= l; }
  stick.style.display = f && l>.05 ? 'block' : 'none'; if(f){ stick.style.transform = `translate(${f.ox}px,${f.oy}px)`; stick.firstElementChild.style.transform = `translate(${f.x-f.ox}px,${f.y-f.oy}px)`; }
  const a = goal.a, go = {x:-Math.sin(a)*y+Math.cos(a)*x,z:-Math.cos(a)*y-Math.sin(a)*x}, before = man.y; man.step(dt,go); if(!man.ride) goal.a -= x*dt*1.25; // the view slowly swings around behind him
  still = l>.05 || man.vy || man.y!==before || man.ride ? 0 : still+dt; if(still<.6) wake(.2); if(l>.05 && hush<=0) hush = 2.5; if(hush>0 && (hush -= dt)<=0 && !mode) $('say').classList.add('gone');
  if(watch && (watch.leaving || watch.build.done || l>.3)) watch = null; const p = man.where();
  if(watch){ const b = watch.build, w = Math.hypot(b.w,b.h,b.d)/2; Object.assign(goal,{x:(p.x+watch.x*2)/3,y:b.h*.4,z:(p.z+watch.z*2)/3,d:far(Math.max(9,w))*1.05,p:.4}); return; }
  Object.assign(goal,{x:p.x,y:p.y+3.4,z:p.z}); let best = -1, tilt = .34; for(const t of [.34,.62,.9,1.2]){ const free = sight(p,t); if(free>best+4){ best = free; tilt = t; } if(free>=FAR) break; } goal.d = Math.max(7,best); goal.p = tilt; if(eye.d>goal.d) eye.d += (goal.d-eye.d)*(1-Math.exp(-dt*14)); // never behind a wall
}
const FAR = 24, sight = (p,t) => { const h = Math.cos(t), c = Math.min(1,W/H*1.1), max = FAR/c; for(let d=2.5;d<max;d+=.8) if(man.hit(p.x+Math.sin(goal.a)*h*d,p.y+3.4+Math.sin(t)*d-.5,p.z+Math.cos(goal.a)*h*d,.7,1)) return d-1.2; return max; };
// Taking and putting bricks. A build that was changed by hand keeps its bricks in wish.own.
const tips = {};
const hands = makeHands(S.scene,world,man,PLATE/2,{
  change(o,all){ const b = o.build, x = o.x-b.cx, z = o.z-b.cz; b.dispose(); S.gl.shadowMap.needsUpdate = true; if(!all.length){ world.splice(world.indexOf(o),1); if(focus===o) focus = null; return; }
    const own = pile(all); o.wish = {...o.wish,own,n:1}; o.build = new Build(own); o.x = x+o.build.cx; o.z = z+o.build.cz; o.build.group.position.set(o.x,0,o.z); S.scene.add(o.build.group); },
  begin(b){ const own = pile([b]), o = put({...wish(MINE),own},{x:b.x,z:b.z},0); o.fresh = false; S.gl.shadowMap.needsUpdate = true; }});
const holding = v => { try{ if(v) localStorage.setItem('bricks1hand',JSON.stringify(v)); else return JSON.parse(localStorage.getItem('bricks1hand')||'[]'); }catch(e){ return []; } };
function handed(){ $('put').hidden = !hands.hold.length; holding(hands.hold); keep(); wake(1); }
function take(){ sound(); const r = hands.take(); if(r==='took'){ tone(330,0,.09,.2,'square',620); hiss(0,.05,.4,2600,2); if(!tips.put){ tips.put = true; say('Got it! Now tap Put to build with it.',true); } } else if(r==='full') say('My hands are full! Put some down first.',true); else tone(160,0,.1,.12,'sine',120); handed(); }
function drop(){ sound(); const r = hands.put(); if(r==='put'){ hiss(0,.06,.6,1800,1.5); tone(300,0,.08,.22,'square',170); tone(600,.05,.07,.12,'square'); } else tone(160,0,.1,.12,'sine',120); handed(); }
$('take').addEventListener('pointerdown',e => { e.preventDefault(); take(); }); $('put').addEventListener('pointerdown',e => { e.preventDefault(); drop(); });
$('walk').onclick = () => outside(!man.out); $('jump').addEventListener('pointerdown',e => { e.preventDefault(); sound(); man.jump(); wake(1); });
addEventListener('keydown',e => { if(!man.out || e.target===$('text')) return; if(e.key===' '){ e.preventDefault(); if(!e.repeat) man.jump(); } if(!e.repeat && !e.metaKey && !e.ctrlKey){ if(e.key==='t') take(); if(e.key==='p') drop(); } if(/^Arrow/.test(e.key)) keys.add(e.key); wake(1); }); addEventListener('keyup',e => keys.delete(e.key)); addEventListener('blur',() => { keys.clear(); fingers.clear(); });

// ---------- The clock ----------
let last = 0;
function frame(ms){
  requestAnimationFrame(frame); const raw = (ms-last)/1000; last = ms; if(ms>busyUntil && !dirty) return; const dt = Math.min(.05,raw); step(dt); draw();
  if(raw<.2 && !document.hidden){ seen++; if(raw>.027) slow++; if(seen>=90){ if(slow>45 && DPR>.8){ DPR = Math.max(.8,DPR*.8); resize(); } seen = slow = 0; } } // too much for this device: fewer dots
}
function step(dt){
  let change = false; const k = 1-Math.exp(-dt*(man.out && !watch ? 8 : 5)); for(const q of ['x','y','z','d']) eye[q] += (goal[q]-eye[q])*k; for(const q of ['a','p']) eye[q] += (goal[q]-eye[q])*(1-Math.exp(-dt*16));
  if(Object.keys(eye).some(q => Math.abs(goal[q]-eye[q])>.003)) wake(.1);
  for(const o of [...world]){ const b = o.build;
    if(o.leaving){ change = true; wake(.1); if(!b.falling(dt)){ b.dispose(); world.splice(world.indexOf(o),1); } }
    else if(!b.done){ change = true; wake(.1); if(b.step(dt)) click(b.placed/b.order.length); }
    if(b.done && !o.leaving && !o.told){ o.told = true; if(man.out) man.lift(o); if(o.fresh!==false) finished(o); }
    if(o.move && !o.leaving){ change = true; wake(.1); const m = o.move, p = Math.min(1,m.t += dt/.8), e = p*p*(3-2*p); b.group.position.set(m.x+(o.x-m.x)*e,Math.sin(p*Math.PI)*7,m.z+(o.z-m.z)*e); if(p>=1){ o.move = null; if(man.out) man.lift(o); } }
    if(o.act && !o.move){ change = true; wake(.1); const g = b.group, p = Math.min(1,(o.act.t += dt)/o.act.len); g.position.set(o.x,0,o.z); g.rotation.set(0,0,0); g.scale.setScalar(1); if(p<1) o.act.f(g,p,o); else o.act = null; }
  }
  if(man.out){ walk(dt); if(hands.step(dt)) wake(.1); const c = hands.can(); $('take').classList.toggle('off',!c.take); $('put').classList.toggle('off',!c.put); if(c.take && !tips.take && !mode && man.ground && still>.4){ tips.take = true; say('Tap Take to grab the glowing brick!',true); } }
  if(change) S.gl.shadowMap.needsUpdate = true;
}
function draw(){ dirty = false; aim(); S.gl.render(S.scene,S.cam); }

// ---------- Cards: ideas, or "which one did you mean?" ----------
const cards = [...document.querySelectorAll('#row .card')], shots = new Map();
function photo(w){ const key = w.thing.id+w.color; if(!shots.has(key)) shots.set(key,photos.take(made({...w,size:1}),S.scene.environment)); const c = document.createElement('canvas'); c.width = c.height = 200; c.getContext('2d').drawImage(shots.get(key),0,0); return c; }
function deal(list){ cards.forEach((c,i) => { const w = list[i]; c.style.visibility = w ? '' : 'hidden'; if(!w) return; c.replaceChildren(photo(w),w.said||w.thing.name); c.setAttribute('aria-label',title(w)); c.onclick = () => { if(man.out) body.classList.remove('ask'); make(w); }; }); wake(); }
let bag = []; function ideas(){ body.classList.remove('ask'); const l = []; while(l.length<4){ if(!bag.length) bag = THINGS.filter(t => t.id!=='poop').sort(() => Math.random()-.5); const t = bag.pop(); l.push(wish(t,{color:Math.random()<.22 ? pick(['b','r','p','k','l','rainbow'].filter(c => c!=='l')) : null})); } deal(l); }

// ---------- Talking ----------
let mode = ''; function setMode(m){ mode = m; body.classList.toggle('listening',m==='listening'); body.classList.toggle('thinking',m==='thinking'); }
const target = () => { const l = world.filter(b => !b.leaving); if(man.out && l.length){ const gap = o => Math.hypot(Math.max(0,Math.abs(o.x-man.x)-o.build.w/2),Math.max(0,Math.abs(o.z-man.z)-o.build.d/2)); return man.on && !man.on.leaving ? man.on : l.sort((a,b) => gap(a)-gap(b))[0]; } return focus && !focus.leaving ? focus : l.pop(); };
const HINT = 'Tap the microphone and say what to build!'; let misses = 0, wants = false;
ears.change = () => { body.classList.toggle('waking',!ears.ready && !ears.failed); body.classList.toggle('deaf',!!ears.failed); body.style.setProperty('--p',Math.round(ears.progress*100)); if(ears.ready && !mode && /ears/.test($('say').textContent)) say(HINT); if(ears.ready && wants){ wants = false; say('I\'m ready! Tap and talk.'); } if(ears.failed && !mode) say('My ears didn\'t load. Tap a picture, or tap the microphone to try again.'); };
$('mic').onclick = async () => {
  sound(); if(mode==='listening'){ stopListening(); return; } if(mode) return; if(ears.failed){ wakeEars(); say('Waking up my ears…'); ears.change(); return; } if(!ears.ready){ wants = true; say('My ears are still waking up. Pick a picture!'); return; }
  try{ speechSynthesis.cancel(); }catch(e){} setMode('listening'); body.classList.remove('ask'); say('Hello microphone…');
  const r = await listen(v => { if(v<0){ setMode('thinking'); say('Hmm, let me think…'); } else $('mic').style.setProperty('--level',v.toFixed(2)); },() => { tone(660,0,.12,.12,'sine',880); say('I\'m listening! What should I build?'); });
  $('mic').style.setProperty('--level',0); setMode('');
  if(r.type==='blocked') return say('I need the microphone. Ask a grown-up to allow it, or tap a picture!','I need the microphone. Ask a grown-up to help.');
  if(r.type==='broken') return say('The microphone isn\'t working here. Tap a picture instead!'); if(r.type==='silence') return miss();
  const u = understand(r); if(u.type==='do') return command(u); if(u.type==='build'){ misses = 0; return make(u.wish); } if(u.type==='ask'){ misses = 0; deal(u.guesses); body.classList.add('ask'); return say('Which one did you say?',true); } miss();
};
function miss(){ misses++; if(misses>1) ideas(); say(misses>1 ? 'Try saying: '+title(wish(pick(THINGS)))+'!' : 'I didn\'t hear you. Tap and say it again!',true); }
function command(u){
  const o = target(); if(u.what==='clear'){ sweep(); return say('All clean!',true); } if(!o) return say(HINT);
  if(u.what==='smash') return smash(); if(u.what==='again') return make({...o.wish,n:1});
  const w = {...o.wish,n:1}; if(w.own && u.what!=='color') return say('This one is yours. It is perfect like this!',true);
  if(w.own){ const l = w.own.all.map(b => ({...b})), g = {v:new Map(l.map((b,i) => [i*65536+(b.y+8)*256,b.c])),k:1,main:w.main}; recolor(g,u.color); let i = 0; for(const c of g.v.values()) l[i++].c = c; w.own = pile(l); w.main = u.color; } // the same bricks, in another color
  if(u.what==='color') w.color = u.color; if(u.what==='bigger') w.size = w.size<.9 ? 1 : 1.55; if(u.what==='smaller') w.size = w.size>1.2 ? 1 : .66; away(o); make(w);
}
function smash(){ sound(); const o = target(); if(!o) return say('Nothing left to smash!',true); queue = []; boom(); away(o); keep(); say('Crash!',true); const n = world.filter(b => !b.leaving).pop(); setTimeout(() => { if(!focus) look(n||null); },1100); }
function sweep(){ queue = []; boom(); for(const o of [...world]) away(o); keep(); setTimeout(() => { if(!focus) look(null); },1000); }
$('smash').onclick = smash;

// ---------- The shelf with everything, and typing ----------
const shelf = $('shelf'); let filled = false;
$('open').onclick = () => { sound(); shelf.classList.add('open'); if(filled) return; filled = true; const jobs = [];
  for(const g of new Set(THINGS.map(t => t.group))){ const h = document.createElement('h2'), d = document.createElement('div'); h.textContent = g; $('all').append(h,d); for(const t of THINGS.filter(t => t.group===g)){ const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.className = 'card'; b.append(c,t.name); b.onclick = () => { shut(); make(wish(t)); }; d.append(b); jobs.push([b,c,t]); } }
  (function some(){ const end = performance.now()+12; while(jobs.length && performance.now()<end){ const [b,c,t] = jobs.shift(); c.replaceWith(photo(wish(t))); } if(jobs.length) requestAnimationFrame(some); else wake(); })(); };
const shut = () => { $('text').blur(); shelf.classList.remove('open'); wake(); }; $('close').onclick = shut;
shelf.onsubmit = e => { e.preventDefault(); const r = read($('text').value); if(!r) return; $('text').value = ''; shut(); if(r.type==='do') command(r); else make(r.wish); };

for(const n of ['gesturestart','contextmenu','dblclick']) document.addEventListener(n,e => e.preventDefault());
document.addEventListener('visibilitychange',() => { if(document.hidden){ stopListening(); try{ speechSynthesis.cancel(); }catch(e){} } else wake(); }); addEventListener('resize',resize);

// ---------- Start ----------
DPR = Math.min(2,devicePixelRatio||1); S.gl.shadowMap.autoUpdate = false; S.aim(0,0,PLATE*.56); resize();
for(const q of store()||[]){ const own = q.b ? pile(unpack(q.b)) : null, t = q.word && !(own && q.word===MINE.name) ? wordThing(q.word) : q.word ? MINE : find(q.t); if(t){ const o = put({...wish(t,{color:q.c,size:q.k||1,said:q.s}),...(own && {own})},{x:q.x,z:q.z},0); o.fresh = false; } }
look(world[world.length-1]||null); Object.assign(eye,goal); S.gl.shadowMap.needsUpdate = true; ideas(); wakeEars(); ears.change();
Promise.all([document.fonts?.load('20px "Lilita One"').catch(() => {}),typeof Real!=='undefined' ? Real.load([],true) : 0]).then(() => { draw(); body.classList.add('ready'); });
hands.hold.push(...holding().filter(b => b && b.size>=0).slice(0,FULL)); hands.carry(); $('put').hidden = !hands.hold.length;
requestAnimationFrame(frame);
if(/test/.test(location.hash)) window.game = {make,read,step,draw,S,world,act,hands,take,drop,look,command,THINGS,eye,goal,man,outside,fingers,keys,get mode(){ return mode; }};

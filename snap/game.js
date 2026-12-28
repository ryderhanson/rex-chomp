// Snap world: walk around floating islands, dig, put blocks down, and turn photos into things made of blocks.
import * as T from '../adventures/three.js';
import {W,H,K,cells,get,at,inside,grow,ground,START,pack,unpack,makeMaterial,mesh,chunks,colorOf} from './world.js?v=1';
import {warm,cutOut,picture,sculpt,turned} from './photo.js?v=1';
import {friends} from './friends.js?v=1';
import * as snd from './sound.js?v=1';

// ---------- Numbers to play with ----------
const WALK = 6, FLY = 10, GRAVITY = 24, JUMP = 9.2, REACH = 14;     // blocks per second; REACH in blocks
const SIZES = [12,20,32];                                           // how tall a sculpture is, small to big
const LAYER = .11;                                                  // seconds per layer while it is being built
const SHELF = 24, UNDOS = 40;                                       // how many photos and steps back are kept
const TOOLS = ['dig',K.moss,K.clay,K.rock,K.plank,K.crystal,K.cloud,K.red,K.orange,K.yellow,K.green,K.blue,K.purple,K.white,K.black];

const $ = i => document.getElementById(i), real = REAL, clamp = (v,a,b) => Math.max(a,Math.min(b,v)), body = document.body, play = snd.play;
const renderer = new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'}), scene = new T.Scene(), cam = new T.PerspectiveCamera(68,1,.08,420); cam.rotation.order = 'YXZ';
const FOG = new T.Color(real ? 0xc3d0d8 : 0xffd9c8), mats = makeMaterial(real,Math.min(4,renderer.capabilities.getMaxAnisotropy())); for(const m of [mats.solid,mats.ghost]) m.uniforms.fog.value = FOG;
scene.add(new T.HemisphereLight(0xffffff,0xb9a8d8,2.1)); const sun = new T.DirectionalLight(0xfff0d8,1.6); sun.position.set(3,5,2); scene.add(sun);
let dpr = Math.min(2,devicePixelRatio||1);
function resize(){ renderer.setPixelRatio(dpr); renderer.setSize(innerWidth,innerHeight,false); cam.aspect = innerWidth/innerHeight; cam.fov = cam.aspect>1 ? 64 : 78; cam.updateProjectionMatrix(); } addEventListener('resize',resize); resize();

// ---------- Sky: a soft evening color, a big sun and a sea of clouds under the islands ----------
const dome = new T.Mesh(new T.SphereGeometry(380,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color(real ? 0x4f86b8 : 0x5b8df0)},b:{value:new T.Color(real ? 0xd7e2e6 : 0xffd3c4)},c:{value:new T.Color(real ? 0x93abbd : 0xc7a8ee)}},
  vertexShader:'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`uniform vec3 a,b,c; varying vec3 d; void main(){ vec3 n = normalize(d); vec3 k = n.y>0. ? mix(b,a,pow(clamp(n.y*1.25,0.,1.),.7)) : mix(b,c,clamp(-n.y*2.5,0.,1.)); float s = dot(n,normalize(vec3(3.,2.1,2.))); k += vec3(1.,.8,.5)*(${real ? 'smoothstep(.9985,.9995,s)+.35*pow(max(s,0.),60.)' : 'smoothstep(.988,.9895,s)*.8+.14*step(.972,s)+.1*step(.95,s)'}); gl_FragColor = vec4(k,1.); }`}));
dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome);
const puffs = new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshLambertMaterial({color:0xffffff,emissive:real ? 0x6f7d88 : 0xa88fa8}),260); { let n = 0; const o = new T.Object3D(); for(let k=0;k<52;k++){ const low = k<38, a = k*2.4, r = low ? 45+(k*37%150) : 130+(k*53%90), x = 64+Math.cos(a)*r, z = 64+Math.sin(a)*r, y = low ? -14-(k*7%9) : 48+(k*11%40), s = low ? 9+k%5*3 : 5+k%4*2; for(let i=0;i<5;i++){ o.position.set(x+(i-2)*s*.75,y+(i%2)*s*.25,z+Math.sin(i*2+k)*s*.4); const q = s*(1-.2*Math.abs(i-2)); o.scale.set(q,q*.55,q*.8); o.updateMatrix(); puffs.setMatrixAt(n++,o.matrix); } } puffs.frustumCulled = false; scene.add(puffs); }

// ---------- Keeping things on this device ----------
const db = new Promise(ok => { try{ const r = indexedDB.open('snapworld',1); r.onupgradeneeded = () => r.result.createObjectStore('all'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); setTimeout(ok,4000,null); }catch(e){ ok(null); } });
const load = async k => { const d = await db; return d && new Promise(ok => { const r = d.transaction('all').objectStore('all').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
const store = async (k,v) => { const d = await db; if(d) try{ d.transaction('all','readwrite').objectStore('all').put(v,k); }catch(e){} };
let saving = 0; const save = () => { clearTimeout(saving); saving = setTimeout(saveNow,900); };
function saveNow(){ clearTimeout(saving); saving = 0; store('world',pack()); store('me',{x:me.x,y:me.y,z:me.z,yaw,pitch,fly}); }
addEventListener('pagehide',() => { rush(); saveNow(); }); document.addEventListener('visibilitychange',() => { if(document.hidden){ rush(); saveNow(); } });

// ---------- Start ----------
const me = {x:START[0],y:START[1],z:START[2],vy:0,floor:false,safe:null}; let yaw = 0, pitch = -.08, fly = false, tool = 0, things = [], undo = [];
const saved = await load('world'); if(!(saved && unpack(saved))) grow(); else { const m = await load('me'); if(m && inside(m.x|0,Math.min(H-1,Math.max(0,m.y|0)),m.z|0)){ Object.assign(me,{x:m.x,y:m.y,z:m.z}); yaw = m.yaw; pitch = m.pitch; fly = !!m.fly; } }
things = await load('things') || [];
const land = chunks(scene,mats.solid,real); land.all(); if(!saved) me.y = ground(me.x|0,me.z|0)+1; freeMe();
const pips = friends(scene,real);

// ---------- Moving about ----------
const R = .3, TALL = 1.7, EYE = 1.5, solid = (x,y,z) => { for(let a=Math.floor(x-R);a<=Math.floor(x+R);a++) for(let c=Math.floor(z-R);c<=Math.floor(z+R);c++) for(let b=Math.floor(y);b<=Math.floor(y+TALL);b++) if(get(a,b,c)) return true; return false; };
function freeMe(){ let n = 0; while(solidAt(me.x,me.y,me.z) && n++<H) me.y = Math.floor(me.y)+1; } function solidAt(x,y,z){ return [-.3,.3].some(a => [-.3,.3].some(c => [0,.9,1.7].some(b => get(Math.floor(x+a),Math.floor(y+b+.001),Math.floor(z+c))))); }
const stick = {id:null,x:0,y:0,ox:0,oy:0}, keys = {}; let up = false, hopped = 0, stepUp = 0;
function move(dt){
  let f = -stick.y+(keys.w||keys.arrowup ? 1 : 0)-(keys.s||keys.arrowdown ? 1 : 0), r = stick.x+(keys.d ? 1 : 0)-(keys.a ? 1 : 0); const L = Math.hypot(f,r); if(L>1){ f /= L; r /= L; } if(keys.arrowleft) yaw += dt*2; if(keys.arrowright) yaw -= dt*2;
  const s = fly ? FLY : WALK, sy = Math.sin(yaw), cy = Math.cos(yaw), cp = fly ? Math.cos(pitch) : 1, vx = (-sy*f*cp+cy*r)*s, vz = (-cy*f*cp-sy*r)*s, jump = up||keys[' '];
  if(fly) me.vy = Math.sin(pitch)*f*s*(Math.abs(pitch)>.25 ? 1 : 0)+(jump ? 7 : 0); else { me.vy = Math.max(-30,me.vy-GRAVITY*dt); if(jump && me.floor){ me.vy = JUMP; me.floor = false; play('hop'); } }
  const n = Math.ceil(Math.max(Math.abs(vx),Math.abs(vz),Math.abs(me.vy))*dt/.25)||1, d = dt/n;
  for(let i=0;i<n;i++){
    for(const [ax,v] of [['x',vx],['z',vz]]){ const was = me[ax]; me[ax] = clamp(was+v*d,.5,W-.5); if(solid(me.x,me.y,me.z)){ const y = Math.floor(me.y+.01)+1.001; if((me.floor||fly||me.vy<0) && !solid(me.x,y,me.z) && (me.floor||fly)){ stepUp += me.y-y; me.y = y; } else me[ax] = was; } }
    const y = me.y; me.y += me.vy*d; me.floor = false; if(solid(me.x,me.y,me.z)){ if(me.vy<=0){ me.y = Math.floor(y+.001)+.001; if(solid(me.x,me.y,me.z)) me.y = y; const under = get(Math.floor(me.x),Math.floor(me.y-.5),Math.floor(me.z)); if(under===K.cloud && me.vy<-9 && !fly){ me.vy = Math.min(17,-me.vy*.95+3); play('boing'); } else { me.vy = 0; me.floor = true; } } else { me.y = y; me.vy = 0; } }
    if(me.y>H+12){ me.y = H+12; }
  }
  if(me.floor && !fly && Math.random()<.2) me.safe = [me.x,me.y,me.z];
  if(me.y<-9){ const p = me.safe||START; me.x = p[0]; me.z = p[2]; me.y = Math.max(ground(me.x|0,me.z|0)+1,p[1])+7; me.vy = 0; play('back'); say('Whoosh! Back up you go!'); }
  stepUp *= Math.exp(-dt*12); cam.position.set(me.x,me.y+EYE+stepUp,me.z); cam.rotation.set(pitch,yaw,0);
}

// ---------- Fingers: left side walks, the rest looks around, a tap uses the tool, holding still keeps using it ----------
const gl = $('gl'), look = {id:null}, ray = new T.Raycaster(), v2 = new T.Vector2();
gl.addEventListener('pointerdown',e => { snd.wake(); e.preventDefault(); try{ gl.setPointerCapture(e.pointerId); }catch(_){} const p = {x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,t:performance.now(),moved:false,again:0};
  if(e.clientX<innerWidth*.36 && e.clientY>innerHeight*.34 && stick.id===null && e.pointerType!=='mouse'){ Object.assign(stick,{id:e.pointerId,ox:p.x,oy:p.y,x:0,y:0,t:p.t,moved:false}); $('stick').style.cssText = `left:${p.x}px;top:${p.y}px;opacity:0`; $('stick').firstElementChild.style.transform = ''; } else if(look.id===null) Object.assign(look,p,{id:e.pointerId}); });
gl.addEventListener('pointermove',e => {
  if(e.pointerId===stick.id){ const M = 56; let x = e.clientX-stick.ox, y = e.clientY-stick.oy, l = Math.hypot(x,y); if(l>10) stick.moved = true; if(!stick.moved) return; if(l>M){ x *= M/l; y *= M/l; } stick.x = x/M; stick.y = y/M; $('stick').style.opacity = 1; $('stick').firstElementChild.style.transform = `translate(${x}px,${y}px)`; }
  if(e.pointerId===look.id){ if(Math.hypot(e.clientX-look.ox,e.clientY-look.oy)>12) look.moved = true; if(look.moved){ const k = 3.4/Math.min(1000,Math.max(innerWidth,innerHeight)); yaw += (e.clientX-look.x)*k; pitch = clamp(pitch+(e.clientY-look.y)*k,-1.5,1.5); } look.x = e.clientX; look.y = e.clientY; } });
function lift(e){ const now = performance.now();
  if(e.pointerId===stick.id){ if(!stick.moved && now-stick.t<450 && e.type==='pointerup') use(e.clientX,e.clientY); stick.id = null; stick.x = stick.y = 0; $('stick').style.opacity = 0; }
  if(e.pointerId===look.id){ if(!look.moved && !look.again && e.type==='pointerup') use(e.clientX,e.clientY); look.id = null; } }
gl.addEventListener('pointerup',lift); gl.addEventListener('pointercancel',lift); addEventListener('contextmenu',e => e.preventDefault()); for(const n of ['touchstart','touchmove','gesturestart']) gl.addEventListener(n,e => e.preventDefault(),{passive:false});
addEventListener('keydown',e => { keys[e.key.toLowerCase()] = true; }); addEventListener('keyup',e => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur',() => { for(const k in keys) keys[k] = false; up = false; });
function hit(){ // the first block along the ray, and the empty spot in front of it
  const o = ray.ray.origin, d = ray.ray.direction, p = [Math.floor(o.x),Math.floor(o.y),Math.floor(o.z)], q = [o.x,o.y,o.z], v = [d.x,d.y,d.z], s = v.map(Math.sign), dt = v.map(a => Math.abs(1/a)), t = v.map((a,i) => a>0 ? (p[i]+1-q[i])*dt[i] : a<0 ? (q[i]-p[i])*dt[i] : 1e9); let far = 0, last = null;
  while(far<REACH){ if(get(...p)) return {p:[...p],before:last,far}; last = [...p]; const i = t[0]<t[1] ? (t[0]<t[2] ? 0 : 2) : (t[1]<t[2] ? 1 : 2); far = t[i]; t[i] += dt[i]; p[i] += s[i]; } return null;
}
function use(x,y,again){
  v2.set(x/innerWidth*2-1,1-y/innerHeight*2); ray.setFromCamera(v2,cam); const h = hit(), pal = !again && pips.tapped(ray.ray); if(pal && (!h || pal.far<h.far+1)) return pips.cheer(pal.f); if(!h || ghost) return;
  if(TOOLS[tool]==='dig'){ const [a,b,c] = h.p, v = get(a,b,c); land.set(a,b,c,0); remember([[at(a,b,c),v]]); crumbs(a+.5,b+.5,c+.5,v,9); play('dig'); }
  else { const p = h.before; if(!p || !inside(...p)) return; const v = TOOLS[tool]; land.set(...p,v); if(solid(me.x,me.y,me.z)){ if(!solid(me.x,p[1]+1.001,me.z) && p[1]+1-me.y<=1.1){ stepUp += me.y-p[1]-1; me.y = p[1]+1.001; } else { land.set(...p,0); play('no'); return; } } remember([[at(...p),0]]); crumbs(p[0]+.5,p[1]+.5,p[2]+.5,v,4); play('put'); }
  save();
}
function remember(list){ undo.push(list); if(undo.length>UNDOS) undo.shift(); $('undo').disabled = false; }
$('undo').onclick = () => { if(job) return; const l = undo.pop(); if(!l) return; for(const [i,v] of l){ const x = i%W, z = (i/W|0)%W, y = i/W/W|0; land.set(x,y,z,v); } freeMe(); play('back'); $('undo').disabled = !undo.length; save(); };

// ---------- Little flying blocks ----------
const BITS = 240, bits = new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),BITS), bit = Array.from({length:BITS},() => ({life:0})), o3 = new T.Object3D(), c3 = new T.Color(); let nextBit = 0; bits.frustumCulled = false; for(let i=0;i<BITS;i++) bits.setColorAt(i,c3.set(0xffffff)); scene.add(bits);
function bitAt(x,y,z,v,o){ const i = nextBit++%BITS, c = colorOf(v,real); Object.assign(bit[i],{x,y,z,vx:0,vy:0,vz:0,g:14,s:.2,life:.7,spin:Math.random()*6},o); bits.setColorAt(i,c3.setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace)); bits.instanceColor.needsUpdate = true; }
const crumbs = (x,y,z,v,n) => { for(let i=0;i<n;i++) bitAt(x,y,z,v,{vx:(Math.random()-.5)*5,vy:2+Math.random()*3.5,vz:(Math.random()-.5)*5,s:.12+Math.random()*.16}); };
function fly3(dt){ for(let i=0;i<BITS;i++){ const b = bit[i]; if(b.life>0){ b.life -= dt; b.vy -= b.g*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.z += b.vz*dt; o3.position.set(b.x,b.y,b.z); o3.rotation.set(b.spin*b.life*2,b.spin,0); o3.scale.setScalar(b.life>0 ? b.s : 0); } else o3.scale.setScalar(0); o3.updateMatrix(); bits.setMatrixAt(i,o3.matrix); } bits.instanceMatrix.needsUpdate = true; }

// ---------- A photo standing in the world as a see-through shape, waiting for "Build it!" ----------
let ghost = null, job = null;
async function hold(thing){ const img = await picture(thing.url); ghost = {thing,img,size:1,round:!thing.whole,turn:0,mesh:null}; body.classList.add('placing'); reshape(); say(thing.whole ? 'I could not find one thing, so here is the whole picture!' : 'Where shall we build it?'); }
function reshape(){ const g = ghost; g.base = sculpt(g.img,SIZES[g.size],g.round); if(!g.base){ drop(); say('Hmm, try another photo!'); return; } g.key = ''; $('size').dataset.n = g.size; $('shape').dataset.n = g.round ? 1 : 0; aim(); pitch = clamp(Math.atan2(g.y+g.base.h*.45-me.y-EYE,g.far),-.3,.7); }
function aim(){ // it stands in front of you with its face towards you; hills and trees in its way will be cleared
  const g = ghost, q = Math.round(yaw/(Math.PI/2))+g.turn & 3; if(g.key!==q+'' || !g.mesh){ g.key = q+''; g.now = turned(g.base,q); const s = g.now; g.mesh?.geometry.dispose(); g.mesh ||= new T.Mesh(new T.BufferGeometry(),mats.ghost); const old = g.mesh.geometry; g.mesh.geometry = mesh(s.at,() => 1,0,s.w,s.h,0,s.d,real); old.dispose(); scene.add(g.mesh);
    g.feet = []; for(let y=0;y<Math.min(2,s.h);y++) for(let x=0;x<s.w;x++) for(let z=0;z<s.d;z++) if(s.at(x,y,z)) g.feet.push([x,z]); }
  const s = g.now, sy = Math.sin(yaw), cy = Math.cos(yaw), far = 4+(Math.abs(sy)*s.w+Math.abs(cy)*s.d)/2+Math.max(s.w,s.h)*.7; g.far = far; g.x = clamp(Math.round(me.x-sy*far-s.w/2),0,W-s.w); g.z = clamp(Math.round(me.z-cy*far-s.d/2),0,W-s.d);
  const under = g.feet.map(([a,b]) => floorAt(g.x+a,g.z+b)+1).sort((a,b) => a-b); let y = under[under.length>>1]; if(!y) y = clamp(Math.round(me.y),1,H); g.y = clamp(y,0,H-s.h); g.mesh.position.set(g.x,g.y,g.z);
}
const PLANTS = [0,K.bark,K.gold,K.pink,K.teal]; function floorAt(x,z){ let y = ground(x,z); while(y>=0 && PLANTS.includes(get(x,y,z))) y--; return y; }
function drop(){ if(ghost?.mesh){ scene.remove(ghost.mesh); ghost.mesh.geometry.dispose(); } ghost = null; body.classList.remove('placing'); }
$('size').onclick = () => { if(!ghost) return; ghost.size = (ghost.size+1)%3; play('tap'); reshape(); }; $('shape').onclick = () => { if(!ghost) return; ghost.round = !ghost.round; play('tap'); reshape(); }; $('spin').onclick = () => { if(!ghost) return; ghost.turn++; play('tap'); aim(); }; $('nope').onclick = () => { play('tap'); drop(); };
$('build').onclick = () => { if(!ghost) return; const g = ghost, s = g.now, layers = [], was = []; for(let y=0;y<s.h;y++){ const l = []; for(let z=0;z<s.d;z++) for(let x=0;x<s.w;x++){ const v = s.at(x,y,z); if(v){ const p = [g.x+x,g.y+y,g.z+z]; l.push([...p,v]); was.push([at(...p),get(...p)]); } else { const p = [g.x+x,g.y+y,g.z+z], o = get(...p); if(o && o<K.crystal){ l.push([...p,0]); was.push([at(...p),o]); } } } layers.push(l); }
  remember(was); job = {layers,n:0,t:0,total:layers.length,x:g.x+s.w/2,z:g.z+s.d/2,r:Math.max(s.w,s.d)/2+3}; const t = g.thing; things = [t,...things.filter(o => o.url!==t.url)].slice(0,SHELF); store('things',things); drop(); say('Here it comes!'); body.classList.add('building'); };
function lay(quiet){ const l = job.layers[job.n++]; for(const [x,y,z,v] of l) land.set(x,y,z,v); if(!quiet){ play('layer',job.n/job.total); for(let i=0;i<Math.min(14,l.length);i++){ const [x,y,z,v] = l[Math.random()*l.length|0]; if(v) bitAt(x+.5,y+3.5,z+.5,v,{vy:-9,g:10,s:.8,life:.28}); } }
  if(job.n>=job.total){ const j = job; job = null; body.classList.remove('building'); freeMe(); save(); if(!quiet){ play('done'); say('Ta-da!'); pips.party(j.x,j.z,j.r); } } }
function rush(){ while(job) lay(true); }

// ---------- The camera ----------
let stream = null, busy = false; const video = $('video');
async function openCam(){ play('tap'); warm(); body.classList.add('camera'); $('camsay').textContent = 'Put one thing in the middle!'; $('frozen').hidden = true; stopCam(); try{ const s = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:960}},audio:false}); if(!body.classList.contains('camera')){ s.getTracks().forEach(t => t.stop()); return; } stream = s; video.srcObject = s; await video.play(); body.classList.add('live'); }catch(e){ console.warn('camera:',e.name); body.classList.remove('live'); $('camsay').textContent = 'Tap the big button to take a photo!'; } }
function stopCam(){ stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; body.classList.remove('live'); }
function closeCam(){ stopCam(); busy = false; body.classList.remove('camera','thinking'); }
async function got(pic,w,h){ // show what was taken, cut the thing out, and put it in the world
  if(busy) return; busy = true; const c = $('frozen'), k = Math.min(1,900/Math.max(w,h)); c.width = w*k; c.height = h*k; c.getContext('2d').drawImage(pic,0,0,c.width,c.height); c.hidden = false; stopCam(); body.classList.add('thinking'); $('camsay').textContent = 'Looking for your thing…';
  try{ const t = await cutOut(c,c.width,c.height); if(!busy) return; closeCam(); await hold(t); }catch(e){ console.warn(e); closeCam(); say('Hmm, try another photo!'); } }
$('snap').onclick = () => { snd.wake(); if(busy) return; if(!body.classList.contains('live')) return $('take').click(); const w = video.videoWidth, h = video.videoHeight; if(!w) return; play('shutter'); // what is inside the frame on the screen, with a little around it
  const k = Math.max(innerWidth/w,innerHeight/h), s = Math.min(w,h,$('frame').offsetWidth*1.12/k), c = document.createElement('canvas'); c.width = c.height = Math.min(900,s); c.getContext('2d').drawImage(video,(w-s)/2,(h-s)/2,s,s,0,0,c.width,c.height); got(c,c.width,c.height); };
for(const i of ['take','pick']) $(i).onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if(!f) return; const u = URL.createObjectURL(f); try{ const p = await picture(u); await got(p,p.naturalWidth,p.naturalHeight); }catch(_){ closeCam(); say('Hmm, try another photo!'); } URL.revokeObjectURL(u); };
$('camera').onclick = () => { if(!job){ drop(); openCam(); } }; $('camx').onclick = () => { play('tap'); closeCam(); }; $('album').onclick = () => $('pick').click();

// ---------- Things made before, and starting over ----------
$('shelf').onclick = () => { play('tap'); fill(); $('box').hidden = false; }; $('boxx').onclick = () => { play('tap'); $('box').hidden = true; };
function fill(){ const l = $('list'); l.textContent = ''; $('none').hidden = !!things.length; for(const t of things){ const d = document.createElement('div'), b = document.createElement('button'), i = new Image(), x = document.createElement('button'); i.src = t.url; i.alt = ''; b.append(i); b.setAttribute('aria-label','Build this again'); b.onclick = () => { if(job) return; $('box').hidden = true; drop(); play('tap'); hold(t); }; x.className = 'del'; x.textContent = '×'; x.setAttribute('aria-label','Throw this photo away'); x.onclick = () => { things = things.filter(o => o!==t); store('things',things); play('no'); fill(); }; d.append(b,x); l.append(d); } }
let fresh = 0; const stopFresh = () => { clearTimeout(fresh); $('fresh').classList.remove('on'); }; $('fresh').onpointerdown = () => { $('fresh').classList.add('on'); fresh = setTimeout(() => { stopFresh(); rush(); grow(); land.all(); undo = []; $('undo').disabled = true; me.x = START[0]; me.z = START[2]; me.y = ground(me.x|0,me.z|0)+1; me.vy = 0; yaw = 0; pitch = -.08; $('box').hidden = true; play('done'); saveNow(); say('A brand new world!'); },2500); }; for(const n of ['pointerup','pointerleave','pointercancel']) $('fresh').addEventListener(n,stopFresh);

// ---------- Buttons ----------
const jump = $('jump'); jump.addEventListener('pointerdown',e => { e.preventDefault(); snd.wake(); up = true; }); for(const n of ['pointerup','pointercancel','pointerleave']) jump.addEventListener(n,() => up = false);
function showFly(){ $('fly').setAttribute('aria-pressed',fly); $('jumpt').textContent = fly ? 'Up' : 'Jump'; } $('fly').onclick = () => { fly = !fly; me.vy = fly ? 3 : 0; play(fly ? 'boing' : 'tap'); showFly(); save(); }; showFly();
const showSnd = () => $('snd').setAttribute('aria-pressed',snd.on); $('snd').onclick = () => { snd.toggle(); snd.wake(); showSnd(); play('tap'); }; showSnd();
TOOLS.forEach((t,i) => { const b = document.createElement('button'); b.setAttribute('aria-label',t==='dig' ? 'Dig' : 'Block: '+Object.keys(K).find(k => K[k]===t)); if(t==='dig') b.innerHTML = '<svg viewBox="0 0 32 32"><path d="M20 12L27 5M24 3l5 5"/><path d="M8 13l11 11c-3 5-9 6-15 4-2-6-1-12 4-15z" fill="#ffb23c"/><path d="M13 18l8-7"/></svg>'; else { const c = colorOf(t,real), k = f => `rgb(${c.map(v => Math.min(255,v*f)|0)})`; b.innerHTML = `<svg viewBox="0 0 32 32" stroke-width="1.5"><path d="M16 3l12 6-12 6L4 9z" fill="${k(1.08)}"/><path d="M4 9l12 6v14L4 23z" fill="${k(.88)}"/><path d="M28 9l-12 6v14l12-6z" fill="${k(.7)}"/></svg>`; } b.onclick = () => { tool = i; play('tap'); snd.wake(); showTool(); }; $('tools').append(b); });
const showTool = () => [...$('tools').children].forEach((b,i) => b.setAttribute('aria-pressed',i===tool)); showTool();
let sayT = 0; function say(t){ $('say').textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'),3800); }

// ---------- Every frame ----------
let last = 0, slow = 0, seen = 0;
function step(dt){ move(dt); pips.step(dt,me); fly3(dt); if(ghost) aim(); if(job && (job.t+=dt)>=LAYER){ job.t = 0; lay(); }
  if(look.id!==null && !look.moved && !ghost){ const n = performance.now(); if(n-look.t>480 && n-look.again>230){ look.again = n; use(look.x,look.y,true); } }
  land.flush(3); mats.solid.uniforms.time.value = mats.ghost.uniforms.time.value = performance.now()/1000%1000; dome.position.copy(cam.position); }
const draw = () => renderer.render(scene,cam);
function frame(now){ requestAnimationFrame(frame); if(window.HOLD || document.hidden){ last = now; return; } const ms = now-last; last = now; if(body.classList.contains('camera')) return; step(Math.min(.05,ms/1000)); draw();
  if(ms<200){ slow += (ms-slow)*.05; if(++seen>90 && slow>24 && dpr>1){ dpr = Math.max(1,dpr-.35); seen = 0; slow = 16; resize(); } } } // too slow: a little less sharp
window.TEST = {step,draw,me,land,hold,got,use,get ghost(){ return ghost; },get job(){ return job; },face(y,p){ yaw = y; pitch = p; },rush,things:() => things,pips,renderer,cells,ground};
$('load').remove(); requestAnimationFrame(frame); say('Tap to dig. Tap the camera to build a photo!'); setTimeout(warm,2500);

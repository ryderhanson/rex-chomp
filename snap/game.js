// Snap world: walk around floating islands, dig, put blocks down, and turn photos into things made of blocks.
import * as T from '../adventures/three.js';
import {W,H,K,cells,get,at,inside,grow,ground,START,pack,unpack,makeMaterial,mesh,chunks,colorOf,KIND,bedrock,paint} from './world.js?v=4';
import {warm,cutOut,picture,sculpt,turned} from './photo.js?v=4';
import {friends} from './friends.js?v=4';
import {CLOCK,pace,ahead,light,bedMaker} from './bed.js?v=4';
import {monsterMaker,starMaker,weapon,ARMS,SORTS} from './monsters.js?v=4';
import {person,COATS} from './people.js?v=4';
import * as snd from './sound.js?v=4';

// ---------- Numbers to play with ----------
const WALK = 6, FLY = 10, GRAVITY = 24, JUMP = 9.2, REACH = 14;     // blocks per second; REACH in blocks
const SIZES = [12,20,32];                                           // how tall a sculpture is, small to big
const LAYER = .11;                                                  // seconds per layer while it is being built
const SHELF = 24, UNDOS = 40;                                       // how many photos and steps back are kept
const HEARTS = 5, HEAL = 5;                                         // hearts, and seconds until one comes back
const TOOLS = ['dig','sword','wand','hammer',K.bed,K.moss,K.clay,K.rock,K.plank,K.crystal,K.cloud,K.red,K.orange,K.yellow,K.green,K.blue,K.purple,K.white,K.black];

const $ = i => document.getElementById(i), real = REAL, clamp = (v,a,b) => Math.max(a,Math.min(b,v)), body = document.body, play = snd.play;
const renderer = new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'}), scene = new T.Scene();
const FOG = new T.Color(real ? 0xc3d0d8 : 0xffd9c8), mats = makeMaterial(real,Math.min(4,renderer.capabilities.getMaxAnisotropy())); for(const m of [mats.solid,mats.ghost]) m.uniforms.fog.value = FOG;
const air = new T.HemisphereLight(0xffffff,0xb9a8d8,2.1); scene.add(air); const sun = new T.DirectionalLight(0xfff0d8,1.6); sun.position.set(3,5,2); scene.add(sun);
let dpr = Math.min(2,devicePixelRatio||1);

// ---------- Players: each has a view (cam), a part of the screen (el, box) with its own buttons, and its own tool, steps back and photo shape ----------
const NONE = {id:null,x:0,y:0}, people = [0,1].map(i => { const el = $('pane').content.firstElementChild.cloneNode(true); $('panes').append(el); const cam = new T.PerspectiveCamera(68,1,.08,420); cam.rotation.order = 'YXZ';
  return {i,el,cam,q:c => el.querySelector('.'+c),box:{x:0,y:0,w:1,h:1},x:START[0]+i*2,y:START[1],z:START[2],vy:0,floor:false,safe:null,yaw:0,pitch:-.08,fly:false,tool:0,undo:[],ghost:null,job:null,up:false,stepUp:0,stick:{...NONE},look:{...NONE},sayT:0,sleep:null,hp:HEARTS,heal:0,safe4:0,wait:0,swing:0,kx:0,kz:0}; });
let two = false, here = [people[0]];            // here = the players on this screen; with two screens the other one is only shown
const both = () => two || Link.on ? people : [people[0]], other = p => both().find(o => o!==p);
function resize(){ renderer.setPixelRatio(dpr); renderer.setSize(innerWidth,innerHeight,false); const wide = innerWidth>innerHeight, n = here.length;
  people.forEach(p => { const k = here.indexOf(p); p.el.hidden = k<0; if(k<0) return; const w = wide ? innerWidth/n : innerWidth, h = wide ? innerHeight : innerHeight/n; p.box = {x:wide ? k*w : 0,y:wide ? 0 : k*h,w,h}; p.el.style.cssText = `left:${p.box.x}px;top:${p.box.y}px;width:${w}px;height:${h}px`; p.cam.aspect = w/h; p.cam.fov = w>h ? 64 : 78; p.cam.updateProjectionMatrix(); });
  here[0].q('ptop').prepend($('back')); here[n-1].q('ptop').append($('who'),$('snd')); document.body.classList.toggle('split',n>1); document.body.classList.toggle('wide',wide); } addEventListener('resize',resize); resize();
const letGo = () => { for(const p of people){ Object.assign(p.stick,NONE); Object.assign(p.look,NONE); p.up = false; p.q('stick').style.opacity = 0; } };

// ---------- Sky: a soft evening color, a big sun and a sea of clouds under the islands ----------
const hex = c => ({value:new T.Color(c)}), sky = {a:hex(real ? 0x4f86b8 : 0x5b8df0),b:hex(real ? 0xd7e2e6 : 0xffd3c4),c:hex(real ? 0x93abbd : 0xc7a8ee),day:{value:1},glow:{value:0},sun:{value:new T.Vector3(1,1,0)},turn:{value:0}};
const dome = new T.Mesh(new T.SphereGeometry(380,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:sky,
  vertexShader:'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`uniform vec3 a,b,c,sun; uniform float day,glow,turn; varying vec3 d;
    float hash(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
    vec3 pick(vec3 n,vec3 a,vec3 b,vec3 c){ return n.y>0. ? mix(b,a,pow(clamp(n.y*1.25,0.,1.),.7)) : mix(b,c,clamp(-n.y*2.5,0.,1.)); }
    void main(){ vec3 n = normalize(d), k = mix(pick(n,vec3(.035,.04,.16),vec3(.17,.14,.36),vec3(.09,.08,.24)),pick(n,a,b,c),day); float s = dot(n,sun), m = dot(n,-sun);
      k += vec3(1.,.42,.2)*glow*.55*exp(-n.y*n.y*14.)*(.45+.55*max(s,0.));
      k += vec3(1.,.8,.5)*max(day,glow)*(${real ? 'smoothstep(.9985,.9995,s)+.35*pow(max(s,0.),60.)' : 'smoothstep(.988,.9895,s)*.8+.14*step(.972,s)+.1*step(.95,s)'});
      if(day<.98){ float w = 1.-day, q = cos(turn), z = sin(turn); vec3 r = vec3(n.x*q-n.y*z,n.x*z+n.y*q,n.z)*46., g = floor(r); float h = hash(g); // stars turn with the hours; the moon is across from the sun
        if(h>.93){ vec3 o = fract(r)-.5; k += vec3(1.,.95,.8)*w*smoothstep(.34,.05,length(o))*(.4+.6*fract(h*91.))*smoothstep(-.25,.1,n.y); }
        vec3 e = normalize(cross(-sun,vec3(0.,1.,0.))); float bite = dot(n,normalize(-sun+e*.07)); k = mix(k,vec3(1.,.95,.74),w*smoothstep(.9925,.9935,m)*(1.-smoothstep(.9945,.9955,bite))); k += vec3(.5,.5,.8)*w*.16*pow(max(m,0.),40.); }
      gl_FragColor = vec4(k,1.); }`}));
dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome);
const puffs = new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshLambertMaterial({color:0xffffff,emissive:real ? 0x6f7d88 : 0xa88fa8}),260), puffGlow = puffs.material.emissive.clone(); { let n = 0; const o = new T.Object3D(); for(let k=0;k<52;k++){ const low = k<38, a = k*2.4, r = low ? 45+(k*37%150) : 130+(k*53%90), x = 64+Math.cos(a)*r, z = 64+Math.sin(a)*r, y = low ? -14-(k*7%9) : 48+(k*11%40), s = low ? 9+k%5*3 : 5+k%4*2; for(let i=0;i<5;i++){ o.position.set(x+(i-2)*s*.75,y+(i%2)*s*.25,z+Math.sin(i*2+k)*s*.4); const q = s*(1-.2*Math.abs(i-2)); o.scale.set(q,q*.55,q*.8); o.updateMatrix(); puffs.setMatrixAt(n++,o.matrix); } } puffs.frustumCulled = false; scene.add(puffs); }

// ---------- The time of day ----------
let clock = CLOCK.start, rate = 0, hinted = false; const NIGHT = new T.Color(real ? 0x232c40 : 0x2c2557), DAWN = new T.Color(0xff9a78), DAYFOG = FOG.clone(); let day = 1;
function shine(){ const l = light(clock); day = l.day; sky.day.value = l.day; sky.glow.value = l.glow; sky.sun.value.copy(l.sun); sky.turn.value = clock*6.283; for(const m of [mats.solid,mats.ghost]) m.uniforms.day.value = l.day; FOG.copy(NIGHT).lerp(DAYFOG,l.day).lerp(DAWN,l.glow*.25); air.intensity = .75+1.35*l.day; sun.intensity = .25+1.35*l.day; sun.color.set(0x9fb0ff).lerp(new T.Color(0xfff0d8),l.day); puffs.material.emissive.copy(puffGlow).multiplyScalar(.25+.75*l.day); }
function pass(dt){ const abed = both().filter(p => p.sleep); if(!guest()){ if(abed.length){ if(!rate){ const d = ahead(clock,CLOCK.wake); rate = (d<.05 ? d+1 : d)/CLOCK.sleep; } } else rate = 0; clock = (clock+(rate||pace(clock))*dt)%1; } else if(target!==null) clock = (clock+ahead(clock-.5,target)*Math.min(1,dt*8)-.5*Math.min(1,dt*8)+1)%1;
  for(const p of here) if(p.sleep){ const s = p.sleep, left = ahead(clock,CLOCK.wake); s.t += dt; if((left>s.left+.4 && s.t>1.2) || s.t>CLOCK.sleep*2.2) getUp(p,true); else s.left = left; } if(rate && here.concat(both()).every(p => !p.sleep)) rate = 0;
  if(clock>.68 && clock<.8){ if(!hinted){ hinted = true; for(const p of here) if(!p.sleep && !p.ghost) say(p,scary ? 'It is getting dark! Get your sword, or sleep in a bed.' : 'It is getting dark! Put down a bed and tap it.'); } } else hinted = false; shine(); }
let target = null; // two screens: the time on the device in charge
function goSleep(p,i){ const [x,y,z] = spot(i); if(both().some(o => o!==p && o.sleep?.i===i)){ say(p,'Someone is in there! Make another bed.'); play('no'); return; } drop(p); Object.assign(p.stick,NONE); p.up = false; p.q('stick').style.opacity = 0; p.sleep = {i,t:0,left:ahead(clock,CLOCK.wake)}; p.x = x+.5; p.z = z+.5; p.y = y+1.001; p.vy = 0; p.fly = false; showFly(p); p.el.classList.add('sleeping'); play('sleep'); say(p,'Good night!'); }
function getUp(p,rested){ if(!p.sleep) return; p.sleep = null; p.stepUp = -.4; p.pitch = -.05; freeMe(p); p.el.classList.remove('sleeping'); if(rested){ play('morning'); say(p,'Good morning!'); } save(); }
function lie(p,dt){ const [x,y,z] = spot(p.sleep.i), k = Math.min(1,dt*2.5), turn = Math.PI-p.yaw; if(cells[p.sleep.i]!==K.bed) return getUp(p); p.yaw += Math.atan2(Math.sin(turn),Math.cos(turn))*k; p.pitch += (.62-p.pitch)*k; const c = p.cam.position; c.x += (x+.5-c.x)*k; c.y += (y+1.15-c.y)*k; c.z += (z-.1-c.z)*k; p.cam.rotation.set(p.pitch,p.yaw,0); }

// ---------- Keeping things on this device ----------
// Safari's database sometimes never answers. So nothing here waits forever: ask again over a new connection, and if it stays silent, play without
// saving, so that a world that couldn't be read is never written over.
let base = null, keeps = true; const inTime = (p,ms) => Promise.race([p,new Promise((_,no) => setTimeout(no,ms,Error('storage is silent')))]);
const connect = () => base ||= new Promise((ok,no) => { const r = indexedDB.open('snapworld',1); r.onupgradeneeded = () => r.result.createObjectStore('all'); r.onsuccess = () => { const d = r.result; d.onclose = () => { base = null; }; d.onversionchange = () => { base = null; d.close(); }; ok(d); }; r.onerror = () => no(r.error); });
const hangUp = () => { const b = base; base = null; b?.then(d => d.close(),() => {}); };
async function load(...names){ let why; for(const ms of [1200,2000,3000]) try{ return await inTime(connect().then(d => new Promise((ok,no) => { const t = d.transaction('all'), s = t.objectStore('all'), out = {}; t.oncomplete = () => names.every(n => n in out) ? ok(out) : no(Error('half an answer')); t.onerror = t.onabort = () => no(t.error); for(const n of names){ const r = s.get(n); r.onsuccess = () => { out[n] = r.result; }; } })),ms); }catch(e){ why = e; hangUp(); console.warn('storage:',e?.message); } throw why; }
async function store(k,v){ if(!keeps) return; for(let i=0;i<2;i++) try{ const d = await inTime(connect(),2500); d.transaction('all','readwrite').objectStore('all').put(v,k); return; }catch(e){ hangUp(); } }
let saving = 0; const save = () => { clearTimeout(saving); saving = setTimeout(saveNow,900); };
const guest = () => Link.on && Link.me===1; // a guest plays in the other device's world, so its own saved world is left alone
function saveNow(){ clearTimeout(saving); saving = 0; if(guest() || syncing) return; store('world',pack()); store('clock',clock); store('wins',wins); for(const p of here) store(p.i ? 'me2' : 'me',{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,fly:p.fly}); }
addEventListener('pagehide',() => { rush(); saveNow(); }); document.addEventListener('visibilitychange',() => { if(document.hidden){ rush(); saveNow(); } });

// ---------- Start ----------
let things = [], wins = 0, scary = true;
const place = (p,m) => { if(m && [m.x,m.y,m.z,m.yaw,m.pitch].every(Number.isFinite) && inside(m.x|0,Math.min(H-1,Math.max(0,m.y|0)),m.z|0)) Object.assign(p,{x:m.x,y:m.y,z:m.z,yaw:m.yaw,pitch:m.pitch,fly:!!m.fly}); else atStart(p); p.vy = 0; freeMe(p); };
const atStart = p => { p.x = START[0]+p.i*2; p.z = START[2]; p.y = ground(p.x|0,p.z|0)+1; p.vy = 0; p.yaw = 0; p.pitch = -.08; };
const beds = bedMaker(scene,real), land = chunks(scene,mats.solid,real,beds);
async function ownWorld(){ let o = {}; keeps = true; try{ o = await load('world','me','me2','things','clock','wins','scary'); }catch(e){ keeps = false; } if(!(o.world && unpack(o.world))){ if(o.world) store('world-old',o.world); grow(); } else if(!cells.includes(K.bedrock)){ const mine = cells.slice(); grow(); cells.set(mine); bedrock(); } wins = o.wins|0; scary = o.scary!==false; await land.calmly(); clock = o.clock>=0 && o.clock<1 ? o.clock : CLOCK.start; place(people[0],o.me); place(people[1],o.me2); for(const p of people) clearUndo(p); if(o.things) things = o.things; }
await ownWorld();
const pips = friends(scene,real), foes = monsterMaker(scene,real,{burst:(...a) => crumbs(...a),beaten:m => { wins++; save(); if(m.kind==='king'){ play('done'); tell({king:1}); for(const p of here) say(p,'You beat the Mud King! Hooray!'); } }}), stars = starMaker(scene,(...a) => crumbs(...a)); for(const p of people) p.body = person(scene,p.i,real);

// ---------- Moving about ----------
const R = .3, TALL = 1.7, EYE = 1.5, solid = (x,y,z) => { for(let a=Math.floor(x-R);a<=Math.floor(x+R);a++) for(let c=Math.floor(z-R);c<=Math.floor(z+R);c++) for(let b=Math.floor(y);b<=Math.floor(y+TALL);b++) if(get(a,b,c)) return true; return false; };
function freeMe(me){ let n = 0; while(solidAt(me.x,me.y,me.z) && n++<H) me.y = Math.floor(me.y)+1; } function solidAt(x,y,z){ return [-.3,.3].some(a => [-.3,.3].some(c => [0,.9,1.7].some(b => get(Math.floor(x+a),Math.floor(y+b+.001),Math.floor(z+c))))); }
const keys = {};
function move(me,dt){ const stick = me.stick, k = me===here[0] ? keys : {}, fly = me.fly;
  let f = -stick.y+(k.w||k.arrowup ? 1 : 0)-(k.s||k.arrowdown ? 1 : 0), r = stick.x+(k.d ? 1 : 0)-(k.a ? 1 : 0); const L = Math.hypot(f,r); if(L>1){ f /= L; r /= L; } if(k.arrowleft) me.yaw += dt*2; if(k.arrowright) me.yaw -= dt*2;
  const s = fly ? FLY : WALK, sy = Math.sin(me.yaw), cy = Math.cos(me.yaw), cp = fly ? Math.cos(me.pitch) : 1, vx = (-sy*f*cp+cy*r)*s+me.kx, vz = (-cy*f*cp-sy*r)*s+me.kz, jump = me.up||k[' '];
  if(fly) me.vy = Math.sin(me.pitch)*f*s*(Math.abs(me.pitch)>.25 ? 1 : 0)+(jump ? 7 : 0); else { me.vy = Math.max(-30,me.vy-GRAVITY*dt); if(jump && me.floor){ me.vy = JUMP; me.floor = false; play('hop'); } }
  me.kx *= Math.exp(-dt*6); me.kz *= Math.exp(-dt*6); const n = Math.ceil(Math.max(Math.abs(vx),Math.abs(vz),Math.abs(me.vy))*dt/.25)||1, d = dt/n;
  for(let i=0;i<n;i++){
    for(const [ax,v] of [['x',vx],['z',vz]]){ const was = me[ax]; me[ax] = clamp(was+v*d,.5,W-.5); if(solid(me.x,me.y,me.z)){ const y = Math.floor(me.y+.01)+1.001; if((me.floor||fly||me.vy<0) && !solid(me.x,y,me.z) && (me.floor||fly)){ me.stepUp += me.y-y; me.y = y; } else me[ax] = was; } }
    const y = me.y; me.y += me.vy*d; me.floor = false; if(solid(me.x,me.y,me.z)){ if(me.vy<=0){ me.y = Math.floor(y+.001)+.001; if(solid(me.x,me.y,me.z)) me.y = y; const under = get(Math.floor(me.x),Math.floor(me.y-.5),Math.floor(me.z)); if(under===K.cloud && me.vy<-9 && !fly){ me.vy = Math.min(17,-me.vy*.95+3); play('boing'); } else { me.vy = 0; me.floor = true; } } else { me.y = y; me.vy = 0; } }
    if(me.y>H+12){ me.y = H+12; }
  }
  if(me.floor && !fly && Math.random()<.2) me.safe = [me.x,me.y,me.z];
  if(me.y<-9){ const p = me.safe||START; me.x = p[0]; me.z = p[2]; me.y = Math.max(ground(me.x|0,me.z|0)+1,p[1])+7; me.vy = 0; play('back'); say(me,'Whoosh! Back up you go!'); }
  me.stepUp *= Math.exp(-dt*12); me.cam.position.set(me.x,me.y+EYE+me.stepUp,me.z); me.cam.rotation.set(me.pitch,me.yaw,0);
}

// ---------- Fingers: left side walks, the rest looks around, a tap uses the tool, holding still keeps using it ----------
const gl = $('gl'), ray = new T.Raycaster(), v2 = new T.Vector2(), whose = e => here.find(({box:b}) => e.clientX>=b.x && e.clientX<b.x+b.w && e.clientY>=b.y && e.clientY<b.y+b.h), holding = (k,id) => here.find(p => p[k].id===id);
gl.addEventListener('pointerdown',e => { snd.wake(); e.preventDefault(); const o = whose(e); if(!o) return; if(o.sleep){ if(o.sleep.t>1) getUp(o); return; } try{ gl.setPointerCapture(e.pointerId); }catch(_){} const {stick,look,box} = o, p = {x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,t:performance.now(),moved:false,again:0};
  if(p.x-box.x<box.w*.36 && p.y-box.y>box.h*.34 && stick.id===null && e.pointerType!=='mouse'){ Object.assign(stick,{id:e.pointerId,ox:p.x,oy:p.y,x:0,y:0,t:p.t,moved:false}); const st = o.q('stick'); st.style.cssText = `left:${p.x-box.x}px;top:${p.y-box.y}px;opacity:0`; st.firstElementChild.style.transform = ''; } else if(look.id===null) Object.assign(look,p,{id:e.pointerId}); });
gl.addEventListener('pointermove',e => { let o;
  if(o = holding('stick',e.pointerId)){ const stick = o.stick, M = 56; let x = e.clientX-stick.ox, y = e.clientY-stick.oy, l = Math.hypot(x,y); if(l>10) stick.moved = true; if(!stick.moved) return; if(l>M){ x *= M/l; y *= M/l; } stick.x = x/M; stick.y = y/M; o.q('stick').style.opacity = 1; o.q('stick').firstElementChild.style.transform = `translate(${x}px,${y}px)`; }
  if(o = holding('look',e.pointerId)){ const look = o.look; if(Math.hypot(e.clientX-look.ox,e.clientY-look.oy)>12) look.moved = true; if(look.moved){ const k = 3.4/Math.min(1000,Math.max(o.box.w,o.box.h)); o.yaw += (e.clientX-look.x)*k; o.pitch = clamp(o.pitch+(e.clientY-look.y)*k,-1.5,1.5); } look.x = e.clientX; look.y = e.clientY; } });
function lift(e){ const now = performance.now(); let o;
  if(o = holding('stick',e.pointerId)){ const stick = o.stick; if(!stick.moved && now-stick.t<450 && e.type==='pointerup') use(o,e.clientX,e.clientY); stick.id = null; stick.x = stick.y = 0; o.q('stick').style.opacity = 0; }
  if(o = holding('look',e.pointerId)){ const look = o.look; if(!look.moved && !look.again && e.type==='pointerup') use(o,e.clientX,e.clientY); look.id = null; } }
gl.addEventListener('pointerup',lift); gl.addEventListener('pointercancel',lift); addEventListener('contextmenu',e => e.preventDefault()); for(const n of ['touchstart','touchmove','gesturestart']) gl.addEventListener(n,e => e.preventDefault(),{passive:false});
addEventListener('keydown',e => { keys[e.key.toLowerCase()] = true; }); addEventListener('keyup',e => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur',() => { for(const k in keys) keys[k] = false; for(const p of people) p.up = false; });
function hit(){ // the first block along the ray, and the empty spot in front of it
  const o = ray.ray.origin, d = ray.ray.direction, p = [Math.floor(o.x),Math.floor(o.y),Math.floor(o.z)], q = [o.x,o.y,o.z], v = [d.x,d.y,d.z], s = v.map(Math.sign), dt = v.map(a => Math.abs(1/a)), t = v.map((a,i) => a>0 ? (p[i]+1-q[i])*dt[i] : a<0 ? (q[i]-p[i])*dt[i] : 1e9); let far = 0, last = null;
  while(far<REACH){ if(get(...p)) return {p:[...p],before:last,far}; last = [...p]; const i = t[0]<t[1] ? (t[0]<t[2] ? 0 : 2) : (t[1]<t[2] ? 1 : 2); far = t[i]; t[i] += dt[i]; p[i] += s[i]; } return null;
}
function use(p,x,y,again){ if(syncing) return;
  v2.set((x-p.box.x)/p.box.w*2-1,1-(y-p.box.y)/p.box.h*2); p.cam.updateMatrixWorld(); ray.setFromCamera(v2,p.cam); const h = hit(); if(ARMS[TOOLS[p.tool]] && (again || !h || cells[at(...h.p)]!==K.bed)) return fight(p); const foe = foes.along(ray.ray,6); if(foe && (!h || foe.far<h.far+1)){ if(p.wait<=0){ p.wait = .4; strike(p,foe.m,1); } return; } const pal = !again && pips.tapped(ray.ray); if(pal && (!h || pal.far<h.far+1)){ pips.cheer(pal.f); tell({cheer:pips.all.indexOf(pal.f)}); return; } if(!h || p.ghost) return;
  if(!again && cells[at(...h.p)]===K.bed) return goSleep(p,at(...h.p)); // a bed is taken away by holding a finger on it with the digging tool
  if(TOOLS[p.tool]==='dig') change(p,[[at(...h.p),0]],'dig');
  else { const b = h.before; if(!b || !inside(...b)) return; const v = TOOLS[p.tool], i = at(...b), was = cells[i]; cells[i] = v; // nobody may get stuck in a block; standing right there lifts you onto it
    for(const o of both()) if(solid(o.x,o.y,o.z)){ const y = b[1]+1.001; if(o===p && !solid(o.x,y,o.z) && y-o.y<=1.1){ o.stepUp += o.y-y; o.y = y; } else { cells[i] = was; play('no'); return; } } cells[i] = was; change(p,[[i,v]],'put'); if(v===K.bed){ say(p,'Tap the bed to sleep!'); p.tool = 0; showTool(p); } }
}
// ---------- Every change to the world goes through here: list = [[cell, new block], ...] ----------
const spot = i => [i%W,i/W/W|0,(i/W|0)%W];
function change(p,list,how,step){ const all = list.length; list = list.filter(([i,v]) => cells[i]!==K.bedrock || v===K.bedrock); if(!list.length && all){ if(how==='dig') play('clank'); if(how==='dig' && Math.random()<.3) say(p,'Bedrock! Nothing can break it.'); if(!step) return; } const u = step || []; for(const [i,v] of list) if(cells[i]!==v) u.push([i,cells[i],v]); if(!step && how!=='undo'){ p.undo.push(u); if(p.undo.length>UNDOS) p.undo.shift(); p.q('undo').disabled = false; }
  effect(list,how); p.body.wave(); apply(list); if(Link.on) for(let i=0;i<list.length;i+=600) tell({e:list.slice(i,i+600).flat(),how:i ? '' : how}); save(); }
function apply(list){ for(const [i,v] of list) if(cells[i]!==v && cells[i]!==K.bedrock){ const [x,y,z] = spot(i); land.set(x,y,z,v); } }
function effect(list,how){ if(!list.length) return; const [i,v] = list[0], [x,y,z] = spot(i); if(how==='dig'){ crumbs(x+.5,y+.5,z+.5,cells[i]||v,9); play('dig'); } if(how==='put'){ crumbs(x+.5,y+.5,z+.5,v,4); play('put'); } if(how==='undo') play('back');
  if(how?.[0]==='L'){ play('layer',+how.slice(1)); for(let k=0;k<Math.min(14,list.length);k++){ const [j,c] = list[Math.random()*list.length|0], [a,b,d] = spot(j); if(c) bitAt(a+.5,b+3.5,d+.5,c,{vy:-9,g:10,s:.8,life:.28}); } } }
function clearUndo(p){ p.undo = []; p.q('undo').disabled = true; }
function undo(p){ if(p.job || syncing) return; const l = p.undo.pop(); if(!l) return; change(p,l.filter(([i,,now]) => cells[i]===now).map(([i,was]) => [i,was]),'undo'); here.forEach(freeMe); p.q('undo').disabled = !p.undo.length; } // blocks the other player has changed since stay as they are

// ---------- Fighting ----------
const hand = {}; for(const p of people){ hand[p.i] = new T.Group(); for(const k in ARMS){ const w = weapon(k,real); w.name = k; hand[p.i].add(w); } hand[p.i].visible = false; scene.add(hand[p.i]); }
function fight(p){ // the ray already points where the finger is
  if(p.wait>0) return; const k = TOOLS[p.tool], a = ARMS[k], o = ray.ray.origin.clone(), d = ray.ray.direction.clone(); p.wait = a.wait; p.swing = 1; p.body.wave(); tell({swing:1});
  if(k==='wand'){ o.addScaledVector(d,.7); o.y -= .15; stars.shoot(o,d,p); play('zap'); tell({shot:[o.x,o.y,o.z,d.x,d.y,d.z].map(n2)}); return; }
  if(k==='sword'){ play('swing'); const front = new Set(foes.around(p.x+d.x*2,p.y+.8+d.y*2,p.z+d.z*2,2.5)); const b = foes.along(ray.ray,a.reach,.5); if(b) front.add(b.m); for(const m of front) strike(p,m,a.harm); return; }
  play('thump'); for(const m of foes.around(p.x+d.x*1.5,p.y+.6,p.z+d.z*1.5,a.reach)) strike(p,m,a.harm); const y = Math.floor(p.y-.5); for(let i=0;i<10;i++){ const t = i*.628, x = p.x+d.x*2+Math.cos(t)*1.6, z = p.z+d.z*2+Math.sin(t)*1.6, v = get(Math.floor(x),y,Math.floor(z)); if(v) crumbs(x,p.y+.2,z,v,1); } }
function strike(p,m,harm){ const x = m.x-p.x, z = m.z-p.z, l = Math.hypot(x,z)||1; foes.sting(m); if(guest()) tell({hit:[m.id,harm,n2(x/l),n2(z/l)]}); else { tell({sting:m.id}); foes.hit(m.id,harm,x/l,z/l); } }
function battle(dt){ const awake = both().filter(p => !p.sleep), sleepy = both().some(p => p.sleep); foes.step(dt,awake,day<.3,guest(),scary && !sleepy);
  stars.step(dt,s => { const {x,y,z} = s.m.position, m = foes.around(x,y-.5,z,.55)[0]; if(m && s.mine) strike(s.mine,m,ARMS.wand.harm); return !!m; });
  for(const p of here){ p.wait -= dt; p.swing = Math.max(0,p.swing-dt*3.4); p.safe4 -= dt; if(p.sleep) continue; const near = foes.around(p.x,p.y+.3,p.z,.75).find(m => Math.abs(m.y+m.up-p.y)<1.9*SORTS[m.kind].size);
    if(near && p.safe4<=0){ const x = p.x-near.x, z = p.z-near.z, l = Math.hypot(x,z)||1; p.hp--; p.heal = 0; p.safe4 = 2.6; p.kx = x/l*11; p.kz = z/l*11; if(!p.fly) p.vy = 5; play('ouch'); p.el.classList.remove('ouch'); p.el.offsetWidth; p.el.classList.add('ouch'); near.rest = 2.2;
      if(p.hp<=0){ drop(p); p.hp = HEARTS; p.kx = p.kz = 0; atStart(p); p.y += 6; freeMe(p); p.safe4 = 9; play('back'); say(p,'So dizzy! A kind cloud carried you home.'); } }
    if(p.hp<HEARTS && (p.heal+=dt)>HEAL){ p.heal = 0; p.hp++; play('heal'); }
    const show = p.hp<HEARTS || foes.all.size>0, key = show+'|'+p.hp+'|'+wins; if(p.hearts!==key){ p.hearts = key; const e = p.q('hearts'); e.hidden = !show; e.innerHTML = Array.from({length:HEARTS},(_,i) => `<svg viewBox="0 0 32 32"><path d="M16 28C2 19 3 6 10 5c3 0 5 2 6 4 1-2 3-4 6-4 7 1 8 14-6 23z" fill="${i<p.hp ? '#ff4d6d' : '#fff6'}"/></svg>`).join('')+`<b><svg viewBox="0 0 32 32"><path d="M16 3l4 8.500 9 1.200-6.700 6.300 1.800 9L16 23.600 7.900 28l1.800-9L3 12.700l9-1.200z" fill="#ffd23c"/></svg>${wins}</b>`; } } }
function showHand(p){ const g = hand[p.i], k = TOOLS[p.tool], on = !!ARMS[k] && !p.sleep; g.visible = on; if(!on) return; for(const w of g.children) w.visible = w.name===k; const s = Math.sin(p.swing*Math.PI), c = p.cam, wide = Math.min(1,c.aspect); g.position.set(.33*wide-s*.2,-.42+s*.1,-.85-s*.15).applyQuaternion(c.quaternion).add(c.position); g.quaternion.copy(c.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.35-s*1.3,.2,-.25+s*.7))); g.scale.setScalar(.62); }
$('scary').onclick = () => { scary = !scary; store('scary',scary); play('tap'); showScary(); }; const showScary = () => { $('scary').firstElementChild.textContent = scary ? 'Monsters: on' : 'Monsters: off'; };

// ---------- Little flying blocks ----------
const BITS = 240, bits = new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),BITS), bit = Array.from({length:BITS},() => ({life:0})), o3 = new T.Object3D(), c3 = new T.Color(); let nextBit = 0; bits.frustumCulled = false; for(let i=0;i<BITS;i++) bits.setColorAt(i,c3.set(0xffffff)); scene.add(bits);
function bitAt(x,y,z,v,o){ const i = nextBit++%BITS, c = colorOf(v,real); Object.assign(bit[i],{x,y,z,vx:0,vy:0,vz:0,g:14,s:.2,life:.7,spin:Math.random()*6},o); bits.setColorAt(i,c3.setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace)); bits.instanceColor.needsUpdate = true; }
const crumbs = (x,y,z,v,n) => { for(let i=0;i<n;i++) bitAt(x,y,z,v,{vx:(Math.random()-.5)*5,vy:2+Math.random()*3.5,vz:(Math.random()-.5)*5,s:.12+Math.random()*.16}); };
function fly3(dt){ for(let i=0;i<BITS;i++){ const b = bit[i]; if(b.life>0){ b.life -= dt; b.vy -= b.g*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.z += b.vz*dt; o3.position.set(b.x,b.y,b.z); o3.rotation.set(b.spin*b.life*2,b.spin,0); o3.scale.setScalar(b.life>0 ? b.s : 0); } else o3.scale.setScalar(0); o3.updateMatrix(); bits.setMatrixAt(i,o3.matrix); } bits.instanceMatrix.needsUpdate = true; }

// ---------- A photo standing in the world as a see-through shape, waiting for "Build it!" ----------
async function hold(p,thing){ const img = await picture(thing.url); drop(p); p.ghost = {thing,img,size:1,round:!thing.whole,turn:0,mesh:null}; p.el.classList.add('placing'); reshape(p); if(p.ghost) say(p,thing.whole ? 'I could not find one thing, so here is the whole picture!' : 'Where shall we build it?'); }
function reshape(p){ const g = p.ghost; g.base = sculpt(g.img,SIZES[g.size],g.round); if(!g.base){ drop(p); say(p,'Hmm, try another photo!'); return; } g.key = ''; p.q('size').dataset.n = g.size; p.q('shape').dataset.n = g.round ? 1 : 0; aim(p); p.pitch = clamp(Math.atan2(g.y+g.base.h*.45-p.y-EYE,g.far),-.3,.7); }
function aim(me){ // it stands in front of you with its face towards you; hills and trees in its way will be cleared
  const g = me.ghost, q = Math.round(me.yaw/(Math.PI/2))+g.turn & 3; if(g.key!==q+'' || !g.mesh){ g.key = q+''; g.now = turned(g.base,q); const s = g.now; g.mesh ||= new T.Mesh(new T.BufferGeometry(),mats.ghost); const old = g.mesh.geometry; g.mesh.geometry = mesh(s.at,() => 1,0,s.w,s.h,0,s.d,real); old.dispose(); scene.add(g.mesh);
    g.feet = []; for(let y=0;y<Math.min(2,s.h);y++) for(let x=0;x<s.w;x++) for(let z=0;z<s.d;z++) if(s.at(x,y,z)) g.feet.push([x,z]); }
  const s = g.now, sy = Math.sin(me.yaw), cy = Math.cos(me.yaw), far = 4+(Math.abs(sy)*s.w+Math.abs(cy)*s.d)/2+Math.max(s.w,s.h)*.7; g.far = far; g.x = clamp(Math.round(me.x-sy*far-s.w/2),0,W-s.w); g.z = clamp(Math.round(me.z-cy*far-s.d/2),0,W-s.d);
  const under = g.feet.map(([a,b]) => floorAt(g.x+a,g.z+b)+1).sort((a,b) => a-b); let y = under[under.length>>1]; if(!y) y = clamp(Math.round(me.y),1,H); g.y = clamp(y,0,H-s.h); g.mesh.position.set(g.x,g.y,g.z);
}
const PLANTS = [0,K.bark,K.gold,K.pink,K.teal]; function floorAt(x,z){ let y = ground(x,z); while(y>=0 && PLANTS.includes(get(x,y,z))) y--; return y; }
function drop(p){ if(p.ghost?.mesh){ scene.remove(p.ghost.mesh); p.ghost.mesh.geometry.dispose(); } p.ghost = null; p.el.classList.remove('placing'); }
function build(p){ if(!p.ghost || syncing) return; const g = p.ghost, s = g.now, layers = []; for(let y=0;y<s.h;y++){ const l = []; for(let z=0;z<s.d;z++) for(let x=0;x<s.w;x++){ const v = s.at(x,y,z), i = at(g.x+x,g.y+y,g.z+z); if(v) l.push([i,v]); else if(cells[i] && cells[i]<K.crystal) l.push([i,0]); } layers.push(l); }
  const u = []; p.undo.push(u); if(p.undo.length>UNDOS) p.undo.shift(); p.q('undo').disabled = false; p.job = {layers,u,n:0,t:0,total:layers.length,x:g.x+s.w/2,z:g.z+s.d/2,r:Math.max(s.w,s.d)/2+3}; const t = g.thing; things = [t,...things.filter(o => o.url!==t.url)].slice(0,SHELF); store('things',things); drop(p); say(p,'Here it comes!'); p.el.classList.add('building'); }
function lay(p,quiet){ const job = p.job; job.n++; change(p,job.layers[job.n-1],quiet ? '' : 'L'+(job.n/job.total).toFixed(2),job.u);
  if(job.n>=job.total){ p.job = null; p.el.classList.remove('building'); here.forEach(freeMe); if(!quiet){ done(job); say(p,'Ta-da!'); tell({done:[job.x,job.z,job.r]}); } } }
const done = j => { play('done'); if(!guest()) pips.party(j.x,j.z,j.r); };
function rush(){ for(const p of people) while(p.job) lay(p,true); }

// ---------- The camera ----------
let stream = null, busy = false, camFor = people[0]; const video = $('video');
async function openCam(p){ camFor = p; letGo(); play('tap'); warm(); body.classList.add('camera'); $('camsay').textContent = 'Put one thing in the middle!'; $('frozen').hidden = true; stopCam(); try{ const s = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:960}},audio:false}); if(!body.classList.contains('camera')){ s.getTracks().forEach(t => t.stop()); return; } stream = s; video.srcObject = s; await video.play(); body.classList.add('live'); }catch(e){ console.warn('camera:',e.name); body.classList.remove('live'); $('camsay').textContent = 'Tap the big button to take a photo!'; } }
function stopCam(){ stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; body.classList.remove('live'); }
function closeCam(){ stopCam(); busy = false; body.classList.remove('camera','thinking'); }
async function got(pic,w,h){ // show what was taken, cut the thing out, and put it in the world
  if(busy) return; busy = true; const c = $('frozen'), k = Math.min(1,900/Math.max(w,h)); c.width = w*k; c.height = h*k; c.getContext('2d').drawImage(pic,0,0,c.width,c.height); c.hidden = false; stopCam(); body.classList.add('thinking'); $('camsay').textContent = 'Looking for your thing…';
  try{ const t = await cutOut(c,c.width,c.height); if(!busy) return; closeCam(); await hold(camFor,t); }catch(e){ console.warn(e); closeCam(); say(camFor,'Hmm, try another photo!'); } }
$('snap').onclick = () => { snd.wake(); if(busy) return; if(!body.classList.contains('live')) return $('take').click(); const w = video.videoWidth, h = video.videoHeight; if(!w) return; play('shutter'); // what is inside the frame on the screen, with a little around it
  const k = Math.max(innerWidth/w,innerHeight/h), s = Math.min(w,h,$('frame').offsetWidth*1.12/k), c = document.createElement('canvas'); c.width = c.height = Math.min(900,s); c.getContext('2d').drawImage(video,(w-s)/2,(h-s)/2,s,s,0,0,c.width,c.height); got(c,c.width,c.height); };
for(const i of ['take','pick']) $(i).onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if(!f) return; const u = URL.createObjectURL(f); try{ const p = await picture(u); await got(p,p.naturalWidth,p.naturalHeight); }catch(_){ closeCam(); say(camFor,'Hmm, try another photo!'); } URL.revokeObjectURL(u); };
$('camx').onclick = () => { play('tap'); closeCam(); }; $('album').onclick = () => $('pick').click();

// ---------- Things made before, and starting over ----------
let boxFor = people[0]; const openShelf = p => { boxFor = p; letGo(); play('tap'); fill(); $('fresh').hidden = $('scary').hidden = guest(); showScary(); $('box').hidden = false; }; $('boxx').onclick = () => { play('tap'); $('box').hidden = true; };
function fill(){ const l = $('list'); l.textContent = ''; $('none').hidden = !!things.length; for(const t of things){ const d = document.createElement('div'), b = document.createElement('button'), i = new Image(), x = document.createElement('button'); i.src = t.url; i.alt = ''; b.append(i); b.setAttribute('aria-label','Build this again'); b.onclick = () => { if(boxFor.job) return; $('box').hidden = true; play('tap'); hold(boxFor,t); }; x.className = 'del'; x.textContent = '×'; x.setAttribute('aria-label','Throw this photo away'); x.onclick = () => { things = things.filter(o => o!==t); store('things',things); play('no'); fill(); }; d.append(b,x); l.append(d); } }
let fresh = 0; const stopFresh = () => { clearTimeout(fresh); $('fresh').classList.remove('on'); }; $('fresh').onpointerdown = () => { $('fresh').classList.add('on'); fresh = setTimeout(() => { stopFresh(); rush(); grow(); clock = CLOCK.start; foes.clear(); land.all(); for(const p of here){ getUp(p); p.hp = HEARTS; clearUndo(p); drop(p); atStart(p); } $('box').hidden = true; play('done'); saveNow(); for(const p of here) say(p,'A brand new world!'); if(Link.on) sendWorld(true); },2500); }; for(const n of ['pointerup','pointerleave','pointercancel']) $('fresh').addEventListener(n,stopFresh);

// ---------- Buttons ----------
function beside(p,o){ Object.assign(p,{x:o.x,y:o.y,z:o.z,vy:0}); for(const [a,b] of [[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]]) if(!solid(o.x+a,o.y+.01,o.z+b) && solid(o.x+a,o.y-1.2,o.z+b)){ p.x += a; p.z += b; break; } p.yaw = Math.atan2(p.x-o.x,p.z-o.z); freeMe(p); }
const showFly = p => { p.q('fly').setAttribute('aria-pressed',p.fly); p.q('jumpt').textContent = p.fly ? 'Up' : 'Jump'; }, showTool = p => [...p.q('tools').children].forEach((b,i) => b.setAttribute('aria-pressed',i===p.tool));
for(const p of people){ const on = (c,f) => p.q(c).onclick = () => { snd.wake(); f(); }, g = f => () => { if(p.ghost){ play('tap'); f(p.ghost); } };
  const jump = p.q('jump'); jump.addEventListener('pointerdown',e => { e.preventDefault(); snd.wake(); if(p.sleep) return getUp(p); p.up = true; }); for(const n of ['pointerup','pointercancel','pointerleave']) jump.addEventListener(n,() => p.up = false);
  on('fly',() => { p.fly = !p.fly; p.vy = p.fly ? 3 : 0; play(p.fly ? 'boing' : 'tap'); showFly(p); save(); }); on('undo',() => undo(p)); on('camera',() => { if(!p.job && !syncing){ drop(p); openCam(p); } }); on('shelf',() => openShelf(p)); on('build',() => build(p)); on('nope',() => { play('tap'); drop(p); });
  on('size',g(o => { o.size = (o.size+1)%3; reshape(p); })); on('shape',g(o => { o.round = !o.round; reshape(p); })); on('spin',g(o => { o.turn++; aim(p); }));
  on('pal',() => { const o = other(p); if(!o || syncing) return; beside(p,o); play('boing'); });
  TOOLS.forEach((t,i) => { const b = document.createElement('button'); b.setAttribute('aria-label',typeof t==='string' ? t[0].toUpperCase()+t.slice(1) : 'Block: '+Object.keys(K).find(k => K[k]===t)); b.innerHTML = toolPicture(t); b.onclick = () => { p.tool = i; play('tap'); snd.wake(); showTool(p); }; p.q('tools').append(b); }); showTool(p); showFly(p); }
function toolPicture(t){ if(t==='sword') return '<svg viewBox="0 0 32 32" stroke-width="2"><path d="M12 17L25 3l4 4-14 13z" fill="#62e0ee"/><path d="M8 15l9 9" stroke-width="5"/><path d="M8 15l9 9" stroke="#ffb23c" stroke-width="2.500"/><path d="M10 21l-6 6" stroke-width="5"/></svg>'; if(t==='wand') return '<svg viewBox="0 0 32 32" stroke-width="2"><path d="M4 28l12-12" stroke-width="5"/><path d="M4 28l12-12" stroke="#c07fc6" stroke-width="2.500"/><path d="M20 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd93b"/></svg>'; if(t==='hammer') return '<svg viewBox="0 0 32 32" stroke-width="2"><path d="M5 28L18 14" stroke-width="6"/><path d="M5 28L18 14" stroke="#d08a45" stroke-width="3"/><path d="M12 9l7-7 11 11-7 7z" fill="#ff6f6f"/></svg>'; if(t===K.bed) return '<svg viewBox="0 0 32 32" stroke-width="2"><path d="M5 25a5 5 0 0 1-1-9 5 5 0 0 1 6-5c3-4 9-4 12 0a5 5 0 0 1 6 5 5 5 0 0 1-1 9z" fill="#fff"/><path d="M4 21c7-5 17-5 24 0a4 4 0 0 1-1 4H5a4 4 0 0 1-1-4z" fill="#6f7bf0"/><path d="M20 3a6 6 0 1 0 6 8 6 6 0 0 1-6-8z" fill="#ffd97a"/></svg>'; if(t==='dig') return '<svg viewBox="0 0 32 32"><path d="M20 12L27 5M24 3l5 5"/><path d="M8 13l11 11c-3 5-9 6-15 4-2-6-1-12 4-15z" fill="#ffb23c"/><path d="M13 18l8-7"/></svg>'; const c = colorOf(t,real), k = f => `rgb(${c.map(v => Math.min(255,v*f)|0)})`; return `<svg viewBox="0 0 32 32" stroke-width="1.5"><path d="M16 3l12 6-12 6L4 9z" fill="${k(1.08)}"/><path d="M4 9l12 6v14L4 23z" fill="${k(.88)}"/><path d="M28 9l-12 6v14l12-6z" fill="${k(.7)}"/></svg>`; }
const showSnd = () => $('snd').setAttribute('aria-pressed',snd.on); $('snd').onclick = () => { snd.toggle(); snd.wake(); showSnd(); play('tap'); }; showSnd();
function say(p,t){ const e = p.q('say'); e.textContent = t; e.classList.add('on'); clearTimeout(p.sayT); p.sayT = setTimeout(() => e.classList.remove('on'),3800); }

// ---------- One player, two on this screen, or two screens ----------
function setTwo(v){ for(const p of people) getUp(p); rush(); saveNow(); for(const p of people) drop(p); letGo(); two = v; here = v ? [...people] : [people[0]]; try{ localStorage.setItem('snap1two',v ? '1' : ''); }catch(e){} if(v && Math.hypot(people[1].x-people[0].x,people[1].z-people[0].z)>12){ Object.assign(people[1],{x:people[0].x,y:people[0].y,z:people[0].z,yaw:people[0].yaw,vy:0}); for(const a of [1.5,-1.5]) if(!solid(people[1].x+a,people[1].y,people[1].z) && ground(people[1].x+a|0,people[1].z|0)>0){ people[1].x += a; break; } freeMe(people[1]); } people.forEach(showFly); resize(); }
$('who').onclick = () => { play('tap'); letGo(); if(Link.on) return Link.leave(); $('ask').hidden = false; }; $('askx').onclick = () => { $('ask').hidden = true; };
$('one').onclick = () => { $('ask').hidden = true; setTwo(false); }; $('two').onclick = () => { $('ask').hidden = true; setTwo(true); say(people[0],'You have the orange coat!'); say(people[1],'You have the blue coat!'); }; $('net').onclick = () => { $('ask').hidden = true; snd.wake(); Link.open('snap',SCREENS); };

// Both devices hold the whole world. The one in charge (0) sends its world first; after that only changes travel. The guest shows its own changes
// at once, and the one in charge repeats them back in the order it saw them, so that both always end up with the same blocks.
let sent = 0, next = 0, early = new Map(), syncing = false, parts = [], reported = 0, count = 0, seen = 0;
let mute = false; function tell(o){ if(Link.on && !mute){ o.n = sent++; Link.send(o); } } // in order: what overtakes another message waits for it
const PART = 12000;
function sendWorld(fresh){ const b = new Uint8Array(pack().buffer); let s = ''; for(let i=0;i<b.length;i+=8192) s += String.fromCharCode(...b.subarray(i,i+8192)); s = btoa(s); const of = Math.ceil(s.length/PART); for(let i=0;i<of;i++) tell({w:s.slice(i*PART,i*PART+PART),of,fresh}); }
function gotWorld(o){ parts.push(o.w); syncing = true; if(parts.length<o.of) return; const s = atob(parts.join('')), b = new Uint8Array(s.length); for(let i=0;i<s.length;i++) b[i] = s.charCodeAt(i); parts = []; syncing = false; const p = here[0]; clearUndo(p); if(!unpack(new Uint16Array(b.buffer))) return Link.leave(); land.all();
  if(o.fresh || !p.landed){ p.landed = true; drop(p); atStart(p); const far = people[0]; if(!o.fresh && far.net){ far.fly = !!far.net[5]; [far.x,far.y,far.z] = far.net; beside(p,far); } } freeMe(p); say(p,o.fresh ? 'A brand new world!' : 'You are in!'); }
function heard(o){ if(o.w!==undefined && guest()) return gotWorld(o); const far = people[1-Link.me];
  if(o.e){ const list = []; for(let i=0;i<o.e.length;i+=2){ const c = o.e[i], v = o.e[i+1]; if(c>=0 && c<cells.length && v>=0 && v<65536 && (v>=0x8000 || v<KIND.length)) list.push([c|0,v|0]); } if(o.how!==undefined){ effect(list,o.how); far.body.wave(); } apply(list); here.forEach(freeMe); if(!guest()){ tell({e:o.e}); save(); } }
  if(o.cheer!==undefined && pips.all[o.cheer]) pips.cheer(pips.all[o.cheer]); if(o.swing) far.body.wave(); if(o.shot?.length===6 && o.shot.every(Number.isFinite)){ const [a,b,c,d,e,f] = o.shot; stars.shoot(new T.Vector3(a,b,c),new T.Vector3(d,e,f),null); play('zap'); } if(o.sting && foes.all.has(o.sting)) foes.sting(foes.all.get(o.sting));
  if(o.hit && !guest()){ const m = foes.all.get(o.hit[0]); if(m){ foes.sting(m); foes.hit(m.id,clamp(+o.hit[1]||0,0,3),clamp(+o.hit[2]||0,-1,1),clamp(+o.hit[3]||0,-1,1)); } } if(o.king){ play('done'); say(here[0],'You beat the Mud King! Hooray!'); } if(o.done) done({x:o.done[0],z:o.done[1],r:o.done[2]}); }
const n2 = v => Math.round(v*100)/100;
function report(dt){ if((reported+=dt)<.06) return; reported = 0; const p = here[0], o = {c:++count,p:[p.x,p.y,p.z,p.yaw,p.pitch].map(n2).concat(p.fly ? 1 : 0,p.tool,p.sleep ? p.sleep.i+1 : 0)}; if(!Link.me) o.t = Math.round(clock*1e4)/1e4; if(!Link.me){ o.m = foes.list(); o.v = wins; } if(!Link.me) o.f = pips.all.map(f => [f.x,f.y,f.z,f.face,f.up||0].map(n2)); Link.send(o); }
function meet(){ sent = next = count = seen = 0; early.clear(); parts = []; syncing = guest(); if(!guest()) sendWorld(); }
const SCREENS = {
  start(me){ target = null; foes.clear(); for(const p of people) getUp(p); mute = true; rush(); mute = false; if(me){ clearTimeout(saving); two = false; here = [people[0]]; saveNowAs0(); } for(const p of people){ drop(p); p.net = null; p.landed = false; } letGo(); $('box').hidden = $('ask').hidden = true; two = false; here = [people[me]]; if(!me){ const [a,b] = people; Object.assign(b,{x:a.x,y:a.y,z:a.z}); } showFly(here[0]); document.body.classList.add('linked'); resize(); meet(); say(here[0],me ? 'Getting the world…' : 'Your friend is here!'); },
  back(){ meet(); },
  async stop(){ target = null; foes.clear(); for(const p of people) getUp(p); const was = here[0].i===1; syncing = true; rush(); clearTimeout(saving); for(const p of people) drop(p); letGo(); here = [people[0]]; document.body.classList.remove('linked'); if(was) await ownWorld(); syncing = false; showFly(people[0]); resize(); say(people[0],was ? 'Back in your own world!' : 'Bye bye, friend!'); },
  got(o){ if(o.n!==undefined){ early.set(o.n,o); while(early.has(next)){ const m = early.get(next); early.delete(next++); heard(m); } return; }
    if(!(o.c>seen) || !Array.isArray(o.p)) return; seen = o.c; const far = people[1-Link.me]; far.net = o.p; far.fly = !!o.p[5]; far.tool = clamp(o.p[6]|0,0,TOOLS.length-1); const bed = (o.p[7]|0)-1; far.sleep = bed>=0 && bed<cells.length ? {i:bed} : null; if(guest() && o.t>=0) target = o.t; if(guest() && Array.isArray(o.m)) foes.follow(o.m); if(guest() && o.v>=0) wins = o.v|0;
    if(guest() && o.f) pips.follow(o.f); }
};
function saveNowAs0(){ store('world',pack()); const p = people[0]; store('me',{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,fly:p.fly}); } // the guest's own world, just before the other one takes its place
function follow(p,dt){ const t = p.net; if(!t) return; const k = Math.hypot(t[0]-p.x,t[1]-p.y,t[2]-p.z)>7 ? 1 : Math.min(1,dt*12); p.x += (t[0]-p.x)*k; p.y += (t[1]-p.y)*k; p.z += (t[2]-p.z)*k; p.yaw += Math.atan2(Math.sin(t[3]-p.yaw),Math.cos(t[3]-p.yaw))*k; p.pitch += (t[4]-p.pitch)*k; }

// ---------- Every frame ----------
let last = 0, slow = 0, frames = 0;
function step(dt){ if(syncing){ land.flush(3); return; } pass(dt); beds.step(dt); for(const p of here){ if(p.sleep){ lie(p,dt); continue; } move(p,dt); if(p.ghost) aim(p); if(p.job && (p.job.t+=dt)>=LAYER){ p.job.t = 0; lay(p); } const look = p.look; if(look.id!==null && !look.moved && !p.ghost){ const n = performance.now(); if(n-look.t>480 && n-look.again>230){ look.again = n; use(p,look.x,look.y,true); } } }
  if(Link.on){ follow(people[1-Link.me],dt); report(dt); } battle(dt); pips.step(dt,both(),guest(),day<.3); fly3(dt); for(const p of both()) p.body.step(dt,p,TOOLS[p.tool]);
  land.flush(3); mats.solid.uniforms.time.value = mats.ghost.uniforms.time.value = performance.now()/1000%1000; }
function draw(){ const all = both(); renderer.setScissorTest(here.length>1);
  for(const p of here){ const {x,y,w,h} = p.box, o = other(p); people.forEach(q => q.body.g.visible = q!==p && all.includes(q)); p.q('pal').hidden = !o; if(o){ const a = Math.atan2(p.x-o.x,p.z-o.z)-p.yaw; p.q('needle').setAttribute('transform',`rotate(${(-a*57.296).toFixed(0)} 32 32)`); }
    for(const q of people) hand[q.i].visible = false; showHand(p); renderer.setViewport(x,innerHeight-y-h,w,h); renderer.setScissor(x,innerHeight-y-h,w,h); dome.position.copy(p.cam.position); renderer.render(scene,p.cam); } }
function frame(now){ requestAnimationFrame(frame); if(window.HOLD || document.hidden){ last = now; return; } const ms = now-last; last = now; const snapping = body.classList.contains('camera'); if((snapping && !Link.on) || (Link.on && Link.wait)) return; step(Math.min(.05,ms/1000)); if(snapping) return; draw();
  if(ms<200){ slow += (ms-slow)*.05; if(++frames>90 && slow>24 && dpr>1){ dpr = Math.max(1,dpr-.35); frames = 0; slow = 16; resize(); } } } // too slow: a little less sharp
window.TEST = {foes,stars,hand,TOOLS,K,get wins(){ return wins; },goSleep,getUp,beds,get clock(){ return clock; },set clock(v){ clock = v; },get day(){ return day; },get keeps(){ return keeps; },step,draw,people,get here(){ return here; },me:people[0],land,hold,got,use,setTwo,SCREENS,rush,get syncing(){ return syncing; },things:() => things,pips,renderer,cells,ground};
for(const p of people) p.q('pal').style.setProperty('--coat','#'+COATS[1-p.i].toString(16).padStart(6,'0'));
try{ if(localStorage.getItem('snap1two')) setTwo(true); }catch(e){}
// Give the graphics back when leaving (devices only allow a few pages of 3D at a time), and start again if they are taken away and don't return
addEventListener('pagehide',e => { if(!e.persisted) renderer.forceContextLoss(); }); let gone = 0; gl.addEventListener('webglcontextlost',() => { gone = setInterval(() => { if(document.hidden) return; clearInterval(gone); if(renderer.getContext().isContextLost()) location.reload(); },4000); }); gl.addEventListener('webglcontextrestored',() => clearInterval(gone));
shine(); draw(); $('load').remove(); requestAnimationFrame(frame); for(const p of here) say(p,'Tap to dig. Tap the camera to build a photo!'); window.LOADED?.(); if(!keeps) say(people[0],'Your saved world is still asleep, but it is safe. Close the game and open it again!'); Link.asked('snap',SCREENS);

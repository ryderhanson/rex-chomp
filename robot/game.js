// Robo car. By day you drive a car around a city; when the sun sets it turns into a giant robot that may wreck everything;
// in the morning the city is put back together and the robot is a car again.
// hero.js: the car that is also a robot. city.js: the city and how it breaks. villains.js: who comes at night. gadgets.js: the powers from level 11 on. sound.js: the sounds.
import * as THREE from '../adventures/three.js';
import {makeHero,PAINTS,real} from './hero.js?v=4';
import {buildCity,HALF,PITCH,N,CH,nearStreet,hole} from './city.js?v=4';
import {makeVillains} from './villains.js?v=4';
import {makeGadgets} from './gadgets.js?v=4';
import * as snd from './sound.js?v=4';

// ---------- Things to tweak ----------
const DAY = 75, NIGHT = 75;      // seconds before it changes by itself (tapping the clock changes it at once)
const CHANGE = 3.2;              // seconds the transformation takes
const SPEED = 19, BOOST = 33, BOOST_T = 1.6; // the car, in meters a second
const WALK = 13;                 // the robot, before it gets bigger
const CAR = 1.12, BOT = 1.75;    // how big the car and the robot are
const FULL = 10, GIANT = .55;    // batteries for a full charge, and how much bigger the robot is then
// ---------- Robot levels: how many wrecked rooms it takes, and what each level brings (the gear itself is in hero.js) ----------
const LEVEL = [null,{at:0},{at:60,name:'Power fists!'},{at:200,name:'Rockets!'},{at:480,name:'Mega laser!'},{at:950,name:'Jet wings!'},{at:1700,name:'Lightning!'},{at:3000,name:'Golden armor!'},{at:5200,name:'Meteors!'},{at:8500,name:'Rainbow power!'},{at:13000,name:'Ultra robot!'},
  {at:15500,name:'Force shield!'},{at:18500,name:'Robot helpers!'},{at:22000,name:'Freeze laser!'},{at:26000,name:'Buzz saws!'},{at:30500,name:'Fire boots!'},{at:35500,name:'Flying fists!'},{at:41000,name:'Tornado!'},{at:47000,name:'Dragon armor!'},{at:53500,name:'Star power!'},{at:60000,name:'Titan robot!'}], TOP = 20;
const sizeOf = l => (Math.min(l,10)-1)*.045+Math.max(0,l-10)*.022+(l>=20 ? .16 : 0), LEVEL_SPEED = .035; // how much bigger and faster every level makes the robot
const BOSS_EXTRA = 30;           // the night waits this much longer while a boss is still there
const BATTERIES = 22;            // how many lie around at once

const $ = i => document.getElementById(i), rnd = (a,b) => a+Math.random()*(b-a), clamp = (v,a,b) => Math.max(a,Math.min(b,v)), lerp = (a,b,t) => a+(b-a)*t, wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = (k,v) => { try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };

const gl = new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'}), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58,1,.3,1300);
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; if(real){ gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }
if(real){ // something for the paint and the windows to reflect
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(50,24,16), c = [], p = g.attributes.position; for(let i=0;i<p.count;i++){ const y = p.getY(i)/50, k = new THREE.Color(y>.0 ? '#dfeaf2' : '#6a665e'); if(y>0) k.lerp(new THREE.Color('#4d86c0'),Math.pow(y,.6)); c.push(k.r,k.g,k.b); } g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const box = new THREE.Mesh(new THREE.BoxGeometry(14,1,14),new THREE.MeshBasicMaterial({color:new THREE.Color(7,6.6,5.8)})); box.position.set(14,30,10); s.add(box); for(let i=0;i<9;i++){ const m = new THREE.Mesh(new THREE.BoxGeometry(9,rnd(8,24),9),new THREE.MeshBasicMaterial({color:i%2 ? '#8b7f74' : '#5b6470'})); m.position.set(Math.cos(i*.7)*34,2,Math.sin(i*.7)*34); s.add(m); }
  const maker = new THREE.PMREMGenerator(gl); scene.environment = maker.fromScene(s,.03).texture; }
const city = buildCity(scene), hero = makeHero(); scene.add(hero.group);

const h = {x:nearStreet(-20)+3.3,z:-14,y:0,a:0,v:0,vy:0,air:false,t:0,yaw:0,ph:0,run:0,boost:0,steer:0,tilt:0,lean:0,punch:0,side:1,laser:0,crouch:0,cheer:0,power:0,cool:0};
let mode = 'day', clock = 0, n = 0, time = 0, shake = 0, wrecks = 0, charged = 0, soundOn = true, moved = false, touched = false, xp = Math.max(0,+(store('robocar1xp')||0)||0), level = 1, nights = Math.max(0,+(store('robocar1night')||0)|0), free = false, paintAt = clamp(+(store('robocar1')||0)|0,0,PAINTS.length-1);

// ---------- Batteries: collected by day, they make the robot bigger at night ----------
const batts = [], battMat = real ? new THREE.MeshStandardMaterial({color:'#3fd45a',emissive:'#1fae3c',emissiveIntensity:.6,roughness:.3}) : new THREE.MeshToonMaterial({color:'#3fd45a',emissive:'#157a2a'}), capMat = new THREE.MeshBasicMaterial({color:'#fff3a0'}), rimMat = new THREE.MeshBasicMaterial({color:'#2b1a2e',side:THREE.BackSide});
{ const a = new THREE.CylinderGeometry(.55,.55,1.35,16), b = new THREE.CylinderGeometry(.24,.24,.24,12), c = new THREE.CylinderGeometry(.62,.62,1.5,16), z = new THREE.ShapeGeometry(new THREE.Shape([[.1,.55],[-.32,-.08],[-.03,-.08],[-.12,-.55],[.32,.1],[.03,.1]].map(p => new THREE.Vector2(...p))));
  for(let i=0;i<BATTERIES;i++){ const o = new THREE.Group(), cap = new THREE.Mesh(b,capMat); cap.position.y = .78; o.add(new THREE.Mesh(a,battMat),cap); for(const s of [0,Math.PI]){ const m = new THREE.Mesh(z,capMat); m.position.set(0,0,s ? -.57 : .57); m.rotation.y = s; o.add(m); } if(!real) o.add(new THREE.Mesh(c,rimMat)); scene.add(o); batts.push({o,gone:0}); } }
function placeBattery(b,i){ if(i<city.ramps.length){ const r = city.ramps[i]; b.x = r.x+Math.sin(r.r)*11.5; b.z = r.z+Math.cos(r.r)*11.5; b.y = 5.6; } // one to jump for behind every ramp
  else for(let k=0;k<30;k++){ const s = Math.round(rnd(0,N))*PITCH-HALF, along = rnd(-HALF+4,HALF-4), across = s+(Math.random()<.5 ? -3.3 : 3.3); [b.x,b.z] = Math.random()<.5 ? [across,along] : [along,across]; b.y = 1.3; if(Math.hypot(b.x-h.x,b.z-h.z)>25 && batts.every(q => q===b || q.x===undefined || Math.hypot(q.x-b.x,q.z-b.z)>16)) break; } b.gone = 0; }
batts.forEach(placeBattery);
for(let i=0;i<FULL;i++) $('pips').append(document.createElement('i'));
const gauge = () => { [...$('pips').children].forEach((e,i) => e.classList.toggle('on',i<charged)); $('count').textContent = wrecks; }, bumpGauge = () => { const g = $('gauge'); g.classList.remove('bump'); g.offsetWidth; g.classList.add('bump'); };

// ---------- Things only the night has ----------
const add = {transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}, beams = [0,1].map(() => { const g = new THREE.Group(); for(const [r,c,o] of [[.62,'#ff2a5a',.5],[.24,'#ffd0e0',1]]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,10,1,true).rotateX(Math.PI/2).translate(0,0,.5),new THREE.MeshBasicMaterial({color:c,opacity:o,...add}))); g.visible = false; scene.add(g); return g; });
const [ring1,ring2] = ['#aef6ff','#ff8a5a'].map(color => { const ring = new THREE.Mesh(new THREE.RingGeometry(.82,1,56).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,...add})); ring.visible = false; ring.t = 0; scene.add(ring); return ring; });
const arrow = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0,1.3],[1,-.4],[.36,-.2],[.36,-1],[-.36,-1],[-.36,-.2],[-1,-.4]].map(p => new THREE.Vector2(...p)))).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff4a3a',side:THREE.DoubleSide,transparent:true,opacity:.9,depthTest:false,depthWrite:false,fog:false,toneMapped:false})); arrow.visible = false; arrow.renderOrder = 5; scene.add(arrow); // on the ground around the robot, toward the next villain
const headlights = [-1,1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.5,15).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:city.glowTex,color:'#ffe9b0',opacity:0,...add,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})); m.renderOrder = 3; scene.add(m); return {m,s}; });
const bulb = new THREE.PointLight('#c4dcff',0,46,1.4), rim = new THREE.PointLight('#ffe9cc',0,40,1.2); scene.add(bulb,rim); // a glow in front of the robot, and one that lights its back
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:city.glowTex,color:'#000',transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})); scene.add(blob);

const say = (text,life = 1.6,small = '') => { const e = $('say'); e.textContent = text; if(small){ const q = document.createElement('small'); q.textContent = small; e.append(q); } e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'),life*1000); };
city.events.crunch = () => { if(!free) earn(); snd.crunch(); shake = Math.min(1,shake+.05); };
city.events.thud = () => snd.thud();
city.events.down = () => { wrecks++; gauge(); bumpGauge(); snd.down(); shake = Math.min(1.3,shake+.7); const left = city.buildings.filter(b => !b.wrecked).length; if(!left){ say('You wrecked the whole city!',3); snd.cheer(); h.cheer = 3; clock = Math.max(clock,NIGHT-4); } else if(wrecks%5===0 && time>quiet) say(wrecks+' buildings down!',1.4); };
city.events.honk = () => snd.beep(); city.events.pop = () => snd.pop();

// ---------- Levels ----------
let quiet = 0, saved = xp; const levelOf = n => { let l = 1; while(l<TOP && n>=LEVEL[l+1].at) l++; return l; }, bar = () => { const a = LEVEL[level].at, b = LEVEL[level+1]?.at; $('xp').firstElementChild.style.transform = `scaleX(${b ? clamp((xp-a)/(b-a),0,1) : 1})`; $('lv').textContent = level; document.body.classList.toggle('top',level===TOP); }, keep = () => { if(saved!==xp){ saved = xp; store('robocar1xp',xp); } };
function earn(n = 1){ xp += n; if(level<TOP && xp>=LEVEL[level+1].at && mode==='night' && time>quiet) levelUp(); else bar(); }
function levelUp(){ level++; quiet = time+2.6; keep(); hero.setLevel(level); bar(); bumpGauge(); snd.levelUp(level); say('Level '+level+'!',2.4,LEVEL[level].name); h.cheer = h.air ? 0 : 1.1; h.big = 1; ring1.t = .001; ring1.r = 8*size(); ring1.position.set(h.x,.5,h.z); for(let i=0;i<46;i++){ const a = i/46*6.283, s = size(); city.puff(h.x+Math.cos(a)*s*1.4,h.y+rnd(.3,5)*s,h.z+Math.sin(a)*s*1.4,Math.cos(a)*6,rnd(3,11),Math.sin(a)*6,rnd(.5,1.1),['#ffd23c','#ff7ae0','#5af0ff','#8dff9a'][i%4],rnd(.7,1.3),true); } }
level = levelOf(xp); hero.setLevel(level,true); bar();

// ---------- Villains ----------
const might = () => (1+(level-1)*.1)*(level>=19 ? 1.5 : 1);
function wreck(dmg,x,y,z,r,...more){ return villains.strike(x,y,z,r,dmg*might())+city.smash(x,y,z,r,...more); } // everything the robot does hits villains and houses alike
let safeT = 0; const villains = makeVillains(scene,city,{h,sound:snd,size:() => size(),level:() => level,night:() => nights,
  hurt(x,z,power,low,v){ // nobody can lose: a hit only knocks the robot back
    if(mode!=='night' || time<safeT || (low && h.air)) return; safeT = time+.9; const d = Math.hypot(h.x-x,h.z-z)||1; if(gadgets.block(x,z)){ if(v) villains.strike(v.x,villains.middle(v),v.z,1,might()*.8); return; }
    h.kx = (h.x-x)/d*power; h.kz = (h.z-z)/d*power; h.ouch = 1; shake = Math.min(1.1,shake+.25+power*.03); snd.bonk(); snd.clank(); const s = size(); city.sparks(h.x-(h.x-x)/d*s,h.y+2.8*s,h.z-(h.z-z)/d*s,16,'#ffe08a',12); },
  beaten(v){ const pay = Math.round(v.K.xp*(1+level*.08)); if(v.K.boss){ quiet = time+2.6; say('You did it!',2.6,v.name+' is beaten'); snd.cheer(); snd.boom(); h.cheer = h.air ? 0 : 2; shake = 1.3; ring1.t = .001; ring1.r = 14*size(); ring1.position.set(v.x,.5,v.z); } earn(pay); bumpGauge(); },
  quake(x,z,r){ ring2.t = .001; ring2.r = r; ring2.position.set(x,.5,z); snd.boom(); shake = Math.min(1.2,shake+.5); },
  trample(x,y,z,r){ free = true; city.smash(x,y,z,r,10,0,0,4); free = false; }, // houses that villains wreck don't count for the robot
  warn(text,small){ if(small || time>quiet) say(text,small ? 2.4 : 1.4,small); }});
const gadgets = makeGadgets(scene,city,{h,sound:snd,size:() => size(),level:() => level,wreck,targets,shoot:p => { if(shots.length<40) shots.push(p); }});
let bossSeen = null; function bossBar(){ const v = villains.boss(), e = $('boss'); if(v!==bossSeen){ bossSeen = v; e.classList.toggle('on',!!v); if(v) e.firstElementChild.textContent = v.name; } if(v) e.lastElementChild.firstElementChild.style.transform = `scaleX(${clamp(v.hp/v.max,0,1)})`; }
function pointer(){ const v = mode==='night' ? villains.boss()||villains.nearest() : null, s = size(); arrow.visible = !!v && Math.hypot(v.x-h.x,v.z-h.z)>8*s; if(!arrow.visible) return; const a = Math.atan2(v.x-h.x,v.z-h.z), r = (3.7+Math.sin(time*7)*.25)*s; arrow.position.set(h.x+Math.sin(a)*r,.6,h.z+Math.cos(a)*r); arrow.rotation.y = a; arrow.scale.setScalar(s*.85); }

// ---------- The powers that come with the levels ----------
const shots = [], shotMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(.3,1.5,10).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff5a3a'}),40), rockMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5,1),new THREE.MeshBasicMaterial({color:'#ffb14a'}),24), boltMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.28,.28,1).translate(0,0,.5),new THREE.MeshBasicMaterial({color:'#d9ccff',...add}),40), prop = new THREE.Object3D(), waves = []; for(const m of [shotMesh,rockMesh,boltMesh]){ m.frustumCulled = false; m.count = 0; scene.add(m); }
const waveMeshes = Array.from({length:7},() => { const waveMesh = new THREE.Mesh(new THREE.TorusGeometry(1,.09,8,40,Math.PI),new THREE.MeshBasicMaterial({color:'#fff3b0',side:THREE.DoubleSide,...add})); waveMesh.visible = false; scene.add(waveMesh); return waveMesh; });
let boltT = 0, boltWait = 0;
function targets(n,far,front,from = h){ // what to aim at: villains first, then rooms in the nearest buildings, each in another one if possible
  const foes = villains.list.filter(v => v.mode!=='leave').map(v => ({v,d:Math.hypot(v.x-from.x,v.z-from.z)})).filter(q => q.d<far && (!front || Math.abs(wrap(Math.atan2(q.v.x-from.x,q.v.z-from.z)-h.a))<1.4)).sort((p,q) => p.d-q.d), out = foes.length ? Array.from({length:Math.ceil(n*.6)},(_,i) => { const v = foes[i%foes.length].v; return {v,x:v.x,y:villains.middle(v),z:v.z}; }) : []; n -= out.length;
  const near = city.buildings.filter(b => b.left && !b.wrecked).map(b => ({b,d:Math.hypot(b.x-from.x,b.z-from.z),a:front ? Math.abs(wrap(Math.atan2(b.x-from.x,b.z-from.z)-h.a)) : 0})).filter(q => q.d<far && (!front || q.a<1.2)).sort((p,q) => p.d+p.a*14-q.d-q.a*14); for(let i=0;i<n && near.length;i++){ const cols = near[i%Math.min(near.length,4)].b.cols.filter(c => c.length), col = cols[Math.random()*cols.length|0]; if(col) out.push(col[Math.random()*col.length|0]); } return out.map(c => c.v ? c : {x:c.x,y:c.y,z:c.z}); }
function fireRockets(){ const n = level>=17 ? 8 : level>=10 ? 6 : level>=6 ? 4 : 2; targets(n,75,true).forEach((c,i) => { if(shots.length>=40) return; const s = i%2 ? 1 : -1; hero.launcher(s,step1); shots.push({x:step1.x,y:step1.y,z:step1.z,vx:Math.sin(h.a)*9+Math.cos(h.a)*s*7,vy:16+i*1.5,vz:Math.cos(h.a)*9-Math.sin(h.a)*s*7,to:c,t:0}); snd.rocket(); }); }
function callMeteors(){ targets(level>=19 ? 11 : level>=10 ? 8 : 5,70,false).forEach((c,i) => { const t = 1+i*.16, x = c.x-14, z = c.z+9; shots.push({rock:true,x,z,y:c.y+52,vx:14/t,vz:-9/t,vy:-52/t,to:c,t:0,end:t}); }); }
function bolt(from,to){ let n = 0; prop.position.copy(from); prop.scale.set(1,1,1); for(let i=1;i<=9 && boltMesh.count+n<40;i++){ dir.copy(from).lerp(to,i/9); if(i<9) dir.add(eye.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(1.5)); prop.scale.z = 1; prop.lookAt(dir); prop.scale.z = prop.position.distanceTo(dir); prop.updateMatrix(); boltMesh.setMatrixAt(boltMesh.count+n++,prop.matrix); prop.position.copy(dir); } boltMesh.count += n; boltMesh.instanceMatrix.needsUpdate = true; }
function powers(dt){
  if(mode==='night' && level>=6 && (boltWait -= dt)<=0){ boltWait = level>=10 ? .6 : 1.1; const list = targets(level>=9 ? 2 : 1,15*size(),true); if(list.length){ boltMesh.count = 0; boltT = .16; snd.zap(); } list.forEach((c,i) => { hero.eyes(eye); const from = new THREE.Vector3(eye.x,eye.y+size()*.8,eye.z), to = new THREE.Vector3(c.x,c.y,c.z); bolt(from,to); wreck(.5,to.x,to.y,to.z,2.4,9,0,0,3); city.sparks(to.x,to.y,to.z,8,'#d9ccff',9); }); }
  if(boltT>0 && (boltT -= dt)<=0) boltMesh.count = 0;
  let a = 0, b = 0; for(let i=shots.length-1;i>=0;i--){ const p = shots[i]; p.t += dt; if(p.to.v && villains.list.includes(p.to.v)){ p.to.x = p.to.v.x; p.to.z = p.to.v.z; p.to.y = villains.middle(p.to.v); } const dx = p.to.x-p.x, dy = p.to.y-p.y, dz = p.to.z-p.z, d = Math.hypot(dx,dy,dz)||1; if(!p.rock && (p.pew || p.t>.32)){ const k = Math.min(1,dt*(3+p.t*7)); p.vx += (dx/d*46-p.vx)*k; p.vy += (dy/d*46-p.vy)*k; p.vz += (dz/d*46-p.vz)*k; } p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt;
    city.puff(p.x,p.y,p.z,0,0,0,p.rock || p.fire ? rnd(1.6,2.8) : rnd(.5,.9),p.pew ? '#7fe6ff' : p.rock || p.fire ? (Math.random()<.5 ? '#ff7a2a' : '#ffd23c') : level>=9 ? '#'+hue.setHSL(Math.random(),1,.65).getHexString() : '#ffb13c',p.rock ? .55 : .4,true);
    if(p.rock ? p.t>=p.end : d<(p.to.v ? Math.max(2.4,p.to.v.r) : 2.4) || p.t>3.5 || p.y<.2){ shots.splice(i,1); if(p.pew){ wreck(.22,p.to.x,p.to.y,p.to.z,2,9,0,0,1); city.sparks(p.x,p.y,p.z,5,'#7fe6ff',8); continue; } wreck(p.rock ? 1.1 : p.fire ? .8 : .45,p.to.x,p.to.y,p.to.z,p.rock ? 5.2 : p.fire ? 4.4 : 3.4,16,0,0,p.rock ? 16 : p.fire ? 10 : 7); city.sparks(p.x,p.y,p.z,p.rock ? 16 : 10,'#ffb13c',15); snd.blast(); shake = Math.min(1.1,shake+(p.rock ? .35 : .15)); continue; }
    prop.position.set(p.x,p.y,p.z); prop.scale.setScalar(p.pew ? .6 : p.fire ? .7 : 1); dir.set(p.x+p.vx,p.y+p.vy,p.z+p.vz); prop.lookAt(dir); prop.updateMatrix(); if(p.rock || p.fire){ if(b<24) rockMesh.setMatrixAt(b++,prop.matrix); } else if(a<40) shotMesh.setMatrixAt(a++,prop.matrix); } shotMesh.count = a; rockMesh.count = b; shotMesh.instanceMatrix.needsUpdate = rockMesh.instanceMatrix.needsUpdate = true;
  waveMeshes.forEach((m,i) => { m.visible = i<waves.length; }); for(let i=waves.length-1;i>=0;i--){ const w = waves[i], was = w.d, waveMesh = waveMeshes[i%7]; w.d += 46*dt; if((w.d/3.5|0)!==(was/3.5|0)) wreck(.7,w.x+w.dx*w.d,4,w.z+w.dz*w.d,w.r,15,w.dx,w.dz,12); waveMesh.position.set(w.x+w.dx*w.d,.3,w.z+w.dz*w.d); waveMesh.rotation.y = w.a; waveMesh.scale.setScalar(w.r*1.15); waveMesh.material.opacity = 1-w.d/48; if(w.d>48) waves.splice(i,1); }
  hue.setHSL((time*.35)%1,1,.66); if(level>=9 && h.t>.9){ if(h.run>.3 && Math.random()<dt*40){ const s = size(); city.puff(h.x+rnd(-1,1)*s,h.y+rnd(.3,4)*s,h.z+rnd(-1,1)*s,0,1,0,rnd(.5,1.1),'#'+hue.getHexString(),.8,true); } }
  beams.forEach(q => { q.children[0].material.color.set('#ff2a5a'); if(level>=9) q.children[0].material.color.copy(hue); if(level>=13) q.children[1].material.color.set('#8fe8ff'); });
}
const hue = new THREE.Color();
function clearShots(){ shots.length = waves.length = 0; boltMesh.count = shotMesh.count = rockMesh.count = 0; for(const m of waveMeshes) m.visible = false; }

// ---------- Day turns into night and back ----------
function change(){
  if(mode==='day'){ mode = 'dusk'; clock = 0; villains.begin(); wrecks = 0; h.power = charged/FULL; h.boost = 0; snd.change(true); say(charged>=FULL ? 'Giant robot!' : 'Robot time!',2.4,level>1 ? 'Level '+level : ''); level = Math.max(level,levelOf(xp)); hero.setLevel(level,true); bar(); }
  else if(mode==='night'){ mode = 'dawn'; clock = 0; clearShots(); if(villains.met()) store('robocar1night',++nights); villains.leave(); h.prey = null; h.kx = h.kz = h.ouch = 0; keep(); h.laser = h.punch = 0; snd.change(false); say('Good morning!',2.4); city.mend(h.x,h.z); const [x,z] = [nearStreet(h.x),nearStreet(h.z)]; h.fx = h.x; h.fz = h.z; if(Math.abs(h.x-x)<Math.abs(h.z-z)){ h.tx = x+3.3*(Math.cos(h.a)<0 ? 1 : -1); h.tz = clamp(h.z,-HALF,HALF); h.ta = Math.cos(h.a)<0 ? Math.PI : 0; } else { h.tz = z+3.3*(Math.sin(h.a)>=0 ? 1 : -1); h.tx = clamp(h.x,-HALF,HALF); h.ta = Math.sin(h.a)>=0 ? Math.PI/2 : -Math.PI/2; } if(h.ta===0) h.tx = x-3.3; if(h.ta===Math.PI) h.tx = x+3.3; }
  gauge(); document.body.classList.add('changing'); document.body.classList.toggle('night',mode==='dusk'); hints();
}
function settle(){ document.body.classList.remove('changing'); clock = 0;
  if(mode==='dusk') mode = 'night'; else { mode = 'day'; charged = 0; h.power = 0; city.startTraffic(); city.tidy(); batts.forEach(placeBattery); say('Go, car, go!',1.2); } gauge(); }

// ---------- Fingers and keys ----------
let stick = null; const keys = {}, S = $('stick');
$('gl').addEventListener('pointerdown',e => { snd.wake(); if(stick) return; stick = {id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY}; try{ $('gl').setPointerCapture(e.pointerId); }catch(q){} drawStick(); });
addEventListener('pointermove',e => { if(stick?.id!==e.pointerId) return; stick.x = e.clientX; stick.y = e.clientY; const dx = stick.x-stick.ox, dy = stick.y-stick.oy, d = Math.hypot(dx,dy); if(d>70){ stick.ox += dx*(1-70/d); stick.oy += dy*(1-70/d); } if(d>14) moved = true; drawStick(); });
for(const k of ['pointerup','pointercancel']) addEventListener(k,e => { if(stick?.id===e.pointerId){ stick = null; drawStick(); } });
function drawStick(){ hints(); if(!stick){ if(moved) S.style.display = 'none'; return; } S.classList.remove('hint'); S.style.display = 'block'; S.style.transform = `translate(${stick.ox}px,${stick.oy}px)`; const dx = stick.x-stick.ox, dy = stick.y-stick.oy, k = Math.min(1,42/(Math.hypot(dx,dy)||1)); S.firstElementChild.style.transform = `translate(${dx*k}px,${dy*k}px)`; }
function hints(){ if(moved || stick) return; S.style.display = ''; S.classList.add('hint'); S.firstElementChild.style.transform = ''; S.style.transform = `translate(${innerWidth*.22}px,${innerHeight*.72}px)`; }
const held = {}; for(const id of ['zoom','honk','smash','laser','jump']){ const b = $(id); b.addEventListener('pointerdown',e => { e.preventDefault(); snd.wake(); held[id] = true; b.classList.add('on'); act(id); try{ b.setPointerCapture(e.pointerId); }catch(q){} }); for(const k of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(k,() => { held[id] = false; b.classList.remove('on'); }); b.addEventListener('click',e => { if(!e.detail) act(id); }); }
const KEY = {Space:['zoom','smash'],KeyH:['honk','laser'],KeyJ:['zoom','jump']}; addEventListener('keydown',e => { if(e.repeat) return; keys[e.code] = true; snd.wake(); const k = KEY[e.code]; if(k && e.target===document.body){ e.preventDefault(); act(k[mode==='night' ? 1 : 0]); } }); addEventListener('keyup',e => { keys[e.code] = false; }); addEventListener('blur',() => { for(const k in keys) keys[k] = false; for(const k in held) held[k] = false; stick = null; drawStick(); });
document.addEventListener('gesturestart',e => e.preventDefault()); document.addEventListener('contextmenu',e => e.preventDefault()); document.addEventListener('touchmove',e => e.preventDefault(),{passive:false});
$('clock').onclick = () => { snd.wake(); if((mode==='day' && !city.isMending()) || mode==='night') change(); };
const setPaint = () => { hero.color(PAINTS[paintAt]); $('paintdab').setAttribute('fill',PAINTS[paintAt]); };
$('paint').onclick = () => { snd.wake(); paintAt = (paintAt+1)%PAINTS.length; setPaint(); store('robocar1',paintAt); snd.pop(); const s = size(); for(let i=0;i<16;i++) city.puff(h.x+rnd(-1,1)*s,h.y+rnd(.5,2)*s,h.z+rnd(-1,1)*s,rnd(-4,4),rnd(1,5),rnd(-4,4),rnd(.6,1.4),PAINTS[paintAt],.7); };
$('snd').onclick = () => { snd.wake(); soundOn = !soundOn; $('snd').setAttribute('aria-pressed',soundOn); snd.mute(soundOn); };
document.addEventListener('visibilitychange',() => { if(document.hidden){ keep(); snd.sleep(); } else if(touched) snd.wake(); }); addEventListener('pointerdown',() => { touched = true; },{once:true});

const size = () => lerp(CAR,BOT*(1+h.power*GIANT+sizeOf(level)+(h.big>0 ? Math.sin(h.big*Math.PI)*.16 : 0)),h.t*h.t*(3-2*h.t));
function act(id){
  if(mode==='day'){ if(id==='zoom' && h.boost<=0){ h.boost = BOOST_T; snd.zoom(); } if(id==='honk'){ snd.honk(); for(const t of city.traffic) if(Math.hypot(t.x-h.x,t.z-h.z)<22) t.wait = 5; } }
  if(mode==='night'){ if(id==='smash' && h.punch<=0 && h.laser<=0){ h.punch = .001; h.side = -h.side; h.hit = false; aimAt(); snd.swing(); if(level>=3) fireRockets(); } if(id==='jump' && !h.air){ h.vy = 21+h.power*4+(level>=5 ? 7 : 0); h.glide = level>=5 ? 1.4 : 0; h.air = true; h.crouch = 0; snd.swing(); tone2(); } if(id==='laser' && h.laser<=0 && h.cool<=0){ h.laser = 1.5; h.zap = 0; aimAt(75); } }
}
function aimAt(far = 0){ // a punch or a laser turns toward the nearest villain in front, or else the nearest building
  const s = size(); let best = 9*s; h.goal = null; h.prey = villains.nearest(Math.max(far,level>=16 ? 45 : 11*s),1.5); if(h.prey){ h.goal = Math.atan2(h.prey.x-h.x,h.prey.z-h.z); h.gap = Math.hypot(h.prey.x-h.x,h.prey.z-h.z)-h.prey.r; if(h.gap>14*s) h.gap = 0; return; }
  for(const b of city.buildings){ if(!b.left) continue; const dx = clamp(h.x,b.x0+1,b.x1-1)-h.x, dz = clamp(h.z,b.z0+1,b.z1-1)-h.z, d = Math.hypot(dx,dz); if(d<best && d>1 && Math.abs(wrap(Math.atan2(dx,dz)-h.a))<1.25){ best = d; h.goal = Math.atan2(dx,dz); } } h.gap = h.goal===null ? 0 : best; }
const tone2 = () => snd.tone(0,.3,120,420,.22,'square');

// ---------- One step of the game ----------
function aim(){ // what the finger asks for: -1..1 sideways and forward
  let x = 0, y = 0; if(stick){ const dx = stick.x-stick.ox, dy = stick.y-stick.oy, d = Math.hypot(dx,dy); if(d>12){ const m = clamp(d/52,.4,1); x = dx/d*m; y = -dy/d*m; } }
  const kx = (keys.ArrowRight||keys.KeyD ? 1 : 0)-(keys.ArrowLeft||keys.KeyA ? 1 : 0), ky = (keys.ArrowUp||keys.KeyW ? 1 : 0)-(keys.ArrowDown||keys.KeyS ? 1 : 0); if(kx||ky){ const d = Math.hypot(kx,ky); x = kx/d; y = ky/d; if(!moved){ moved = true; drawStick(); } } return [x,y,Math.hypot(x,y)]; }
function driveCar(dt){
  const [x,y,m] = aim(), back = y<-.35 && Math.abs(x)<-y*1.3; let want = 0; h.boost -= dt;
  if(m>0){ if(back){ want = -9*m; h.a += x*1.5*dt*clamp(-h.v/5,0,1); h.steer += (x*.5-h.steer)*Math.min(1,dt*8); }
    else { let to = h.yaw-Math.atan2(x,y); // the way the finger points, as seen on the screen
      if(Math.abs(x)<.34*m){ const q = Math.round(to/(Math.PI/2))*Math.PI/2; if(Math.abs(wrap(to-q))<.5) to += wrap(q-to)*.8; } // small wobbles still drive straight along the street
      const d = wrap(to-h.a); h.a += clamp(d*4.5,-2.7,2.7)*dt*clamp(.35+Math.abs(h.v)/8,0,1); h.steer += (clamp(d*1.4,-.55,.55)-h.steer)*Math.min(1,dt*9); want = SPEED*m*(1-Math.min(.45,Math.abs(d)*.3)); } }
  else h.steer *= 1-Math.min(1,dt*6);
  if(h.boost>0) want = BOOST; if(!h.air){ const k = want===0 ? 1.5 : Math.sign(want)!==Math.sign(h.v)&&Math.abs(h.v)>1 ? 4.5 : h.boost>0 ? 4 : 1.9; h.v += (want-h.v)*Math.min(1,dt*k); }
  h.x += Math.sin(h.a)*h.v*dt; h.z += Math.cos(h.a)*h.v*dt;
  const going = h.v, hit = city.bump(h,1.9); // after a bump the car turns itself along the wall, toward the nearest street
  if(hit>.2 && going>1 && m>0){ const tx = -h.nz, tz = h.nx, along = Math.sin(h.a)*tx+Math.cos(h.a)*tz, home = (nearStreet(h.x)-h.x)*Math.abs(tx)*tx+(nearStreet(h.z)-h.z)*Math.abs(tz)*tz, q = (Math.abs(along)>.35 ? along : home||1)>0 ? 1 : -1; h.slideTo = Math.atan2(tx*q+h.nx*.25,tz*q+h.nz*.25); h.slide = .7; }
  if(h.slide>0){ h.slide -= dt; const d = wrap(h.slideTo-h.a), q = clamp(d*6,-3.2,3.2)*dt; h.a += q; h.yaw += q; } if(hit>.35 && Math.abs(h.v)>5){ snd.bonk(); shake = Math.min(1,shake+.35); city.sparks(h.x+Math.sin(h.a)*2.6,h.y+.8,h.z+Math.cos(h.a)*2.6,9,'#ffd98a'); h.v *= -.3; h.boost = 0; } else if(hit>0) h.v *= 1-Math.min(1,dt*2*hit);
  edge(dt);
  const g = city.ground(h.x,h.z); if(h.air){ h.vy -= 24*dt; h.y += h.vy*dt; h.tilt += (clamp(-h.vy*.03,-.4,.35)-h.tilt)*Math.min(1,dt*5); if(h.y<=g){ h.y = g; h.air = false; if(h.vy<-5){ snd.thud(); shake = Math.min(1,shake+.4); city.cloud(h.x,h.y+.2,h.z,7,1.3,real ? '#b7aa98' : '#fff1d8',5); } h.vy = 0; } }
  else { const f = 1.6, tilt = -Math.atan2(city.ground(h.x+Math.sin(h.a)*f,h.z+Math.cos(h.a)*f)-city.ground(h.x-Math.sin(h.a)*f,h.z-Math.cos(h.a)*f),f*2), climb = (g-h.y)/dt; if(g<h.y-.4){ h.air = true; h.vy = Math.max(0,h.rise||0)*1.25; if(h.vy>3) snd.swing(); } else { h.rise = lerp(h.rise||0,Math.max(0,climb),Math.min(1,dt*12)); h.y = g>h.y+.3 ? g : lerp(h.y,g,Math.min(1,dt*22)); h.tilt += (clamp(tilt,-.4,.4)-h.tilt)*Math.min(1,dt*10); } }
  h.lean += (clamp(h.steer*h.v*.012,-.14,.14)-h.lean)*Math.min(1,dt*7); if(Math.abs(h.v)>2 || m===0) h.yaw += wrap(h.a-h.yaw)*Math.min(1,dt*(back ? .6 : 2.3));
  if(h.boost>0 && !h.air) for(const s of [-.5,.5]) city.puff(h.x-Math.sin(h.a)*3+Math.cos(h.a)*s,h.y+.6,h.z-Math.cos(h.a)*3-Math.sin(h.a)*s,-Math.sin(h.a)*3,rnd(.5,2),-Math.cos(h.a)*3,rnd(.6,1),Math.random()<.5 ? '#ffb13c' : '#ff6a2a',.3,true); else if(Math.abs(h.v)>9 && Math.abs(h.steer)>.32 && !h.air && Math.random()<dt*24) city.puff(h.x-Math.sin(h.a)*2,h.y+.2,h.z-Math.cos(h.a)*2,0,.8,0,1.1,real ? '#c9c4ba' : '#ffffff',.6);
  batts.forEach((b,i) => { if(b.gone>0) return; if(Math.hypot(b.x-h.x,b.z-h.z)<2.7 && Math.abs(b.y-h.y-1)<2.6){ charged = Math.min(FULL,charged+1); gauge(); bumpGauge(); snd.charge(charged); city.sparks(b.x,b.y,b.z,14,'#8dff9a',8); if(charged===FULL && !b.full){ say('Full power!',1.4); snd.cheer(); } b.gone = 9; } });
}
function edge(dt){ // the end of the city: turn back in, together with the camera, so that nobody gets stuck there
  const m = HALF+6; let out = 0; for(const k of ['x','z']){ if(Math.abs(h[k])>m-3) out = Math.max(out,Math.sign(h[k])*(k==='x' ? Math.sin(h.a) : Math.cos(h.a))*Math.sign(h.v||1)); h[k] = clamp(h[k],-m,m); }
  if(out>-.25 && Math.max(Math.abs(h.x),Math.abs(h.z))>m-3 && h.v>1){ const d = wrap(Math.atan2(-h.x,-h.z)-h.a), q = Math.sign(d||1)*Math.min(Math.abs(d),2.4*dt); h.a += q; h.yaw += q; } }
const step1 = new THREE.Vector3(), eye = new THREE.Vector3(), dir = new THREE.Vector3();
function driveBot(dt){
  const [x,y,m] = aim(), s = size(), speed = WALK*(1+h.power*.3+Math.min(level-1,12)*LEVEL_SPEED)*(level>=15 ? 1.18 : 1), strong = 1+(level-1)*.035; h.big = Math.max(0,(h.big||0)-dt*1.2); h.cool -= dt; let v = 0; h.steer = 0;
  if(m>0 && h.laser<=0){ const to = h.yaw-Math.atan2(x,y), d = wrap(to-h.a); h.a += d*Math.min(1,dt*7); v = speed*m*(Math.abs(d)>1.6 ? .3 : 1); if(y>-.5) h.yaw -= x*1.25*dt; }
  if(h.drag>0){ h.drag -= dt*2.4; v *= 1-Math.min(.6,h.drag); } h.v += (v-h.v)*Math.min(1,dt*7); h.run += (Math.min(1,h.v/speed*1.1)-h.run)*Math.min(1,dt*8); const fx = Math.sin(h.a), fz = Math.cos(h.a); h.x += fx*h.v*dt; h.z += fz*h.v*dt; if(h.kx||h.kz){ h.x += h.kx*dt; h.z += h.kz*dt; const k = 1-Math.min(1,dt*4.5); h.kx *= k; h.kz *= k; } h.ouch = Math.max(0,(h.ouch||0)-dt*1.8); if(h.prey && villains.list.includes(h.prey)) h.goal = Math.atan2(h.prey.x-h.x,h.prey.z-h.z); else h.prey = null; edge(dt);
  if(!h.air){ const was = Math.sin(h.ph); h.ph += h.v*dt/(s*.86); if(h.v>2 && was*Math.sin(h.ph)<=0 && was!==0){ snd.stomp(); shake = Math.min(.8,shake+.12); const w = was>0 ? 1 : -1; city.cloud(h.x+fz*w*s*.5,.3,h.z-fx*w*s*.5,3,1.3,real ? '#a89c8c' : '#fff1d8',3); } h.y += (0-h.y)*Math.min(1,dt*12); h.crouch = Math.max(0,h.crouch-dt*3); }
  else { h.vy -= 34*dt; if(level>=5){ if(held.jump && h.vy<-3 && h.glide>0){ h.glide -= dt; h.vy = -3; } for(const q of [-1,1]) city.puff(h.x-fx*s*1.2+fz*q*s*.9,h.y+s*3.3,h.z-fz*s*1.2-fx*q*s*.9,rnd(-1,1),-14,rnd(-1,1),rnd(.8,1.5),Math.random()<.5 ? '#ffb13c' : '#5af0ff',.3,true); } h.y += h.vy*dt; if(h.y<=0 && h.vy<0){ h.y = h.vy = 0; h.air = false; h.crouch = 1; shake = 1.3; snd.boom(); ring1.t = .001; ring1.r = 9*s; ring1.position.set(h.x,.4,h.z); wreck(2,h.x,2,h.z,5.6*s*strong,15); if(level>=8) callMeteors(); if(level>=17) gadgets.tornado(); if(level>=20) for(let i=0;i<6;i++){ const a = h.a+i*Math.PI/3; waves.push({x:h.x,z:h.z,dx:Math.sin(a),dz:Math.cos(a),a,d:4,r:1.5*s}); } city.cloud(h.x,.5,h.z,24,3,real ? '#a89c8c' : '#fff1d8',15); } }
  if(!h.air){ villains.strike(h.x,h.y+s,h.z,s*1.7,.3*might(),true); const hits = city.smash(h.x+fx*s*.7,s*2.6,h.z+fz*s*.7,s*1.55,h.v*.7+3,fx,fz,3); if(hits) h.drag = Math.min(1.3,(h.drag||0)+hits*.2); } // walking into things wrecks them too
  if((h.punch>0 || h.laser>0) && h.goal!=null) h.a += wrap(h.goal-h.a)*Math.min(1,dt*12);
  if(h.punch>0){ if(h.goal!=null && h.gap>3.2*s && h.punch<.5){ const q = Math.min(16*dt,h.gap-3.2*s); h.gap -= q; h.x += Math.sin(h.a)*q; h.z += Math.cos(h.a)*q; } h.punch += dt/.42; if(h.punch>.48 && !h.hit){ h.hit = true; const px = h.x+fx*s*3.1, pz = h.z+fz*s*3.1, k = wreck(1,px,h.y+s*3.2,pz,s*(level>=2 ? 3 : 2.5)*strong,20+level,fx,fz,26+level*4); if(level>=10) waves.push({x:h.x,z:h.z,dx:Math.sin(h.a),dz:Math.cos(h.a),a:h.a,d:4,r:1.9*s}); hero.fist(h.side,step1); if(level>=16){ const v = h.prey, far = v ? Math.hypot(v.x-h.x,v.z-h.z) : 20; gadgets.fist(step1,v ? Math.atan2(v.x-step1.x,v.z-step1.z) : h.a,v ? villains.middle(v) : step1.y+1,far); } city.sparks(step1.x,step1.y,step1.z,k ? 18 : 5,'#ffe08a',14); if(k){ shake = Math.min(1.2,shake+.5); snd.thud(); } } if(h.punch>=1){ h.punch = 0; if(held.smash) act('smash'); } }
  if(h.laser>0){ h.laser -= dt; const u = 1-h.laser/1.5; h.pitch = lerp(-.3,.13,u); h.sweep = Math.sin(u*Math.PI*2)*(level>=4 ? .7 : .5)*(h.prey ? .3 : 1); if(h.prey){ hero.eyes(eye); h.pitch = Math.atan2(villains.middle(h.prey)-eye.y,Math.hypot(h.prey.x-eye.x,h.prey.z-eye.z))+Math.sin(u*20)*.04; } h.zap -= dt; if(h.zap<=0){ h.zap = .075; snd.laser(); hero.eyes(eye); const a = h.a+h.sweep, c = Math.cos(h.pitch); dir.set(Math.sin(a)*c,Math.sin(h.pitch),Math.cos(a)*c); h.reach = city.firstHit(eye.x,eye.y,eye.z,dir.x,dir.y,dir.z,95); for(const v of villains.list){ const x = v.x-eye.x, y = villains.middle(v)-eye.y, z = v.z-eye.z, d = x*dir.x+y*dir.y+z*dir.z; if(d>1 && d-v.r<h.reach && Math.hypot(x-dir.x*d,(y-dir.y*d)*.7,z-dir.z*d)<v.r*1.1) h.reach = Math.max(1,d-v.r*.7); } step1.copy(eye).addScaledVector(dir,h.reach); if(h.reach<94){ wreck(.2,step1.x+dir.x,step1.y,step1.z+dir.z,level>=4 ? 4.3 : 2.9,13+level,dir.x,dir.z,level>=4 ? 11 : 5); if(level>=13){ villains.freeze(step1.x,step1.y,step1.z,3); for(let i=0;i<3;i++) city.puff(step1.x+rnd(-2,2),step1.y+rnd(-2,2),step1.z+rnd(-2,2),rnd(-3,3),rnd(0,4),rnd(-3,3),rnd(.6,1.6),'#c8f4ff',rnd(.5,.9),true); } city.sparks(step1.x,step1.y,step1.z,8,'#ff8ab0',10); } } if(h.laser<=0) h.cool = .25; }
  h.tilt = h.lean = 0;
}
function step(dt){
  time += dt; shake = Math.max(0,shake-dt*2.4); h.cheer = Math.max(0,h.cheer-dt); if(moved || clock>0 || mode!=='day') clock += dt; let spin = 0;
  if(mode==='day'){ const v0 = h.v; driveCar(dt); spin = (v0+h.v)/2*dt/(.47*CAR); n += (clamp((clock-DAY+9)/9,0,1)*.42-n)*Math.min(1,dt*2); if(clock>=DAY) change(); }
  else if(mode==='night'){ driveBot(dt); n += (1-clamp((clock-NIGHT+6)/6,0,1)*.3-n)*Math.min(1,dt*2); if(clock>=NIGHT+(villains.boss() ? BOSS_EXTRA : 0) && !h.air && h.laser<=0) change(); }
  else { const u = clamp(clock/CHANGE,0,1); if(mode==='dusk'){ h.t = u; n = Math.max(n,lerp(.3,1,u)); h.v *= 1-Math.min(1,dt*4); h.y += (0-h.y)*Math.min(1,dt*5); h.x += Math.sin(h.a)*h.v*dt; h.z += Math.cos(h.a)*h.v*dt; city.bump(h,1.9); h.vy = 0; h.air = false; h.tilt *= 1-Math.min(1,dt*6); h.lean *= 1-Math.min(1,dt*6); }
    else { h.t = 1-u; n = Math.min(n,lerp(.8,0,u)); const e = clamp(u*1.5,0,1), k = e*e*(3-2*e); h.x = lerp(h.fx,h.tx,k); h.z = lerp(h.fz,h.tz,k); h.a += wrap(h.ta-h.a)*Math.min(1,dt*4); h.v = h.run = h.y = 0; } h.yaw += wrap(h.a-h.yaw)*Math.min(1,dt*2.5); h.run *= 1-Math.min(1,dt*6);
    if(Math.random()<dt*36){ const s = size(); city.sparks(h.x+rnd(-1,1)*s,h.y+rnd(.5,3)*s,h.z+rnd(-1,1)*s,2,'#9ff3ff',8); } if(u>=1){ if(mode==='dusk'){ shake = 1; city.cloud(h.x,.4,h.z,16,2.4,real ? '#a89c8c' : '#fff1d8',12); } settle(); } }
  const night = mode==='night'||mode==='dusk'; city.drive(dt,h,night); city.physics(dt); city.mendStep(dt); villains.step(dt,mode==='night',clock); gadgets.step(dt,mode==='night'); bossBar(); pointer(); powers(dt); if(moved) snd.music(dt,night,!!villains.boss()); snd.engine(mode==='day' && moved ? Math.abs(h.v) : -1,h.boost>0);
  batts.forEach((b,i) => { if(b.gone>0 && (b.gone -= dt)<=0) placeBattery(b,i); const s = (b.gone>0 ? 0 : 1)*(1-clamp(h.t*2,0,1)); b.o.visible = s>0; b.o.scale.setScalar(s||.01); b.o.position.set(b.x,b.y+Math.sin(time*2.5+i)*.2,b.z); b.o.rotation.y = time*2+i; });
  const s = size(); hero.group.position.set(h.x,h.y,h.z); hero.group.rotation.y = h.a; hero.group.scale.setScalar(s); hero.pose({dt,t:h.t,ph:h.ph,run:h.run,time,spin,steer:h.steer,tilt:h.tilt,lean:h.lean,punch:h.punch,side:h.side,laser:h.laser,pitch:h.pitch,air:h.air&&mode==='night' ? 1 : 0,crouch:h.crouch,cheer:h.cheer,ouch:h.ouch||0}); hero.group.updateMatrixWorld();
  beams.forEach((b,i) => { b.visible = h.laser>0; if(!b.visible) return; hero.eyes(eye); const a = h.a+(h.sweep||0), c = Math.cos(h.pitch), k = (i ? 1 : -1)*.16*s; b.position.set(eye.x+Math.cos(h.a)*k,eye.y,eye.z-Math.sin(h.a)*k); b.rotation.set(0,0,0); step1.set(Math.sin(a)*c,Math.sin(h.pitch),Math.cos(a)*c).multiplyScalar(10).add(b.position); b.lookAt(step1); const w = s*(level>=4 ? .95 : .5)*rnd(.85,1.15); b.scale.set(w,w,h.reach||30); });
  for(const ring of [ring1,ring2]){ ring.visible = ring.t>0; if(ring.t>0){ ring.t += dt*2.2; const k = 1-(1-ring.t)**2; ring.scale.setScalar(Math.max(.1,k*ring.r)); ring.material.opacity = 1-ring.t; if(ring.t>=1) ring.t = 0; } }
  for(const {m,s:q} of headlights){ m.material.opacity = clamp((n-.25)*2,0,.6)*(1-clamp(h.t*3,0,1)); m.visible = m.material.opacity>0; m.position.set(h.x+Math.sin(h.a)*9+Math.cos(h.a)*q*1.1,h.y+.28,h.z+Math.cos(h.a)*9-Math.sin(h.a)*q*1.1); m.rotation.y = h.a; }
  bulb.intensity = clamp(n*2-1,0,1)*h.t*(real ? 170 : 30); rim.intensity = clamp(n*2-1,0,1)*h.t*(real ? 130 : 75); rim.position.set(h.x-Math.sin(h.yaw)*5*s-Math.cos(h.yaw)*3*s,h.y+s*6.5,h.z-Math.cos(h.yaw)*5*s+Math.sin(h.yaw)*3*s); bulb.position.set(h.x+Math.sin(h.a)*5*s,s*4,h.z+Math.cos(h.a)*5*s); blob.position.set(h.x,Math.max(.24,city.ground(h.x,h.z)+.06),h.z); blob.rotation.y = h.a; blob.scale.set(s*3.6,1,s*lerp(6.8,4,h.t)); blob.material.opacity = .42/(1+Math.max(0,h.y-blob.position.y)*.12);
  const u = mode==='day' ? clock/DAY : mode==='night' ? clock/NIGHT : 0; $('ring').style.strokeDashoffset = 257.6*Math.min(1,u); $('dial').style.transform = `rotate(${n*180}deg)`;
}

// ---------- The camera ----------
const look = new THREE.Vector3(), at = new THREE.Vector3(), eyeAt = new THREE.Vector3(); let camNew = true, orbit = 0, aside = 0; // during the change the camera walks round to the front
function film(dt){
  const s = size(), k = h.t*h.t*(3-2*h.t), tall = cam.aspect<1 ? 1.28 : 1, d = lerp(11.5,10.4*s,k)*tall*(h.boost>0&&mode==='day' ? 1.12 : 1), up = lerp(5.2,6.4*s,k)*tall, e = camNew ? 1 : 1-Math.exp(-dt*9), front = !calm && (mode==='dusk' || mode==='dawn') && clock>.1 && clock<CHANGE*(mode==='dusk' ? 1 : .55); orbit += ((front ? 2.65 : 0)-orbit)*Math.min(1,dt*(front ? 2.6 : 3.4)); const yaw = h.yaw+orbit;
  look.set(h.x-Math.sin(yaw)*d,h.y*.8+up,h.z-Math.cos(yaw)*d); at.set(h.x+Math.sin(yaw)*lerp(5,2.4*s,k),h.y*.9+lerp(1.3,2.9*s,k),h.z+Math.cos(yaw)*lerp(5,2.4*s,k)); { // next to a villain the camera steps aside, so that the robot doesn't stand in front of it
    const v = mode==='night' ? villains.boss()||villains.nearest(26) : null, d = v ? Math.hypot(v.x-h.x,v.z-h.z)||1 : 1, on = v && v.mode!=='leave' && d<60 && Math.abs(wrap(Math.atan2(v.x-h.x,v.z-h.z)-h.yaw))<1.3; aside += ((on ? (v.K.boss ? 1 : .6) : 0)-aside)*Math.min(1,dt*2.2);
    if(aside>.01){ const q = aside*s*Math.min(1.25,.35+cam.aspect*.6), rx = -Math.cos(yaw), rz = Math.sin(yaw); look.x += rx*q*3.6-Math.sin(yaw)*q*2.2; look.z += rz*q*3.6-Math.cos(yaw)*q*2.2; look.y += q*1.6; at.x += rx*q*3.4; at.z += rz*q*3.4; at.y += q*.7; } }
  if(camNew){ cam.position.copy(look); eyeAt.copy(at); camNew = false; } if(orbit>.05){ const a0 = Math.atan2(h.x-cam.position.x,h.z-cam.position.z), a1 = a0+wrap(yaw-a0)*e, r = lerp(Math.hypot(h.x-cam.position.x,h.z-cam.position.z),d,e); look.set(h.x-Math.sin(a1)*r,lerp(cam.position.y,look.y,e),h.z-Math.cos(a1)*r); cam.position.copy(look); } else cam.position.lerp(look,e); eyeAt.lerp(at,1-Math.exp(-dt*14)); cam.lookAt(eyeAt);
  if(!calm && shake>0){ const q = shake*shake*.35*(1+k); cam.position.x += rnd(-q,q); cam.position.y += rnd(-q,q); }
  cam.updateMatrixWorld(); step1.set(h.x,h.y+lerp(1,2.8*s,k),h.z); const far = cam.position.distanceTo(step1); step1.project(cam); const b = gl.getDrawingBufferSize(size2); hole.value.set((step1.x*.5+.5)*b.x,(step1.y*.5+.5)*b.y,b.y*lerp(.24,.4,k),far-lerp(3,1.5*s,k));
  city.light(n,h.x,h.z,lerp(62,95,k),time);
}
const size2 = new THREE.Vector2(), LEVELS = [{px:1.6},{px:1.25},{px:1},{px:.8,plain:true}]; let blur = 0, slow = 0, last = 0, quick = 0; // the picture gets less sharp if the iPad can't keep up
function resize(){ const w = innerWidth, q = innerHeight; if(!w||!q) return; gl.setPixelRatio(Math.min(devicePixelRatio||1,LEVELS[blur].px)); gl.setSize(w,q,false); cam.aspect = w/q; cam.fov = w>=q ? 56 : 66; cam.updateProjectionMatrix(); city.puffMat.uniforms.h.value = gl.getDrawingBufferSize(size2).y/2/Math.tan(cam.fov*Math.PI/360); hints(); }
addEventListener('resize',resize);
const paintFrame = () => gl.render(scene,cam);
function frame(now){
  requestAnimationFrame(frame); if(window.HOLD) return; const ms = now-last; last = now; const dt = Math.min(.05,ms/1000);
  if(dt>.03) step(dt/2), step(dt/2); else step(dt); film(dt); paintFrame();
  slow += ((ms>25 ? 1 : 0)-slow)*.02; if(slow>.6 && ++quick>90 && blur<LEVELS.length-1){ blur++; slow = quick = 0; if(LEVELS[blur].plain){ gl.shadowMap.autoUpdate = false; city.sun.castShadow = false; } resize(); }
}
addEventListener('pagehide',keep);
window.TEST = {h,hole,earn:n => { while(n-->0) earn(); },setXp:n => { xp = n; level = levelOf(n); hero.setLevel(level,true); bar(); },villains,gadgets,city,gl,step,film,paint:paintFrame,change,act,aim,held,cam,set:(o) => { ({mode = mode,clock = clock,n = n,moved = moved,charged = charged} = o); },get:() => ({level,xp,shots:shots.length,mode,clock,n,wrecks,charged}),snap:() => { camNew = true; }}; // for trying things out without a finger
setPaint(); resize(); gauge(); step(.001); film(.016); paintFrame(); document.body.classList.add('ready'); Real.load([],true); requestAnimationFrame(t => { last = t; frame(t); });

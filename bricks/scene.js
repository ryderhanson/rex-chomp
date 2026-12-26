// Draws the bricks. Every pile of bricks is one Build: all bricks of one size are drawn in one go.
import * as THREE from '../adventures/three.js';
import {COLORS,SIZES,LAYER} from './sculpt.js?v=4';
export {THREE};
const real = typeof REAL!=='undefined' && REAL, tmp = new THREE.Object3D(), col = new THREE.Color();

// A brick with cut edges. In the cartoon look the cut is dark, which draws a line around every brick.
function brickShape(w,l){
  const g = .025, x = w/2-g, z = l/2-g, h = LAYER, e = real ? .05 : .085, dark = real ? .8 : .5, P = [], N = [], C = [], I = [];
  const face = (pts,shade) => { const a = new THREE.Vector3(...pts[0]), n = new THREE.Vector3(...pts[1]).sub(a).cross(new THREE.Vector3(...pts[2]).sub(a)).normalize(), o = P.length/3; for(const p of pts){ P.push(...p); N.push(n.x,n.y,n.z); C.push(shade,shade,shade); } for(let i=2;i<pts.length;i++) I.push(o,o+i-1,o+i); };
  const X = x-e, Z = z-e, t = h-e, b = e*.6;
  face([[-X,h,Z],[X,h,Z],[X,h,-Z],[-X,h,-Z]],1);
  for(const [cx,cz,L,D] of [[0,1,X,z],[1,0,Z,x],[0,-1,X,z],[-1,0,Z,x]]){ const q = (s,d,y) => cx ? [cx*d,y,-cx*s] : [cz*s,y,cz*d];
    face([q(-L,D,b),q(L,D,b),q(L,D,t),q(-L,D,t)],1); face([q(-L,D,t),q(L,D,t),q(L,D-e,h),q(-L,D-e,h)],dark); face([q(-L,D-e,0),q(L,D-e,0),q(L,D,b),q(-L,D,b)],dark); }
  for(const [a,c] of [[1,1],[1,-1],[-1,-1],[-1,1]]){ const p = [[a*X,b,c*z],[a*x,b,c*Z],[a*x,t,c*Z],[a*X,t,c*z]]; face(a*c>0 ? p : p.reverse(),dark); const r = [[a*X,t,c*z],[a*x,t,c*Z],[a*X,h,c*Z]]; face(a*c>0 ? r : r.reverse(),dark); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); G.setIndex(I); return G;
}
function studShape(n){
  const r = .3, h = .2, e = .035, P = [], N = [], C = [], I = [], dark = real ? .85 : .62, ring = (R,y,nx,ny,s) => { const o = P.length/3; for(let i=0;i<=n;i++){ const a = i/n*Math.PI*2, c = Math.cos(a), z = Math.sin(a); P.push(c*R,y,z*R); N.push(c*nx,ny,z*nx); C.push(s,s,s); } return o; };
  const join = (a,b) => { for(let i=0;i<n;i++) I.push(a+i,b+i,a+i+1,b+i,b+i+1,a+i+1); };
  join(ring(r,0,1,0,dark),ring(r,h-e,1,0,1)); join(ring(r,h-e,.7,.7,real ? 1 : .8),ring(r-e,h,.7,.7,real ? 1 : .8)); const t = ring(r-e,h,0,1,1), m = P.length/3; P.push(0,h,0); N.push(0,1,0); C.push(1,1,1); for(let i=0;i<n;i++) I.push(t+i,m,t+i+1);
  const G = new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); G.setIndex(I); return G;
}
function lowStud(n){ // there are ten thousand of these on the plate, so they are as plain as possible
  const r = .3, h = .2, P = [], N = [], C = [], I = []; for(let i=0;i<=n;i++){ const a = i/n*Math.PI*2, c = Math.cos(a), z = Math.sin(a); P.push(c*r,0,z*r,c*r,h,z*r,c*r,h,z*r); N.push(c,0,z,c,0,z,0,1,0); C.push(.6,.6,.6,.85,.85,.85,1,1,1); }
  const m = P.length/3; P.push(0,h,0); N.push(0,1,0); C.push(1,1,1); for(let i=0;i<n;i++){ const a = i*3, b = a+3; I.push(a,a+1,b,b,a+1,b+1,a+2,m,b+2); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); G.setIndex(I); return G;
}
const shapes = SIZES.map(([w,l]) => brickShape(w,l)), stud = studShape(real ? 14 : 12), plateStud = lowStud(8);
const steps = new THREE.DataTexture(new Uint8Array([120,120,120,255,205,205,205,255,255,255,255,255]),3,1); steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
export const plastic = real ? new THREE.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:0,envMapIntensity:.75}) : new THREE.MeshToonMaterial({vertexColors:true,gradientMap:steps});

const paints = new Map(); export function paint(c){ if(!paints.has(c)) paints.set(c,real ? new THREE.MeshStandardMaterial({color:c,roughness:.24,envMapIntensity:.75}) : new THREE.MeshToonMaterial({color:c,gradientMap:steps})); return paints.get(c); } // the same plastic in one plain color
const back = x => { const c = 1.7, t = x-1; return 1+(c+1)*t*t*t+c*t*t; };
export class Build{
  constructor(made,opts={}){ // made: what bricks() returned; opts.scale shrinks everything
    this.made = made; this.scale = opts.scale||1; this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body); this.cx = (made.lo[0]+made.hi[0])/2; this.cz = (made.lo[1]+made.hi[1])/2;
    this.w = (made.hi[0]-made.lo[0])*this.scale; this.d = (made.hi[1]-made.lo[1])*this.scale; this.h = made.top*LAYER*this.scale; this.body.scale.setScalar(this.scale);
    this.meshes = []; const n = made.list.length, count = SIZES.map(() => 0); this.order = made.list.map((b,i) => i).sort((a,b) => made.list[a].y-made.list[b].y || made.list[a].x+made.list[a].z*.6-made.list[b].x-made.list[b].z*.6);
    for(const b of made.list) count[b.size]++; const at = SIZES.map(() => 0); this.slot = made.list.map(b => [b.size,at[b.size]++]);
    count.forEach((c,i) => { if(!c) return; const m = this.meshes[i] = new THREE.InstancedMesh(shapes[i],plastic,c); this.ready(m); });
    this.studs = new THREE.InstancedMesh(stud,plastic,Math.max(1,made.studs.length)); this.ready(this.studs); this.of = made.list.map(() => []); made.studs.forEach((s,i) => this.of[s[3]].push(i)); if(!made.studs.length) this.studs.count = 0;
    made.list.forEach((b,i) => { col.setHex(COLORS[b.c]); const [s,k] = this.slot[i]; this.meshes[s].setColorAt(k,col); for(const j of this.of[i]) this.studs.setColorAt(j,col); });
    this.t = 0; this.done = false; this.placed = 0; this.next = 0; this.time = opts.time||0; this.each = n>1 ? this.time/n : 0; for(let i=0;i<n;i++) this.place(i,this.time ? null : 0,0,0); this.changed(); if(!this.time) this.done = true;
  }
  ready(m){ m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.body.add(m); }
  changed(){ for(const m of [...this.meshes,this.studs]) if(m){ m.instanceMatrix.needsUpdate = true; } }
  place(i,up,spin,shift){ // up: how far above its spot (null = not there yet)
    const b = this.made.list[i], [s,k] = this.slot[i], x = b.x-this.cx, z = b.z-this.cz, S = up===null ? 0 : 1; tmp.position.set(x+shift,b.y*LAYER+(up||0),z); tmp.rotation.set(0,(b.turn ? 0 : Math.PI/2)+spin,spin*.4); tmp.scale.setScalar(S); tmp.updateMatrix(); this.meshes[s].setMatrixAt(k,tmp.matrix);
    if(!this.of[i].length) return; const c = Math.cos(spin), q = Math.sin(spin); for(const j of this.of[i]){ const u = this.made.studs[j], dx = u[0]-b.x, dz = u[2]-b.z; tmp.position.set(x+shift+dx*c+dz*q,u[1]*LAYER+(up||0),z-dx*q+dz*c); tmp.rotation.set(0,spin,0); tmp.updateMatrix(); this.studs.setMatrixAt(j,tmp.matrix); }
  }
  step(dt){ // bricks drop in from above, bottom layer first; returns how many landed
    if(this.done) return 0; this.t += dt; const DROP = .42, n = this.order.length; let landed = 0;
    for(let k=this.placed;k<n;k++){ const p = (this.t-k*this.each)/DROP; if(p<=0) break; if(p>=1){ this.place(this.order[k],0,0,0); if(k===this.placed){ this.placed++; landed++; } continue; } const e = 1-back(p); this.place(this.order[k],Math.max(0,1-p*p)*9,e*1.1,e*2); }
    this.changed(); if(this.placed>=n) this.done = true; return landed;
  }
  finish(){ this.t = 1e6; this.step(0); for(const i of this.order) this.place(i,0,0,0); this.placed = this.order.length; this.changed(); this.done = true; }
  smash(){ this.fly = this.made.list.map(b => { const x = b.x-this.cx, z = b.z-this.cz, a = Math.atan2(z,x)+Math.random()-.5, v = 4+Math.random()*11; return {x,y:b.y*LAYER,z,vx:Math.cos(a)*v,vy:7+Math.random()*13+b.y*.3,vz:Math.sin(a)*v,r:0,w:(Math.random()-.5)*12}; }); this.gone = 0; this.studs.count = 0; this.done = true; }
  falling(dt){ this.gone += dt; const end = Math.max(0,1-Math.max(0,this.gone-1.1)/.5); this.fly.forEach((f,i) => { f.vy -= 42*dt; f.x += f.vx*dt; f.y += f.vy*dt; f.z += f.vz*dt; if(f.y<0){ f.y = 0; f.vy *= -.35; f.vx *= .6; f.vz *= .6; f.w *= .5; } f.r += f.w*dt; const [s,k] = this.slot[i]; tmp.position.set(f.x,f.y,f.z); tmp.rotation.set(f.r,f.r*.7+(this.made.list[i].turn ? 0 : 1.57),f.r*.4*(f.y>0 ? 1 : 0)); tmp.scale.setScalar(end); tmp.updateMatrix(); this.meshes[s].setMatrixAt(k,tmp.matrix); }); this.changed(); return end>0; }
  dispose(){ this.group.removeFromParent(); for(const m of [...this.meshes,this.studs]) m?.dispose(); }
}

export const PLATE = 100; // studs along one side of the big plate
export function makeScene(canvas){
  const gl = new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; if(real){ gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34,1,1,600), sun = new THREE.DirectionalLight(real ? 0xfff0dc : 0xffffff,real ? 2.6 : 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .16; scene.add(sun,sun.target);
  scene.add(new THREE.HemisphereLight(real ? 0xdfeaf5 : 0xffffff,real ? 0x6a5540 : 0xbcd4c0,real ? .55 : 1.5));
  if(real){ // a soft room with a window, only seen as shine on the plastic
    const room = new THREE.Scene(), p = new THREE.PMREMGenerator(gl), wall = (c,k,w,h,x,y,z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); room.add(m); };
    room.background = new THREE.Color(0x6f6a64); wall(0xfff4e0,7,9,7,-12,11,8); wall(0xdcebff,3.2,12,6,13,9,4); wall(0xffffff,2.4,14,14,0,18,0); wall(0x8a6a4a,.6,40,40,0,-9,0); scene.environment = p.fromScene(room,.03).texture; scene.environmentIntensity = .62;
  }
  scene.background = new THREE.Color(real ? 0xb9a78f : 0x7fd0f2); scene.fog = new THREE.Fog(scene.background,150,330);
  const plateColor = real ? 0x3f9a46 : 0x5cc24a, base = new THREE.Mesh(new THREE.BoxGeometry(PLATE,1,PLATE),real ? new THREE.MeshStandardMaterial({color:plateColor,roughness:.4}) : new THREE.MeshToonMaterial({color:plateColor,gradientMap:steps})); base.position.y = -.5; base.receiveShadow = true; scene.add(base);
  const dots = new THREE.InstancedMesh(plateStud,plastic,PLATE*PLATE); col.setHex(plateColor); let n = 0; for(let x=0;x<PLATE;x++) for(let z=0;z<PLATE;z++){ tmp.position.set(x-PLATE/2+.5,0,z-PLATE/2+.5); tmp.rotation.set(0,0,0); tmp.scale.setScalar(1); tmp.updateMatrix(); dots.setMatrixAt(n,tmp.matrix); dots.setColorAt(n++,col); } dots.receiveShadow = true; scene.add(dots);
  // what the plate lies on: a wooden table, or a sunny lawn
  const t = document.createElement('canvas'); t.width = t.height = 512; const q = t.getContext('2d'); if(real){ q.fillStyle = '#a5774a'; q.fillRect(0,0,512,512); for(let i=0;i<4;i++){ q.fillStyle = ['#a97b4d','#9d6f43','#b08355','#a27448'][i]; q.fillRect(0,i*128,512,128); for(let k=0;k<70;k++){ q.strokeStyle = `rgba(${k%3 ? '70,40,18' : '220,180,130'},${.05+Math.random()*.09})`; q.lineWidth = .6+Math.random()*1.8; const y = i*128+Math.random()*128, a = Math.random()*5; q.beginPath(); for(let x=0;x<=512;x+=16) q.lineTo(x,Math.min(i*128+127,Math.max(i*128+1,y+Math.sin(x/512*Math.PI*2+a)*3))); q.stroke(); } q.fillStyle = 'rgba(40,20,8,.55)'; q.fillRect(0,i*128,512,2.5); } } else { q.fillStyle = '#ffe9b8'; q.fillRect(0,0,512,512); q.fillStyle = '#ffdf9c'; for(let i=0;i<4;i++) for(let k=0;k<4;k++) if((i+k)&1) q.fillRect(i*128,k*128,128,128); }
  const tx = new THREE.CanvasTexture(t); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(real ? 7 : 6,real ? 7 : 6); tx.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(700,700),real ? new THREE.MeshStandardMaterial({map:tx,roughness:.5,envMapIntensity:.5}) : new THREE.MeshLambertMaterial({map:tx})); floor.rotation.x = -Math.PI/2; floor.position.y = -1; floor.receiveShadow = true; scene.add(floor);
  return {gl,scene,cam,sun,aim(x,z,r){ sun.target.position.set(x,0,z); sun.position.set(x-r*.9,r*2.1+20,z+r*1.15); const s = sun.shadow.camera; s.left = s.bottom = -r*1.35; s.right = s.top = r*1.35; s.near = 1; s.far = r*6+60; s.updateProjectionMatrix(); }};
}
// Small pictures of the things for the cards and the shelf, drawn once each
export class Photos{
  constructor(gl,size=200){ this.gl = gl; this.size = size; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26,1,1,300); const s = new THREE.DirectionalLight(0xffffff,real ? 2.6 : 2.5); s.position.set(-20,40,30); this.scene.add(s,new THREE.HemisphereLight(0xffffff,0xbcd4c0,real ? .9 : 1.5)); this.target = new THREE.WebGLRenderTarget(size,size,{samples:4}); this.target.texture.colorSpace = THREE.SRGBColorSpace; this.buf = new Uint8Array(size*size*4); }
  take(made,env){ const Z = this.size, b = new Build(made), r = Math.hypot(b.w,b.h,b.d)/2, old = this.gl.getRenderTarget(), a = new THREE.Color(), c = document.createElement('canvas'); this.scene.environment = env||null; this.scene.environmentIntensity = .62; this.scene.add(b.group);
    const d = Math.max(9,r*.97)/Math.tan(13*Math.PI/180); this.cam.position.set(d*.5,b.h/2+d*.3,d*.81); this.cam.lookAt(0,b.h/2,0); this.gl.getClearColor(a); const al = this.gl.getClearAlpha(), sh = this.gl.shadowMap.enabled; this.gl.setClearColor(0,0); this.gl.setRenderTarget(this.target); this.gl.clear(); this.gl.render(this.scene,this.cam); this.gl.readRenderTargetPixels(this.target,0,0,Z,Z,this.buf); this.gl.setRenderTarget(old); this.gl.setClearColor(a,al);
    b.dispose(); c.width = c.height = Z; const q = c.getContext('2d'), im = q.createImageData(Z,Z); for(let y=0;y<Z;y++) im.data.set(this.buf.subarray((Z-1-y)*Z*4,(Z-y)*Z*4),y*Z*4);
    q.putImageData(im,0,0); return c; }
}

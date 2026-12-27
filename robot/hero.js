// The hero: one set of parts that is a car by day and a giant robot by night.
// Every part knows two places: where it sits on the car, and which joint of the robot it hangs on. pose() puts it anywhere in between.
import * as THREE from '../adventures/three.js';
export const real = true; // Robo car always looks realistic; false brings back its cartoon look (then in walls, too)
const V = (x,y,z) => new THREE.Vector3(x,y,z), lerp = (a,b,t) => a+(b-a)*t, clamp = (v,a,b) => Math.max(a,Math.min(b,v));
export const PAINTS = ['#ff7a1a','#19b3a6','#e5325a','#7a4fe0','#ffc21a','#3a7df0'];
const steps = new THREE.DataTexture(new Uint8Array([130,130,130,255,205,205,205,255,255,255,255,255]),3,1); steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
export const skin = (o = {}) => real ? new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.25,...o}) : new THREE.MeshToonMaterial({vertexColors:true,gradientMap:steps});
const inkMat = new THREE.MeshBasicMaterial({color:'#2b1a2e',side:THREE.BackSide});

const maskOf = c => c==='paint' ? 1 : c===STEEL ? 2 : c===CREAM ? 3 : 0; // which colors change: the paint, the metal and the stripe
// ---------- Building shapes: boxes and slabs whose edges look rounded ----------
export class Sculpt{
  constructor(){ this.P = []; this.N = []; this.C = []; this.mask = []; this.at = new THREE.Matrix4(); }
  move(x,y,z,rx = 0,ry = 0,rz = 0){ this.at.makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z); return this; }
  // a flat piece; points are [position, normal]. It is turned to face away from the middle of the shape.
  poly(pts,color,mid){
    const a = pts[0][0], n = pts[1][0].clone().sub(a).cross(pts[2][0].clone().sub(a)), c = pts.reduce((s,p) => s.add(p[0]),V(0,0,0)).divideScalar(pts.length).sub(mid); if(n.dot(c)<0) pts = pts.slice().reverse();
    const col = new THREE.Color(color==='paint' ? '#ffffff' : color), nm = new THREE.Matrix3().getNormalMatrix(this.at);
    for(let i=2;i<pts.length;i++) for(const p of [pts[0],pts[i-1],pts[i]]){ const v = p[0].clone().applyMatrix4(this.at), m = p[1].clone().applyMatrix3(nm).normalize(); this.P.push(v.x,v.y,v.z); this.N.push(m.x,m.y,m.z); this.C.push(col.r,col.g,col.b); this.mask.push(maskOf(color)); }
  }
  slab(outline,w,color,e = .06){ // outline: points [z,y] seen from the side, w: how wide it is
    const n = outline.length, cz = outline.reduce((s,p) => s+p[0],0)/n, cy = outline.reduce((s,p) => s+p[1],0)/n, mid = V(0,cy,cz), h = w/2; e = Math.min(e,h*.8);
    const inner = outline.map(([z,y]) => { const dz = cz-z, dy = cy-y, d = Math.hypot(dz,dy)||1, k = Math.min(1.3*e,d*.5)/d; return [z+dz*k,y+dy*k]; }), en = outline.map((p,i) => { const q = outline[(i+1)%n], v = V(0,q[0]-p[0],-(q[1]-p[1])).normalize(); const m = V(0,(p[1]+q[1])/2-cy,(p[0]+q[0])/2-cz); return v.dot(m)<0 ? v.negate() : v; });
    const E = outline.map((p,i) => { const q = outline[(i+1)%n], d = Math.hypot(q[0]-p[0],q[1]-p[1]), k = Math.min(.35,e*.8/d); return [[lerp(p[0],q[0],k),lerp(p[1],q[1],k)],[lerp(q[0],p[0],k),lerp(q[1],p[1],k)]]; });
    for(let i=0;i<n;i++){ const [a,b] = E[i], j = (i+1)%n, c = E[j][0]; this.poly([[V(-h+e,a[1],a[0]),en[i]],[V(h-e,a[1],a[0]),en[i]],[V(h-e,b[1],b[0]),en[i]],[V(-h+e,b[1],b[0]),en[i]]],color,mid); this.poly([[V(-h+e,b[1],b[0]),en[i]],[V(h-e,b[1],b[0]),en[i]],[V(h-e,c[1],c[0]),en[j]],[V(-h+e,c[1],c[0]),en[j]]],color,mid);
      for(const s of [-1,1]){ const X = V(s,0,0), I = V(s*h,inner[i][1],inner[i][0]), J = V(s*h,inner[j][1],inner[j][0]); this.poly([[V(s*(h-e),a[1],a[0]),en[i]],[V(s*(h-e),b[1],b[0]),en[i]],[J,X],[I,X]],color,mid); this.poly([[V(s*(h-e),b[1],b[0]),en[i]],[V(s*(h-e),c[1],c[0]),en[j]],[J,X]],color,mid); } }
    for(const s of [-1,1]) this.poly(inner.map(p => [V(s*h,p[1],p[0]),V(s,0,0)]),color,mid); return this;
  }
  box(w,h,d,color,e = .06){ const y = h/2, z = d/2; return this.slab([[-z,-y],[z,-y],[z,y],[-z,y]],w,color,e); }
  add(geo,color){ const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, col = new THREE.Color(color==='paint' ? '#ffffff' : color), nm = new THREE.Matrix3().getNormalMatrix(this.at), v = V(0,0,0); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(this.at); this.P.push(v.x,v.y,v.z); v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize(); this.N.push(v.x,v.y,v.z); this.C.push(col.r,col.g,col.b); this.mask.push(maskOf(color)); } return this; }
  geometry(){ const g = new THREE.BufferGeometry(); for(const [k,a] of [['position',this.P],['normal',this.N],['color',this.C]]) g.setAttribute(k,new THREE.Float32BufferAttribute(a,3)); g.userData.mask = this.mask; return g; }
}
export function inked(g,w){ // the same shape a little fatter, for the cartoon outline
  const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), key = i => [0,1,2].map(k => Math.round(p.array[i*3+k]*200)).join(); for(let i=0;i<p.count;i++){ const k = key(i), s = sum.get(k)||[0,0,0]; for(let j=0;j<3;j++) s[j] += n.array[i*3+j]; sum.set(k,s); }
  const out = new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const s = sum.get(key(i)), l = Math.hypot(...s)||1; for(let j=0;j<3;j++) out[i*3+j] = p.array[i*3+j]+s[j]/l*w; } const o = new THREE.BufferGeometry(); o.setAttribute('position',new THREE.BufferAttribute(out,3)); return o;
}
export {inkMat};
export function repaint(g,...colors){ const list = colors.map(c => new THREE.Color(c)), a = g.attributes.color; g.userData.mask.forEach((m,i) => { const c = list[m-1]; if(c) a.setXYZ(i,c.r,c.g,c.b); }); a.needsUpdate = true; }

// ---------- The parts ----------
const STEEL = real ? '#aab2ba' : '#c3ccd6', DARK = real ? '#2a2e34' : '#4a4f63', GLASS = real ? '#101a26' : '#3f6fa8', CREAM = '#fff3d6', TIRE = real ? '#15161a' : '#34303f';
const FACE = new THREE.Quaternion().setFromAxisAngle(V(0,1,1).normalize(),Math.PI), BACK = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0)), Q = (x,y,z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)), NONE = Q(0,0,0);
// FACE: what was the top of the car now looks forward, and its nose points up. BACK: the top of the car looks backward.
function wheel(){ const r = .47, S = new Sculpt(); S.move(0,0,0,0,0,Math.PI/2).add(new THREE.CylinderGeometry(r,r,.3,18),TIRE); for(const s of [-1,1]){ S.move(s*.155,0,0,0,0,Math.PI/2).add(new THREE.CylinderGeometry(.29,.29,.03,14),STEEL); for(let i=0;i<5;i++) S.move(s*.18,Math.sin(i*1.257)*.15,Math.cos(i*1.257)*.15,-i*1.257).box(.03,.07,.26,DARK,.01); S.move(s*.185,0,0,0,0,Math.PI/2).add(new THREE.CylinderGeometry(.08,.08,.05,8),'paint'); } return S; }
const flare = (S,s,x,z) => { for(const [dz,y,r] of [[-.5,.12,-.75],[0,.31,0],[.5,.12,.75]]) S.move(s*x,y,z+dz,r).box(.42,.1,dz ? .46 : .74,'paint',.035); }; // the arch over a wheel
function parts(){
  const L = []; // name, sculpt, glow sculpt, car place, joint, robot place, when in the change it moves
  const part = (S,G,car,joint,bot,when,extra) => L.push({S,G,car:{p:V(...car[0]),q:car[1]||NONE,s:V(...(car[2]||[1,1,1]))},joint,bot:{p:V(...bot[0]),q:bot[1]||NONE,s:V(...(bot[2]||[1,1,1]))},when,...extra});
  const lamp = '#fff2c0', red = '#ff3b30', eye = '#5af0ff', S = () => new Sculpt();
  { const h = S().slab([[-.95,-.34],[.98,-.34],[1.06,-.08],[.82,.09],[-.95,.31]],1.56,'paint',.09); h.move(0,.215,-.08,.125).box(.42,.05,1.72,CREAM,.02); h.move(0,-.2,1.0).box(.8,.2,.12,DARK,.03); for(const s of [-1,1]) h.move(s*.46,.21,-.45,.125).box(.24,.05,.36,DARK,.02);
    const g = S(); for(const s of [-1,1]) g.move(s*.56,.0,.93,-.55).box(.32,.17,.14,lamp,.04); part(h,g,[[0,.76,1.5]],'torso',[[0,1.06,.42],FACE,[1.18,1.15,.88]],[.2,.75]); }
  { const c = S().slab([[-1.25,-.3],[1.02,-.3],[.32,.3],[-.72,.33]],1.72,GLASS,.16); c.move(0,.34,-.2,-.02).box(1.42,.09,1.12,'paint',.04); c.move(0,.385,-.2,-.02).box(.4,.04,1.0,CREAM,.015); for(const s of [-1,1]){ c.move(s*.72,.03,.67,-.72).box(.1,.07,.95,'paint',.02); c.move(s*.74,.03,-.98,.85).box(.12,.07,.8,'paint',.02); c.move(s*.83,-.02,-.25).box(.08,.6,.12,'paint',.02); } part(c,null,[[0,1.27,-.2]],'torso',[[0,1.0,-.5],BACK,[.88,1,.72]],[.28,.8]); }
  for(const s of [-1,1]){
    { const f = S().slab([[.98,-.36],[1.02,-.05],[.7,.14],[.2,.26],[-1,.32],[-1,-.36]],.4,'paint',.08); flare(f,s,.24,.1); part(f,null,[[s*.92,.78,1.5]],'arm'+s,[[s*.16,.1,0],Q(-.1,0,s*-.12),[1.45,1.35,.62]],[.1,.55]); }
    { const d = S().box(.16,.62,1.5,'paint',.05); d.move(s*.09,.14,-.45).box(.04,.07,.26,STEEL,.015); d.move(s*.085,-.18,0).box(.03,.09,1.3,CREAM,.01); part(d,null,[[s*1.13,.7,-.08]],'torso',[[s*1.02,1.85,-.78],Q(-1.15,s*.35,s*-.5),[1,1,1.25]],[.0,.45]); }
    { const r = S().slab([[-.88,-.34],[.8,-.34],[.8,.34],[-.55,.38],[-.92,.2]],1.12,'paint',.09); r.move(s*-.0,.4,-.2).box(.7,.05,1.1,DARK,.02); r.move(s*.0,.56,-.68,.12).box(1.14,.07,.36,'paint',.03); r.move(s*.2,.46,-.66).box(.1,.2,.12,DARK,.02); flare(r,s,.62,.1); r.move(0,-.12,-.88).box(.8,.18,.08,DARK,.02);
      const g = S().move(s*.12,.13,-.9).box(.66,.14,.08,red,.03); part(r,g,[[s*.57,.8,-1.72]],'knee'+s,[[0,-.55,.04],FACE,[.74,.82,.86]],[.35,.85]); }
    part(S().box(1.12,.28,.36,DARK,.07),null,[[s*.57,.48,-2.5]],'foot'+s,[[0,.02,.2],NONE,[.82,1.25,3.6]],[.5,.95]);
    { const f = S().box(.36,.36,1.5,'paint',.08); f.move(s*.17,0,0).box(.06,.14,1.1,CREAM,.02); part(f,null,[[s*1.0,.4,0]],'elbow'+s,[[0,-.5,.02],BACK,[1.6,1.6,.78]],[.15,.7]); }
    { const f = S().box(.56,.42,.56,STEEL,.1); for(let i=0;i<4;i++) f.move(-.2+i*.133,-.1,.26).box(.115,.3,.2,STEEL,.04); f.move(-s*.3,-.05,.1,0,0,0).box(.13,.2,.3,DARK,.04); part(f,null,[[s*.5,.55,.3],NONE,[.5,.5,.5]],'elbow'+s,[[0,-1.28,.02],NONE,[1,1,1]],[.45,.9]); }
    { const a = S().box(.42,1.0,.42,STEEL,.09); a.move(0,.32,0,0,0,Math.PI/2).add(new THREE.CylinderGeometry(.27,.27,.56,12),DARK); a.move(0,-.5,0,0,0,Math.PI/2).add(new THREE.CylinderGeometry(.24,.24,.52,12),DARK); part(a,null,[[s*.55,.58,.5],Q(Math.PI/2,0,0),[.5,.6,.5]],'arm'+s,[[0,-.46,0]],[.2,.75]); }
    { const a = S().box(.5,1.06,.54,STEEL,.1); a.move(0,-.55,.04,0,0,Math.PI/2).add(new THREE.CylinderGeometry(.27,.27,.58,12),DARK); a.move(0,.0,.26).box(.3,.6,.08,'paint',.03); part(a,null,[[s*.5,.6,-.6],Q(Math.PI/2,0,0),[.5,.6,.5]],'leg'+s,[[0,-.5,0]],[.3,.8]); }
    part(wheel(),null,[[s*1.25,.47,1.6]],'arm'+s,[[s*.62,.12,0],NONE,[.95,.95,.95]],[.05,.6],{wheel:1});
    part(wheel(),null,[[s*1.25,.47,-1.62]],'knee'+s,[[s*.52,-.35,-.12],NONE,[.8,.8,.8]],[.4,.9],{wheel:1});
  }
  { const b = S().box(2.1,.26,.36,DARK,.08); b.move(0,.02,.17).box(1.1,.12,.06,STEEL,.02); part(b,null,[[0,.47,2.46]],'hips',[[0,-.02,.18],NONE,[.72,1.8,1.5]],[.45,.9]); }
  part(S().box(1.75,.26,4.3,DARK,.08),null,[[0,.42,0]],'torso',[[0,.35,0],BACK,[.56,3.0,.27]],[.3,.8]);
  { const h = S().box(.66,.72,.66,'paint',.12); h.move(0,-.1,.3).box(.46,.42,.2,STEEL,.06); h.move(0,.36,.05).box(.16,.26,.74,CREAM,.05); h.move(0,-.45,0,0,0,0).add(new THREE.CylinderGeometry(.2,.26,.35,10),DARK); for(const s of [-1,1]) h.move(s*.38,.16,-.02,-.22,0,s*-.08).box(.1,.7,.24,STEEL,.04); h.move(0,-.2,.415).box(.26,.04,.03,DARK,.01); h.move(0,.13,.3).box(.54,.2,.14,DARK,.03);
    const g = S(); for(const s of [-1,1]) g.move(s*.14,.12,.385,0,0,s*.2).box(.19,.11,.06,eye,.02); part(h,g,[[0,.7,.6],NONE,[.5,.5,.5]],'head',[[0,.42,.02],NONE,[1.12,1.12,1.12]],[.6,1]); }
  // ---------- What the robot gets at each level. lv: from which level on ----------
  const GOLD = '#ffc933', gear = (lv,S,G,joint,...bot) => part(S,G,[[0,.7,0],NONE,[.05,.05,.05]],joint,bot,[.7,1],{lv}), cone = (r,h) => new THREE.ConeGeometry(r,h,8), rod = (a,b,h) => new THREE.CylinderGeometry(a,b,h,12);
  for(const s of [-1,1]){
    { const f = S().box(.76,.34,.76,DARK,.08), g = S(); g.move(0,.0,0).box(.8,.1,.8,'#ff9a2a',.03); for(const x of [-.2,0,.2]) f.move(x,-.52,.05,Math.PI,0,0).add(cone(.12,.42),STEEL); gear(2,f,g,'elbow'+s,[0,-1.08,.02]); } // power fists
    { const b = S().box(.78,.66,1.15,DARK,.09), g = S(); b.move(0,.2,-.1).box(.6,.36,.9,'paint',.06); for(const x of [-.19,.19]) for(const y of [-.15,.15]) g.move(x,y,.62,Math.PI/2,0,0).add(cone(.13,.3),'#ff3b30'); gear(3,b,g,'torso',[s*1.2,2.5,-.05]); } // rockets
    { const w = S(), g = S(); w.move(s*1.25,.55,0,0,0,s*.55).box(2.7,.62,.14,'paint',.05); w.move(s*1.0,.05,-.02,0,0,s*.25).box(1.9,.42,.12,STEEL,.04); w.move(s*.35,-.35,-.1).add(rod(.24,.34,.75),DARK); g.move(s*1.32,.9,0,0,0,s*.55).box(2.6,.1,.17,'#5af0ff',.03); g.move(s*.35,-.76,-.1).add(rod(.28,.2,.12),'#ffb13c'); gear(5,w,g,'torso',[s*.55,1.35,-1.15],Q(0,s*.25,0)); } // jet wings
    { const c = S(), g = S(); c.move(0,.3,0).add(rod(.07,.12,1.1),STEEL); for(const y of [.1,.35,.6]) c.move(0,y,0).add(rod(.2,.2,.07),DARK); g.move(0,.98,0).add(new THREE.IcosahedronGeometry(.25,2),'#b9a6ff'); gear(6,c,g,'torso',[s*.6,2.35,-.75],Q(-.25,0,s*-.3)); } // lightning
    { const c = S().move(s*.3,.55,0,0,0,s*-.55).add(cone(.13,.95),GOLD); c.move(s*.17,.5,.26,.2,0,s*-.2).add(cone(.09,.6),GOLD); gear(7,c,null,'head',[0,.5,0]); } // golden crown
    { const k = S(), g = S(); k.move(0,0,0).box(.7,.6,.3,GOLD,.08); g.move(0,.05,.32,Math.PI/2,0,0).add(cone(.2,.6),'#ff7a2a'); gear(8,k,g,'knee'+s,[0,-.05,.42]); const p = S(), q = S(); for(const z of [-.3,.3]) q.move(s*.3,.45,z,0,0,s*-.7).add(cone(.17,.75),'#ff7a2a'); p.move(0,.1,0).box(.5,.3,1.1,GOLD,.08); gear(8,p,q,'arm'+s,[s*.25,.28,0]); } // meteors
  }
  { const r = S().move(0,0,0,Math.PI/2,0,0).add(rod(.42,.46,.14),DARK), g = S().move(0,0,.05,Math.PI/2,0,0).add(rod(.32,.32,.14),'#5af0ff'); gear(4,r,g,'torso',[0,1.2,.78]); } // the power core of the mega laser
  { const g = S(), n = 24; for(let i=0;i<n;i++){ const a = i/n*Math.PI*2; g.move(Math.cos(a)*1.75,Math.sin(a)*1.75,0,0,0,a).box(.17,.42,.17,'#'+new THREE.Color().setHSL(i/n,1,.58).getHexString(),.03); } part(S().box(.3,.3,.4,DARK,.05),g,[[0,.7,0],NONE,[.05,.05,.05]],'torso',[[0,1.9,-1.45]],[.7,1],{lv:9,turn:1.1}); } // rainbow ring
  { const b = S(), g = S(); for(let i=0;i<8;i++){ const a = (i+.5)/8*Math.PI*2; b.move(Math.cos(a)*2.5,Math.sin(a)*2.5,0,0,0,a-Math.PI/2).add(cone(.24,1.35),GOLD); g.move(Math.cos(a)*1.95,Math.sin(a)*1.95,0).add(new THREE.IcosahedronGeometry(.17,1),'#fff6c0'); } part(b,g,[[0,.7,0],NONE,[.05,.05,.05]],'torso',[[0,1.9,-1.5]],[.7,1],{lv:10,turn:-.6}); }
  return L;
}

// ---------- The hero ----------
const O = (parent,x,y,z) => { const o = new THREE.Object3D(); o.position.set(x,y,z); if(parent) parent.add(o); return o; };
const ease = t => t*t*(3-2*t), p1 = V(), p2 = V(), s1 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), X = V(1,0,0);
export function makeHero(){
  const group = new THREE.Group(), body = skin({roughness:.28,metalness:.35}), glow = new THREE.MeshBasicMaterial({vertexColors:true}), list = parts(), J = {}, geos = []; group.add(J.body = new THREE.Group());
  J.root = O(null,0,0,0); J.hips = O(J.root,0,2.5,0); J.torso = O(J.hips,0,.1,0); J.head = O(J.torso,0,1.95,.05); for(const s of [-1,1]){ J['arm'+s] = O(J.torso,s*1.28,1.55,0); J['elbow'+s] = O(J['arm'+s],0,-.98,0); J['leg'+s] = O(J.hips,s*.5,-.1,0); J['knee'+s] = O(J['leg'+s],0,-1.05,0); J['foot'+s] = O(J['knee'+s],0,-1.2,0); }
  for(const p of list){ p.o = new THREE.Group(); const g = p.S.geometry(); geos.push(g); const m = new THREE.Mesh(g,body); m.castShadow = true; m.receiveShadow = real; p.o.add(m); if(!real) p.o.add(new THREE.Mesh(inked(g,.035),inkMat)); if(p.G) p.o.add(new THREE.Mesh(p.G.geometry(),glow)); J.body.add(p.o); }
  let roll = 0; const grown = Array(11).fill(0); let level = 1, paint = PAINTS[0];
  // a: t (0 car, 1 robot), v (speed), spin (wheels), steer, lean, ph (steps), run (0..1), punch (-1..1 progress with side), air, laser, time
  function pose(a){
    const r = a.run*ease(clamp(a.t*2-1,0,1)), w = Math.sin(a.ph), idle = Math.sin(a.time*2.2)*.03, up = a.air||0, set = (o,x,y = 0,z = 0) => o.rotation.set(x,y,z);
    J.hips.position.y = 2.5-Math.abs(Math.cos(a.ph))*.16*r+idle-(a.crouch||0)*.7; set(J.hips,.0,w*.12*r,0); set(J.torso,.05+.16*r-(a.crouch||0)*-.3,-w*.3*r,0); set(J.head,-.08-.1*r,w*.14*r,0);
    for(const s of [-1,1]){ const k = s*w; set(J['leg'+s],-k*.62*r-up*.5*(s>0 ? 1 : .3)-(a.crouch||0)*.9,0,s*.05); set(J['knee'+s],Math.max(0,s*Math.cos(a.ph))*.95*r+up*.9+.04+(a.crouch||0)*1.5); set(J['foot'+s],-J['leg'+s].rotation.x-J['knee'+s].rotation.x);
      set(J['arm'+s],k*.7*r+idle-up*.6,0,s*(.16+up*1.2)); set(J['elbow'+s],-.4-.5*r-up*.4); }
    if(a.punch>0){ const s = a.side, k = a.punch<.3 ? -a.punch/.3*.45 : a.punch<.55 ? lerp(-.45,1,(a.punch-.3)/.25) : lerp(1,0,(a.punch-.55)/.45), f = Math.max(0,k); J.torso.rotation.y += -s*k*.75; J['arm'+s].rotation.set(lerp(J['arm'+s].rotation.x,-1.6,f)+Math.max(0,-k)*1.3,0,s*.12); J['elbow'+s].rotation.x = lerp(-1.5-Math.max(0,-k),-.05,f); }
    if(a.laser>0){ J.head.rotation.x = -(a.pitch||0)*.8; for(const s of [-1,1]){ J['arm'+s].rotation.set(.35,0,s*.5); J['elbow'+s].rotation.x = -.9; } }
    if(a.cheer>0) for(const s of [-1,1]){ J['arm'+s].rotation.set(-2.7+Math.sin(a.time*9)*.2,0,s*.3); J['elbow'+s].rotation.x = -.3; }
    J.root.updateMatrixWorld(true); roll += a.spin||0;
    J.body.rotation.set((a.tilt||0)*(1-a.t),0,(a.lean||0)*(1-a.t)); J.body.position.y = Math.sin(clamp(a.t,0,1)*Math.PI)*1.1;
    for(let i=2;i<=10;i++) grown[i] = i<=level ? Math.min(1,grown[i]+(a.dt||0)*1.6) : 0;
    for(const p of list){ if(p.lv){ const on = grown[p.lv]>0 && a.t>p.when[0]; p.o.visible = on; if(!on) continue; } const k = clamp((a.t-p.when[0])/(p.when[1]-p.when[0]),0,1), e = ease(k), c = p.car, b = p.bot;
      if(k>0){ M.compose(b.p,b.q,b.s).premultiply(J[p.joint].matrixWorld).decompose(p2,q2,s1); } else { p2.copy(c.p); q2.copy(c.q); s1.copy(c.s); }
      p.o.position.copy(c.p).lerp(p2,e); p.o.quaternion.copy(c.q).slerp(q2,e); p.o.scale.copy(c.s).lerp(s1,e);
      if(k>0 && k<1){ const u = Math.sin(k*Math.PI); p.o.position.x *= 1+u*.7; p.o.position.y += u*.35; p.o.position.z *= 1+u*.25; p.o.rotateX(u*.9); }
      if(p.lv){ const g = grown[p.lv], u = g-1; p.o.scale.multiplyScalar(1+2.7*u*u*u+1.7*u*u); if(p.turn && k===1) p.o.rotateZ(a.time*p.turn); }
      if(p.wheel && k<1){ if(c.p.z>0){ q1.setFromAxisAngle(V(0,1,0),(a.steer||0)*(1-e)); p.o.quaternion.premultiply(q1); } p.o.rotateX(roll%6.2832); } }
  }
  const METAL = [STEEL,STEEL,STEEL,STEEL,'#8fd8ff','#8fd8ff','#c9b4ff','#ffc933','#ffc933','#ffc933','#ffd75a'], STRIPE = [CREAM,CREAM,CREAM,CREAM,CREAM,'#5af0ff','#5af0ff',CREAM,'#ff7a2a','#ff7ae0','#ffffff'], coat = () => geos.forEach(g => repaint(g,paint,METAL[level],STRIPE[level])), color = c => { paint = c; coat(); }; coat();
  const setLevel = (n,now) => { level = n; if(now) for(let i=2;i<=n;i++) grown[i] = 1; coat(); };
  return {group,pose,color,setLevel,launcher:(s,out) => out.set(s*1.2,2.6,.6).applyMatrix4(J.torso.matrixWorld).applyMatrix4(group.matrixWorld),glow,joints:J,fist:(s,out) => out.setFromMatrixPosition(M2.multiplyMatrices(group.matrixWorld,J['elbow'+s].matrixWorld)),eyes:out => out.set(0,.55,.5).applyMatrix4(J.head.matrixWorld).applyMatrix4(group.matrixWorld)};
}

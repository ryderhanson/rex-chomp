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
  // ---------- Levels 11 to 20. spin turns a part like a wheel, whirl like a merry-go-round, turn like a propeller ----------
  const more = (lv,S,G,joint,bot,extra) => part(S,G,[[0,.7,0],NONE,[.05,.05,.05]],joint,bot,[.7,1],{lv,...extra}), gem = (r,d = 1) => new THREE.IcosahedronGeometry(r,d), ICE = '#bdf1ff', RED = '#b3182a', WHITE = '#f4f6fa';
  for(const s of [-1,1]){
    { const b = S().box(.42,.62,.8,WHITE,.08), g = S().move(s*.2,0,0,0,0,Math.PI/2).add(rod(.24,.24,.12),'#5ab8ff'); more(11,b,g,'hips',[[s*.62,.05,0]]); } // shield makers on the hips
    { const m = S().move(0,.35,0).add(rod(.05,.07,.8),STEEL), g = S().move(0,.82,0).add(gem(.14),'#ff3b30'); m.move(0,.3,.05,-.9,0,0).add(new THREE.ConeGeometry(.32,.22,14,1,true),WHITE); more(12,m,g,'torso',[[s*.95,2.55,-.55],Q(-.1,0,s*-.25)]); } // antennas that talk to the helpers
    { const m = S().box(.5,.3,.7,DARK,.06), g = S(); for(const [x,z,l,q] of [[0,0,1.25,0],[.2,.22,.8,.35],[-.2,-.2,.9,-.35]]) g.move(x,.12+l/2,z,0,0,-q).add(new THREE.ConeGeometry(.17,l,5),ICE); more(13,m,g,'arm'+s,[[s*.5,.45,-.3],Q(-.25,0,s*-.75)]); } // ice crystals
    { const m = S(), n = 14; m.move(0,0,0,0,0,Math.PI/2).add(new THREE.CylinderGeometry(.74,.74,.09,28),'#dfe5ec'); m.move(0,0,0,0,0,Math.PI/2).add(new THREE.CylinderGeometry(.26,.26,.2,14),RED); for(let i=0;i<n;i++){ const a = i/n*Math.PI*2; m.move(0,Math.cos(a)*.8,Math.sin(a)*.8,a+.5,0,0).add(new THREE.ConeGeometry(.13,.3,4),'#dfe5ec'); } more(14,m,null,'elbow'+s,[[s*.62,-.7,.05]],{spin:16}); } // buzz saws
    { const m = S().slab([[-.75,-.35],[.95,-.35],[1.02,-.05],[.35,.42],[-.7,.55]],.98,RED,.1), g = S(); m.move(0,-.02,.2).box(1.02,.12,1.3,GOLD,.03); for(const x of [-.25,.25]){ m.move(x,.05,-.85,Math.PI/2).add(rod(.17,.23,.35),DARK); g.move(x,.05,-1.12,-Math.PI/2).add(cone(.17,.5),'#ff9a2a'); } for(const z of [-.1,.35]) g.move(s*.5,.05,z,0,0,0).box(.05,.22,.14,'#ffb13c',.01); more(15,m,g,'foot'+s,[[0,.05,.15],NONE,[1.05,1.05,1.05]]); } // fire boots
    { const m = S().box(1.12,.86,1.12,GOLD,.16), g = S(); m.move(0,.52,0).box(1.24,.2,1.24,DARK,.05); for(let i=0;i<4;i++) m.move(-.4+i*.267,-.42,.36).box(.24,.4,.5,WHITE,.07); for(const z of [-1,1]) g.move(0,.02,z*.57).box(.5,.16,.04,'#ff9a2a',.01); g.move(s*.57,.02,0).box(.04,.16,.6,'#ff9a2a',.01); more(16,m,g,'elbow'+s,[[0,-1.32,.02]]); } // giant fists
    { // dragon wings: bones with a skin between them
      const m = S(), g = S(), tips = [[1.15,1.75],[3.3,2.5],[3.75,.85],[3.1,-.65],[1.6,-1.25]], root = V(s*.1,.1,0), mid = V(s*1.8,.6,.6); for(let i=1;i<tips.length;i++){ const a = V(s*tips[i-1][0],tips[i-1][1],-.12), b = V(s*tips[i][0],tips[i][1],-.12), n = V(0,0,1), c = a.clone().lerp(b,.5).lerp(root,.17); m.move(0,0,0).poly([[root,n],[a,n],[c,n],[b,n]],i%2 ? RED : '#8f1222',mid); m.poly([[root,n.clone().negate()],[a,n.clone().negate()],[c,n.clone().negate()],[b,n.clone().negate()]],i%2 ? RED : '#8f1222',mid.clone().setZ(-1)); }
      const bone = (a,b,r,k = m,c = GOLD) => { const d = b.clone().sub(a), l = d.length(); k.move(0,0,0); k.at.compose(a.clone().add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)); k.add(new THREE.CylinderGeometry(r*.45,r,l,8),c); }; const elbow = V(s*1.15,1.75,-.1); bone(root,elbow,.15); for(const p of tips.slice(1)) bone(elbow,V(s*p[0],p[1],-.12),.09); m.move(s*1.15,2.05,-.1).add(cone(.12,.6),GOLD); for(const p of tips.slice(1)) g.move(s*p[0],p[1],-.12).add(gem(.12),'#ff9a2a');
      more(18,m,g,'torso',[[s*.45,1.75,-1.2],Q(0,s*.3,0)],{flap:s}); }
    { const m = S(); m.move(s*.12,.3,0,-.5,0,s*-.7).add(cone(.17,.8),RED); m.move(s*.42,.72,-.32,-1.0,0,s*-.25).add(cone(.12,.8),GOLD); more(18,m,null,'head',[[s*.3,.55,-.05]]); }
    { const m = S().slab([[-.75,-.3],[.75,-.3],[.85,.1],[0,.62],[-.85,.1]],.95,WHITE,.12), g = S(); m.move(s*.2,.35,0,0,0,s*-.75).add(cone(.24,1.3),GOLD); m.move(0,-.22,0).box(1.02,.14,1.6,GOLD,.04); for(const z of [-.45,0,.45]) g.move(s*.5,.02,z).add(gem(.13),'#7ff0ff'); more(20,m,g,'arm'+s,[[s*.3,.62,.05],Q(0,0,s*-.2),[1.15,1.1,1.1]]); } // the titan's shoulders
  }
  { const m = S(), g = S(); m.move(0,0,0).add(new THREE.CylinderGeometry(1.12,1.12,.24,28,1,true),DARK); m.move(0,.13,0,Math.PI/2).add(new THREE.TorusGeometry(1.12,.07,8,30),STEEL); m.move(0,-.13,0,Math.PI/2).add(new THREE.TorusGeometry(1.12,.07,8,30),STEEL); for(let i=0;i<14;i++){ const a = i/14*Math.PI*2; m.move(Math.cos(a)*1.3,0,Math.sin(a)*1.3,.5,-a,0).box(.42,.05,.26,WHITE,.01); if(i%2) g.move(Math.cos(a)*1.13,0,Math.sin(a)*1.13).add(gem(.08),'#cfeaff'); } more(17,m,g,'hips',[[0,.28,0]],{whirl:7}); } // the tornado's turbine
  { const m = S(); let y = 0, z = 0, a = -.25; for(let i=0;i<7;i++){ const w = .62-i*.075, l = .6; m.move(0,y-Math.cos(a+.9)*l*.4,z-Math.sin(a+.9)*l*.5,a).box(w,w*.8,l,i%2 ? '#8f1222' : RED,.08); m.move(0,y+w*.35,z-.1,-.5).add(cone(.1,.34),GOLD); y -= .34-i*.075; z -= .5; a += .12; } m.move(0,y+.1,z-.25,-Math.PI/2).add(cone(.28,.7),GOLD); more(18,m,null,'hips',[[0,.05,-.45]],{sway:1}); } // dragon tail
  { const g = S(), m = S().move(0,0,0,Math.PI/2).add(rod(.62,.62,.08),GOLD), sh = new THREE.Shape(); for(let i=0;i<10;i++){ const r = i%2 ? .22 : .55, a = i*Math.PI/5; sh[i ? 'lineTo' : 'moveTo'](Math.sin(a)*r,Math.cos(a)*r); } g.move(0,0,.05).add(new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),'#fff2a0'); more(19,m,g,'torso',[[0,1.2,.92]]); } // a star on the chest
  { const g = S(), m = S().move(0,0,0,Math.PI/2).add(new THREE.TorusGeometry(.62,.06,8,28),GOLD); for(let i=0;i<9;i++){ const a = i/9*Math.PI*2; g.move(Math.cos(a)*.62,.32,Math.sin(a)*.62).add(new THREE.ConeGeometry(.1,i%3 ? .55 : .95,4),i%3 ? '#fff6c0' : '#8ff4ff'); } more(20,m,g,'head',[[0,1.35,0]],{whirl:1.5}); } // crown of light
  return L;
}

// ---------- The hero ----------
const O = (parent,x,y,z) => { const o = new THREE.Object3D(); o.position.set(x,y,z); if(parent) parent.add(o); return o; };
const ease = t => t*t*(3-2*t), p1 = V(), p2 = V(), s1 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), X = V(1,0,0);
export function makeHero(){
  const group = new THREE.Group(), body = skin({roughness:.28,metalness:.35}), glow = new THREE.MeshBasicMaterial({vertexColors:true}), list = parts(), J = {}, geos = []; group.add(J.body = new THREE.Group());
  J.root = O(null,0,0,0); J.hips = O(J.root,0,2.5,0); J.torso = O(J.hips,0,.1,0); J.head = O(J.torso,0,1.95,.05); for(const s of [-1,1]){ J['arm'+s] = O(J.torso,s*1.28,1.55,0); J['elbow'+s] = O(J['arm'+s],0,-.98,0); J['leg'+s] = O(J.hips,s*.5,-.1,0); J['knee'+s] = O(J['leg'+s],0,-1.05,0); J['foot'+s] = O(J['knee'+s],0,-1.2,0); }
  for(const p of list){ p.o = new THREE.Group(); const g = p.S.geometry(); geos.push(g); const m = new THREE.Mesh(g,body); m.castShadow = true; m.receiveShadow = real; p.o.add(m); if(!real) p.o.add(new THREE.Mesh(inked(g,.035),inkMat)); if(p.G) p.o.add(new THREE.Mesh(p.G.geometry(),glow)); J.body.add(p.o); }
  let roll = 0; const grown = Array(21).fill(0); let level = 1, paint = PAINTS[0];
  // a: t (0 car, 1 robot), v (speed), spin (wheels), steer, lean, ph (steps), run (0..1), punch (-1..1 progress with side), air, laser, time
  function pose(a){
    const r = a.run*ease(clamp(a.t*2-1,0,1)), w = Math.sin(a.ph), idle = Math.sin(a.time*2.2)*.03, up = a.air||0, set = (o,x,y = 0,z = 0) => o.rotation.set(x,y,z);
    J.hips.position.y = 2.5-Math.abs(Math.cos(a.ph))*.16*r+idle-(a.crouch||0)*.7; set(J.hips,.0,w*.12*r,0); set(J.torso,.05+.16*r-(a.crouch||0)*-.3,-w*.3*r,0); set(J.head,-.08-.1*r,w*.14*r,0);
    for(const s of [-1,1]){ const k = s*w; set(J['leg'+s],-k*.62*r-up*.5*(s>0 ? 1 : .3)-(a.crouch||0)*.9,0,s*.05); set(J['knee'+s],Math.max(0,s*Math.cos(a.ph))*.95*r+up*.9+.04+(a.crouch||0)*1.5); set(J['foot'+s],-J['leg'+s].rotation.x-J['knee'+s].rotation.x);
      set(J['arm'+s],k*.7*r+idle-up*.6,0,s*(.16+up*1.2)); set(J['elbow'+s],-.4-.5*r-up*.4); }
    if(a.punch>0){ const s = a.side, k = a.punch<.3 ? -a.punch/.3*.45 : a.punch<.55 ? lerp(-.45,1,(a.punch-.3)/.25) : lerp(1,0,(a.punch-.55)/.45), f = Math.max(0,k); J.torso.rotation.y += -s*k*.75; J['arm'+s].rotation.set(lerp(J['arm'+s].rotation.x,-1.6,f)+Math.max(0,-k)*1.3,0,s*.12); J['elbow'+s].rotation.x = lerp(-1.5-Math.max(0,-k),-.05,f); }
    if(a.laser>0){ J.head.rotation.x = -(a.pitch||0)*.8; for(const s of [-1,1]){ J['arm'+s].rotation.set(.35,0,s*.5); J['elbow'+s].rotation.x = -.9; } }
    if(a.ouch>0){ const u = a.ouch*a.ouch; J.torso.rotation.x -= .55*u; J.head.rotation.x -= .4*u; J.head.rotation.z = Math.sin(a.time*22)*.22*u; for(const s of [-1,1]) J['arm'+s].rotation.z = s*(.16+1.1*u); } // knocked back
    if(a.cheer>0) for(const s of [-1,1]){ J['arm'+s].rotation.set(-2.7+Math.sin(a.time*9)*.2,0,s*.3); J['elbow'+s].rotation.x = -.3; }
    J.root.updateMatrixWorld(true); roll += a.spin||0;
    J.body.rotation.set((a.tilt||0)*(1-a.t),0,(a.lean||0)*(1-a.t)); J.body.position.y = Math.sin(clamp(a.t,0,1)*Math.PI)*1.1;
    for(let i=2;i<=20;i++) grown[i] = i<=level ? Math.min(1,grown[i]+(a.dt||0)*1.6) : 0;
    for(const p of list){ if(p.lv){ const on = grown[p.lv]>0 && a.t>p.when[0]; p.o.visible = on; if(!on) continue; } const k = clamp((a.t-p.when[0])/(p.when[1]-p.when[0]),0,1), e = ease(k), c = p.car, b = p.bot;
      if(k>0){ M.compose(b.p,b.q,b.s).premultiply(J[p.joint].matrixWorld).decompose(p2,q2,s1); } else { p2.copy(c.p); q2.copy(c.q); s1.copy(c.s); }
      p.o.position.copy(c.p).lerp(p2,e); p.o.quaternion.copy(c.q).slerp(q2,e); p.o.scale.copy(c.s).lerp(s1,e);
      if(k>0 && k<1){ const u = Math.sin(k*Math.PI); p.o.position.x *= 1+u*.7; p.o.position.y += u*.35; p.o.position.z *= 1+u*.25; p.o.rotateX(u*.9); }
      if(p.lv){ const g = grown[p.lv], u = g-1; p.o.scale.multiplyScalar(1+2.7*u*u*u+1.7*u*u); if(k===1){ if(p.turn) p.o.rotateZ(a.time*p.turn); if(p.spin) p.o.rotateX(a.time*p.spin); if(p.whirl) p.o.rotateY(a.time*p.whirl); if(p.flap) p.o.rotateY(p.flap*(Math.sin(a.time*(a.air ? 11 : 2.4))*(a.air ? .5 : .16))); if(p.sway) p.o.rotateY(Math.sin(a.time*2.1+a.ph*.5)*.3); } }
      if(p.wheel && k<1){ if(c.p.z>0){ q1.setFromAxisAngle(V(0,1,0),(a.steer||0)*(1-e)); p.o.quaternion.premultiply(q1); } p.o.rotateX(roll%6.2832); } }
  }
  const METAL = [STEEL,STEEL,STEEL,STEEL,'#8fd8ff','#8fd8ff','#c9b4ff','#ffc933','#ffc933','#ffc933','#ffd75a','#eaf4ff','#eaf4ff','#a8dcff','#dfe5ec','#ffb45a','#ffc933','#dfe5ec','#ffb13c','#d9c8ff','#fff1c0'], STRIPE = [CREAM,CREAM,CREAM,CREAM,CREAM,'#5af0ff','#5af0ff',CREAM,'#ff7a2a','#ff7ae0','#ffffff','#5ab8ff','#5ab8ff','#bdf1ff','#ff5a4a','#ff7a2a','#ffc933','#cfeaff','#ff3b30','#ffd23c','#ffffff'], coat = () => geos.forEach(g => repaint(g,paint,METAL[level],STRIPE[level])), color = c => { paint = c; coat(); }; coat();
  const setLevel = (n,now) => { level = n; if(now) for(let i=2;i<=n;i++) grown[i] = 1; coat(); };
  return {group,pose,color,setLevel,launcher:(s,out) => out.set(s*1.2,2.6,.6).applyMatrix4(J.torso.matrixWorld).applyMatrix4(group.matrixWorld),glow,joints:J,fist:(s,out) => out.setFromMatrixPosition(M2.multiplyMatrices(group.matrixWorld,J['elbow'+s].matrixWorld)),eyes:out => out.set(0,.55,.5).applyMatrix4(J.head.matrixWorld).applyMatrix4(group.matrixWorld)};
}

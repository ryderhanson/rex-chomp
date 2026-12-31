// The players as the other one sees them: little explorers in raincoats, with a camera around the neck. One has an orange coat, the other a blue one.
import * as T from '../adventures/three.js';
import {weapon} from './monsters.js?v=4';
import {colorOf,W} from './world.js?v=4';
export const COATS = [0xff8a24,0x2f86f0];
export function person(scene,i,real){
  const lam = (c,o) => new T.MeshLambertMaterial({color:c,...o}), hue = new T.Color(COATS[i]); if(real) hue.lerp(new T.Color(0x6f6a62),.25); const coat = lam(hue), trim = lam(hue.clone().lerp(new T.Color(0xffffff),.55)), face = lam(0xffe3c2), dark = lam(0x2b1a2e), boot = lam(0xffd23c), glass = lam(0x8fdcf5,{emissive:0x224455});
  const ball = new T.SphereGeometry(1,20,14), g = new T.Group(), add = (to,m,x,y,z,a,b=a,c=a) => { const o = new T.Mesh(ball,m); o.position.set(x,y,z); o.scale.set(a,b,c); to.add(o); return o; };
  const cone = new T.Mesh(new T.CylinderGeometry(.2,.42,.72,20),coat); cone.position.y = .68; g.add(cone); add(g,trim,0,.34,0,.43,.07,.43);
  const head = new T.Group(); head.position.y = 1.28; g.add(head); add(head,coat,0,0,.03,.4,.4,.39); add(head,coat,0,.33,.14,.13,.2,.13).rotation.x = .7; add(head,face,0,-.02,-.13,.31,.31,.3); for(const s of [-1,1]){ add(head,dark,s*.12,.03,-.41,.042,.06,.03); add(head,lam(0xff9d9d),s*.2,-.09,-.35,.05,.035,.03); } add(head,dark,0,-.12,-.41,.055,.025,.02);
  const box = new T.Mesh(new T.BoxGeometry(.24,.17,.1),dark); box.position.set(0,.74,-.36); g.add(box); add(g,glass,0,.74,-.42,.065,.065,.04);
  const limb = (x,y,m,a,b,c,l) => { const h = new T.Group(); h.position.set(x,y,0); add(h,m,0,-l,0,a,b,c); g.add(h); return h; }, arms = [limb(-.3,.98,coat,.11,.26,.12,.2),limb(.3,.98,coat,.11,.26,.12,.2)], legs = [limb(-.15,.34,boot,.13,.15,.2,.2),limb(.15,.34,boot,.13,.15,.2,.2)]; for(const a of arms) add(a,trim,0,-.44,0,.1);
  const held = new T.Mesh(new T.BoxGeometry(.24,.24,.24),lam(0xffffff)); held.position.set(0,-.52,-.14); arms[1].add(held); const toys = {}; for(const k of ['sword','wand','hammer']){ const w = toys[k] = weapon(k,real); w.position.set(0,-.46,-.06); w.rotation.x = -1.5; arms[1].add(w); } scene.add(g); let t = 0, px = 0, pz = 0, busy = 0;
  return {g,wave(){ busy = .3; },step(dt,p,tool){ const v = Math.min(1,Math.hypot(p.x-px,p.z-pz)/Math.max(dt,.001)/5); px = p.x; pz = p.z; t += dt*(4+v*8); busy = Math.max(0,busy-dt); const s = Math.sin(t)*v;
    g.position.set(p.x,p.y+(v ? Math.abs(Math.cos(t))*.05*v : 0),p.z); g.rotation.y = p.yaw; head.rotation.x = Math.max(-.7,Math.min(.7,p.pitch)); legs[0].rotation.x = s*.9; legs[1].rotation.x = -s*.9; arms[0].rotation.x = p.fly ? .3 : -s*.8; arms[1].rotation.x = .75+s*.2+Math.sin(busy/.3*Math.PI)*1.1; arms[0].rotation.z = p.fly ? -1.2-Math.sin(t)*.3 : -.15;
    g.rotation.order = 'YXZ'; g.rotation.x = 0; if(p.sleep){ const i = p.sleep.i; g.position.set(i%W+.5,(i/W/W|0)+.6,((i/W|0)%W)+1.3); g.rotation.set(Math.PI/2,Math.PI,0); head.rotation.x = 0; for(const l of [...arms,...legs]) l.rotation.x = 0; }
    for(const k in toys) toys[k].visible = !p.sleep && tool===k; held.visible = !p.sleep && typeof tool==='number'; if(held.visible){ const c = colorOf(tool,real); held.material.color.setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace); } }};
}

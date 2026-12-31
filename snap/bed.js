// Beds, and the day and night around them. A bed is one block in the world (K.bed) that is drawn as a round little cloud with a striped
// blanket and a moon for a pillow. The pillow is always on the -z side.
import * as T from '../adventures/three.js';
import {W,H,K,cells} from './world.js?v=4';
export const CLOCK = {day:300,night:130,sleep:7,wake:.05,start:.12};  // seconds a day, a night and a sleep take; when people wake up; when a new world starts
const DUSK = .7;                                                       // the clock runs from 0 (sunrise) to 1; from here on it is night
const mix = (a,b,t) => a+(b-a)*t, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
export const pace = c => c<DUSK ? DUSK/CLOCK.day : (1-DUSK)/CLOCK.night, ahead = (from,to) => ((to-from)%1+1)%1;
export function light(c){ const a = c<DUSK ? Math.PI*c/DUSK : Math.PI*(1+(c-DUSK)/(1-DUSK)), up = Math.sin(a); return {up,sun:new T.Vector3(Math.cos(a)*.8+.35,up*.9,-.45-.3*Math.abs(up)).normalize(),day:soft(-.25,.25,up),glow:Math.exp(-((up*4)**2))}; }

export function bedMaker(scene,real){
  const lam = (c,o) => new T.MeshLambertMaterial({color:c,...o}), puff = lam(real ? 0xe9e6ee : 0xffffff), quilt = lam(real ? 0x5c6fa8 : 0x6f7bf0), stripe = lam(real ? 0xd9c79a : 0xffd97a), moon = lam(real ? 0xefe2b0 : 0xffe98f,{emissive:0x6a5520}), ball = new T.SphereGeometry(1,16,10);
  const shape = new T.Shape(); shape.absarc(0,0,.34,.6,5.683,false); shape.absarc(.2,0,.22,5.1,1.18,true); const moonG = new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:16});
  const beds = new Map(); let count = 0;
  function make(){ const g = new T.Group(), add = (m,x,y,z,a,b,c) => { const o = new T.Mesh(ball,m); o.position.set(x,y,z); o.scale.set(a,b,c); g.add(o); return o; };
    for(let i=0;i<10;i++){ const a = i*.6283; add(puff,Math.cos(a)*.62,.26,Math.sin(a)*.78,.3,.27,.3); } add(puff,0,.3,0,.7,.28,.86); add(quilt,0,.36,.3,.66,.3,.66); for(const z of [.02,.36,.68]) add(stripe,0,.385,z,.6*Math.cos((z-.3)*1.2),.292,.07);
    const m = new T.Mesh(moonG,moon); m.position.set(-.04,.5,-.62); m.rotation.set(-1.25,0,Math.PI/2); g.add(m); return g; }
  const on = i => { if(beds.has(i)) return; const g = make(); g.position.set(i%W+.5,(i/W/W|0),(i/W|0)%W+.5); g.scale.setScalar(.01); g.userData.t = 0; scene.add(g); beds.set(i,g); }, off = i => { const g = beds.get(i); if(g){ scene.remove(g); beds.delete(i); } };
  return {beds,set(i,v){ v===K.bed ? on(i) : off(i); },all(){ for(const i of [...beds.keys()]) if(cells[i]!==K.bed) off(i); for(let i=cells.indexOf(K.bed);i>=0;i=cells.indexOf(K.bed,i+1)) on(i); },
    step(dt){ for(const g of beds.values()) if(g.userData.t<1){ const t = g.userData.t = Math.min(1,g.userData.t+dt*3); g.scale.setScalar(t<1 ? Math.max(.01,1+Math.sin(t*9)*(1-t)*.35-(1-t)**3) : 1); } }};
}

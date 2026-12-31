// The Pips: round bouncy creatures that live on the big island. They come over, giggle when tapped, and dance around anything new.
import * as T from '../adventures/three.js';
import {ground,get,W} from './world.js?v=3';
import {play} from './sound.js?v=3';
const HUES = [0xff7f6b,0x8f7bf0,0xffc93c,0x3fc3b8,0xff8fc6];
export function friends(scene,real){
  const ball = new T.SphereGeometry(1,20,14), dark = new T.MeshLambertMaterial({color:0x2b1a2e}), white = new T.MeshLambertMaterial({color:0xffffff,emissive:0x555555}), glow = new T.MeshBasicMaterial({color:0xfff3a0}), all = [];
  HUES.forEach((hue,i) => {
    const c = new T.Color(hue); if(real) c.lerp(new T.Color(0x8d8478),.35); const skin = new T.MeshLambertMaterial({color:c}), pale = new T.MeshLambertMaterial({color:c.clone().lerp(new T.Color(0xffffff),.6)}), g = new T.Group(), body = new T.Group();
    const add = (m,x,y,z,a,b=a,d=a) => { const o = new T.Mesh(ball,m); o.position.set(x,y,z); o.scale.set(a,b,d); body.add(o); return o; };
    add(skin,0,.62,0,.62,.58,.58); add(pale,0,.52,.2,.44,.4,.44); for(const s of [-1,1]){ add(white,s*.22,.8,.44,.17,.19,.12); add(dark,s*.2,.8,.54,.09,.12,.05); add(skin,s*.28,.08,.1,.2,.1,.28); add(skin,s*.6,.55,.08,.13,.22,.13).rotation.z = s*.7; } add(dark,0,.58,.62,.09,.05,.04);
    const curl = new T.Mesh(new T.TorusGeometry(.2,.045,8,16,4.2),skin); curl.position.set(0,1.32,0); curl.rotation.set(0,Math.PI/2,-.5); body.add(curl); add(glow,0,1.42,.2,.11);
    g.add(body); scene.add(g); const a = i*1.26, x = 64+Math.cos(a)*7, z = 60+Math.sin(a)*6; all.push({g,body,x,z,y:ground(Math.floor(x),Math.floor(z))+1,face:0,hop:Math.random(),vy:0,tx:x,tz:z,wait:Math.random()*3,joy:0});
  });
  let party = null;
  return {all,party(x,z,r){ party = {x,z,r,t:9}; },
    tapped(ray){ let best = null; for(const f of all){ const c = new T.Vector3(f.x,f.y+.65,f.z), d = ray.distanceToPoint(c), far = c.distanceTo(ray.origin); if(d<.85 && far<22 && (!best || far<best.far)) best = {f,far}; } return best; },
    cheer(f){ f.joy = 1.6; play('giggle'); },
    follow(list){ all.forEach((f,i) => { if(list[i]) f.net = list[i]; }); }, // two screens: the other device moves them
    step(dt,folks,led,night){ if(led){ all.forEach(f => { const n = f.net, k = Math.min(1,dt*10); f.joy = Math.max(0,f.joy-dt); if(n){ f.x += (n[0]-f.x)*k; f.y += (n[1]-f.y)*k; f.z += (n[2]-f.z)*k; f.face += Math.atan2(Math.sin(n[3]-f.face),Math.cos(n[3]-f.face))*k; f.up = (f.up||0)+(n[4]-(f.up||0))*Math.min(1,dt*18); } f.g.position.set(f.x,f.y+(f.up||0),f.z); f.g.rotation.y = f.face+f.joy*7.8; f.flat = (f.flat||0)+((night && !f.joy ? .22 : 0)-(f.flat||0))*Math.min(1,dt*3); f.body.scale.set(1+f.flat*.5,1-f.flat,1+f.flat*.5); }); return; }
      if(party && (party.t-=dt)<0) party = null;
      all.forEach((f,i) => { const me = folks.reduce((a,b) => Math.hypot(b.x-f.x,b.z-f.z)<Math.hypot(a.x-f.x,a.z-f.z) ? b : a);
        f.joy = Math.max(0,f.joy-dt); if((f.wait-=dt)<0){ f.wait = 2+Math.random()*4; if(party){ const a = i*1.2566+party.t*.6; f.tx = party.x+Math.cos(a)*party.r; f.tz = party.z+Math.sin(a)*party.r; f.wait = .7; } else { const near = Math.random()<.45 && Math.hypot(me.x-f.x,me.z-f.z)<30, a = Math.random()*6.28, r = near ? 3.5+Math.random()*3 : 2+Math.random()*6; f.tx = (near ? me.x : f.x)+Math.cos(a)*r; f.tz = (near ? me.z : f.z)+Math.sin(a)*r; } }
        const nap = night && !party && !f.joy; if(nap){ f.tx = f.x; f.tz = f.z; } const dx = f.tx-f.x, dz = f.tz-f.z, L = Math.hypot(dx,dz), go = L>.4 && !f.joy; if(go){ const s = Math.min(L,2.6*dt), x = f.x+dx/L*s, z = f.z+dz/L*s, y = top(x,z,f.y+2.2); if(y>0 && y-f.y<1.6 && f.y-y<4){ f.x = x; f.z = z; } else f.tx = f.x,f.tz = f.z; f.face = turn(f.face,Math.atan2(dx,dz),dt*7); } else f.face = turn(f.face,Math.atan2(me.x-f.x,me.z-f.z),dt*3);
        const y = top(f.x,f.z,f.y+2.2); f.y += (Math.max(1,y)-f.y)*Math.min(1,dt*12); f.hop = (f.hop+dt*(go||f.joy||party ? 2.4 : .7))%1; const up = go||f.joy||party ? Math.abs(Math.sin(f.hop*Math.PI))*(f.joy ? .9 : .45) : 0, sq = up ? 1+Math.sin(f.hop*Math.PI*2)*.08 : 1+Math.sin(f.hop*6.283)*.025;
        f.up = up; f.g.position.set(f.x,f.y+up,f.z); f.g.rotation.y = f.face+(f.joy ? f.joy*7.8 : 0); f.flat = (f.flat||0)+((nap ? .22 : 0)-(f.flat||0))*Math.min(1,dt*3); f.body.scale.set(2-sq+f.flat*.5,sq-f.flat,2-sq+f.flat*.5);
      }); }};
  function top(x,z,from){ x = Math.floor(x); z = Math.floor(z); if(x<0||z<0||x>=W||z>=W) return -1; let y = Math.min(62,Math.floor(from)); while(y>0 && get(x,y,z)) y++; return ground(x,z,Math.min(63,y))+1; }
  function turn(a,b,s){ const d = Math.atan2(Math.sin(b-a),Math.cos(b-a)); return a+Math.max(-s,Math.min(s,d)); }
}

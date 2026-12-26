// The little brick man who walks around on the plate, climbs what was built, and rides it.
import {THREE,paint} from './scene.js?v=4';
import {LAYER,covers,cell} from './sculpt.js?v=4';

// ---------- Things to tweak (one unit is one stud) ----------
const SPEED = 13, JUMP = 20, PULL = 46, STEP = LAYER+.05; // walking, jumping, falling, and how high a step he takes without jumping
const TALL = 4.3, WIDE = .72;                             // his height, and half his width

function figure(){
  const g = new THREE.Group(), mesh = (geo,c,x,y,z,to=g) => { const m = new THREE.Mesh(geo,paint(c)); m.position.set(x,y,z); m.castShadow = false; m.receiveShadow = true; to.add(m); return m; }, box = (w,h,d) => new THREE.BoxGeometry(w,h,d), rod = (a,b,h,n=18) => new THREE.CylinderGeometry(a,b,h,n);
  const limb = (x,y) => { const p = new THREE.Group(); p.position.set(x,y,0); g.add(p); return p; }, legs = [-1,1].map(s => { const p = limb(s*.42,1.6); mesh(box(.78,1.5,.8),0x1f6fd6,0,-.7,0,p); mesh(box(.8,.42,1.15),0x1c3f8f,0,-1.39,.16,p); return p; });
  mesh(box(1.66,.3,.86),0x1c3f8f,0,1.7,0); const chest = rod(.86,1.14,1.35,4); chest.rotateY(Math.PI/4); chest.scale(1,1,.62); mesh(chest,0xd8231f,0,2.5,0); mesh(box(.34,.34,.06),0xffcf1f,.3,2.75,.45);
  const arms = [-1,1].map(s => { const p = limb(s*.86,3); p.rotation.z = s*.2; mesh(rod(.23,.21,1.05,10),0xd8231f,0,-.42,0,p); mesh(new THREE.SphereGeometry(.25,12,8),0xffcf1f,0,-1.02,.04,p); return p; });
  const head = limb(0,3.15); mesh(rod(.27,.27,.16),0xffcf1f,0,.06,0,head); mesh(rod(.55,.55,.78,22),0xffcf1f,0,.5,0,head); mesh(rod(.6,.6,.3,22),0x1fa24a,0,.96,0,head); mesh(rod(.3,.3,.18),0x1fa24a,0,1.2,0,head); mesh(box(.95,.1,.62),0x1fa24a,0,.86,.56,head); // a green cap
  for(const s of [-1,1]) mesh(new THREE.SphereGeometry(.085,10,8),0x25262b,s*.2,.6,.52,head); const smile = new THREE.TorusGeometry(.2,.035,6,14,Math.PI*.8); smile.rotateZ(Math.PI*1.1); mesh(smile,0x25262b,0,.46,.53,head);
  return {g,legs,arms,head};
}

export function makeMan(scene,world,half,noise){ // world: the list of builds; half: half the plate; noise(what) makes a sound
  const f = figure(), m = {x:0,y:0,z:0,vy:0,a:0,on:null,ride:null,ground:false,jumps:0,pace:0,phase:0,air:0,out:false}, dot = new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}));
  dot.rotation.x = -Math.PI/2; f.g.visible = dot.visible = false; scene.add(f.g,dot);

  // Which studs are filled, for every build
  const grids = new WeakMap(); // for each stud the number of its brick
  function grid(made){ let s = grids.get(made); if(!s){ s = new Map(); made.list.forEach((b,i) => { for(const [x,z] of covers(b)) s.set(cell(x,b.y,z),i); }); grids.set(made,s); } return s; }
  const firm = o => !o.leaving && o.build.done && !o.move;
  function hit(x,y,z,r=WIDE,tall=TALL){ // the build that is in the way there, if any
    for(const o of world){ if(!firm(o)) continue; const b = o.build; if(Math.abs(x-o.x)>=b.w/2+r || Math.abs(z-o.z)>=b.d/2+r || y>=b.h) continue; const s = grid(b.made), X = x-o.x+b.cx, Z = z-o.z+b.cz, top = Math.ceil((y+tall)/LAYER-1e-4);
      for(let j=Math.max(0,Math.floor(y/LAYER+1e-4));j<top;j++) for(let i=Math.floor(X-r+1e-4);i<X+r-1e-4;i++) for(let l=Math.floor(Z-r+1e-4);l<Z+r-1e-4;l++) if(s.has(cell(i,j,l))) return o; }
    return null;
  }
  const brick = (x,j,z) => { for(const o of world){ if(!firm(o)) continue; const b = o.build, i = grid(b.made).get(cell(Math.floor(x-o.x+b.cx),j,Math.floor(z-o.z+b.cz))); if(i!==undefined) return {o,i}; } return null; }; // which brick is there: j counts layers
  const below = () => { let y = m.y; while(y>0 && !hit(m.x,y-.3,m.z,WIDE*.9,.3)) y -= .3; return Math.max(0,y); };
  function lift(o){ // something was just finished where he stands: he ends up on top of it
    if(m.ride || Math.abs(m.x-o.x)>=o.build.w/2+WIDE || Math.abs(m.z-o.z)>=o.build.d/2+WIDE) return; for(let y=o.build.h;y>m.y;y-=LAYER) if(hit(m.x,y-LAYER,m.z,WIDE,LAYER)===o){ m.y = y; m.vy = 0; return; }
  }
  const at = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0);

  function step(dt,push){ // push: {x,z} where he wants to go, at most 1 long
    const r = m.ride; if(r){ if(r.act && !r.leaving) return pose(dt,0); m.ride = null; }
    const want = Math.hypot(push.x,push.z), n = Math.max(1,Math.ceil(dt/.017)), h = dt/n; let gone = 0;
    if(want>.05){ let d = Math.atan2(push.x,push.z)-m.a; d -= Math.round(d/Math.PI/2)*Math.PI*2; m.a += d*(1-Math.exp(-dt*13)); }
    for(let i=0;i<n;i++){
      for(const [ax,v] of [['x',push.x],['z',push.z]]){ if(!v) continue; const to = {x:m.x,z:m.z}; to[ax] = Math.max(-half+WIDE,Math.min(half-WIDE,to[ax]+v*SPEED*h)); if(!hit(to.x,m.y+.01,to.z)){ gone += Math.abs(to[ax]-m[ax]); m[ax] = to[ax]; continue; }
        if(m.ground && !hit(to.x,m.y+STEP,to.z) && !hit(m.x,m.y+STEP,m.z)){ m.y = Math.round((m.y+LAYER)/LAYER)*LAYER; m[ax] = to[ax]; gone += Math.abs(v*SPEED*h); m.dip = Math.min(LAYER,(m.dip||0)+LAYER); } }
      const was = m.ground; m.vy = Math.max(-38,m.vy-PULL*h); let y = m.y+m.vy*h; m.on = null; m.ground = false;
      if(m.vy>0){ if(hit(m.x,y,m.z)){ m.vy = 0; y = m.y; } }
      else { const o = hit(m.x,y,m.z); if(o || y<=0){ y = o ? Math.min(m.y,(Math.floor(y/LAYER+1e-4)+1)*LAYER) : 0; if(!was && m.vy<-14) noise('land'); m.vy = 0; m.on = o; m.ground = true; m.jumps = 0; }
        else if(was && m.vy>-3){ const b = hit(m.x,m.y-STEP,m.z); if(b || m.y<=STEP){ const t = b ? Math.max(0,m.y-LAYER) : 0; if(!hit(m.x,t+.01,m.z)){ m.dip = (m.dip||0)-(m.y-t); y = t; m.ground = true; m.on = b; m.vy = 0; } } } } // walks down small steps too
      m.y = y;
    }
    pose(dt,Math.min(1,gone/(SPEED*dt||1)));
  }
  function jump(){ if(!m.out) return; if(m.ride){ const r = m.ride; m.ride = null; m.x = Math.max(-half+1,Math.min(half-1,f.g.position.x)); m.y = Math.max(0,f.g.position.y); m.z = Math.max(-half+1,Math.min(half-1,f.g.position.z)); lift(r); m.jumps = 0; } if(m.jumps>1) return; m.jumps += m.ground || m.jumps ? 1 : 2; m.vy = JUMP; m.ground = false; m.on = null; noise('jump'); }
  function pose(dt,pace){
    m.pace += (pace-m.pace)*(1-Math.exp(-dt*14)); const old = Math.sin(m.phase); m.phase += m.pace*dt*15; if(m.ground && m.pace>.3 && old*Math.sin(m.phase)<0) noise('foot'); m.air += ((m.ground||m.ride ? 0 : 1)-m.air)*(1-Math.exp(-dt*16)); m.dip = (m.dip||0)*Math.exp(-dt*16);
    const s = Math.sin(m.phase)*m.pace*.85*(1-m.air); f.legs[0].rotation.x = s-m.air*.5; f.legs[1].rotation.x = -s+m.air*.35; const cheer = m.ride ? 2.7 : m.air*2.2; f.arms[0].rotation.x = -s-cheer; f.arms[1].rotation.x = s-cheer; if(m.load) f.arms[0].rotation.x = f.arms[1].rotation.x = -2.95; // carrying something above his head
    f.head.rotation.z = s*.06;
    if(m.ride){ const g = m.ride.build.group; g.updateMatrixWorld(); at.set(m.x-m.ride.x,m.y,m.z-m.ride.z); g.localToWorld(at); f.g.position.copy(at); f.g.quaternion.copy(g.quaternion).multiply(q.setFromAxisAngle(up,m.a)); }
    else { f.g.position.set(m.x,m.y-m.dip+.12+Math.abs(Math.cos(m.phase))*m.pace*.12,m.z); f.g.quaternion.setFromAxisAngle(up,m.a); }
    const g0 = m.ride ? 0 : below(), k = Math.max(.45,1-(m.y-g0)*.05); dot.visible = m.out && !m.ride; dot.position.set(m.x,g0+.24,m.z); dot.scale.setScalar(k*1.05);
  }
  function show(x,z){ m.out = true; f.g.visible = true; Object.assign(m,{x:Math.max(-half+2,Math.min(half-2,x)),z:Math.max(-half+2,Math.min(half-2,z)),y:0,vy:0,ride:null,on:null,ground:false,jumps:2,a:Math.PI,dip:0}); for(const o of world) if(firm(o)) lift(o); m.y += 12; pose(.01,0); }
  function hide(){ m.out = false; m.ride = null; f.g.visible = dot.visible = false; }
  return Object.assign(m,{step,jump,show,hide,lift,hit,brick,firm,figure:f.g,where:() => f.g.position});
}

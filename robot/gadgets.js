// The powers of robot levels 11 to 20 that live beside the robot: shield, drones, buzz saws, fire boots, flying fists, tornado, fireballs, stars, crown.
// (What the robot wears is in hero.js; the powers of levels 2 to 10 are in game.js.)
import * as THREE from '../adventures/three.js';
import {Sculpt,skin} from './hero.js?v=4';
const rnd = (a,b) => a+Math.random()*(b-a), wrap = a => Math.atan2(Math.sin(a),Math.cos(a)), TAU = Math.PI*2;

// ---------- Things to tweak ----------
const SHIELD_WAIT = 5;     // seconds until the shield is back after it stopped a hit
const DRONE_WAIT = 1.1;    // seconds between two shots of a drone
const FIRE_WAIT = 2.6;     // seconds between two rounds of dragon fireballs
const STARS = 10;

export function makeGadgets(scene,city,api){ // api: h, size(), level(), wreck(dmg,x,y,z,r,power,dx,dz,most), targets(n,far,front), shoot(shot), sound
  const {h,sound:snd} = api, add = {transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}, hidden = []; let time = 0;
  const show = o => { o.visible = false; scene.add(o); hidden.push(o); return o; };
  // the shield: a bubble that is brighter at its rim
  const bubbleMat = new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{hit:{value:0},t:{value:0}},vertexShader:'varying vec3 n; varying vec3 v; varying vec3 p; void main(){ p = position; vec4 q = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-q.xyz); gl_Position = projectionMatrix*q; }',
    fragmentShader:'uniform float hit; uniform float t; varying vec3 n; varying vec3 v; varying vec3 p; void main(){ float r = pow(1.-abs(dot(n,v)),3.), band = smoothstep(.93,1.,sin(p.y*9.-t*3.)); gl_FragColor = vec4(mix(vec3(.2,.65,1.),vec3(1.),hit*.6),r*.62+band*.05+hit*.35); }'});
  const bubble = show(new THREE.Mesh(new THREE.SphereGeometry(1,36,24),bubbleMat)); let shieldIn = 0, flash = 0;
  // the drones
  const metal = skin({roughness:.3,metalness:.5}), lit = new THREE.MeshBasicMaterial({vertexColors:true}), cyl = (a,b,l) => new THREE.CylinderGeometry(a,b,l,12), made = f => { const s = new Sculpt(), g = new Sculpt(), o = new THREE.Group(); f(s,g); const m = new THREE.Mesh(s.geometry(),metal); m.castShadow = true; o.add(m,new THREE.Mesh(g.geometry(),lit)); return o; };
  const drones = Array.from({length:4},(_,i) => { const o = show(made((s,g) => { s.box(.6,.34,.8,'#e9edf2',.1); s.move(0,.2,-.05).box(.3,.14,.5,'#3a7df0',.05); for(const x of [-1,1]){ s.move(x*.62,.08,0).box(.7,.07,.16,'#2a2e34',.02); s.move(x*.95,.12,0).add(cyl(.34,.34,.08),'#2a2e34'); g.move(x*.95,.17,0).add(cyl(.27,.27,.03),'#7fe6ff'); s.move(x*.2,-.14,.5,Math.PI/2).add(cyl(.05,.05,.4),'#2a2e34'); } g.move(0,.02,.42).add(new THREE.IcosahedronGeometry(.13,1),'#ff3b30'); })); o.wait = i*.35; return o; });
  // the fists that fly off
  const fists = Array.from({length:3},() => { const o = show(made((s,g) => { s.box(1.1,1,1.2,'#ffc933',.18); for(let i=0;i<4;i++) s.move(-.4+i*.27,.1,.68).box(.24,.62,.34,'#e9edf2',.07); s.move(.6,-.1,.25).box(.26,.36,.6,'#e9edf2',.07); s.move(0,0,-.8,Math.PI/2).add(cyl(.42,.5,.5),'#2a2e34'); g.move(0,0,-1.5,-Math.PI/2).add(new THREE.ConeGeometry(.42,1.5,12),'#ff9a2a'); })); o.d = -1; return o; });
  // the tornado: a stack of rings, wide at the top
  const twist = show(new THREE.Group()), windMat = new THREE.MeshBasicMaterial({color:'#cfe4f2',transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}), coils = Array.from({length:9},(_,i) => { const k = i/8, m = new THREE.Mesh(new THREE.CylinderGeometry(.9+k*k*4.2,.6+k*k*3.4,1.75,20,1,true,0,TAU*.8),windMat); m.position.y = .8+i*1.55; twist.add(m); return m; }); twist.t = 0;
  // the stars that circle the robot, and the crown of light
  const starShape = new THREE.Shape(); for(let i=0;i<10;i++){ const r = i%2 ? .42 : 1, a = i*TAU/10; starShape[i ? 'lineTo' : 'moveTo'](Math.sin(a)*r,Math.cos(a)*r); }
  const stars = show(new THREE.InstancedMesh(new THREE.ExtrudeGeometry(starShape,{depth:.3,bevelEnabled:false}).translate(0,0,-.15),new THREE.MeshBasicMaterial({color:'#fff'}),STARS)), o3 = new THREE.Object3D(), hue = new THREE.Color(); stars.frustumCulled = false; for(let i=0;i<STARS;i++) stars.setColorAt(i,hue.setHSL(i/STARS,.9,.68));
  let starHit = 0, sawHit = 0, bootHit = 0, fireIn = 1;

  function step(dt,on){ // on: it is night and the robot is a robot
    time += dt; const L = on ? api.level() : 0, s = api.size(), fx = Math.sin(h.a), fz = Math.cos(h.a); if(!on){ for(const o of hidden) o.visible = false; for(const f of fists) f.d = -1; twist.t = 0; return; }
    shieldIn -= dt; flash = Math.max(0,flash-dt*3); bubble.visible = L>=11 && (shieldIn<=0 || flash>0); if(bubble.visible){ bubble.position.set(h.x,h.y+2.9*s,h.z); bubble.scale.setScalar(s*(3.9+flash*.5+(shieldIn>-.3 && shieldIn<0 ? shieldIn : 0))); bubbleMat.uniforms.hit.value = flash; bubbleMat.uniforms.t.value = time; }
    const many = L>=20 ? 4 : L>=12 ? 2 : 0; drones.forEach((o,i) => { o.visible = i<many; if(!o.visible) return; const a = time*1.1+i*TAU/many, r = 4.6*s; o.position.set(h.x+Math.cos(a)*r,h.y+s*(4.6+Math.sin(time*2+i)*.4),h.z+Math.sin(a)*r); o.scale.setScalar(s*.95); if((o.wait -= dt)<=0){ const c = api.targets(1,55,false)[0]; o.wait = DRONE_WAIT*rnd(.8,1.2); if(c){ o.look = Math.atan2(c.x-o.position.x,c.z-o.position.z); const p = o.position, d = Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z)||1; api.shoot({pew:true,x:p.x,y:p.y,z:p.z,vx:(c.x-p.x)/d*60,vy:(c.y-p.y)/d*60,vz:(c.z-p.z)/d*60,to:c,t:0}); snd.pew(); } } o.rotation.y += wrap((o.look??h.a)-o.rotation.y)*Math.min(1,dt*8); });
    if(L>=14 && (sawHit -= dt)<=0){ sawHit = .15; for(const q of [-1,1]){ const x = h.x+fz*q*s*1.9+fx*s, z = h.z-fx*q*s*1.9+fz*s; if(api.wreck(.1,x,h.y+s*2.6,z,s*1.5,9,fx,fz,3)) city.sparks(x,h.y+s*2.6,z,6,'#ffe08a',12); } }
    if(L>=15 && (h.run>.3 || h.air)){ for(const q of [-1,1]) city.puff(h.x-fx*s*.8+fz*q*s*.55,h.y+.4*s,h.z-fz*s*.8-fx*q*s*.55,-fx*5+rnd(-1,1),rnd(.5,3),-fz*5+rnd(-1,1),rnd(.5,.95)*s*.6,Math.random()<.5 ? '#ff7a2a' : '#ffd23c',rnd(.3,.6),true); if((bootHit -= dt)<=0){ bootHit = .3; api.wreck(.12,h.x-fx*s*2,1,h.z-fz*s*2,s*1.5,8,-fx,-fz,1); } }
    for(const f of fists){ f.visible = f.d>=0; if(f.d<0) continue; const was = f.d; f.d += 52*dt; f.position.set(f.x+f.dx*f.d,f.y+(f.to-f.y)*Math.min(1,f.d/f.far),f.z+f.dz*f.d); f.rotation.set(0,f.a,0); f.rotateZ(f.d*.22); f.scale.setScalar(f.s); city.puff(f.position.x-f.dx*2*f.s,f.position.y,f.position.z-f.dz*2*f.s,0,0,0,rnd(.6,1.1)*f.s*.6,Math.random()<.5 ? '#ff7a2a' : '#ffd23c',.4,true); if((was/3.4|0)!==(f.d/3.4|0) && api.wreck(.45,f.position.x,f.position.y,f.position.z,1.7*f.s,24,f.dx,f.dz,9)) snd.blast(); if(f.d>62) f.d = -1; }
    twist.visible = twist.t>0; if(twist.t>0){ twist.t -= dt; const c = twist.goal; if((twist.pick -= dt)<=0){ twist.pick = 1.4; const q = api.targets(4,60,false,twist); twist.goal = q[Math.random()*q.length|0]; } if(c) twist.a += wrap(Math.atan2(c.x-twist.x,c.z-twist.z)-twist.a)*Math.min(1,dt*3); twist.x += Math.sin(twist.a)*13*dt; twist.z += Math.cos(twist.a)*13*dt; const k = Math.min(1,twist.t*1.5,(7-twist.t)*2); twist.position.set(twist.x,0,twist.z); twist.scale.setScalar(Math.max(.01,k)*(.7+s*.22)); coils.forEach((m,i) => { m.rotation.y = -time*(13-i*.8); m.position.x = Math.sin(time*3-i*.55)*i*.12; m.position.z = Math.cos(time*2.6-i*.55)*i*.12; });
      for(let i=0;i<2;i++){ const a = rnd(0,TAU), y = rnd(0,13), r = 1.2+y*.3; city.puff(twist.x+Math.cos(a)*r,y,twist.z+Math.sin(a)*r,-Math.sin(a)*13,rnd(3,8),Math.cos(a)*13,rnd(.8,1.7),Math.random()<.6 ? '#b7aa98' : '#8f98a0',rnd(.4,.8)); } if((twist.hit -= dt)<=0){ twist.hit = .22; const a = rnd(0,TAU); api.wreck(.3,twist.x,rnd(3,13),twist.z,5.4,15,Math.cos(a)*.6,Math.sin(a)*.6,5); } }
    if(L>=18 && (fireIn -= dt)<=0){ fireIn = FIRE_WAIT; const list = api.targets(3,65,true); list.forEach((c,i) => { const y = h.y+5.3*s, x = h.x+fx*s*1.2, z = h.z+fz*s*1.2; api.shoot({fire:true,x,y,z,vx:fx*24+fz*(i-1)*13,vy:9+i*3,vz:fz*24-fx*(i-1)*13,to:c,t:0}); }); if(list.length) snd.flame(); }
    stars.visible = L>=19; if(L>=19){ for(let i=0;i<STARS;i++){ const a = -time*1.9+i*TAU/STARS; o3.position.set(h.x+Math.cos(a)*3.3*s,h.y+s*(2.5+Math.sin(a*2+time)*.55),h.z+Math.sin(a)*3.3*s); o3.rotation.set(0,time*3+i,0); o3.scale.setScalar(s*(.24+.06*Math.sin(time*5+i*2))); o3.updateMatrix(); stars.setMatrixAt(i,o3.matrix); } stars.instanceMatrix.needsUpdate = true; if(Math.random()<dt*40){ const a = rnd(0,TAU); city.puff(h.x+Math.cos(a)*3.3*s,h.y+2.5*s,h.z+Math.sin(a)*3.3*s,0,1,0,rnd(.4,.9),'#'+hue.setHSL(Math.random(),1,.7).getHexString(),.7,true); } if((starHit -= dt)<=0){ starHit = .3; api.wreck(.14,h.x,h.y+2.5*s,h.z,3.3*s,10,0,0,4); } }
  }
  return {step,
    block(x,z){ if(api.level()<11 || shieldIn>0) return false; shieldIn = SHIELD_WAIT*(api.level()>=20 ? .5 : 1); flash = 1; snd.shield(); const s = api.size(); city.sparks(h.x+(x-h.x)*.3,h.y+3*s,h.z+(z-h.z)*.3,16,'#8fdcff',13); return true; },
    fist(from,a,to,far){ const f = fists.find(q => q.d<0); if(!f) return; Object.assign(f,{x:from.x,y:from.y,z:from.z,a,dx:Math.sin(a),dz:Math.cos(a),to,far:Math.max(8,far),s:api.size()*.95,d:0}); f.position.copy(from); snd.rocket(); },
    tornado(){ if(twist.t>1) return; Object.assign(twist,{t:7,x:h.x+Math.sin(h.a)*7,z:h.z+Math.cos(h.a)*7,a:h.a,goal:null,pick:0,hit:0}); snd.wind(); }};
}

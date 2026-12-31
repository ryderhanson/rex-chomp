// The monsters of Snap world, all made up for it, and the three things to fight them with. They come out at night, a few always live on the
// stony island, and a big one shows up after a few are beaten. They never break blocks. With two screens, the device in charge moves them.
import * as T from '../adventures/three.js';
import {ground,get,cells,at,paint,K,W} from './world.js?v=4';
import {play} from './sound.js?v=4';
// name: health, speed (blocks per second), size, color of the bits it bursts into
export const SORTS = {lump:{hp:4,speed:2.1,size:1,bits:[120,92,74]},burr:{hp:2,speed:3.3,size:.75,bits:[206,72,128]},moth:{hp:2,speed:2.5,size:.8,bits:[96,196,170]},king:{hp:14,speed:1.8,size:2.3,bits:[120,92,74]}};
const NAMES = Object.keys(SORTS), HOME = [18,100,26], EVERY = 3.2, SEE = 24, KING = 4;   // the stony island; seconds between new ones; how far they see; beaten before the king comes
// What each thing does: harm, seconds between uses, reach
export const ARMS = {sword:{harm:2,wait:.34,reach:4.6},wand:{harm:1,wait:.36,reach:26},hammer:{harm:3,wait:.8,reach:4.8}};

const ball = new T.SphereGeometry(1,18,12), thorn = new T.ConeGeometry(.11,.42,7), lam = (c,o) => new T.MeshLambertMaterial({color:c,...o});
function shape(kind,real){
  const g = new T.Group(), body = new T.Group(), skins = [], tone = c => { const q = new T.Color(c); return real ? q.lerp(new T.Color(0x75706a),.3) : q; }, skin = c => { const m = lam(tone(c)); skins.push(m); return m; }, add = (m,x,y,z,a,b=a,c=a,to=body) => { const o = new T.Mesh(ball,m); o.position.set(x,y,z); o.scale.set(a,b,c); to.add(o); return o; };
  const white = lam(0xffffff,{emissive:0x777777}), dark = lam(0x2b1a2e), eye = (x,y,z,r) => { add(white,x,y,z,r,r,r*.6); add(dark,x,y,z+r*.45,r*.5,r*.55,r*.3); }, wings = []; g.add(body);
  if(kind==='lump' || kind==='king'){ // a heap of mud with one big eye, a mossy hat of leaves and a wide grin
    const mud = skin(0x8f6a52), moss = skin(0x58b368); add(mud,0,.42,0,.68,.46,.62); add(mud,0,.86,0,.5,.42,.46); add(mud,-.5,.22,.25,.26,.22,.26); add(mud,.52,.2,.18,.28,.2,.28); add(mud,.1,.18,.5,.3,.18,.24); add(moss,0,1.16,-.06,.42,.16,.38); for(const s of [-1,0,1]){ const l = add(moss,s*.2,1.34,-.05,.09,.2,.05); l.rotation.z = -s*.6; }
    eye(0,.93,.38,.2); add(dark,0,.56,.55,.26,.07,.1); for(const s of [-.13,.1]) add(white,s,.6,.63,.05,.06,.03); for(const s of [-1,1]) add(mud,s*.68,.62,.12,.15,.24,.15).rotation.z = s*.6;
    if(kind==='king'){ const gold = lam(0xffd23c,{emissive:0x5a4000}); for(let i=0;i<7;i++){ const a = i*.8976, o = new T.Mesh(thorn,gold); o.position.set(Math.cos(a)*.32,1.38,Math.sin(a)*.3-.05); body.add(o); } add(gold,0,1.24,-.05,.4,.07,.37); } }
  if(kind==='burr'){ // a rolling ball of thorns with a cross face
    const pink = skin(0xd9487f), tip = skin(0x7a2f86), roll = new T.Group(); roll.position.y = .62; body.add(roll); add(pink,0,0,0,.46,.46,.46,roll); for(let i=0;i<26;i++){ const y = 1-2*(i+.5)/26, r = Math.sqrt(1-y*y), a = i*2.39996, d = new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r), o = new T.Mesh(thorn,tip); o.position.copy(d).multiplyScalar(.56); o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d); roll.add(o); } g.userData.roll = roll; for(const s of [-1,1]){ eye(s*.17,.72,.46,.13); const b = add(dark,s*.18,.88,.52,.13,.03,.04); b.rotation.z = s*.45; } add(dark,0,.48,.5,.1,.04,.05); }
  if(kind==='moth'){ // a fluffy moth with a lantern for a tail
    const fur = skin(0x5fc9ae), wing = skin(0xf0d98a), lamp = new T.MeshBasicMaterial({color:0xffe27a}); add(fur,0,.75,0,.34,.36,.4); add(fur,0,1.02,.2,.27); for(const s of [-1,1]){ eye(s*.13,1.06,.42,.11); const w = new T.Group(); w.position.set(s*.2,.9,-.05); add(wing,s*.5,.12,0,.52,.05,.36,w); add(wing,s*.36,-.02,-.36,.32,.05,.26,w); body.add(w); wings.push([w,s]); const f = add(fur,s*.16,1.38,.2,.035,.2,.035); f.rotation.z = -s*.5; add(lamp,s*.27,1.55,.2,.06); } add(lamp,0,.42,-.3,.17,.2,.17); add(dark,0,.92,.46,.07,.05,.04); }
  g.scale.setScalar(.01); return {g,body,skins,wings};
}
export function monsterMaker(scene,real,hooks){ // hooks: burst(x,y,z,color,n), beaten()
  const all = new Map(); let nextId = 1, timer = 2, beaten = 0; const flash = new T.Color(0xffffff), none = new T.Color(0);
  function born(kind,x,y,z,id=nextId++,settler=false){ const m = {id,kind,x,y,z,face:0,hp:SORTS[kind].hp,vx:0,vz:0,up:0,t:Math.random()*6,hurt:0,rest:.6,size:.01,settler,tx:x,tz:z,wait:0,...shape(kind,real)}; scene.add(m.g); all.set(id,m); return m; }
  function gone(m,poof){ if(poof) hooks.burst(m.x,m.y+.7*SORTS[m.kind].size,m.z,paint(...SORTS[m.kind].bits),m.kind==='king' ? 40 : 16); scene.remove(m.g); for(const s of m.skins) s.dispose(); all.delete(m.id); }
  const top = (x,z,from) => { x = Math.floor(x); z = Math.floor(z); if(x<0||z<0||x>=W||z>=W) return -1; let y = Math.min(62,Math.floor(from)); while(y<63 && get(x,y,z)) y++; return ground(x,z,Math.min(63,y))+1; };
  const wrap = a => Math.atan2(Math.sin(a),Math.cos(a)), LEAFY = [K.gold,K.pink,K.teal,K.bark,K.bed];
  function spawn(folks,night){ const p = folks[Math.random()*folks.length|0], stony = Math.hypot(p.x-HOME[0],p.z-HOME[1])<HOME[2]; if(!night && !stony) return; if(all.size>=(night ? 1+2*folks.length : 2)) return;
    for(let i=0;i<14;i++){ const a = Math.random()*6.283, r = 12+Math.random()*7, x = stony && !night ? HOME[0]+Math.cos(a)*r*.5 : p.x+Math.cos(a)*r, z = stony && !night ? HOME[1]+Math.sin(a)*r*.5 : p.z+Math.sin(a)*r; if(x<1||z<1||x>W-2||z>W-2 || folks.some(q => Math.hypot(q.x-x,q.z-z)<8)) continue; const y = ground(x|0,z|0); if(y<1 || Math.abs(y-p.y)>9 || LEAFY.includes(cells[at(x|0,y,z|0)])) continue;
      const king = night && beaten>=KING && ![...all.values()].some(m => m.kind==='king'); if(king) beaten = 0; born(king ? 'king' : ['lump','lump','burr','moth'][Math.random()*4|0],x,y+1,z,undefined,!night); if(king) play('growl'); return; } }
  return {all,born,clear(poof){ for(const m of [...all.values()]) gone(m,poof); beaten = 0; },
    // The monster a tap or a swing meets first: within `wide` of the line, and nearer than `far`
    along(ray,far,wide=0){ let best = null; for(const m of all.values()){ const s = SORTS[m.kind].size, c = new T.Vector3(m.x,m.y+m.up+.7*s,m.z), d = c.distanceTo(ray.origin); if(d-.6*s<far && ray.distanceToPoint(c)<.75*s+wide && (!best || d<best.far)) best = {m,far:d}; } return best; },
    around(x,y,z,r){ return [...all.values()].filter(m => Math.hypot(m.x-x,(m.y+m.up-y)*.7,m.z-z)<r+.5*SORTS[m.kind].size); },
    hit(id,harm,kx,kz){ const m = all.get(id); if(!m) return; m.hp -= harm; const k = 9/SORTS[m.kind].size; m.vx = kx*k; m.vz = kz*k; m.rest = Math.max(m.rest,.55); if(m.hp<=0){ if(m.kind!=='king') beaten++; gone(m,true); play('poof'); hooks.beaten(m); } },
    sting(m){ m.hurt = .22; play('bop'); hooks.burst(m.x,m.y+m.up+.8*SORTS[m.kind].size,m.z,paint(...SORTS[m.kind].bits),5); }, // what a hit looks like, on both screens
    list(){ return [...all.values()].map(m => [m.id,NAMES.indexOf(m.kind),...[m.x,m.y,m.z,m.face,m.up].map(v => Math.round(v*100)/100)]); },
    follow(l){ const seen = new Set(); for(const [id,k,...n] of l){ if(!NAMES[k]) continue; seen.add(id); const m = all.get(id) || born(NAMES[k],n[0],n[1],n[2],id); m.net = n; } for(const m of [...all.values()]) if(!seen.has(m.id)) gone(m,true); },
    step(dt,folks,night,led,on){ // folks: the players who are awake
      if(!led){ if(!on || !folks.length) this.clear(true); else if((timer-=dt)<0){ timer = EVERY; spawn(folks,night); } if(!night) beaten = 0; }
      for(const m of [...all.values()]){ const S = SORTS[m.kind], x0 = m.x, z0 = m.z; m.t += dt; m.hurt = Math.max(0,m.hurt-dt); m.size += (S.size-m.size)*Math.min(1,dt*5);
        if(led){ const n = m.net, k = Math.min(1,dt*10); m.x += (n[0]-m.x)*k; m.y += (n[1]-m.y)*k; m.z += (n[2]-m.z)*k; m.face += wrap(n[3]-m.face)*k; m.up += (n[4]-m.up)*Math.min(1,dt*18); }
        else { const p = folks.reduce((a,b) => Math.hypot(b.x-m.x,b.z-m.z)<Math.hypot(a.x-m.x,a.z-m.z) ? b : a), far = Math.hypot(p.x-m.x,p.z-m.z); if((!night && !m.settler) || far>46){ gone(m,far<=46); continue; }
          m.rest = Math.max(0,m.rest-dt); if(far<SEE && !(p.safe4>0)){ m.tx = p.x; m.tz = p.z; } else if((m.wait-=dt)<0){ m.wait = 2+Math.random()*3; m.tx = m.x+(Math.random()-.5)*10; m.tz = m.z+(Math.random()-.5)*10; }
          const dx = m.tx-m.x, dz = m.tz-m.z, L = Math.hypot(dx,dz)||1, go = !m.rest && L>.5+.3*S.size ? S.speed : 0, vx = m.vx+dx/L*go, vz = m.vz+dz/L*go; m.vx *= Math.exp(-dt*5); m.vz *= Math.exp(-dt*5);
          for(const [ax,az] of [[vx*dt,vz*dt],[vx*dt,0],[0,vz*dt]]){ const x = m.x+ax, z = m.z+az, y = top(x,z,m.y+1.6); if(y>0 && y-m.y<1.6 && (m.y-y<5 || m.kind==='moth')){ m.x = x; m.z = z; break; } } if(go) m.face += wrap(Math.atan2(dx,dz)-m.face)*Math.min(1,dt*6);
          m.y += (Math.max(1,top(m.x,m.z,m.y+1.6))-m.y)*Math.min(1,dt*10); m.up = m.kind==='moth' ? Math.max(.4,Math.min(12,m.up+(p.y+.3-m.y-m.up)*dt*1.2))+Math.sin(m.t*2.4)*.006 : m.kind==='burr' || !go ? 0 : Math.abs(Math.sin(m.t*4.2))*.38; }
        const v = Math.hypot(m.x-x0,m.z-z0)/dt; m.g.position.set(m.x,m.y+m.up,m.z); m.g.rotation.y = m.face; const q = 1+Math.sin(m.t*(m.kind==='moth' ? 3 : 8.4))*.05+m.hurt*.9; m.g.scale.set(m.size*(2-q),m.size*q,m.size*(2-q)); if(m.g.userData.roll) m.g.userData.roll.rotation.x += v*dt*1.9; for(const [w,s] of m.wings) w.rotation.z = s*Math.sin(m.t*17)*.65; for(const s of m.skins) s.emissive.copy(m.hurt ? flash : none).multiplyScalar(m.hurt*3); }
    }};
}

// ---------- The sword, the wand and the hammer: toys, held along +y ----------
export function weapon(kind,real){ const g = new T.Group(), put = (geo,c,x,y,z,o) => { const m = new T.Mesh(geo,lam(c,o)); m.position.set(x,y,z); g.add(m); return m; }, rod = (r,h) => new T.CylinderGeometry(r,r,h,14);
  if(kind==='sword'){ put(rod(.045,.26),0x5a3a78,0,0,0); put(new T.CapsuleGeometry(.055,.26,4,10),0xffb23c,0,.15,0).rotation.z = Math.PI/2; const b = put(new T.CapsuleGeometry(.1,.62,6,14),real ? 0x6fb7c4 : 0x62e0ee,0,.56,0,{emissive:0x12404a}); b.scale.z = .45; put(new T.CapsuleGeometry(.035,.5,4,8),0xffffff,0,.55,.035,{emissive:0x555555}); }
  if(kind==='wand'){ put(rod(.035,.62),0x8a4f8f,0,.2,0); const s = new T.Shape(); for(let i=0;i<10;i++){ const a = i*Math.PI/5+Math.PI/2, r = i%2 ? .1 : .21; s[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r,Math.sin(a)*r); } put(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),0xffd93b,0,.66,-.03,{emissive:0x7a5a00}); }
  if(kind==='hammer'){ put(rod(.045,.78),0xa8672b,0,.22,0); const h = put(rod(.19,.46),real ? 0x9a5a5a : 0xff6f6f,0,.68,0); h.rotation.z = Math.PI/2; for(const s of [-1,1]) put(rod(.21,.07),0xfff6dc,s*.24,.68,0).rotation.z = Math.PI/2; }
  return g; }
const starShape = () => { const m = new T.Mesh(new T.OctahedronGeometry(.17),new T.MeshBasicMaterial({color:0xfff08a})); return m; };
export function starMaker(scene,burst){ const list = []; return {list,shoot(o,d,mine){ const m = starShape(); m.position.copy(o); scene.add(m); list.push({m,d:d.clone(),life:1.3,mine}); },
  step(dt,meet){ for(let i=list.length;i--;){ const s = list[i]; let out = (s.life-=dt)<0; for(let k=0;k<3 && !out;k++){ s.m.position.addScaledVector(s.d,dt*20/3); const {x,y,z} = s.m.position; if(get(Math.floor(x),Math.floor(y),Math.floor(z))){ burst(x,y,z,paint(255,230,120),5); out = true; } else if(meet(s)){ burst(x,y,z,paint(255,230,120),6); out = true; } } s.m.rotation.x += dt*9; s.m.rotation.y += dt*7; if(out){ scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); list.splice(i,1); } } }}; }

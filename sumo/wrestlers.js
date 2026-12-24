// The six wrestlers. Each stands with its feet at 0,0, about 100 wide, and can face any way: the body is made of balls in 3D that are
// turned, put in order from far to near and drawn flat. Units and proportions match real/make/sumo.py (100 here = 1 there).
// In a wrestler: x = its right, y = its back, z = up. A spot is a place on a ball: how far around from the front, how far up, and its size.
const INK = '#2b1a2e', LEAN = .669, RISE = .743; // how much of the ground and of the height is seen from up there
const WRESTLERS = {
  panda:{name:'Panda', c:'#fffaf0', belly:'#ffffff', arm:'#3d3644', ears:{x:30,y:2,z:150,r:14,c:'#3d3644'}, spots:[[.42,.12,13,'#3d3644']], eye:[.40,.14,6], nose:[0,-.02,6,INK], mouth:[.2,-.2]},
  pig:{name:'Pig', c:'#ffa9b8', belly:'#ffc4ce', foot:'#b8606e', ears:{x:28,y:-8,z:150,r:12,c:'#f58ba0'}, eye:[.46,.28,6], muzzle:{y:-44,z:112,r:16,c:'#ff8fa5',holes:[.42,.05,4.5,'#a83c55']}, mouth:[.24,-.42], tail:{y:52,z:62,r:7,c:'#f58ba0'}},
  frog:{name:'Frog', c:'#6cc544', belly:'#eef7b8', bumps:{x:23,y:-10,z:146,r:16}, eye:[.35,.2,8], mouth:[.62,-.05], cheeks:'#ff9fb0'},
  tiger:{name:'Tiger', c:'#ff9d3a', belly:'#fff6dc', ears:{x:30,y:0,z:150,r:13,c:'#ff9d3a'}, spots:[[.18,-.24,13,'#fff6dc']], eye:[.42,.16,6.5], nose:[0,-.08,6,'#ff6f7d'], mouth:[.2,-.32], stripes:'#5a2c1c', tail:{y:66,z:78,r:9,c:'#ff9d3a'}},
  hippo:{name:'Hippo', c:'#a79fd6', belly:'#ffc9d6', ears:{x:31,y:2,z:148,r:9,c:'#a79fd6'}, eye:[.44,.66,6.5], muzzle:{y:-30,z:101,r:27,c:'#bdb6e4',holes:[.36,.5,4,'#5d5290']}, mouth:[.52,-.1], teeth:1},
  dino:{name:'T. rex', c:'#4fae5a', belly:'#f3ecae', bumps:{x:17,y:-16,z:144,r:12}, eye:[.38,.4,7], muzzle:{y:-34,z:110,r:25,c:'#5fc06a',holes:[.28,.5,3,'#245c30']}, mouth:[.55,-.08], teeth:1, spikes:'#ff8a3c', tail:{y:82,z:34,r:15,c:'#4fae5a'}},
};
const KINDS = Object.keys(WRESTLERS), BELT = ['#ff8a1f','#3b9bf0'];
const wrestlerPics = (k,i) => [0,1,2].map(p => `sumo_${k}${p}_${i}`);

// a = which way it faces: 0 = right, a quarter turn = toward you. pose: 0 standing, 1 pushing, 2 arms up. i = whose belt
function wrestler(g,k,i,a,pose = 0,o = {}){
  const side = Math.cos(a)<0, b = Math.asin(Math.max(-1,Math.min(1,Math.sin(a))));
  if(REAL && Real.has(`sumo_${k}${pose}_${i}`)){ g.save(); if(side) g.scale(-1,1); Real.draw(g,`sumo_${k}${pose}_${i}`,Math.round((.5-b/Math.PI)*16)); g.restore(); return; }
  const w = WRESTLERS[k], fx = Math.cos(a), fy = Math.sin(a), items = [], arm = w.arm||w.c;
  const at = (x,y,z) => { const X = fy*x-fx*y, G = -fx*x-fy*y; return [X, G*LEAN-z*RISE, G*RISE+z*LEAN]; }; // across, down, and how near
  const ball = (x,y,z,r,c,ry = r,line = 4.5,near = 0) => { const p = at(x,y,z); items.push([p[2]+near,() => { g.beginPath(); g.ellipse(p[0],p[1],r,ry,0,0,7); g.fillStyle = c; g.fill(); g.lineWidth = line; g.strokeStyle = INK; g.stroke(); }]); };
  const spot = (C,R,az,el,r,c,line = 0,ry = r) => { // lies flat on ball C (radius R), so it gets thinner toward the edge and is gone behind it
    const n = [Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)], p = at(C[0]+n[0]*R,C[1]+n[1]*R,C[2]+n[2]*R), q = at(...n); if(q[2]<.1) return false;
    g.beginPath(); if(r===ry) g.ellipse(p[0],p[1],Math.max(.5,r*Math.min(1,q[2]*1.15)),r,Math.atan2(q[1],q[0]),0,7); else g.ellipse(p[0],p[1],Math.max(.5,r*Math.sqrt(1-q[0]*q[0])),ry,0,0,7); if(c){ g.fillStyle = c; g.fill(); } if(line){ g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } return p; };
  g.save(); g.lineCap = g.lineJoin = 'round';

  for(const s of [-1,1]){
    ball(s*30,-14,8,19,w.foot||arm,14,4.5,-70);
    const from = [s*46,-8,88], to = pose===2 ? [s*82,-10,136] : pose===1 ? [s*30,-78,86] : [s*70,-26,60], A = at(...from), B = at(...to);
    items.push([B[2],() => { g.beginPath(); g.moveTo(A[0],A[1]); g.lineTo(B[0],B[1]); g.lineWidth = 37; g.strokeStyle = INK; g.stroke(); g.lineWidth = 28; g.strokeStyle = arm; g.stroke(); }]);
    if(w.ears) ball(s*w.ears.x,w.ears.y,w.ears.z,w.ears.r,w.ears.c);
  }
  if(w.tail) ball(0,w.tail.y,w.tail.z,w.tail.r,w.tail.c);
  // Body, belly and belt
  const body = [0,0,58], bp = at(...body), front = at(0,-1,0)[2]>.05, T = [0,0,72];
  items.push([bp[2],() => {
    g.beginPath(); g.ellipse(bp[0],bp[1],58,55,0,0,7); g.fillStyle = w.c; g.fill(); g.save(); g.clip(); spot(T,48,0,.08,36,w.belly);
    if(w.stripes){ g.strokeStyle = w.stripes; g.lineWidth = 7; for(const z of [66,84,102]) for(const s of [-1,1]){ g.beginPath(); let on = 0; for(let t=0;t<=6;t++){ const u = Math.PI-s*(.2+t*.2), p = at(Math.sin(u)*54,-Math.cos(u)*54,z); if(p[2]-z*LEAN>-8){ on ? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1]); on = 1; } } g.stroke(); } }
    g.fillStyle = 'rgba(43,26,46,.13)'; g.beginPath(); g.ellipse(bp[0],bp[1]+66,75,45,0,0,7); g.fill(); g.restore();
    g.beginPath(); g.ellipse(bp[0],bp[1],58,55,0,0,7); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    const y = -38*RISE; for(const [lw,c] of [[27,INK],[18,BELT[i]]]){ g.beginPath(); g.ellipse(0,y,51,55*LEAN,0,.02,3.12); g.lineCap = 'butt'; g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } g.lineCap = 'round';
    for(const [az,r,ry] of [[0,15,20],[Math.PI,9,17]]){ const n = at(Math.sin(az)*58,-Math.cos(az)*58,27), v = at(Math.sin(az),-Math.cos(az),0)[2]; if(v>.08){ g.beginPath(); g.roundRect(n[0]-r*Math.max(.45,v),n[1]-ry,2*r*Math.max(.45,v),ry*2,8); g.fillStyle = BELT[i]; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(); } }
  }]);
  if(w.spikes && fy<.7) for(const [y,z] of [[34,134],[42,112],[50,86],[56,64]]){ const p = at(0,y,z), q = at(0,y+16,z+16); items.push([p[2]+(fy<0 ? 40 : -30),() => { g.beginPath(); g.moveTo(p[0]-8,p[1]+5); g.lineTo(q[0],q[1]-6); g.lineTo(p[0]+8,p[1]+5); g.closePath(); g.fillStyle = w.spikes; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }]); }
  // Head and face
  const H = [0,-5,120], hp = at(...H), R = 40, M = w.muzzle, mc = M ? [0,M.y,M.z] : H, mr = M ? M.r : R;
  if(w.bumps) for(const s of [-1,1]) ball(s*w.bumps.x,w.bumps.y,w.bumps.z,w.bumps.r,w.c);
  const mouth = (C,r) => { const [mw,me] = w.mouth, open = pose===2 ? 1 : pose===1 ? .55 : 0;
    if(open){ const p = spot(C,r,0,me-.12,r*mw*.75,'#8f2140',3.5,5+r*.28*open*(M ? 1.1 : 1)); if(p){ g.beginPath(); g.ellipse(p[0],p[1]+4+4*open,r*mw*.42,4*open+1,0,0,7); g.fillStyle = '#ff7e8f'; g.fill(); } }
    else { g.beginPath(); let on = 0; for(let t=-4;t<=4;t++){ const az = t/4*mw, el = me-.2+(t/4)**2*.2, n = [Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)]; if(at(...n)[2]<.05) continue; const p = at(C[0]+n[0]*r,C[1]+n[1]*r,C[2]+n[2]*r); on ? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1]); on = 1; } g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    if(w.teeth) for(const s of [-1,1]) spot(C,r,s*mw*.6,me-.12,4,'#fff',2.5,5); };
  items.push([hp[2],() => {
    g.beginPath(); g.ellipse(hp[0],hp[1],43,38,0,0,7); g.fillStyle = w.c; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    for(const [az,el,r,c] of w.spots||[]) for(const s of [-1,1]) spot(H,R,s*az,el,r,c);
    if(w.stripes) for(const s of [-1,1]) for(const [az,el] of [[1.05,.25],[1.05,-.1],[2.2,.4],[2.2,0]]) spot(H,R+1,s*az,el,10,w.stripes,0,3.5);
    if(w.cheeks) for(const s of [-1,1]) spot(H,R,s*.8,-.12,7,w.cheeks);
    if(!w.bumps && !M) face(); if(!M){ mouth(H,R); if(w.nose) spot(H,R+2,...w.nose,0,w.nose[2]*.75); } else if(!w.bumps) face();
  }]);
  function face(){ const E = w.bumps; for(const s of [-1,1]){ const C = E ? [s*E.x,E.y,E.z] : H, r = E ? E.r-3 : R, az = E ? 0 : s*w.eye[0], el = E ? .1 : w.eye[1], e = w.eye[2]; if(o.shut){ const p = spot(C,r,az,el,1,null); if(p){ g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(p[0]-6,p[1]-5); g.lineTo(p[0]+5,p[1]); g.lineTo(p[0]-6,p[1]+5); g.stroke(); } continue; }
    if(spot(C,r,az,el,e+3.5,'#fff',3)){ spot(C,r+2,az,el,e*.72,INK); const p = spot(C,r+2,az,el,0,null); if(p){ g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0]+1.5,p[1]-2.5,e*.27,0,7); g.fill(); } } } }
  if(M){ const p = at(...mc); items.push([p[2]+(fy>-.2 ? 12 : -12),() => { g.beginPath(); g.ellipse(p[0],p[1],mr*1.08,mr*.92,0,0,7); g.fillStyle = M.c; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(); const [az,el,r,c] = M.holes; for(const s of [-1,1]) spot(mc,mr,s*az,el,r,c); mouth(mc,mr); }]); }
  if(w.bumps) items.push([hp[2]+38,face]);
  const bn = at(0,2,158); items.push([hp[2]+45,() => { for(const [dy,rx,ry] of [[0,14,9],[-11,11,9]]){ g.beginPath(); g.ellipse(bn[0],bn[1]+dy,rx,ry,0,0,7); g.fillStyle = INK; g.fill(); } g.lineWidth = 3.5; g.strokeStyle = '#fff6dc'; g.beginPath(); g.moveTo(bn[0]-8,bn[1]-5); g.lineTo(bn[0]+8,bn[1]-5); g.stroke(); }]);
  items.sort((p,q) => p[0]-q[0]).forEach(p => p[1]()); g.restore();
}

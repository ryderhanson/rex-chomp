/* Splash, the realistic look. Runs after the game's own script and swaps the drawing functions; nothing else changes. */
const SKIES = ['k_island','k_beach','k_islandnight'], SEAS = ['k_sea','k_sea','k_seanight'], FISHC = ['#ffd23c','#ff7e9d','#ff9f45','#b9f27c'];
for(const k in PALS){ const toon = PALS[k].draw; PALS[k].draw = (c,joy) => { if(!Real.draw(c,'splash_'+k,joy?1:0)) toon(c,joy); }; }
const toonWhale = drawWhale, toonBall = drawBall, toonScenery = scenery;
drawWhale = c => { if(!Real.draw(c,'splash_whale')) toonWhale(c); };
drawBall = c => { if(!Real.draw(c,'splash_ball')) toonBall(c); };
scenery = function(){
  const n = level%3, m = (n+1)%3; Real.load([SKIES[m],SEAS[m]]);
  if(!Real.has(SKIES[n])||!Real.has(SEAS[n])){ toonScenery(); const at = level; Real.load([SKIES[n],SEAS[n]]).then(() => { if(at===level && Real.has(SKIES[n]) && Real.has(SEAS[n])) scenery(); }); return; }
  const q = cv.width/W; let seed = 11+level; const r = () => (seed = (seed*16807)%2147483647)/2147483647;
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; let c = bg.getContext('2d'); c.scale(q,q);
  c.fillStyle = '#123a4c'; c.fillRect(0,0,W,H); Real.cover(c,SKIES[n],0,0,W,(L-4)/.965,1);
  deep = document.createElement('canvas'); deep.width = cv.width; deep.height = cv.height; c = deep.getContext('2d'); c.scale(q,q);
  Real.cover(c,SEAS[n],0,L-210,W,H-L+212,1); if(n===1){ c.fillStyle = 'rgba(214,96,70,.26)'; c.fillRect(0,0,W,H); }
  for(let i=0;i<9;i++){ const x = W*(.02+i*.12)+r()*40; c.save(); c.translate(x,H+10+r()*14); c.scale(r()<.5?-1:1,1); Real.draw(c,i%4===3?'t_kelp':'t_coral'+(i*2+level)%5,0,.75+r()*.5); c.restore(); }
};
draw = function(){
  const q = cv.width/W, n = level%3, tint = ['rgba(26,128,170,.52)','rgba(150,78,88,.45)','rgba(14,52,110,.5)'][n], shine = ['235,250,255','255,226,190','170,200,255'][n];
  g.setTransform(1,0,0,1,0,0); g.drawImage(bg,0,0); g.setTransform(q,0,0,q,0,0); g.lineJoin = 'round'; g.lineCap = 'round';
  if(shake && !calm) g.translate(rnd(-shake,shake),rnd(-shake,shake));
  if(rainbow){ g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(.42,rainbow*.3); const R = Math.min(W*.44,L*.92), k = g.createRadialGradient(W*.5,L+90,R-90,W*.5,L+90,R+20); [[0,'0,0,0,0'],[.15,'120,60,200,1'],[.32,'40,110,240,1'],[.5,'40,200,90,1'],[.66,'240,220,50,1'],[.82,'250,130,40,1'],[.92,'230,50,50,1'],[1,'0,0,0,0']].forEach(([t,c]) => k.addColorStop(t,`rgba(${c})`)); g.fillStyle = k; g.beginPath(); g.arc(W*.5,L+90,R+20,Math.PI,0); g.arc(W*.5,L+90,R-90,0,Math.PI,true); g.fill(); g.restore(); }
  g.save(); surfacePath(-12); g.clip(); g.drawImage(deep,0,0,W,H); g.restore();
  if(whale && whale.t>=0){ g.save(); g.translate(whale.x,whale.y); g.rotate(whale.a); g.scale(1.15,1.15); drawWhale(g); g.restore(); }
  for(const b of balls){ g.save(); g.translate(b.x,b.y); g.rotate(b.a); g.scale(b.s,b.s); drawBall(g); g.restore(); }
  for(const a of pals){ g.save(); g.translate(a.x,a.y); g.rotate(a.a); g.scale(a.dir*1.12,1.12); PALS[a.k].draw(g,a.joy>0); g.restore(); }
  const tg = g.createLinearGradient(0,L+40,0,L+200); tg.addColorStop(0,tint); tg.addColorStop(1,tint.replace(/[\d.]+\)$/,'0)')); surfacePath(6); g.fillStyle = tg; g.fill();
  for(const f of fish){ const y = L+(H-L)*f.y; g.save(); g.translate(f.x,y+Math.sin(time*2+f.x*.01)*8); g.scale(f.d*.85,.85); g.globalAlpha = .92; if(!Real.draw(g,'splash_fish'+FISHC.indexOf(f.c))) Real.bead(g,0,0,18,f.c); g.restore(); }
  for(const b of bubbles) Real.bubble(g,b.x,b.y,b.r*1.1);
  // the waterline: a bright edge, a soft glow under it and glints that drift along
  const line = off => { g.beginPath(); for(let x=-STEP;x<=W+STEP;x+=STEP) g.lineTo(x,surf(clamp(x,0,W))+off); };
  line(14); g.lineWidth = 22; g.strokeStyle = `rgba(${shine},.16)`; g.stroke(); line(5); g.lineWidth = 3.5; g.strokeStyle = `rgba(${shine},.85)`; g.stroke();
  for(let i=0;i<16;i++){ const x = (i*97+Math.sin(time*.5+i)*40+time*9*(i%2?1:-1)+W*9)%W, y = surf(x)+18+(i*37%46), w = 16+(i*13%28); g.globalAlpha = .3+.25*Math.sin(time*2+i*2); g.lineWidth = 2.5; g.strokeStyle = `rgb(${shine})`; g.beginPath(); g.moveTo(x-w,y); g.quadraticCurveTo(x,y-5,x+w,y); g.stroke(); } g.globalAlpha = 1;
  for(const r of rings){ const k = r.t/.6, y = surf(r.x)+20; for(const s of [1,.6]){ g.globalAlpha = (1-k)*.6*s; g.lineWidth = 4*s+2; g.strokeStyle = `rgb(${shine})`; g.beginPath(); g.ellipse(r.x,y,(40+k*170*Math.min(1.6,.5+r.p))*s,(8+k*20)*s,0,0,7); g.stroke(); } g.globalAlpha = (1-k)*.55; Real.puff(g,r.x,y-14-k*30*r.p,60+k*90*r.p,'#ffffff'); } g.globalAlpha = 1;
  for(const d of drops){ const v = Math.hypot(d.vx,d.vy), k = 1+Math.min(1.1,v/900); g.save(); g.translate(d.x,d.y); g.rotate(Math.atan2(d.vy,d.vx)); g.scale(k,1/Math.sqrt(k)); Real.drop(g,0,0,d.r*.95); g.restore(); }
  if(flash){ g.globalAlpha = Math.min(1,flash*1.4); g.fillStyle = '#eef8fb'; g.fillRect(-40,-40,W+80,H+80); g.globalAlpha = 1; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for(const w of words){ const p = Math.min(1,w.t*9), z = p<1 ? p*1.2 : 1+.2*Math.max(0,1-(w.t-.11)*8); g.font = `${w.size}px "Lilita One","Arial Rounded MT Bold",sans-serif`; const wide = g.measureText(w.text).width+40, fit = Math.min(1,(W-40)/wide), half = wide*fit/2;
    g.save(); g.translate(clamp(w.x,half,W-half),w.y-w.t*50); g.rotate(w.a*.7); g.scale(z*fit,z*fit); Real.text(g,w.text,0,0,w.size,w.col); g.restore(); }
};
Real.load([...Object.keys(PALS).map(k => 'splash_'+k),'splash_whale','splash_ball','splash_fish0','splash_fish1','splash_fish2','splash_fish3','t_kelp','t_coral0','t_coral1','t_coral2','t_coral3','t_coral4',SKIES[0],SEAS[0]],true).then(scenery);

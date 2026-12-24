/* Wild pals, the realistic look. Runs after the game's own script and swaps the drawing functions; nothing else changes. */
const GROUND = ['g_snow','g_forest','g_basalt','g_water','g_grass','g_sand'], ARENA = [0,1,2,3,4,5].map(i => 'b_'+i), DROPS = {'#ff8fb8':0,'#fff':1,'#ffd23c':2,'#b79bff':3};
const palPics = p => KINDS.flatMap((K,i) => K.p===p ? ['pal'+i,'pal'+i+'b'] : []);
const lit = (y0,y1,stops) => { const q = g.createLinearGradient(0,y0,0,y1); stops.forEach((c,i) => q.addColorStop(i/(stops.length-1),c)); return q; };

// ---------- Creatures ----------
const toonCritter = critter;
critter = function(k,x,y,s,o = {}){
  const st = o.st||1, ev = o.ev||'', B2 = st>=2 && ev[st-2]==='1', A2 = st>=2 && !B2, B3 = st>=3 && B2, A3 = st>=3 && A2, K = KINDS[k], w = K.w, h = K.h, t = o.t||0, pic = 'pal'+k+(B2 ? 'b' : '');
  if(!Real.has(pic)){ Real.load([pic]); return toonCritter(k,x,y,s,o); }
  const col = o.sil ? o.silc||'#33434d' : null, D = (n,f,z) => Real.draw(g,col ? Real.tint(n,col) : n,f,z), part = (n,X,Y,z,r = 0,fx = 1) => { g.save(); g.translate(X,Y); g.rotate(r); g.scale(fx,1); D(n,0,z); g.restore(); };
  g.save(); g.translate(x,y); if(!o.noshadow) Real.shadow(g,0,0,w*s*1.25,15*s,.5);
  g.scale(s*(o.flip ? -1 : 1),s*(o.sy||1)); if(o.rot){ g.translate(0,-h); g.rotate(o.rot); g.translate(0,h); }
  if(B3){ g.save(); g.translate(0,-4); g.rotate(Math.sin(t*2)*.02); g.scale((w+34)/100,h*2.25/170); D('e_cape',0,1); g.restore(); }
  if(B2) for(const d of [-1,1]) part('e_wing',d*w*.55,-h*1.25,1,Math.sin(t*5)*.12*d,d);
  if(A2) for(const d of [-1,1]) for(const yy of st>2 ? [-1.45,-1,-.55] : [-1.25,-.75]) part('e_spike',d*w*.78,yy*h,1,d*(yy+1)*.35,d);
  const br = 1+Math.sin(t*3)*.013; g.save(); g.scale(2-br,br); g.rotate(Math.sin(t*2.1)*.012); D(pic,o.faint ? 2 : o.joy ? 1 : (t*.6+k*.37)%4<.12 ? 2 : 0,1); g.restore();
  if(A2) for(const xx of st>2 ? [-24,-9,9,24] : [-14,0,14]) part('e_claw',xx,-h*.26+Math.abs(xx)*.1,.8);
  if(!col){
    if(B2) for(let i=0;i<4;i++) bit('spark',(i%2 ? 1 : -1)*(w+10+i*5),-h*(.4+i*.42),.35+.3*Math.max(0,Math.sin(t*4+i*1.7)),'#fff');
    if(A3){ part('e_star',0,-h*(K.top==='cap' ? 1.35 : 1.72),1); for(let i=0;i<3;i++){ const a = t*2.2+i*2.094; bit(ORBIT[K.p],Math.cos(a)*(w+30),-h+Math.sin(a)*(h*.5)-6,.75,undefined,a); } }
  }
  if(B3) part('rex_crown',0,(K.ear==='long' ? -h*2-74 : K.top==='cap' ? -h*2.75-20 : K.top==='flame'||K.top==='horn'||K.top==='leaf' ? -h*2-58 : -h*2-36)+Math.sin(t*3)*3,.36);
  g.restore();
};

// ---------- Little pictures ----------
const PIC = {star:'i_star',leaf:'i_leaf',petal:'i_petal',flame:'i_flame',snow:'i_snow',rock:'i_rock',shard:'i_shard',heart:'i_heart',feather:'i_feather',flower:'i_flower'};
const glint = (r,col) => { g.save(); g.globalCompositeOperation = 'lighter'; Real.keep(g,'glint'+r+col,-r*1.6,-r*1.6,r*3.2,r*3.2,g => { g.globalCompositeOperation = 'lighter'; Real.puff(g,0,0,r,col); for(const [a,b] of [[1.5,.10],[.10,1.5]]){ g.save(); g.scale(a,b); Real.puff(g,0,0,r,'#ffffff'); g.restore(); } }); g.restore(); };
const toonBit = bit;
bit = function(type,x,y,s,col,rot = 0){
  g.save(); g.translate(x,y); g.rotate(rot); g.scale(s,s); let ok = true;
  if(type==='spark') glint(17,col && col!=='#fff' ? col : '#fff0b0');
  else if(type==='bubble') Real.bubble(g,0,0,12);
  else if(type==='dust') Real.puff(g,0,0,17,col||'#d8b880');
  else if(type==='dot'){ g.save(); g.globalCompositeOperation = 'lighter'; Real.puff(g,0,0,19,col||'#d6ff7a'); Real.puff(g,0,0,7,'#ffffff'); g.restore(); }
  else if(type==='ring'){ g.globalAlpha *= .8; const q = g.createRadialGradient(0,0,8,0,0,14), c = col||'#ffffff'; q.addColorStop(0,Real.shade(c,.3,0)); q.addColorStop(.65,Real.shade(c,.4,.8)); q.addColorStop(1,Real.shade(c,.3,0)); g.fillStyle = q; g.beginPath(); g.arc(0,0,14,0,7); g.fill(); }
  else if(type==='flower' && col==='#fff') ok = Real.draw(g,'i_flower2');
  else if(type==='flame'){ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .6; Real.puff(g,0,0,18,'#ff7a1c'); g.restore(); ok = Real.draw(g,'i_flame'); }
  else { const n = PIC[type], wash = {'#fff':'rgba(255,255,255,.55)','#b79bff':'rgba(150,110,255,.5)','#ff9fd0':'rgba(255,120,190,.45)','#ffd23c':type==='star' ? 0 : 'rgba(255,200,30,.6)','#ffb3d9':'rgba(255,190,225,.4)'}[col]; ok = !!n && Real.has(n) && Real.draw(g,wash && type!=='heart' ? Real.tint(n,wash) : n); }
  g.restore(); if(!ok) toonBit(type,x,y,s,col,rot);
};

// ---------- Panels, words and simple shapes ----------
rr = function(x,y,w,h,r,fill,line = 5){
  const box = (c = g) => { c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
  if(fill===INK) return Real.keep(g,['box',w|0,h|0,r].join(),x-24,y-20,w+48,h+48,c => { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 22; c.shadowOffsetY = 5; c.fillStyle = 'rgba(20,26,32,.55)'; box(c); c.fill(); });
  if(fill && fill[0]==='#'){ const f = {'#ffd23c':'#f0b428','#5a4a63':'#1c262d'}[fill]||(fill===CREAM ? '#f2f0ea' : fill); box(); g.fillStyle = lit(y,y+h,[Real.shade(f,.28),Real.shade(f,0),Real.shade(f,-.22)]); g.fill(); } else if(fill){ box(); g.fillStyle = fill; g.fill(); }
  if(line){ box(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }
};
txt = function(s,x,y,size,fill = CREAM,line = 8,align = 'center'){ g.font = size+'px "Lilita One","Arial Rounded MT Bold",ui-rounded,sans-serif'; g.textAlign = align; g.textBaseline = 'middle'; if(line) Real.text(g,s,x,y,size,fill); else { g.fillStyle = fill===INK ? '#2a343b' : fill; g.fillText(s,x,y); } };
el = function(x,y,rx,ry,fill,line = 5,rot = 0){ if(!fill) return; g.beginPath(); g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,7); g.fillStyle = line && fill[0]==='#' ? lit(y-ry,y+ry,[Real.shade(fill,.3),Real.shade(fill,-.2)]) : fill; g.fill(); if(line){ g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke(); } };
poly = function(pts,fill,line = 5){ g.save(); const go = d => { g.beginPath(); for(let i=0;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]+d); g.closePath(); }; if(line){ go(4); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill(); } go(0); if(fill){ g.fillStyle = fill; g.fill(); } g.restore(); };

// ---------- The world ----------
const THING = {tuft:['t_grass'],tuft2:['t_drygrass'],bush:['t_bush','t_bush2'],tree:['t_tree','t_tree2'],mush:['t_toad','t_toad2'],lily:['t_lily2','t_lily'],reed:['t_reeds'],shell:['t_shell'],palm:['t_palm','t_palm2'],cactus:['t_cactus'],rock:['t_rock'],rockw:['t_rocksnow'],rockd:['t_rockdark'],pine:['t_pine','t_pine2'],snowman:['t_snowman'],crystal:['t_crystal'],cone:['t_cone'],flower:['t_flower0','t_flower1','t_flower2','t_flower3']};
const WIDE = {tree:46,pine:40,bush:44,cone:80,rock:36,rockw:36,rockd:38,cactus:30,snowman:30,crystal:34,mush:20,palm:34}, plate = {};
// a patch of ground with soft edges, cut once from the big texture
function patch(n,c,x,y,rx,ry,rot = 0,a = 1){
  if(!plate[n]){ const f = Real.fill(g,n,420); if(!f) return; const k = plate[n] = document.createElement('canvas'); k.width = k.height = 420; const q = k.getContext('2d'); q.fillStyle = f; q.fillRect(0,0,420,420); q.globalCompositeOperation = 'destination-in'; const m = q.createRadialGradient(210,210,90,210,210,208); m.addColorStop(0,'#000'); m.addColorStop(.55,'rgba(0,0,0,.85)'); m.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0,0,420,420); }
  c.save(); c.globalAlpha *= a; c.translate(x,y); c.rotate(rot); c.drawImage(plate[n],-rx,-ry,rx*2,ry*2); c.restore();
}
const toonGround = drawGround, toonDeco = deco, blobAt = blobs.map(o => PLACES.findIndex(p => p.g===o.c));
// The ground never changes, so it is painted once in squares, which are then only copied
const made = new Set(), SQ = 400, near = (o,x,y,r) => o.x>x-r && o.x<x+SQ+r && o.y>y-r && o.y<y+SQ+r;
function paintGround(c,x,y){
  for(let b=0;b<6;b++){ const X = (b%3)*BW, Y = (b/3|0)*BH; if(X>x+SQ+4||X+BW<x-4||Y>y+SQ+4||Y+BH<y-4) continue; c.fillStyle = Real.fill(c,GROUND[b],b===3 ? 560 : 420); c.fillRect(X-1,Y-1,BW+2,BH+2); }
  blobs.forEach((o,i) => { const r = o.r*1.7; if(near(o,x,y,r)) patch(GROUND[blobAt[i]],c,o.x,o.y,r,r); });
  for(const o of flat){ if(!near(o,x,y,320)) continue;
    if(o.b===1){ patch('g_dirt',c,o.x,o.y,o.rx*1.1,o.ry*1.1,o.rot,.75); continue; } if(o.b===4){ patch('g_forest',c,o.x,o.y,o.rx,o.ry,o.rot,.28); continue; }
    if(o.b===2) Real.shadow(c,o.x,o.y,o.rx*1.1,o.ry*1.15,.7);
    c.save(); c.translate(o.x,o.y); if(o.b!==2) c.rotate(o.rot); c.scale(1,o.ry/o.rx);
    if(o.b===2){ c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6; Real.puff(c,0,0,o.rx*1.05,'#ff4a0a'); c.globalAlpha = .7; Real.puff(c,0,0,o.rx*.6,'#ffb03a'); }
    else if(o.b===3){ c.globalAlpha = .5; Real.puff(c,0,0,o.rx*1.5,'#d8fbf4'); }
    else { c.globalAlpha = .28; Real.puff(c,0,0,o.rx*1.2,o.b ? '#a86a34' : '#7fa0c8'); c.globalAlpha = .4; Real.puff(c,-8,-o.rx*.35,o.rx,o.b ? '#ffe2a8' : '#ffffff'); }
    c.restore();
    if(o.b===2) patch('g_lava',c,o.x,o.y,o.rx*.95,o.ry*.95,o.rot,.8); else if(o.b===3) patch('g_sand',c,o.x,o.y,o.rx*1.15,o.ry*1.15,o.rot);
  }
}
drawGround = function(x0,y0){
  if(!GROUND.every(Real.has)||!Real.has('g_lava')||!Real.has('g_dirt')) return toonGround(x0,y0);
  const q = cv.width/VW, dot_ = v => Math.round(v*q)/q; // whole dots, so the squares stay sharp
  const square = (x,y) => { const X = dot_(x-x0), Y = dot_(y-y0); made.add(x+','+y+','+q); Real.keep(g,'ground'+x+','+y,X,Y,SQ+2,SQ+2,c => { c.translate(X-x,Y-y); paintGround(c,x,y); },true); }, L = Math.floor(x0/SQ)*SQ, U_ = Math.floor(y0/SQ)*SQ;
  for(let y=U_;y<y0+VH;y+=SQ) for(let x=L;x<x0+VW;x+=SQ) square(x,y);
  ahead: for(let y=U_-SQ;y<y0+VH+SQ;y+=SQ) for(let x=L-SQ;x<x0+VW+SQ;x+=SQ) if(x>-SQ && y>-SQ && x<BW*3 && y<BH*2 && !made.has(x+','+y+','+q)){ square(x,y); break ahead; } // one square around the edge each time, so scrolling doesn't stutter
  for(const o of flat){ const x = o.x-x0, y = o.y-y0; if(o.b!==2||x<-200||x>VW+200||y<-120||y>VH+120) continue; // the lava breathes
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .14+.14*Math.sin(T*1.3+o.x); g.translate(x,y); g.scale(1,o.ry/o.rx); Real.puff(g,Math.sin(T+o.x)*6,0,o.rx*.8,'#ff7a1a'); g.restore(); }
  if(cam.x<BW && cam.y<BH) for(let i=0;i<70;i++){ const x = ((i*173.3+Math.sin(T*.8+i)*24+T*14)%VW), y = ((i*97.7+T*(34+i%5*9))%(VH+20))-10; if(x+x0<BW && y+y0<BH){ g.globalAlpha = .8; Real.puff(g,x,y,3+i%3,'#ffffff'); } } g.globalAlpha = 1; // falling snow
};
deco = function(d,x,y){
  const v = d.v, L = THING[d.type], n = L && L[d.type==='flower' ? v*4|0 : v<.5||!L[1] ? 0 : 1];
  if(d.type==='ember'){ const u = (T*.5+v)%1; g.globalAlpha = 1-u; bit('flame',x,y-10-u*50,.8*d.s); g.globalAlpha = 1; return; }
  if(!n||!Real.has(n)) return toonDeco(d,x,y);
  if(d.type==='palm') patch('g_sand',g,x,y+4,96*d.s,40*d.s); if(d.type!=='lily'&&d.type!=='flower'&&d.type!=='tuft'&&d.type!=='tuft2') Real.shadow(g,x+6*d.s,y,(WIDE[d.type]||18)*1.35*d.s,(WIDE[d.type]||18)*.42*d.s,.55);
  g.save(); g.translate(x,y); if(v*10%1<.5 && d.type!=='tree') g.scale(-1,1); if(d.type==='flower'){ Real.shadow(g,3,0,16*d.s,5*d.s,.4); g.rotate(Math.sin(T*1.3+v*9)*.05); Real.draw(g,n,0,d.s*1.9); g.translate(17*d.s,7*d.s); Real.draw(g,n,0,d.s*1.35); } else Real.draw(g,n,0,d.type.startsWith('tuft') ? d.s*1.5 : d.s); g.restore();
  if(d.type==='cone') for(let i=0;i<3;i++){ const u = (T*.22+v+i/3)%1; g.globalAlpha = (1-u)*.55; Real.puff(g,x+Math.sin(u*5+v*9)*12,y-(76+u*90)*d.s,(16+u*30)*d.s,'#8a7a80'); g.globalAlpha = 1; }
};

// ---------- Battles and the backpack ----------
const toonArena = drawArena, toonCloth = drawCloth;
drawArena = function(pl,r){ const n = ARENA[B.place]; if(!Real.has(n)){ Real.load([n]); return toonArena(pl,r); } const q = cv.width/VW, m = Math.ceil(40*q)/q; Real.keep(g,n+[VW|0,VH|0],-m,-m,VW+2*m,VH+2*m,c => Real.cover(c,n,-m,-m,VW+2*m,VH+2*m,0,.5),true); for(const a of [B.foe,B.me]) Real.shadow(g,a.x,a.y+4,95*a.s,22*a.s,.35); };
drawCloth = function(){ if(!Real.has('x_wood')) return toonCloth(); Real.keep(g,'cloth'+[VW|0,VH|0],0,0,VW,VH,paintCloth,true); };
const paintCloth = function(g){ const f = Real.fill(g,'x_wood',520); g.fillStyle = f; g.fillRect(0,0,VW,VH); const q = g.createRadialGradient(VW/2,VH*.35,VH*.2,VW/2,VH*.45,Math.hypot(VW,VH)*.62); q.addColorStop(0,'rgba(60,34,14,.15)'); q.addColorStop(1,'rgba(24,12,4,.72)'); g.fillStyle = q; g.fillRect(0,0,VW,VH); };
drawIce = function(){ const o = g.globalAlpha; g.beginPath(); for(const [x,y] of [[-110,90],[-124,-30],[-70,-130],[30,-150],[110,-80],[124,40],[70,110]]) g.lineTo(x,y); g.closePath(); const q = g.createLinearGradient(-110,-140,110,110); [['rgba(235,250,255,.85)',0],['rgba(150,210,240,.45)',.35],['rgba(210,240,252,.6)',.6],['rgba(90,160,205,.65)',1]].forEach(([c,t]) => q.addColorStop(t,c)); g.fillStyle = q; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-70,-130); g.lineTo(-40,-30); g.lineTo(-110,90); g.moveTo(-40,-30); g.lineTo(60,-50); g.lineTo(110,-80); g.moveTo(60,-50); g.lineTo(70,110); g.stroke(); for(const [x,y] of [[-60,-90],[40,-120],[85,20]]){ g.save(); g.translate(x,y); glint(22,'#ffffff'); g.restore(); } g.globalAlpha = o; };
drawWave = function(){
  g.beginPath(); g.moveTo(-420,10); g.quadraticCurveTo(-300,-40,-180,-90); g.quadraticCurveTo(-60,-250,90,-230); g.quadraticCurveTo(190,-210,170,-130); g.quadraticCurveTo(120,-180,60,-140); g.quadraticCurveTo(20,-60,150,10); g.closePath(); const q = g.createLinearGradient(0,-240,0,20); q.addColorStop(0,'rgba(190,240,240,.95)'); q.addColorStop(.35,'rgba(40,150,175,.92)'); q.addColorStop(.85,'rgba(8,62,100,.9)'); q.addColorStop(1,'rgba(8,62,100,0)'); g.fillStyle = q; g.fill();
  g.lineWidth = 3; for(let i=0;i<7;i++){ g.strokeStyle = `rgba(220,250,250,${.4-i*.04})`; g.beginPath(); g.moveTo(-380+i*46,4); g.quadraticCurveTo(-150+i*26,-60-i*6,-20+i*14,-214+i*13); g.stroke(); }
  for(let i=0;i<34;i++){ const u = i/33, x = lerp(-30,176,u)+Math.sin(i*7+T*9)*9, y = -232+Math.pow(Math.max(0,u-.55)/.45,2)*104+Math.cos(i*5+T*11)*8; Real.puff(g,x,y,14+i%4*5,'#ffffff'); } for(let i=0;i<16;i++) Real.drop(g,90+Math.sin(i*9)*110,-250-Math.abs(Math.sin(T*8+i))*50,4+i%4*2);
};
drawBoulder = function(){ g.save(); g.translate(0,75); if(!Real.draw(g,'t_rock2',0,2.7)) Real.bead(g,0,-75,75,'#8a7c70'); g.restore(); };
drawTwister = function(x,y){ for(let i=0;i<9;i++){ const yy = y-i*34, rx = 30+i*15, xx = x+Math.sin(T*14+i*.9)*(8+i*3); g.save(); g.translate(xx,yy); g.scale(1,.36); g.globalAlpha *= .85; Real.puff(g,0,0,rx*1.45,i%2 ? '#b8966a' : '#d8c09a'); g.lineWidth = 5; for(let j=0;j<3;j++){ g.strokeStyle = j%2 ? 'rgba(255,240,210,.5)' : 'rgba(90,64,36,.4)'; g.beginPath(); g.arc(0,0,rx*(.55+j*.2),T*16+i+j*2,T*16+i+j*2+2.4); g.stroke(); } g.restore(); } };
drawFireball = function(x,y,r){ if(r<2) return; g.save(); g.globalCompositeOperation = 'lighter'; Real.puff(g,x,y,r*2.4,'#c83208'); for(let i=0;i<7;i++){ const a = T*9+i*.9; Real.puff(g,x+Math.cos(a)*r*.5,y+Math.sin(a*1.3)*r*.5,r*.95,'#ff7a14'); } Real.puff(g,x,y,r*1.1,'#ffd868'); g.restore(); };
drawCloud = function(x,y){ for(let i=0;i<13;i++){ const u = i/12-.5; Real.puff(g,x+u*210,y+Math.sin(i*2.3)*16+Math.abs(u)*18,58-Math.abs(u)*34,i%2 ? '#4a4e5e' : '#6a6e80'); } };
drawBolt = function(pts){ g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'miter'; for(const [w,c] of [[34,'rgba(90,120,255,.18)'],[16,'rgba(150,180,255,.4)'],[5,'#ffffff']]){ g.beginPath(); for(let i=0;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } g.restore(); };

const first = [...GROUND,'g_lava','g_dirt','x_wood',...Object.values(THING).flat(),...Object.values(PIC),'i_flower2','e_cape','e_wing','e_spike','e_claw','e_star','rex_crown',...palPics(4),'pal'+save.buddy,'pal'+save.buddy+'b'];
Real.load(first,true).then(() => Real.load([1,5,3,0,2].flatMap(palPics))).then(() => Real.load(ARENA));

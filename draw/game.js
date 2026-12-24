// ---------- Settings (sizes are on the 600 by 600 paper) ----------
const PEN = 9, CRAYON = 30;          // how thick the marker and the crayon are
const NEAR = 28, ENOUGH = .72;       // a guide line counts as drawn when this much of it has ink this close by
const KEEP = 80;                     // undo steps kept
const COLORS = [['Red','#e8402f'],['Orange','#ff9a2e'],['Yellow','#ffe03c'],['Green','#6cc544'],['Dark green','#2f8a3c'],['Light blue','#8fdcf5'],['Blue','#2f7fe8'],['Purple','#a765d8'],['Pink','#ff7fb5'],['Peach','#ffd0a8'],['Brown','#8a5530'],['Gray','#a3aab5'],['Black','#2b1a2e'],['White','#ffffff'],['Rainbow','rainbow']];

const $ = i => document.getElementById(i), N = 600, RAINBOW = ['#ff5f57','#ff9a2e','#ffe03c','#6cc544','#4fb4f2','#a765d8'], DARK = '#2b1a2e';
const sheet = (n = N) => { const k = document.createElement('canvas'); k.width = k.height = n; return k; };
const store = (k,v) => { try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){} return null; };
const title = s => s[0].toUpperCase()+s.slice(1);
const trace = (c,l) => { c.beginPath(); for(const a of l) a.forEach((q,i) => i ? c.lineTo(q[0],q[1]) : c.moveTo(q[0],q[1])); };
const round = c => { c.lineCap = c.lineJoin = 'round'; return c; };

// ---------- Filling with color ----------
function walls(paintLines){ // which dots of the paper a fill can't cross
  const k = sheet(), c = round(k.getContext('2d',{willReadFrequently:true})); paintLines(c);
  const d = c.getImageData(0,0,N,N).data, w = new Uint8Array(N*N); for(let i=0;i<w.length;i++) w[i] = d[i*4+3]>90 ? 1 : 0; return w;
}
function flood(wall,x,y,mark,v){ // marks everything reachable from x,y; returns how much
  const todo = [y*N+x]; let n = 0; if(wall[todo[0]] || mark[todo[0]]) return 0;
  while(todo.length){
    let i = todo.pop(); if(wall[i] || mark[i]) continue; const row = i-i%N; while(i>row && !wall[i-1] && !mark[i-1]) i--;
    let up = false, down = false;
    for(;i<row+N && !wall[i] && !mark[i];i++){ mark[i] = v; n++;
      const u = i>=N && !wall[i-N] && !mark[i-N], d = i<N*N-N && !wall[i+N] && !mark[i+N];
      if(u && !up) todo.push(i-N); if(d && !down) todo.push(i+N); up = u; down = d; }
  }
  return n;
}
function open(wall,x,y,ok = () => true,far = 16){ // the nearest dot that is not a line
  x = Math.max(0,Math.min(N-1,Math.round(x))); y = Math.max(0,Math.min(N-1,Math.round(y)));
  for(let r=0;r<far;r++) for(let a=0;a<(r ? 16 : 1);a++){ const u = Math.round(x+Math.cos(a*.3927)*r), v = Math.round(y+Math.sin(a*.3927)*r); if(u>=0 && v>=0 && u<N && v<N && !wall[v*N+u] && ok(v*N+u)) return [u,v]; }
  return null;
}
function hue(c,color){ if(color!=='rainbow') return color; const g = c.createLinearGradient(0,60,0,540); RAINBOW.forEach((k,i) => g.addColorStop(i/5,k)); return g; }
function stain(mark,color){ // a colored copy of the marked area, a little bigger so that it reaches under the lines
  const m = sheet(), c = m.getContext('2d'), im = c.createImageData(N,N); for(let i=0;i<mark.length;i++) if(mark[i]) im.data[i*4+3] = 255; c.putImageData(im,0,0);
  const o = sheet(), q = o.getContext('2d'); for(let a=0;a<12;a++) q.drawImage(m,Math.cos(a*Math.PI/6)*3.5,Math.sin(a*Math.PI/6)*3.5);
  q.drawImage(m,0,0); q.globalCompositeOperation = 'source-in'; q.fillStyle = hue(q,color); q.fillRect(0,0,N,N); return o;
}
// The finished example: the lines with every fill done
let lastDone = null; // only the newest is kept: a big picture each, and there are many
function example(d){
  if(lastDone?.d===d) return lastDone.k;
  const lines = d.steps.flatMap(s => s.lines), wall = walls(c => { c.lineWidth = 6; trace(c,lines); c.stroke(); }), k = sheet(), c = round(k.getContext('2d'));
  const mark = new Uint8Array(N*N), hues = [...new Set(d.fills.map(f => f[2]))];
  for(const [x,y,color] of d.fills){ const at = open(wall,x,y); if(at) flood(wall,at[0],at[1],mark,hues.indexOf(color)+1); }
  hues.forEach((h,i) => c.drawImage(stain(mark.map(v => v===i+1 ? 1 : 0),h),0,0));
  if(REAL) pencil(c);
  c.strokeStyle = DARK; c.lineWidth = REAL ? 6 : 8; trace(c,lines); c.stroke(); lastDone = {d,k}; return k;
}
function pencil(c){ // colored pencil: slanted strokes of light and dark, and soft shade towards the bottom
  let s = 7; const r = () => (s = s*16807%2147483647)/2147483647; c.save(); c.globalCompositeOperation = 'source-atop'; c.lineWidth = 2;
  for(let i=0;i<5200;i++){ const x = r()*640-20, y = r()*640-20, l = 14+r()*26; c.strokeStyle = r()<.5 ? 'rgba(255,255,255,.20)' : 'rgba(40,20,30,.13)'; c.beginPath(); c.moveTo(x,y); c.lineTo(x+l*.75,y-l); c.stroke(); }
  c.restore();
}

// ---------- The drawing on the easel ----------
// art = {id, step, ink:[{s:step, p:[x,y,x,y...]}], color:[{f:[x,y],c} or {p:[...],c}], gid:number in the gallery}
let art = null, d = null, past = [], live = new Map(), color = COLORS[1][1], tool = 'bucket', helper = store('drawhelp')!=='0', muted = store('drawmute')==='1', done = false;
let saved = {}; try{ saved = JSON.parse(store('draw1')) || {}; }catch(e){}
const ink = $('ink'), paint = $('paint'), ig = round(ink.getContext('2d')), pg = round(paint.getContext('2d'));
const Q = 2; for(const k of [ink,paint]) k.width = k.height = N*Q; ig.scale(Q,Q); pg.scale(Q,Q);
const coloring = () => art && art.step>=d.steps.length;

function stroke(c,p,w,col){ // a smooth line through the points
  c.lineWidth = w; c.strokeStyle = hue(c,col); c.beginPath(); c.moveTo(p[0],p[1]); if(p.length<3) c.lineTo(p[0]+.01,p[1]);
  for(let i=2;i<p.length-2;i+=2) c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);
  if(p.length>3) c.lineTo(p[p.length-2],p[p.length-1]); c.stroke();
}
function drawInk(c){ for(const s of art.ink) stroke(c,s.p,PEN,DARK); for(const s of live.values()) if(!s.c) stroke(c,s.p,PEN,DARK); }
function redrawInk(){ ig.clearRect(0,0,N,N); drawInk(ig); }
function redrawPaint(){ pg.clearRect(0,0,N,N); for(const o of art.color) dab(o); }
function dab(o){ if(o.p) stroke(pg,o.p,CRAYON,o.c); else { const k = fillOf(o); if(k) pg.drawImage(k,0,0); } }

// How much of a list of guide points has ink close by
function near(points,inks){
  const G = NEAR, grid = new Map(), key = (x,y) => (x/G|0)*1000+(y/G|0);
  for(const s of inks) for(let i=0;i<s.p.length;i+=2){ const x = s.p[i], y = s.p[i+1], a = i ? s.p[i-2] : x, b = i ? s.p[i-1] : y, n = Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/10));
    for(let j=1;j<=n;j++){ const u = a+(x-a)*j/n, v = b+(y-b)*j/n, k = key(u,v); if(!grid.has(k)) grid.set(k,[]); grid.get(k).push(u,v); } }
  let hit = 0; for(const [x,y] of points){ let ok = false; for(let i=-1;i<2 && !ok;i++) for(let j=-1;j<2 && !ok;j++){ const l = grid.get(key(x+i*G,y+j*G)); if(l) for(let q=0;q<l.length;q+=2) if((l[q]-x)**2+(l[q+1]-y)**2<G*G){ ok = true; break; } } if(ok) hit++; }
  return points.length ? hit/points.length : 1;
}
const some = l => l.flatMap(a => a.filter((_,i) => i%4===0 || i===a.length-1));

// A fill stops at the child's own lines. If those have a gap and the color would run into a neighboring part, the traced guide lines close it.
let room = null; const stains = new WeakMap();
function rooms(){
  if(room && room.ink===art.ink) return room;
  const wall = walls(drawInk), traced = d.steps.flatMap((s,i) => s.lines.filter(a => near(some([a]),art.ink.filter(k => k.s===i))>.5));
  const guide = walls(c => { c.lineWidth = 5; trace(c,traced); c.stroke(); }), part = new Uint8Array(N*N), size = [0]; let n = 0;
  for(let y=0;y<N;y+=3) for(let x=0;x<N;x+=3) if(n<250 && !part[y*N+x] && !guide[y*N+x]) size[++n] = flood(guide,x,y,part,n+1>250 ? 250 : n);
  const both = wall.map((v,i) => v|guide[i]); return room = {ink:art.ink,wall,both,part,size};
}
function fillOf(o){
  const e = stains.get(o); if(e && e.ink===art.ink) return e.k;
  const r = rooms(), own = r.part[Math.min(N-1,Math.max(0,o.f[1]))*N+Math.min(N-1,Math.max(0,o.f[0]))], at = own ? open(r.both,...o.f,i => r.part[i]===own) : open(r.wall,...o.f,undefined,8); // nothing to fill when a small part is all ink
  let k = null;
  if(at){
    let m = new Uint8Array(N*N); flood(r.wall,at[0],at[1],m,1); const got = new Float64Array(r.size.length); for(let i=0;i<m.length;i++) if(m[i]) got[r.part[i]]++;
    const here = r.part[at[1]*N+at[0]]; // the part that was tapped; covering much of any other one means a gap
    if(got.some((v,i) => i && i!==here && r.size[i]>250 && v>r.size[i]*.3)){ const b = open(r.both,...at), t = new Uint8Array(N*N); if(b && flood(r.both,b[0],b[1],t,1)>12) m = t; }
    k = stain(m,o.c);
  }
  stains.set(o,{ink:art.ink,k}); return k;
}

function remember(){ past.push({ink:art.ink,color:art.color}); if(past.length>KEEP) past.shift(); }
let saveT; function keepWork(){ clearTimeout(saveT); saveT = setTimeout(saveWork,500); }
function saveWork(){ clearTimeout(saveT); if(art){ if(art.ink.length || art.color.length || art.step) saved[art.id] = art; else delete saved[art.id]; } store('draw1',JSON.stringify(saved)); }

// ---------- The step on the panel, the guide lines and the little pencil that shows the way ----------
let demo = 0;
function guide(){
  const g = $('guide'); demo++; g.replaceChildren(); if(coloring() || !helper) return;
  const path = d.steps[art.step].lines.map(a => 'M'+a.map(q => q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')).join('');
  const add = (t,o) => { const e = document.createElementNS('http://www.w3.org/2000/svg',t); for(const k in o) e.setAttribute(k,o[k]); g.append(e); return e; };
  add('path',{d:path,stroke:'#1e88e5','stroke-width':9,'stroke-dasharray':'.1 17',opacity:.6});
}
function showMe(){
  const g = $('guide'), id = ++demo, lines = d.steps[art.step].lines; g.querySelectorAll('.pencil').forEach(e => e.remove());
  const e = document.createElementNS('http://www.w3.org/2000/svg','g'); e.setAttribute('class','pencil'); e.innerHTML = '<path d="M0 0L10-22L62-74L78-58L26-6Z" fill="#ffd23c" stroke-width="5"/><path d="M0 0L10-22L26-6Z" fill="#ffe9c9" stroke-width="4"/><path d="M62-74L78-58L88-68Q92-80 80-84Q74-88 70-82Z" fill="#ff7fb5" stroke-width="5"/>'; g.append(e);
  const all = lines.flat(), time = Math.min(5200,Math.max(1300,all.length*4.2)), t0 = performance.now();
  requestAnimationFrame(function go(t){ if(id!==demo){ e.remove(); return; } const u = (t-t0)/time; if(u>=1){ e.remove(); return; } const q = all[Math.max(0,Math.floor(u*all.length))]; e.setAttribute('transform',`translate(${q[0]} ${q[1]})`); requestAnimationFrame(go); });
}
function panel(){
  const last = d.steps.length, col = coloring(), c = round($('example').getContext('2d')); $('easel').classList.toggle('color',col);
  $('say').textContent = col ? 'Now color it in!' : d.steps[art.step].say; $('next').textContent = col ? 'Done!' : 'Next';
  $('colors').hidden = $('bucket').hidden = $('crayon').hidden = !col; $('show').disabled = col; $('help').style.visibility = col ? 'hidden' : ''; $('prev').style.visibility = art.step ? '' : 'hidden';
  $('dots').replaceChildren(...[...d.steps,0].map((_,i) => { const e = document.createElement('i'); e.className = i<art.step ? 'did' : i===art.step ? 'now' : ''; return e; }));
  c.clearRect(0,0,N,N);
  if(col) c.drawImage(example(d),0,0);
  else { c.lineWidth = 12; d.steps.slice(0,art.step+1).forEach((s,i) => { c.strokeStyle = i===art.step ? '#1e88e5' : DARK; trace(c,s.lines); c.stroke(); }); }
}
function toStep(n,quiet){
  art.step = n; done = false; $('next').classList.remove('ready'); live.clear(); guide(); panel(); check(true); keepWork();
  if(!quiet || !coloring()){ speak($('say').textContent); } if(!coloring() && helper && !done) showMe();
}
function check(quiet){ // is this step drawn?
  if(coloring()){ $('next').classList.remove('ready'); return; }
  const was = done, inks = art.ink.filter(s => s.s===art.step); done = helper ? inks.length>0 && near(some(d.steps[art.step].lines),inks)>=ENOUGH : inks.length>0; $('next').classList.toggle('ready',done);
  if(done && !was && !quiet && helper){ chime(); sparkle(); }
}
function begin(id){
  d = DRAWINGS.find(o => o.id===id); const s = saved[id]; art = s ? {...s} : {id,step:0,ink:[],color:[]}; past = []; room = null; live.clear();
  only('easel'); layout(); redrawInk(); redrawPaint(); toStep(Math.min(art.step,d.steps.length));
}

const spot = (e,r) => [Math.round((e.clientX-r.left)/r.width*N*10)/10,Math.round((e.clientY-r.top)/r.height*N*10)/10];
let box = null;
$('paper').addEventListener('pointerdown',e => {
  e.preventDefault(); if(e.button>0 || (e.pointerType==='touch' && [...live.values()].some(s => s.pen))) return; audio();
  box = $('ink').getBoundingClientRect(); const q = spot(e,box);
  if(coloring() && tool==='bucket'){ remember(); const o = {f:q.map(Math.round),c:color}; art.color = [...art.color,o]; dab(o); plop(); keepWork(); return; }
  try{ $('paper').setPointerCapture(e.pointerId); }catch(_){}
  demo++; const s = {p:q,s:art.step,pen:e.pointerType==='pen',c:coloring() ? color : null}; live.set(e.pointerId,s); piece(s);
});
function piece(s){ // only the newest bit of a line, so a long one stays fast
  const p = s.p, n = p.length, c = s.c ? pg : ig, m = (i,j) => (p[i]+p[j])/2; c.lineWidth = s.c ? CRAYON : PEN; c.strokeStyle = s.c ? hue(c,s.c) : DARK; c.beginPath();
  if(n<4){ c.moveTo(p[0],p[1]); c.lineTo(p[0]+.01,p[1]); }
  else { if(n<6) c.moveTo(p[0],p[1]); else c.moveTo(m(n-6,n-4),m(n-5,n-3)); c.quadraticCurveTo(p[n-4],p[n-3],m(n-4,n-2),m(n-3,n-1)); }
  c.stroke();
}
$('paper').addEventListener('pointermove',e => { const s = live.get(e.pointerId); if(!s) return; const l = e.getCoalescedEvents?.() || []; for(const x of l.length ? l : [e]){ const q = spot(x,box), n = s.p.length; if(Math.hypot(q[0]-s.p[n-2],q[1]-s.p[n-1])<2) continue; s.p.push(...q); piece(s); } });
const lift = e => {
  const s = live.get(e.pointerId); if(!s) return; live.delete(e.pointerId); remember();
  if(s.c){ art.color = [...art.color,{p:s.p,c:s.c}]; stroke(pg,s.p,CRAYON,s.c); } else { art.ink = [...art.ink,{s:s.s,p:s.p}]; stroke(ig,s.p,PEN,DARK); check(); }
  keepWork();
};
$('paper').addEventListener('pointerup',lift); $('paper').addEventListener('pointercancel',lift);

$('undo').onclick = () => { if(live.size || !past.length) return; const o = past.pop(), inked = o.ink!==art.ink; art.ink = o.ink; art.color = o.color; if(inked) redrawInk(); redrawPaint(); check(true); keepWork(); };
$('fresh').onclick = () => { if(live.size || !(art.ink.length || art.color.length)) return; remember(); art.ink = []; art.color = []; art.gid = null; redrawInk(); redrawPaint(); toStep(0); }; // undo brings it back
$('next').onclick = () => { if(live.size) return; if(coloring()) finish(); else { tick(); toStep(art.step+1); } };
$('prev').onclick = () => { if(!live.size && art.step) toStep(art.step-1); };
$('show').onclick = () => { if(!coloring()){ speak($('say').textContent); showMe(); } };
$('help').onclick = () => { helper = !helper; store('drawhelp',helper ? '1' : '0'); $('help').setAttribute('aria-pressed',helper); done = false; guide(); check(true); };
$('leave').onclick = () => { saveWork(); picker(); };
const press = (sel,b) => document.querySelectorAll(sel).forEach(x => x.setAttribute('aria-pressed',x===b));
for(const [name,c] of COLORS){ const b = document.createElement('button'); b.setAttribute('aria-label',name); b.style.backgroundColor = c; if(c==='rainbow') b.style.background = `conic-gradient(${[...RAINBOW,RAINBOW[0]]})`; b.setAttribute('aria-pressed',c===color); b.onclick = () => { color = c; press('#colors button',b); tick(); }; $('colors').append(b); }
for(const t of ['bucket','crayon']) $(t).onclick = () => { tool = t; press('#bucket,#crayon',$(t)); tick(); };

// ---------- Screens ----------
function only(id){ for(const s of ['pick','easel','wall','party']) $(s).hidden = s!==id; if(id!=='party'){ still(); bits = []; } }
function layout(){
  const cs = getComputedStyle($('easel')), w = innerWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), h = innerHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const side = innerWidth>innerHeight ? Math.min(h,w-76-16-Math.max(230,w*.24)) : Math.min(w,h-Math.max(220,Math.min(330,innerHeight*.3))); document.documentElement.style.setProperty('--side',Math.max(180,side)+'px');
}
addEventListener('resize',layout);
// The picking screen: a row of buttons for the groups, then every group with its cards. A card is only painted when it is about to be seen.
const cards = {}, groups = {}, wait = []; let painting = false;
const painter = new IntersectionObserver(l => { for(const e of l) if(e.isIntersecting){ painter.unobserve(e.target); wait.push(e.target); if(!painting){ painting = true; setTimeout(paintCard,0); } } },{rootMargin:'500px'});
function paintCard(){ // the one nearest the middle of the screen first; stops while a drawing is open, so that the pen stays quick
  painting = wait.length>0 && !$('pick').hidden; if(!painting) return;
  const far = b => { const q = b.getBoundingClientRect(); return Math.abs((q.top+q.bottom-innerHeight)/2); }, b = wait.reduce((a,x) => far(x)<far(a) ? x : a); wait.splice(wait.indexOf(b),1);
  b.firstChild.getContext('2d').drawImage(example(DRAWINGS.find(o => o.id===b.dataset.id)),0,0,300,300); setTimeout(paintCard,0);
}
function section(name){ const h = document.createElement('h2'), box = document.createElement('div'), b = document.createElement('button'); h.textContent = b.textContent = name; box.className = 'cards'; b.className = 'pill'; b.onclick = () => { tick(); $('pick').scrollTo({top:h.offsetTop-$('top').offsetHeight-6,behavior:'smooth'}); }; $('tabs').append(b); $('cards').append(h,box); return {h,box,b}; }
const going = section('Keep going');
DRAWINGS.forEach((o,i) => { const b = cards[o.id] = document.createElement('button'), k = sheet(300); b.className = 'card'; b.dataset.id = o.id; b.style.setProperty('--tilt',[-1.2,.8,-.5,1.3][i%4]+'deg'); b.append(k,title(o.name)); b.onclick = () => { audio(); begin(o.id); }; (groups[o.group] ||= section(o.group)).box.append(b); painter.observe(b); });
function picker(){ // unfinished drawings move to the front
  art = null; demo++; only('pick'); for(const o of DRAWINGS){ const b = cards[o.id], on = !!saved[o.id]; (on ? going : groups[o.group]).box.append(b); b.classList.toggle('on',on); }
  if(!painting) paintCard();
  going.h.hidden = going.box.hidden = going.b.hidden = !Object.keys(saved).length;
}

// ---------- The finished drawing comes alive ----------
let shown = null, run = 0, hop = -9e9;
function flat(){ const k = sheet(900), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0,0,900,900); c.drawImage(paint,0,0,900,900); c.drawImage(ink,0,0,900,900); return k; }
function still(){ run++; }
function alive(pic){
  const id = ++run, k = $('alive'), c = k.getContext('2d'), S = 900, H = 15, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  requestAnimationFrame(function go(t){
    if(id!==run) return; const u = (t-hop)/900, j = u<1 ? Math.abs(Math.sin(u*Math.PI*2))*(1-u)*130 : 0, sq = calm ? 0 : Math.sin(t/260)*.012, sway = calm ? 0 : 1;
    c.fillStyle = '#fff'; c.fillRect(0,0,S,S);
    for(let y=0;y<S;y+=H){ const v = 1-y/S, x = sway*Math.sin(t/420+v*1.6)*26*v*v, a = S-(S-y)*(1+sq)-j; c.drawImage(pic,0,y*pic.height/S,pic.width,H*pic.height/S,x-28,a,S+56,H*(1+sq)+1); }
    requestAnimationFrame(go);
  });
}
function reveal(pic,o,fresh){
  shown = {...o,fresh}; const t = DRAWINGS.find(x => x.id===o.kind); $('wow').textContent = fresh ? `You drew ${/^[aeio]/.test(t.name) ? 'an' : 'a'} ${t.name}!` : t.hello;
  $('again').hidden = $('another').hidden = !fresh; $('trash').hidden = fresh; only('party'); hop = performance.now(); alive(pic); boing(); speak(fresh ? $('wow').textContent+' '+t.hello : t.hello); if(fresh){ fanfare(); confetti(); }
}
$('frame').onclick = () => { if(performance.now()-hop<600) return; hop = performance.now(); boing(); speak(DRAWINGS.find(x => x.id===shown.kind).hello); };
let saving = false;
async function finish(){
  if(saving) return; saving = true; const pic = flat(), mine = art, id = mine.gid || Date.now(); mine.gid = id;
  saveWork(); reveal(pic,{id,kind:mine.id},true);
  try{ const small = await new Promise((ok,no) => pic.toBlob(b => b ? b.arrayBuffer().then(ok,no) : no(new Error('no image')),'image/png')); await db('readwrite',o => o.put({id,kind:mine.id,saved:Date.now(),img:small})); navigator.storage?.persist?.().catch(() => {}); }
  catch(e){ console.error(e); mine.gid = null; toast("Oops, that didn't save"); }
  saving = false;
}
$('again').onclick = () => { only('easel'); layout(); };
$('another').onclick = () => { if(saving) return; if(art) delete saved[art.id]; art = null; saveWork(); picker(); };
$('off').onclick = () => { if(shown.fresh) $('another').click(); else gallery(); };

// ---------- My drawings: kept in this device's own database, apart from Paint's ----------
let dbp, urls = [];
function db(mode,f){
  dbp ||= new Promise((ok,no) => { const q = indexedDB.open('draw-gallery',1); q.onupgradeneeded = () => q.result.createObjectStore('drawings',{keyPath:'id'}); q.onsuccess = () => ok(q.result); q.onerror = () => { dbp = null; no(q.error); }; });
  return dbp.then(b => new Promise((ok,no) => { const t = b.transaction('drawings',mode), q = f(t.objectStore('drawings')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }));
}
async function gallery(){
  let l; try{ l = (await db('readonly',o => o.getAll())).sort((a,b) => b.saved-a.saved); }catch(e){ console.error(e); toast("Oops, that won't open"); return; }
  urls.forEach(u => URL.revokeObjectURL(u)); urls = l.map(o => URL.createObjectURL(new Blob([o.img],{type:'image/png'})));
  $('art').replaceChildren(...l.map((o,i) => { const b = document.createElement('button'), im = new Image(); b.className = 'card'; b.style.setProperty('--tilt',[-1.2,.8,-.5,1.3][i%4]+'deg'); im.src = urls[i]; im.alt = ''; b.append(im,title(DRAWINGS.find(x => x.id===o.kind)?.name || 'drawing')); b.onclick = async () => { audio(); try{ await im.decode(); }catch(e){ return; } reveal(im,{id:o.id,kind:o.kind},false); }; return b; }));
  $('empty').hidden = l.length>0; only('wall');
}
$('mine').onclick = gallery; $('shut').onclick = picker;
$('trash').onclick = () => $('ask').hidden = false; $('no').onclick = () => $('ask').hidden = true;
$('yes').onclick = async () => { $('ask').hidden = true; try{ await db('readwrite',o => o.delete(shown.id)); }catch(e){ toast("Oops, that didn't delete"); return; } for(const k in saved) if(saved[k].gid===shown.id) saved[k].gid = null; saveWork(); gallery(); };
let toastT; function toast(t){ $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true,1800); }

// ---------- Sparkles and confetti ----------
let bits = [], fizzing = false;
function burst(b){ bits.push(...b); if(fizzing) return; fizzing = true; const k = $('fizz'), c = k.getContext('2d'); k.width = innerWidth; k.height = innerHeight; let last = performance.now();
  requestAnimationFrame(function go(t){ const s = Math.min(.05,(t-last)/1000); last = t; c.clearRect(0,0,k.width,k.height); bits = bits.filter(q => (q.t -= s)>0 && q.y<k.height+30);
    for(const q of bits){ q.vy += q.g*s; q.x += q.vx*s; q.y += q.vy*s; q.a += q.w*s; c.save(); c.translate(q.x,q.y); c.rotate(q.a); c.globalAlpha = Math.min(1,q.t*2.5); c.fillStyle = q.c; c.fillRect(-q.r,-q.r*.6,q.r*2,q.r*1.2); c.restore(); }
    if(bits.length) requestAnimationFrame(go); else { fizzing = false; c.clearRect(0,0,k.width,k.height); } }); }
const rnd = (a,b) => a+Math.random()*(b-a);
function confetti(){ burst(Array.from({length:110},(_,i) => ({x:rnd(0,innerWidth),y:rnd(-innerHeight*.5,-10),vx:rnd(-40,40),vy:rnd(120,300),g:120,a:rnd(0,6),w:rnd(-6,6),r:rnd(6,12),t:5,c:RAINBOW[i%6]}))); }
function sparkle(){ const r = $('next').getBoundingClientRect(); burst(Array.from({length:22},(_,i) => { const a = i/22*6.283, v = rnd(140,320); return {x:r.left+r.width/2,y:r.top+r.height/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:300,a,w:5,r:rnd(5,9),t:.9,c:RAINBOW[i%6]}; })); }

// ---------- Sound and voice ----------
let ac, out;
function audio(){
  if(!ac){ const A = window.AudioContext||window.webkitAudioContext; if(!A) return; ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : .4; const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination); }
  if(ac.state!=='running') ac.resume().catch(() => {});
}
function tone(f,at,len,vol=.3,type='triangle',to=f){ if(!ac || ac.state==='closed') return; const t = ac.currentTime+at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(to,t+len); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(.001,t+len); o.connect(g); g.connect(out); o.start(t); o.stop(t+len+.02); }
const tick = () => { audio(); tone(620,0,.09,.2,'sine',820); }, plop = () => tone(300,0,.16,.4,'sine',720), boing = () => tone(180,0,.4,.35,'triangle',520);
const chime = () => [784,988,1319].forEach((f,i) => tone(f,i*.08,.4,.25)), fanfare = () => [523,659,784,1047,784,1047].forEach((f,i) => tone(f,i*.13,i>4 ? .9 : .25,.28));
function speak(text){ if(muted || !window.speechSynthesis) return; try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.pitch = 1.2; speechSynthesis.speak(u); }catch(e){} }
function sound(){ $('snd').setAttribute('aria-pressed',!muted); $('snd').querySelector('.yes').style.display = muted ? 'none' : ''; $('snd').querySelector('.nope').style.display = muted ? '' : 'none'; if(out) out.gain.value = muted ? 0 : .4; }
$('snd').onclick = () => { muted = !muted; store('drawmute',muted ? '1' : '0'); audio(); sound(); if(muted && window.speechSynthesis) speechSynthesis.cancel(); };

for(const n of ['touchstart','touchmove','gesturestart','dblclick','contextmenu']) document.addEventListener(n,e => { if(!e.target.closest('button,a,#pick,#wall')) e.preventDefault(); },{passive:false});
addEventListener('pagehide',saveWork); document.addEventListener('visibilitychange',() => { if(document.hidden) saveWork(); });
$('help').setAttribute('aria-pressed',helper); sound(); layout(); picker();
if(REAL){ document.documentElement.style.setProperty('--wood',`linear-gradient(rgba(40,20,6,.25),rgba(24,12,4,.5)),url(../real/art/x_wood.webp?v=${Real.info('x_wood')?.v||1})`); Real.load(['x_wood'],true); }

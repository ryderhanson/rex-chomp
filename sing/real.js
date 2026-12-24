/* Critter choir, the realistic look. Runs after the game's own script and swaps the drawing functions; nothing else changes. */
const VIEW = {island:['k_island','k_islandnight'],sea:['k_sea','k_seanight'],snow:['k_snow','k_snownight'],space:['k_space','k_space2'],candy:['k_candy','k_candynight']};
const FLOOR = {island:['g_grass','g_dirt','g_water'],sea:['g_sand','g_sand','g_sand'],snow:['g_snow','x_ice','g_water'],space:['g_moon','g_moon','g_basalt'],candy:['g_candy','g_choc','g_candy']};
const BIG = {island:'t_palm',sea:'t_kelp',snow:'t_pine',space:'t_gem',candy:'t_lolly0'}, SMALL = {island:'t_toad',sea:'t_coral0',snow:'t_snowman',space:'t_rocket',candy:'t_gum1'}, BZ = {island:1.15,sea:1.25,snow:1.25,space:1.3,candy:1.15}, SZ = {island:1.7,sea:1,snow:1.2,space:1.1,candy:1.1};
const FLOWERS = ['#ff5fa2','#fff','#ffd23c','#b58cff'], SKYPAL = {island:'sun',sea:'sea',snow:'snow',space:'space',candy:'candy'};
const placeArt = p => [...VIEW[p],...FLOOR[p],BIG[p],SMALL[p],...(p==='island' ? ['s_sun0','s_moon0','t_flower0','t_flower1','t_flower2','t_flower3','t_grass','t_fern'] : ['s_'+SKYPAL[p]+0,'s_'+SKYPAL[p]+1]),...({sea:['t_coral1','t_coral2','t_shell'],snow:['t_rocksnow','t_flower1'],space:['i_star','t_rockmoon'],candy:['t_lolly1','t_lolly2','t_lolly3','t_cane']}[p]||[])];

// ---------- Singers (critter() in the game still does the bouncing): four pictures each, picked by how open the mouth is (or which side of the drum is hit) ----------
const GLOW = ['#ff6a50','#ffb050','#ffe45a','#8af060','#60c8ff'];
for(const k in KINDS){ const K = KINDS[k], toon = K.draw; K.draw = (c,o,cols) => {
  const n = 'choir_'+k+(cols===K.col[1] ? 1 : 0); if(!Real.has(n)) return toon(c,o,cols); let f = 0; const m = o.m.map(v => v||0), v = Math.max(...m);
  if(k==='drum'||k==='shake') f = o.hit[0]>.3 && o.hit[0]>=o.hit[1] ? 1 : o.hit[1]>.3 ? 2 : o.blink||o.joy>.5 ? 3 : 0; else if(k==='chicks') f = v>.15 ? 1+m.indexOf(v) : 0; else f = v>.6 ? 2 : v>.14 ? 1 : o.blink ? 3 : 0;
  Real.draw(c,n,f);
  if(k==='plink'||k==='robot') (o.lit||[]).forEach((l,i) => { if(!(l>.05)) return; const q = -1.15+i*.5, x = k==='plink' ? -20+Math.sin(q)*62 : -27+i*18, y = k==='plink' ? -28-Math.cos(q)*62 : -44, a = c.globalAlpha; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a*Math.min(1,l); Real.puff(c,x,y,k==='plink' ? 46 : 20,GLOW[i]); c.restore(); });
}; }

// ---------- Scenery ----------
const toonScene = scenery, toonSun = drawSun, toonFriend = drawFriend, toonFlower = drawFlower;
let asked = {};
scenery = function(n){
  const pl = PLACES[place], need = placeArt(pl);
  if(!need.every(Real.has)){ if(!asked[pl]){ asked[pl] = 1; Real.load(need).then(() => { if(need.every(Real.has)){ minis = {}; if(PLACES[place]===pl) bgs = [scenery(0),scenery(1)]; } }); } return toonScene(n); }
  const q = cv.width/W, k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const c = k.getContext('2d'); c.scale(q,q); let seed = 7; const r = () => (seed = (seed*16807)%2147483647)/2147483647;
  const hz_ = top_-62, [top,side,far] = FLOOR[pl], lay = (t,y,h,z,sy) => { c.save(); c.beginPath(); c.rect(0,y,W,h); c.clip(); c.translate(0,y); c.scale(1,sy); c.fillStyle = Real.fill(c,t,z); c.fillRect(0,0,W,h/sy); c.restore(); }, wash = (y,h,...st) => { const f = c.createLinearGradient(0,y,0,y+h); st.forEach((s,i) => f.addColorStop(i/(st.length-1),s)); c.fillStyle = f; c.fillRect(0,y,W,h); };
  Real.cover(c,VIEW[pl][n],0,0,W,(hz_+3)/.965,1);
  // the water or land all around the stage
  lay(far,hz_,H-hz_,360,.3); const DEEP = {island:['rgba(150,215,235,.75)','rgba(10,84,130,.72)','rgba(4,44,84,.88)'],sea:['rgba(40,150,185,.85)','rgba(16,96,140,.72)','rgba(6,44,80,.85)'],snow:['rgba(205,226,240,.85)','rgba(70,130,165,.72)','rgba(24,66,104,.88)'],space:['rgba(60,40,84,.6)','rgba(28,18,48,.72)','rgba(8,6,20,.9)'],candy:['rgba(255,214,226,.85)','rgba(240,140,184,.78)','rgba(190,80,130,.88)']}[pl]; wash(hz_,H-hz_,...DEEP);
  if(pl!=='space'&&pl!=='sea') for(let i=0;i<46;i++){ const x = r()*W, y = hz_+4+r()*r()*(H-hz_)*.8, w = 14+r()*50; c.globalAlpha = .10+r()*.22; c.save(); c.translate(x,y); c.scale(1,.05); Real.puff(c,0,0,w,'#ffffff'); c.restore(); } c.globalAlpha = 1;
  // the stage: a slab with an earthy side and a living top
  c.save(); c.translate(0,52); island(c); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 40*q; c.fillStyle = '#20160f'; c.fill(); c.restore();
  for(let i=34;i>=0;i-=2){ c.save(); c.translate(0,i); island(c); c.clip(); c.fillStyle = Real.fill(c,side,240); c.fillRect(0,0,W,H); c.fillStyle = `rgba(0,0,0,${.12+i/34*.5})`; c.fillRect(0,0,W,H); c.restore(); }
  c.save(); island(c); c.clip(); lay(top,top_-60,bot-top_+140,330,.55); if(pl==='candy') wash(top_-60,200,'rgba(255,255,255,.12)','rgba(255,255,255,0)');
  for(let i=0;i<10;i++){ c.save(); c.translate(r()*W,mix(top_,bot,r())); c.scale(1,.2); c.globalAlpha = .16; Real.puff(c,0,0,70+r()*120,i%2 ? '#fff6d8' : '#0c1a10'); c.restore(); }
  for(let i=6;i>0;i--){ island(c); c.lineWidth = i*7; c.strokeStyle = 'rgba(0,0,0,.05)'; c.stroke(); } island(c); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); c.restore();
  const put = (name,x,y,z,f = 1) => { const a = Real.info(name); Real.shadow(c,x+6*z,y,a.w*a.s*z*.34,9*z,.5); c.save(); c.translate(x,y); c.scale(z*f,z); Real.draw(c,name); c.restore(); };
  if(pl==='island') for(let i=0;i<70;i++){ const a = r()*TAU, x = W/2+Math.cos(a)*W*.455, y = mix(top_-26,bot+22,.5+Math.sin(a)*.47); c.save(); c.translate(x,y+8); const z = .4+r()*.35; c.scale(z,z); Real.draw(c,'t_grass'); c.restore(); }
  put(BIG[pl],W*.19,top_+2,.72*BZ[pl],-1); put(SMALL[pl],W*.87,top_+10,.7*SZ[pl]); put(BIG[pl],W*.1,top_+24,BZ[pl]); put(SMALL[pl],W*.93,top_+34,SZ[pl],-1);
  if(n&&pl!=='space'){ c.globalCompositeOperation = 'multiply'; c.fillStyle = pl==='candy' ? 'rgba(130,84,170,.75)' : 'rgba(52,72,140,.78)'; c.fillRect(0,hz_+3,W,H); c.globalCompositeOperation = 'source-over'; } // moonlight
  return k;
};

// ---------- The friend in the sky ----------
const friendPic = (n,x,y,a,f,glow) => { const p = calm?0:Math.cos(beat()*TAU)*.03, z = 1+p+sunJoy*.12; g.save(); g.globalAlpha = a; g.translate(x,y); g.scale(z,z); if(glow){ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a*.55; Real.puff(g,0,0,glow[1],glow[0]); g.restore(); } Real.draw(g,n,f); g.restore(); };
drawSun = function(){ if(!Real.has('s_sun0')||!Real.has('s_moon0')) return toonSun(); const {x,y} = sun(), k = nightK; if(k<1) friendPic('s_sun0',x,y,1-k,sunJoy>.25 ? 1 : 0,['#ffc860',170]); if(k>0) friendPic('s_moon0',x,y,k,sunJoy>.25 ? 1 : 2,['#8aa0d8',140]); g.globalAlpha = 1; };
drawFriend = function(){ const {x,y} = sun(), pl = SKYPAL[PLACES[place]], n = 's_'+pl+(nightK>.5 ? 1 : 0); if(!Real.has(n)) return toonFriend(); friendPic(n,x,y+(calm?0:Math.sin(time*1.3)*5),1,sunJoy>.25 ? 1 : nightK>.5 ? 2 : 0,{sea:['#ff9ad0',110],snow:['#d8ecff',120]}[pl]); };
ambient = function(){
  const pl = PLACES[place]; if(calm) return; for(let i=0;i<26;i++){ const a = (i*.618)%1, sp = 26+(i%5)*13, span = shelf+60, fall = (time*sp*(pl==='candy' ? .7 : 1)+((i*.37)%1)*span*3)%span-30;
    if(pl==='sea') Real.bubble(g,W*a+Math.sin(time*1.6+i)*14,span-((time*sp+a*span*3)%span),6+(i%4)*3);
    else if(pl==='snow'){ g.globalAlpha = .9; Real.puff(g,W*a+Math.sin(time*.8+i)*30,fall,4+(i%4)*1.8,'#ffffff'); }
    else if(pl==='space'){ const x = W*a, y = ((i*.37)%1)*(top_-90)+10, d = 8+(i%3)*4; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4+.4*Math.sin(time*2.2+i*1.7); g.translate(x,y); Real.puff(g,0,0,d*.6,'#fff4d8'); g.scale(1,.07); Real.puff(g,0,0,d*1.8,'#ffffff'); g.restore(); }
    else if(pl==='candy'){ g.save(); g.globalAlpha = .95; g.translate(W*a+Math.sin(time+i)*20,fall); g.rotate(time*.9+i); g.scale(1,.36); Real.bead(g,0,0,9,['#ff5f7e','#ffd23c','#7a8cff','#ffffff','#6cc544'][i%5]); g.restore(); }
  } g.globalAlpha = 1;
};
drawFlower = function(f){
  const pl = PLACES[place], k = Math.min(1,f.t*5), z = (k<1?k*1.15:1)*f.r*depth(f.y), i = Math.max(0,FLOWERS.indexOf(f.col)), n = {island:'t_flower'+i,sea:['t_coral0','t_coral1','t_coral2','t_shell'][i],snow:'t_flower1',space:'i_star',candy:'t_lolly'+i}[pl]; if(!Real.has(n)) return toonFlower(f);
  Real.shadow(g,f.x,f.y,17*z,5*z,.45); g.save(); g.translate(f.x,f.y); g.rotate(f.a+(calm?0:Math.sin(beat()*Math.PI+f.x)*.12)); const s = z*{island:1.7,sea:.5,snow:1.7,space:1.7,candy:.42}[pl]; g.scale(s,s); if(pl==='space') g.translate(0,-18-(calm?0:Math.sin(time*2+f.x)*3)); Real.draw(g,n); g.restore();
};

// ---------- Shelf, notes and small shapes ----------
drawShelf = function(sw){ const dark = nightK>.5, wood = Real.has('x_wood'); Real.keep(g,['shelf',W|0,H|0,dark,wood].join(),0,shelf-40,W,H-shelf+40,c => paintShelf(c,sw),true); };
const paintShelf = function(g,sw){ const x = W/2-sw/2, h = H-shelf+60, f = Real.fill(g,'x_wood',520), box = () => { g.beginPath(); g.roundRect(x,shelf,sw,h,34); }; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26*D; box(); g.fillStyle = f||'#a8743c'; g.fill(); g.restore(); const q = g.createLinearGradient(0,shelf,0,H); q.addColorStop(0,'rgba(255,240,210,.35)'); q.addColorStop(.08,'rgba(60,30,10,.12)'); q.addColorStop(1,nightK>.5 ? 'rgba(20,16,50,.72)' : 'rgba(40,18,4,.55)'); box(); g.fillStyle = q; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,240,214,.55)'; g.stroke(); };
drawNote = function(col){ Real.keep(g,'note'+col,-24,-52,60,70,c => paintNote(c,col)); };
const paintNote = function(g,col){ const p = path('M6 -4L6 -40C12 -30 24 -32 22 -18'); g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 8; g.lineWidth = 5; g.strokeStyle = Real.shade(col,-.12); g.stroke(p); g.restore(); g.save(); g.translate(-3,-2); g.scale(1,.75); Real.bead(g,0,0,11,col); g.restore(); };
dot = function(c,x,y,r,fill,line = 0,ry = r){ if(!fill||r<=0) return; if(fill===INK) return Real.shadow(c,x,y,r*1.25,ry*1.35,2.2); if(fill==='#f1d9a4'||fill==='#c9b4f0') return Real.shadow(c,x,y,r,ry*1.2,.6); c.save(); c.translate(x,y); c.scale(1,ry/r); line ? Real.bead(c,0,0,r,fill) : Real.puff(c,0,0,r*1.4,fill); c.restore(); };
const singers = Object.keys(KINDS).flatMap(k => ['choir_'+k+0,'choir_'+k+1]);
document.querySelectorAll('#places button').forEach((b,i) => { const n = VIEW[PLACES[i]][0], a = Real.info(n); if(a){ b.style.background = `url(../real/art/${n}.webp?v=${a.v}) 30% 100%/auto 100%`; b.firstElementChild.style.opacity = 0; } });
asked[PLACES[place]] = 1;
Real.load([...singers,'x_wood',...placeArt(PLACES[place])],true).then(() => { minis = {}; resize(); return Real.load(PLACES.flatMap(placeArt)); }).then(() => { minis = {}; });

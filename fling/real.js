/* Dino fling, the realistic look. Runs after the game's own script and swaps the drawing functions; nothing else changes. */
const LAND = { // for each kind of place: the view, what the ground is made of, what covers it, and what stands on it
  flower:['k_meadow','g_dirt','g_grass',['t_tree','t_bush','t_tree2','t_bush2']], palm:['k_beach','g_sand','g_sand',['t_palm','t_rock','t_palm2']], pine:['k_snow','g_dirt','g_snow',['t_pine','t_pine2','t_rocksnow']], moon:['k_space','g_moon','g_moon',['t_rockmoon']],
  jungle:['k_jungle','g_dirt','g_forest',['t_palm','t_fern','t_tree2','t_fern']], volcano:['k_volcano','g_basalt','g_basalt',['t_rockdark','t_rockdark','t_cone']], sea:['k_sea','g_sand','g_sand',['t_coral0','t_kelp','t_coral1','t_coral2','t_kelp','t_coral3']], candy:['k_candy','g_choc','g_candy',['t_lolly0','t_cane','t_gum0','t_lolly1','t_gum1','t_lolly2']]};
const BLOCKS = ['x_wood','x_ice','x_stone','x_roof','x_slingb','x_slingf','x_boulder','x_jelly','x_pop','x_mush','x_balloon','i_star','i_corn','fling_R','fling_D','fling_T','fling_B'];
const placeNeeds = w => { const i = WORLDS.indexOf(w), L = LAND[w.deco]; return [L[0],L[1],L[2],...L[3],'fling_grump'+i,...(LEVELS.slice(i*5,i*5+5).some(l => l[2].includes('k')) ? ['fling_grumpking'+i] : []),...(w.deco==='flower' ? ['t_grass','t_flower0','t_flower1','t_flower2'] : w.deco==='jungle' ? ['t_grass'] : [])]; };
const toon = {paintBack,drawDino,drawGrump,drawBox,star,slingBack,slingFront,drawBalloon,drawChip,drawCorn};
let here = 0;

paintBack = function(){
  if(!W || !back.width) return; const need = placeNeeds(W), w = W, mine = ++here;
  if(!need.every(Real.has)){ toon.paintBack(); Real.load([...need,...BLOCKS],true).then(() => { if(mine===here && w===W && Real.has(need[0])) paintReal(); }); const n = WORLDS[WORLDS.indexOf(W)+1]; if(n) Real.load(placeNeeds(n)); return; }
  paintReal();
};
function paintReal(){
  const c = back.getContext('2d'), [view,under,over,props] = LAND[W.deco], U = S/40; let seed = 7+level; const r = (a,b) => { seed = (seed*16807)%2147483647; return a+(seed%10000)/10000*(b-a); }; for(let i=0;i<5;i++) r(0,1);
  c.setTransform(dpr,0,0,dpr,0,0); Real.cover(c,view,0,0,sw,GY/.965+2,1,((level%5)+.5)/5);
  for(let i=0;i<9;i++){ const n = props[(i+level)%props.length], x = (i+r(.1,.9))*sw/9, k = r(.85,1.35)*U; Real.shadow(c,x+8*U,GY+2*U,44*k,8*k,.5); c.save(); c.translate(x,GY+3*U); c.scale(i%2 ? k : -k,k); Real.draw(c,n); c.restore(); }
  // the ground, seen a little from above, with what grows on it along the top
  const soil = (n,y,h,a) => { c.save(); c.globalAlpha = a; c.beginPath(); c.rect(0,y,sw,h); c.clip(); c.translate(0,GY); c.scale(1,.55); c.fillStyle = Real.fill(c,n,Math.round(190*U)); c.fillRect(0,(y-GY)/.55,sw,h/.55); c.restore(); };
  soil(over,GY,sh-GY,1); let q = c.createLinearGradient(0,GY,0,sh); q.addColorStop(0,'rgba(0,0,0,.05)'); q.addColorStop(.3,'rgba(0,0,0,.12)'); q.addColorStop(1,'rgba(10,8,14,.5)'); c.fillStyle = q; c.fillRect(0,GY,sw,sh-GY); q = c.createLinearGradient(0,GY-7*U,0,GY+3*U); q.addColorStop(0,'rgba(0,0,0,0)'); q.addColorStop(1,'rgba(0,0,0,.28)'); c.fillStyle = q; c.fillRect(0,GY-7*U,sw,10*U);
  if(W.deco==='flower'||W.deco==='jungle') for(let x=0;x<sw;x+=13*U){ c.save(); c.translate(x+r(-6,6)*U,GY+r(5,12)*U); const k = r(.3,.55)*U; c.scale(k,k); Real.draw(c,'t_grass'); c.restore(); }
  if(W.deco==='flower') for(let i=0;i<16;i++){ const k = r(.5,.75)*U; c.save(); c.translate(r(0,sw),GY+r(16,40)*U); c.scale(k,k); Real.draw(c,'t_flower'+i%3); c.restore(); }
}

drawDino = function(c,k,mood,look){ if(!Real.draw(c,'fling_'+k,mood==='calm' ? 0 : 1)) toon.drawDino(c,k,mood,look); };
drawGrump = function(c,o,near){ const f = o.happy ? 2 : near||time-o.hurt<1.2 ? 1 : 0; if(!Real.draw(c,'fling_grump'+(o.k==='k' ? 'king' : '')+WORLDS.indexOf(W),f)) toon.drawGrump(c,o,near); };

// Blocks are cut from their material once, with rounded and shaded edges, and then only copied
const cuts = {}, FACE = {w:'x_wood',i:'x_ice',s:'x_stone',r:'x_roof',t:0};
function cutBlock(o,w,h){
  const n = o.k==='t' ? LAND[W.deco][1] : FACE[o.k], top = LAND[W.deco][2]; if(!Real.has(n)||o.k==='t'&&!Real.has(top)) return null;
  const v = o.seed ? (o.seed*7|0)%4 : 0, key = [o.k,w|0,h|0,v,o.k==='t' ? W.deco : ''].join(); if(cuts[key]) return cuts[key];
  const k = document.createElement('canvas'), d = dpr; k.width = Math.ceil(w*d)+4; k.height = Math.ceil(h*d)+4; const c = k.getContext('2d'); c.translate(k.width/2,k.height/2); c.scale(d,d);
  const shape_ = (i = 0) => { c.beginPath(); if(o.k==='r'){ c.moveTo(-w/2+i,h/2-i); c.lineTo(w/2-i,h/2-i); c.lineTo(0,-h/2+i); c.closePath(); } else c.roundRect(-w/2+i,-h/2+i,w-i*2,h-i*2,o.k==='t' ? [S*.2,S*.2,0,0] : S*(o.k==='s' ? .13 : .07)); };
  c.save(); shape_(); c.clip(); c.save(); if(o.k==='w'&&h>w) c.rotate(Math.PI/2); c.translate(v*S*1.3,v*S*.9); c.fillStyle = Real.fill(c,n,Math.round(S*(o.k==='t' ? 4 : 3))); c.fillRect(-w-h-v*S*2,-w-h-v*S*2,(w+h+v*S*2)*2,(w+h+v*S*2)*2); c.restore();
  if(o.k==='t'){ c.save(); c.beginPath(); c.moveTo(-w/2,-h/2); c.lineTo(w/2,-h/2); for(let x=w/2;x>=-w/2-4;x-=S*.12) c.lineTo(x,-h/2+S*(.34+.1*Math.sin(x*1.7)+.06*Math.sin(x*4.1))); c.closePath(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = S*.2*d; c.fillStyle = Real.fill(c,top,Math.round(S*4)); c.fill(); c.restore(); }
  const q = c.createLinearGradient(0,-h/2,0,h/2); q.addColorStop(0,'rgba(255,255,255,.22)'); q.addColorStop(.25,'rgba(255,255,255,0)'); q.addColorStop(.7,'rgba(0,0,0,.05)'); q.addColorStop(1,'rgba(0,0,0,.38)'); c.fillStyle = q; c.fillRect(-w/2,-h/2,w,h);
  for(let i=5;i>0;i--){ shape_(); c.lineWidth = i*S*.035; c.strokeStyle = 'rgba(0,0,0,.13)'; c.stroke(); } c.restore();
  if(o.k!=='t'){ c.save(); shape_(S*.035); c.clip(); c.beginPath(); c.moveTo(-w/2,-h/2+S*.05); c.lineTo(w/2,-h/2+S*.05); if(o.k!=='r'){ c.moveTo(-w/2+S*.05,-h/2); c.lineTo(-w/2+S*.05,h/2); } c.lineWidth = S*.035; c.strokeStyle = o.k==='i' ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.35)'; c.stroke(); c.restore(); }
  return cuts[key] = k;
}
drawBox = function(c,o){
  const w = o.w*S, h = o.h*S, pic = (n,kx,ky,y = 0) => { c.save(); c.translate(0,y); c.scale(kx,ky); const ok = Real.draw(c,n); c.restore(); if(!ok) toon.drawBox(c,o); };
  if(o.k==='o') return pic('x_boulder',o.r*S/99,o.r*S/99);
  if(o.k==='m'){ const e = time-(o.boing??-9), q = e<.5 ? Math.sin(e*25)*(.5-e)*.4 : 0; return pic('x_mush',(1+q)*w/64,(1-q)*h/97,h/2); }
  if(o.k==='j'){ const q = calm ? 0 : Math.sin(time*5+o.seed)*.02; return pic('x_jelly',w/200*(1+q),h/200*(1-q)); }
  if(o.k==='p') return pic('x_pop',w/193,h/173,-h*.07);
  const k = cutBlock(o,w,h); if(!k) return toon.drawBox(c,o); c.drawImage(k,-k.width/dpr/2,-k.height/dpr/2,k.width/dpr,k.height/dpr);
  if(o.k!=='t' && o.k!=='r' && o.hp<o.full*.7){ const x = -w/2, y = -h/2; c.lineCap = c.lineJoin = 'round'; const crack = () => { c.beginPath(); c.moveTo(x+w*.5,y+2); c.lineTo(x+w*.41,y+h*.16); c.lineTo(x+w*.35,y+h*.3); c.lineTo(x+w*.52,y+h*.42); c.lineTo(x+w*.6,y+h*.55); c.lineTo(x+w*.5,y+h*.78); c.lineTo(x+w*.45,y+h-2); if(o.hp<o.full*.35){ c.moveTo(x+2,y+h*.4); c.lineTo(x+w*.2,y+h*.37); c.lineTo(x+w*.35,y+h*.3); c.moveTo(x+w*.6,y+h*.55); c.lineTo(x+w*.8,y+h*.6); c.lineTo(x+w-2,y+h*.7); } }; c.save(); c.translate(S*.025,S*.025); crack(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = S*.03; c.stroke(); c.restore(); crack(); c.strokeStyle = o.k==='i' ? 'rgba(20,70,110,.75)' : 'rgba(18,10,6,.85)'; c.lineWidth = S*.055; c.stroke(); }
};
const atSling = n => { g.save(); g.translate(px(SX),py(0)); g.scale(S/100,S/100); const ok = Real.draw(g,n); g.restore(); return ok; };
slingBack = () => { atSling('x_slingb') || toon.slingBack(); };
slingFront = () => { Real.shadow(g,px(SX),py(-.04),S*.8,S*.14,.5); atSling('x_slingf') || toon.slingFront(); };
band = function(x,y,hold){ const e = hold||{x:SX,y:SY-.1}, X = px(e.x-.25), Y = py(e.y-.1), k = 1/(1+Math.hypot(e.x-SX,e.y-SY)*.22); g.lineCap = 'round'; for(const [w,c,o] of [[.23,'#3a0f0a',.02],[.19,'#a82a1a',0],[.07,'#e8755e',-.045]]){ g.beginPath(); g.moveTo(px(x),py(y)+S*o); g.lineTo(X,Y+S*o); g.lineWidth = S*w*k; g.strokeStyle = c; g.stroke(); } };
drawBalloon = function(q){ g.save(); g.translate(px(q.x),py(q.y+1.95)); g.rotate(Math.sin(time*1.7+q.x)*.05); g.scale(S/100,S/100); const ok = Real.draw(g,'x_balloon'); g.restore(); if(!ok) toon.drawBalloon(q); };
const CHIP = {[MAT.w.col]:'x_wood',[MAT.i.col]:'x_ice',[MAT.s.col]:'x_stone',[MAT.r.col]:'x_roof'};
drawChip = function(b){ const n = CHIP[b.col], r = b.r*S; g.save(); g.translate(px(b.x),py(b.y)); g.rotate(b.a); if(n && Real.has(n)){ const {im} = Real.pics[n], k = (b.life*997|0)%300; g.beginPath(); g.moveTo(-r,-r*.4); g.lineTo(r*.5,-r*.6); g.lineTo(r,r*.2); g.lineTo(-r*.3,r*.6); g.closePath(); g.save(); g.clip(); g.drawImage(im,k,k,110,70,-r,-r*.7,r*2,r*1.4); g.restore(); g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.45)'; g.stroke(); } else Real.bead(g,0,0,r*.8,b.col); g.restore(); };
drawCorn = function(b){ g.save(); g.translate(px(b.x),py(b.y)); g.rotate(b.a); const k = b.r*S/9; g.scale(k,k); if(!Real.draw(g,'i_corn')) Real.bead(g,0,0,9,'#f4ecd4'); g.restore(); };
star = function(c,x,y,r,a,col){ const n = {'#ff7ab8':'rgba(255,70,150,.6)','#39b8ee':'rgba(30,150,240,.65)','#6cc544':'rgba(70,190,50,.6)','#fff':'rgba(255,255,255,.6)'}[col]; c.save(); c.translate(x,y); c.rotate(a); c.scale(r/11,r/11); const ok = Real.draw(c,n ? Real.tint('i_star',n) : 'i_star'); c.restore(); if(!ok) toon.star(c,x,y,r,a,col); };
dot = function(c,x,y,r,fill,line = 0,ry = r){ if(!fill) return; c.save(); c.translate(x,y); c.scale(1,ry/r); fill[0]==='#' && line ? Real.bead(c,0,0,r,fill) : Real.puff(c,0,0,r*1.5,fill); c.restore(); };
text = function(t,x,y,size,col = CREAM){ g.font = `${size}px "Lilita One","Arial Rounded MT Bold",sans-serif`; g.textAlign = 'center'; const half = g.measureText(t).width/2+10; Real.text(g,t,clamp(x,half,Math.max(half,sw-half)),y,size,col); };
shape = function(c,d,fill){ c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 12; c.fillStyle = fill||'#fff'; c.fill(path(d)); c.restore(); };
Real.load([...placeNeeds(W),...BLOCKS],true).then(paintBack);

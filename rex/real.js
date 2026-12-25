/* Rex chomp, the realistic look. Runs after the game's own script and swaps the drawing functions; nothing else changes. */
const PART = ['up','jaw','arm','neck'], coat = () => DUO ? [0,2][rex.side] : level%4;
const need = i => PART.map(p => 'rex_'+p+i);
drawFood = function(f){
  const s = f.k==='boot'||f.k==='pepper' ? 1.08 : f.z; g.save(); g.translate(f.x,f.y); if(flipped) g.scale(-1,1); g.rotate(f.a);
  if(!Real.draw(g,'food_'+f.k,0,s)){ g.scale(s,s); g.drawImage(sprites[f.k],-95,-95,190,190); } g.restore();
};
const makeCartoonBg = makeBg;
makeBg = function(){
  const n = level%4, k = 'r_'+n; Real.load(['r_'+(n+1)%4,...(DUO?[]:need((n+1)%4))]);
  if(!Real.has(k)){ makeCartoonBg(); const at = level; Real.load([k]).then(() => { if(at===level && Real.has(k)) makeBg(); }); return; }
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; Real.cover(bg.getContext('2d'),k,0,0,cv.width,cv.height,.9);
};
const drawCartoonRex = drawRex;
drawRex = function(){
  const r = rex, i = coat(), sick = r.sick>0; if(!need(i).every(Real.has)) return drawCartoonRex();
  const [up,jaw,arm,neck] = sick ? need(i).map(n => Real.tint(n,'rgba(150,196,40,.34)')) : need(i), U = -r.open*.42, J = r.open*.58;
  const at = (x,y) => { const [a,b] = rot(x*HS,y*HS,r.tilt); return [r.x+a,r.y+b]; };
  // the neck is one straight picture, laid in thin slices along a curve from the body to the back of the head
  const [hx,hy] = at(-20,-30), [px,py] = at(-190,20), base = H+90, bx = 50, m = lerp(hy,base,.45), {a} = Real.pics[neck], im = Real.frame(neck,0,Math.min(1,cv.width/VW*1.1)), N = 64, sw = (im.width-2)/N, mid = a.y;
  const pt = t => { const u = 1-t; return [u*u*u*bx+3*u*u*t*(bx-80)+3*u*t*t*(px-10)+t*t*t*hx, u*u*u*base+3*u*u*t*m+3*u*t*t*(py+30)+t*t*t*hy]; };
  for(let k=0;k<N;k++){ const [x,y] = pt(k/N), [X,Y] = pt((k+1)/N), len = Math.hypot(X-x,Y-y), R = lerp(285,112*HS/.86,Math.pow(k/N,.8))/100;
    g.save(); g.translate(x,y); g.rotate(Math.atan2(Y-y,X-x)); g.drawImage(im,1+k*sw,1,sw,im.height-2,-2,-mid*a.s*R,len+3,a.h*a.s*R); g.restore(); }
  const wave = Math.sin(time*(r.joy||party?16:3))*(r.joy||party?.4:.12);
  for(const [x,y,o] of [[282,H-118,.35],[222,H-78,0]]){ g.save(); g.translate(x,y); g.rotate(wave*(o?-1:1)-.1+o); Real.draw(g,arm,0,1.15); g.restore(); }
  g.save(); g.translate(r.x,r.y); g.rotate(r.tilt); g.scale(HS,HS);
  const [ux,uy] = rot(270,-10,U), [jx,jy] = rot(270,34,J), d = g.createLinearGradient(0,0,300,0); d.addColorStop(0,'#1c0508'); d.addColorStop(1,'#6a1a24'); g.fillStyle = d;
  g.beginPath(); g.moveTo(-40,-40); g.lineTo(ux,uy); g.quadraticCurveTo(110,(uy+jy)/2,jx,jy); g.lineTo(-20,70); g.fill();
  g.restore(); if(r.food) drawFood(r.food);
  g.save(); g.translate(r.x,r.y); g.rotate(r.tilt); g.scale(HS,HS);
  g.save(); g.rotate(J); Real.keep(g,'cut'+jaw,-104,-80,520,300,c => Real.draw(c,jaw)); g.restore(); // cut off where it meets the neck
  g.rotate(U); const shut = sick||r.blink<0||r.joy>.35||r.mode==='fire' ? 1 : 0; Real.keep(g,'cut'+up+shut,-176,-300,554,562,g => { g.beginPath(); for (const [x,y] of [[-174,260],[-174,-112],[-158,-140],[-122,-180],[-60,-300],[330,-300],[376,-130],[376,260]]) g.lineTo(x,y); g.clip(); Real.draw(g,up,shut); });
  if(r.crown){ g.translate(10,-205); g.rotate(-.06); Real.draw(g,'rex_crown'); }
  g.restore();
};
draw = function(){
  const q = cv.width/VW; g.setTransform(1,0,0,1,0,0); g.drawImage(bg,0,0); g.setTransform(q,0,0,q,OX*q,OY*q);
  if(shake && !calm) g.translate(rnd(-shake,shake),rnd(-shake,shake));
  for(const r of rexes) as(r,() => { g.save(); if(flipped = !!r.side!==!!Link.me){ g.translate(W,0); g.scale(-1,1); }
    if(rex.mode==='roar'){ const [x,y] = mouthAt(); for(let i=0;i<4;i++){ const k = (time*1.6+i/4)%1; g.globalAlpha = (1-k)*.35; g.lineWidth = 26*(1-k)+4; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x,y,120+k*1100,-1.15,.75); g.stroke(); } g.globalAlpha = 1; } // rings of roaring air
    drawRex(); g.restore(); flipped = false; });
  if(Link.me) mirror(); // on two screens, everyone sees their own Rex on the left
  for(const f of foods) if(!rexes.some(r=>r.food===f)) drawFood(f);
  g.save(); for(const b of bits) if(b.fire){ const k = 1-b.t/b.life; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1,k*1.4)*.8; Real.puff(g,b.x,b.y,b.r*(2.6-k*1.2),k>.6?'#ffc850':k>.3?'#ff7a1c':'#a82a10'); } g.restore();
  for(const b of bits) if(!b.fire) Real.bead(g,b.x,b.y,b.r*.75*Math.min(1,(1-b.t/b.life)*2),b.c);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for(const w of words){ const p = Math.min(1,w.t*9), z = p<1 ? p*1.2 : 1+.2*Math.max(0,1-(w.t-.11)*8), size = w.size; g.font = `${size}px "Lilita One","Arial Rounded MT Bold",sans-serif`; const wide = g.measureText(w.text).width+40, fit = Math.min(1,(VW-40)/wide), half = wide*fit/2;
    g.save(); g.translate(clamp(w.x,half-OX,VW-OX-half),w.y-w.t*50); g.rotate(w.a*.7); g.scale(z*fit,z*fit); Real.text(g,w.text,0,0,size,w.col); g.restore(); }
  if(Link.me) mirror();
};
Real.load([...Object.keys(FOOD).map(k => 'food_'+k),...(DUO?[...need(0),...need(2),'rex_crown']:need(0)),'r_0'],true).then(makeBg);

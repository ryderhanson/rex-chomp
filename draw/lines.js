/* How the drawings are made. The paper is 600 by 600, with 0,0 at the top left.
   Each drawing has steps (the words, then the lines to draw) and fills: a point inside a closed area and the color the example has there.
   To add one, copy a drawing and change it. The helpers make lines, and "hide" cuts away the part of a line that is behind another shape,
   so that nothing has to be rubbed out:
     p('M.. L.. Q.. C.. Z')   a line written like an SVG path (big letters only)
     c(x, y, r)  e(x, y, rx, ry)  box(x, y, w, h, round)   circle, oval, box
     both(line)               the line and its mirror image
     hide(line, shape, ...)   only the part outside the shapes
     keep(line, shape)        only the part inside the shape
     tube(line, r, end)       an outline around a line, r to each side, getting thinner (or wider) towards "end"
     bumpy(x, y, r, n, b)     a cloud-like ring with n bumps of height b;  star(x, y, r)
     spiky(x, y, r, R, n)     a ring with n points;  pair(line, x)  like both, around another middle
     band(line, t, r)         a short line across, for stripes on a tube;  legs(xs, w, top, bottom)  legs side by side
     grin, cat3, cloud, wheel for the usual ones
     on(line, t)              the point a part t (0 to 1) of the way along a line
   The pictures are in the drawings-....js files. Group says where the ones after it go on the picking screen. */
const DRAWINGS = [], Lines = (() => {
  const p = d => { // to a list of lines, each a list of points about 2 apart
    const t = d.match(/[MLQCZ]|-?[\d.]+/g), out = []; let i = 0, cur, at, cmd; const n = () => +t[i++];
    const curve = (len,f) => { const k = Math.max(1,Math.ceil(len/2)); for(let j=1;j<=k;j++) cur.push(f(j/k)); at = cur[cur.length-1]; };
    const line = b => { const a = at; curve(Math.hypot(b[0]-a[0],b[1]-a[1]),u => [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]); };
    const far = (...q) => q.slice(1).reduce((s,b,j) => s+Math.hypot(b[0]-q[j][0],b[1]-q[j][1]),0);
    while(i<t.length){
      if(/[A-Z]/.test(t[i])) cmd = t[i++];
      if(cmd==='M'){ at = [n(),n()]; out.push(cur = [at]); cmd = 'L'; }
      else if(cmd==='L') line([n(),n()]);
      else if(cmd==='Z') line(cur[0]);
      else if(cmd==='Q'){ const a = at, b = [n(),n()], d = [n(),n()]; curve(far(a,b,d),u => [0,1].map(k => (1-u)**2*a[k]+2*u*(1-u)*b[k]+u*u*d[k])); }
      else if(cmd==='C'){ const a = at, b = [n(),n()], d = [n(),n()], z = [n(),n()]; curve(far(a,b,d,z),u => [0,1].map(k => (1-u)**3*a[k]+3*u*(1-u)**2*b[k]+3*u*u*(1-u)*d[k]+u**3*z[k])); }
    }
    return out;
  };
  const e = (x,y,rx,ry) => { const k = Math.ceil(3.2*Math.max(rx,ry,4)), l = []; for(let i=0;i<=k;i++){ const a = i/k*2*Math.PI-Math.PI/2; l.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry]); } return [l]; };
  const c = (x,y,r) => e(x,y,r,r);
  const box = (x,y,w,h,r) => p(`M${x+r} ${y} L${x+w-r} ${y} Q${x+w} ${y} ${x+w} ${y+r} L${x+w} ${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} L${x+r} ${y+h} Q${x} ${y+h} ${x} ${y+h-r} L${x} ${y+r} Q${x} ${y} ${x+r} ${y} Z`);
  const flip = l => l.map(a => a.map(([x,y]) => [600-x,y])), both = l => [...l,...flip(l)];
  const star = (x,y,r) => { const q = []; for(let i=0;i<10;i++){ const a = i*Math.PI/5-Math.PI/2, k = i%2 ? r*.45 : r; q.push((x+Math.cos(a)*k).toFixed(1)+' '+(y+Math.sin(a)*k).toFixed(1)); } return p('M'+q.join(' L')+' Z'); };
  const inside = (s,[x,y]) => s.some(l => { let on = false; for(let i=0,j=l.length-1;i<l.length;j=i++) if((l[i][1]>y)!==(l[j][1]>y) && x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0]) on = !on; return on; });
  const cut = (l,ok) => l.flatMap(a => { const runs = []; let r = null; a.forEach((q,i) => { if(ok(q)){ if(!r) runs.push(r = i && !ok(a[i-1]) ? [a[i-1]] : []); r.push(q); } else { if(r) r.push(q); r = null; } });
    if(runs.length>1 && ok(a[0]) && ok(a[a.length-1]) && Math.hypot(a[0][0]-a[a.length-1][0],a[0][1]-a[a.length-1][1])<1) runs[0] = [...runs.pop(),...runs[0]]; // a circle that starts in the middle of what shows
    return runs.filter(r => r.length>2); });
  const hide = (l,...s) => cut(l,q => !s.some(o => inside(o,q))), keep = (l,s) => cut(l,q => inside(s,q));

  const on = (l,t) => l[0][Math.round(t*(l[0].length-1))].map(Math.round);
  const tube = (l,r,end = r) => { const a = l[0], n = a.length-1, L = [], R = [];
    a.forEach(([x,y],i) => { const q = a[Math.max(0,i-2)], z = a[Math.min(n,i+2)], d = Math.atan2(z[1]-q[1],z[0]-q[0]), w = r+(end-r)*i/n; L.push([x+Math.sin(d)*w,y-Math.cos(d)*w]); R.push([x-Math.sin(d)*w,y+Math.cos(d)*w]);
      if(i===n) for(let k=1;k<12;k++){ const u = d-Math.PI/2+k*Math.PI/12; L.push([x+Math.cos(u)*w,y+Math.sin(u)*w]); }
      if(!i) for(let k=1;k<12;k++){ const u = d+Math.PI/2+k*Math.PI/12; R.unshift([x+Math.cos(u)*w,y+Math.sin(u)*w]); } });
    const o = [...L,...R.reverse()]; return [[...o,o[0]]]; };
  const bumpy = (x,y,r,n,b,flat = 1) => { const l = []; for(let i=0;i<=360;i++){ const a = i*Math.PI/180-Math.PI/2, k = r+b*Math.abs(Math.sin(n*(a+Math.PI/2)/2)); l.push([x+Math.cos(a)*k,y+Math.sin(a)*k*flat]); } return [l]; };
  const pair = (l,x) => [...l,...l.map(a => a.map(([u,v]) => [2*x-u,v]))]; // like both, around another middle
  const spiky = (x,y,r,R,n,flat = 1) => { const q = []; for(let i=0;i<n*2;i++){ const a = (i+.5)*Math.PI/n-Math.PI/2, k = i%2 ? r : R; q.push((x+Math.cos(a)*k).toFixed(1)+' '+(y+Math.sin(a)*k*flat).toFixed(1)); } return p('M'+q.join(' L')+' Z'); };
  const band = (l,t,r) => { const a = l[0], i = Math.round(t*(a.length-1)), q = a[Math.max(0,i-2)], z = a[Math.min(a.length-1,i+2)], d = Math.atan2(z[1]-q[1],z[0]-q[0]), [x,y] = a[i], u = Math.sin(d)*r, v = Math.cos(d)*r; return p(`M${(x+u).toFixed(1)} ${(y-v).toFixed(1)} L${(x-u).toFixed(1)} ${(y+v).toFixed(1)}`); };
  const grin = (x,y,w,d) => p(`M${x-w} ${y} Q${x} ${y+d*2} ${x+w} ${y}`), cat3 = (y,w = 40) => both(p(`M300 ${y} Q${300-w*.45} ${y+22} ${300-w} ${y+6}`)); // a smile; a cat's mouth
  const cloud = (x,y,r) => { const f = (...l) => l.map((v,i) => (i%2 ? y : x)+v*r).join(' '); return p(`M${f(-1.1,.5)} C${f(-1.9,.5,-1.8,-.4,-1,-.3)} C${f(-.9,-1.1,.3,-1.2,.5,-.5)} C${f(1.3,-.8,1.8,.5,1.1,.5)} Z`); };
  const wheel = (x,y,r,h) => [...c(x,y,r),...c(x,y,h)], legs = (xs,w,y0,y1) => xs.flatMap(x => p(`M${x} ${y0} L${x} ${y1} L${x+w} ${y1} L${x+w} ${y0}`));
  let group = ''; const Group = g => group = g;
  const add = (id,name,hello,steps,fills) => DRAWINGS.push({id,name,hello,group,fills,steps:steps.map(([say,...l]) => ({say,lines:l.flat()}))});
  const two = (x,y,color) => [[x,y,color],[600-x,y,color]]; // the same fill on both sides
  return {p,e,c,box,both,pair,star,hide,keep,on,tube,band,bumpy,spiky,grin,cat3,cloud,wheel,legs,Group,add,two};
})();

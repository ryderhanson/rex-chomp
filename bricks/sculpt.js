// Turns simple shapes into bricks. A thing is sculpted from balls, boxes and tubes on a grid as wide as one stud, then
// each layer is covered with real brick sizes. One unit is one stud; a brick is 1.2 units high. x = 0 is the middle, z points to the viewer.
export const LAYER = 1.2;
// The colors, by letter
export const COLORS = {r:0xd8231f,o:0xf5821e,y:0xffcf1f,g:0x3aa63a,G:0x17683a,l:0x9ccf2a,b:0x1f6fd6,B:0x1c3f8f,c:0x6cc7ee,p:0x7a3fb0,P:0x4d2780,k:0xf78fc0,m:0xd63a8c,w:0xf6f6f2,K:0x25262b,s:0xa9b0b6,S:0x63696f,n:0x8a4f2a,N:0x53301c,t:0xe3cb93,d:0xe0a526,u:0xf3bd93,T:0x12a19a,R:0x8c1a1c,a:0xc8875a};
const DARK = {r:'R',o:'R',y:'d',g:'G',b:'B',p:'P',w:'s',s:'S',n:'N',t:'a',k:'m',c:'b',l:'g',K:'S',T:'G'};

export class Clay{
  constructor(k=1){ this.k = k; this.v = new Map(); this.mode = 0; }
  key(i,j,l){ return (i+128)*65536+(j+8)*256+(l+128); }
  // f(x,y,z) says whether a point is inside; the box around it keeps the search short
  put(x0,y0,z0,x1,y1,z1,c,f){
    const k = this.k, R = Math.floor, a = R(x0*k), b = Math.max(0,R(y0*k/LAYER)), d = R(z0*k), e = Math.ceil(x1*k), h = Math.ceil(y1*k/LAYER), m = Math.ceil(z1*k);
    for(let i=a;i<e;i++) for(let j=b;j<h;j++) for(let l=d;l<m;l++){
      if(!f((i+.5)/k,(j+.5)*LAYER/k,(l+.5)/k)) continue; const q = this.key(i,j,l);
      if(this.mode===2) this.v.delete(q); else if(this.mode===0 || this.v.has(q)) this.v.set(q,typeof c==='function' ? c((i+.5)/k,(j+.5)*LAYER/k,(l+.5)/k) : c);
    } return this;
  }
  ball(x,y,z,a,b,d,c){ b ??= a; d ??= a; return this.put(x-a,y-b,z-d,x+a,y+b,z+d,c,(X,Y,Z) => ((X-x)/a)**2+((Y-y)/b)**2+((Z-z)/d)**2<=1); }
  box(x0,y0,z0,x1,y1,z1,c){ return this.put(x0,y0,z0,x1,y1,z1,c,(X,Y,Z) => (X<0 ? X>x0&&X<=x1 : X>=x0&&X<x1)&&Y>=y0&&Y<y1&&Z>=z0&&Z<z1); }
  // a rod along x, y or z from the given point, r at the start and q at the end
  rod(ax,x,y,z,len,r,c,q=r){ const thin = .75/this.k; r = Math.max(r,thin); q = Math.max(q,thin); const h = Math.max(r,q), v = 'xyz'.indexOf(ax), at = [x,y,z], lo = at.map((p,i) => i===v ? p : p-h), hi = at.map((p,i) => i===v ? p+len : p+h);
    return this.put(...lo,...hi,c,(X,Y,Z) => { const P = [X,Y,Z], t = (P[v]-at[v])/len; if(t<0||t>1) return false; let d = 0; for(let i=0;i<3;i++) if(i!==v) d += (P[i]-at[i])**2; return d<=(r+(q-r)*t)**2; }); }
  // a tube through points [x,y,z,r]
  tube(pts,c){ const thin = .8/this.k; pts = pts.map(p => [p[0],p[1],p[2],Math.max(p[3],thin)]); for(let n=0;n<pts.length-1;n++){ const [a,b,d,r] = pts[n], [e,f,g,q] = pts[n+1], h = Math.max(r,q), L = (e-a)**2+(f-b)**2+(g-d)**2||1;
    this.put(Math.min(a,e)-h,Math.min(b,f)-h,Math.min(d,g)-h,Math.max(a,e)+h,Math.max(b,f)+h,Math.max(d,g)+h,c,(X,Y,Z) => { const t = Math.max(0,Math.min(1,((X-a)*(e-a)+(Y-b)*(f-b)+(Z-d)*(g-d))/L)); return (X-a-(e-a)*t)**2+(Y-b-(f-b)*t)**2+(Z-d-(g-d)*t)**2<=(r+(q-r)*t)**2; }); } return this; }
  // a flat shape seen from the front: rows of letters, top row first, '.' is empty; s units per letter
  flat(rows,s,y0,z0,z1,c){ const H = rows.length, W = Math.max(...rows.map(r => r.length)), at = (X,Y) => rows[H-1-Math.floor((Y-y0)/s)]?.[Math.floor(X/s+W/2)];
    return this.put(-W*s/2,y0,z0,W*s/2,y0+H*s,z1,(X,Y) => { const q = at(X,Y); return c?.[q] ?? q; },(X,Y,Z) => { const q = at(X,Y); return Z>z0 && Z<z1 && q && q!=='.' && q!==' '; }); }
  two(f){ f(1); f(-1); return this; }                                  // both sides: g.two(s => g.ball(3*s,...))
  tint(f){ this.mode = 1; f(this); this.mode = 0; return this; }      // only color what is already there
  cut(f){ this.mode = 2; f(this); this.mode = 0; return this; }
  // color the bricks facing the viewer (or one side, or up) inside a rectangle
  skin(dir,a0,b0,a1,b1,c,deep=99){
    const k = this.k, best = new Map(), far = [];
    for(const [q] of this.v){ const i = Math.floor(q/65536)-128, j = (Math.floor(q/256)&255)-8, l = (q&255)-128, x = (i+.5)/k, y = (j+.5)*LAYER/k, z = (l+.5)/k;
      const [a,b,d] = dir==='front' ? [x,y,z] : dir==='back' ? [x,y,-z] : dir==='right' ? [z,y,x] : dir==='left' ? [z,y,-x] : [x,z,y]; if(a<a0||a>a1||b<b0||b>b1) continue;
      const g = a.toFixed(2)+','+b.toFixed(2), o = best.get(g); if(!o || d>o[1]) best.set(g,[q,d]); }
    let top = -99; for(const [,d] of best.values()) top = Math.max(top,d); for(const [q,d] of best.values()) if(top-d<=deep) this.v.set(q,c); return this;
  }
  front(...a){ return this.skin('front',...a); }
  sides(...a){ this.skin('left',...a); return this.skin('right',...a); }
  eyes(x,y,s=1,white=true){ return this.two(m => { const a = m>0 ? x : -x-s; this.front(a,y,a+s,y+Math.max(s,1.2),'K'); if(white){ const b = m>0 ? x+s : -x-2*s; this.front(b,y,b+s,y+Math.max(s,1.2),'w'); } }); }
}

// "a blue cat": the main color becomes the wanted one, and its darker twin a darker one
export function recolor(clay,to){
  const n = {}; for(const c of clay.v.values()) n[c] = (n[c]||0)+1;
  const rank = Object.keys(n).sort((a,b) => n[b]-n[a]), main = clay.main || rank.find(c => c!=='w' && c!=='K') || rank[0], dark = DARK[main];
  if(to==='rainbow'){ const R = ['r','o','y','g','b','p']; for(const [q,c] of clay.v) if(c===main || c===dark) clay.v.set(q,R[5-(Math.floor((((q>>8)&255)-8)/Math.max(1,Math.round(clay.k*1.4)))%6)]); return; }
  for(const [q,c] of clay.v) if(c===main) clay.v.set(q,to); else if(c===dark) clay.v.set(q,DARK[to]||to); else if(c===to && c!=='w' && c!=='K') clay.v.set(q,main);
}

const SIZES = [[2,8],[2,6],[2,4],[2,3],[1,8],[2,2],[1,6],[1,4],[1,3],[1,2],[1,1]];
export { SIZES };
// Covers every layer with bricks. Bricks that nobody could ever see are left out (made.inside() works those out, for when somebody takes the outside away).
export function bricks(clay){
  const v = clay.v, out = [], studs = [], X = 65536, Y = 256, seen = new Map(); let lo = [1e9,1e9], hi = [-1e9,-1e9], top = 0; const all = new Set();
  for(const q of v.keys()) seen.set(q,!(v.has(q+X)&&v.has(q-X)&&v.has(q+1)&&v.has(q-1)&&v.has(q+Y)&&v.has(q-Y)));
  const layers = new Map(); for(const q of v.keys()){ const j = (q>>>8)&255; let a = layers.get(j); if(!a) layers.set(j,a = []); a.push(q); }
  for(const [jj,cells] of [...layers].sort((a,b) => a[0]-b[0])){
    const used = new Set(), turn = jj&1; cells.sort((a,b) => turn ? a-b : (a&255)-(b&255) || a-b);
    for(const q of cells){
      if(used.has(q) || !seen.get(q)) continue; const c = v.get(q); let best = null, score = -1;
      for(const [w,l] of SIZES) for(const t of w===l ? [0] : [turn,1-turn]){ // t: long side along z
        const nx = t ? w : l, nz = t ? l : w; if(nx*nz<=score) continue;
        for(let ox=0;ox<nx;ox++) for(let oz=0;oz<nz;oz++){ let n = 0, ok = true; for(let a=0;a<nx&&ok;a++) for(let b=0;b<nz;b++){ const p = q+(a-ox)*X+(b-oz); if(used.has(p) || !v.has(p) || (seen.get(p) && v.get(p)!==c)){ ok = false; break; } if(seen.get(p)) n++; } if(ok && n>score){ score = n; best = [q-ox*X-oz,nx,nz,w,l,t]; } }
      }
      const [p,nx,nz,w,l,t] = best, i = Math.floor(p/X)-128, z = (p&255)-128; for(let a=0;a<nx;a++) for(let b=0;b<nz;b++){ const r = p+a*X+b; used.add(r); all.add(r); if(!v.has(r+Y)) studs.push([i+a+.5,jj-7,z+b+.5,out.length]); }
      out.push({x:i+nx/2,y:jj-8,z:z+nz/2,size:SIZES.findIndex(s => s[0]===w && s[1]===l),turn:t,c}); lo = [Math.min(lo[0],i),Math.min(lo[1],z)]; hi = [Math.max(hi[0],i+nx),Math.max(hi[1],z+nz)]; top = Math.max(top,jj-7);
    }
  }
  const least = out.reduce((m,b) => Math.min(m,b.y),1e9); if(least>0){ for(const b of out) b.y -= least; for(const s of studs) s[1] -= least; top -= least; } // nothing floats
  const down = Math.max(0,least); let core = null;
  return {list:out,studs,lo,hi,top,inside(){ if(core) return core; const rest = core = []; for(const q of [...v.keys()].sort((a,b) => a-b)){ if(all.has(q)) continue; const c = v.get(q), free = p => v.get(p)===c && !all.has(p); // plain rows, up to 2 by 4
    let l = 1; while(l<4 && free(q+l)) l++; const w = l>1 && Array.from({length:l},(_,i) => free(q+X+i)).every(Boolean) ? 2 : 1; for(let a=0;a<w;a++) for(let b=0;b<l;b++) all.add(q+a*X+b);
    const i = Math.floor(q/X)-128, z = (q&255)-128; rest.push({x:i+w/2,y:((q>>>8)&255)-8-down,z:z+l/2,size:SIZES.findIndex(s => s[0]===w && s[1]===l),turn:1,c}); } return rest; }};
}

// The studs (whole numbers) that a brick covers, as [x,z]
export function covers(b){ const [w,l] = SIZES[b.size], nx = b.turn ? w : l, nz = b.turn ? l : w, x = Math.round(b.x-nx/2), z = Math.round(b.z-nz/2), out = []; for(let a=0;a<nx;a++) for(let c=0;c<nz;c++) out.push([x+a,z+c]); return out; }
export const cell = (x,y,z) => ((x+512)*256+y)*1024+z+512;
// The same as bricks() returns, but for a loose heap of bricks that somebody changed by hand. all: every brick, list: those that can be seen
export function pile(all){
  const full = new Set(), list = [], studs = [], lo = [1e9,1e9], hi = [-1e9,-1e9]; let top = 0; const at = all.map(covers); all.forEach((b,i) => { for(const [x,z] of at[i]) full.add(cell(x,b.y,z)); });
  all.forEach((b,i) => { const c = at[i], y = b.y; if(!c.some(([x,z]) => !full.has(cell(x+1,y,z)) || !full.has(cell(x-1,y,z)) || !full.has(cell(x,y,z+1)) || !full.has(cell(x,y,z-1)) || !full.has(cell(x,y+1,z)) || (y && !full.has(cell(x,y-1,z))))) return;
    for(const [x,z] of c){ if(!full.has(cell(x,y+1,z))) studs.push([x+.5,y+1,z+.5,list.length]); lo[0] = Math.min(lo[0],x); lo[1] = Math.min(lo[1],z); hi[0] = Math.max(hi[0],x+1); hi[1] = Math.max(hi[1],z+1); } top = Math.max(top,y+1); list.push(b); });
  return {list,all,studs,lo,hi,top};
}

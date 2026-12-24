// The jungle's map: two race loops that share a start gate, a river, and where everything stands.
// One map unit is 1/40 meter. x goes right, y goes down (toward the camera in 3D).
export const WW = 4200, WH = 3000, GATE = {x:2100,y:1950}, U = 1/40;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
export function spline(pts,closed){ // evenly spaced points every 20 units
  const n = pts.length, raw = [], at = i => closed ? pts[(i+n)%n] : pts[clamp(i,0,n-1)];
  for(let i=0;i<(closed?n:n-1);i++) for(let k=0;k<40;k++){ const t = k/40, [a,b,c,d] = [at(i-1),at(i),at(i+1),at(i+2)];
    raw.push([0,1].map(j => .5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))); }
  raw.push(at(closed?0:n-1)); const out = [raw[0]]; let need = 20;
  for(let i=1;i<raw.length;i++){ let [x,y] = raw[i-1]; const [u,v] = raw[i]; let l = Math.hypot(u-x,v-y); while(l>=need){ x += (u-x)*need/l; y += (v-y)*need/l; l -= need; need = 20; out.push([x,y]); } need -= l; }
  return out;
}
export const LEFT = spline([[2100,1950],[2030,2300],[1650,2520],[1050,2480],[520,2200],[430,1550],[700,950],[1250,600],[1780,800],[2060,1350]],true);
export const RIGHT = spline([[2100,1950],[2170,2300],[2600,2540],[3200,2440],[3680,2120],[3760,1550],[3420,1080],[3560,640],[3000,440],[2450,720],[2140,1350]],true);
export const RIVER = spline([[2830,-60],[2740,420],[2960,900],[2900,1500],[3010,2050],[2870,2500],[2980,3060]]);
export const COURSES = [{name:'Temple race!',pts:LEFT},{name:'River race!',pts:RIGHT},{name:'Big jungle race!',pts:LEFT.concat(RIGHT)}];
export const LAKE = {x:2900,y:1500,rx:360,ry:250}, ISLE = {x:2900,y:1490,rx:120,ry:75};
export const far = (line,x,y) => { let m = 1e9; for(const p of line){ const d = (p[0]-x)**2+(p[1]-y)**2; if(d<m) m = d; } return Math.sqrt(m); };
export const oval = (o,x,y,pad = 0) => ((x-o.x)/(o.rx+pad))**2+((y-o.y)/(o.ry+pad))**2;
export const pathDist = (x,y) => Math.min(far(LEFT,x,y),far(RIGHT,x,y));
export const wet = (x,y,pad = 0) => (far(RIVER,x,y)<95+pad || oval(LAKE,x,y,pad)<1) && oval(ISLE,x,y)>1;
export const BRIDGES = [LEFT,RIGHT].flatMap(l => { const runs = []; let r = null; l.forEach((p,i) => { if(wet(p[0],p[1],25)){ if(!r) runs.push(r = []); const n = l[(i+1)%l.length]; r.push([p[0],p[1],Math.atan2(n[1]-p[1],n[0]-p[0])]); } else r = null; }); return runs; });

// ---------- Things in the jungle ----------
let seed = 77; const sr = () => (seed = (seed*16807)%2147483647)/2147483647;
export const TEMPLE = {t:'temple',x:1230,y:1500,rx:205,ry:205}, ELEPHANT = {t:'elephant',x:3370,y:1560,r:70,cool:0,spray:0};
export const CHESTS = [[1230,1220],[1640,1780],[230,420],[230,2780],[1500,2820],[2900,1490],[3960,330],[3960,2760]].map(([x,y]) => ({t:'chest',x,y,open:0}));
export const things = [TEMPLE,ELEPHANT,...CHESTS];
export const logs = [], muds = [], foods = [], birds = [];
{
  const clear = (x,y,r) => things.every(o => Math.hypot(o.x-x,o.y-y) > r+(o===TEMPLE?220:o.t==='chest'?50:0));
  for(let i=0;i<2600;i++){ // trees, thicker at the edges
    const x = 20+sr()*(WW-40), y = 60+sr()*(WH-70), edge = x<130||x>WW-130||y<190||y>WH-80;
    if(pathDist(x,y)<165 || wet(x,y,55) || !clear(x,y,edge?85:150)) continue;
    things.push({t:pick2(['palm','tree','tree','fig']),x,y,r:24,a:sr()*6.3,s:.8+sr()*.5}); }
  for(let i=0;i<500;i++){ const x = 40+sr()*(WW-80), y = 60+sr()*(WH-90), k = sr(); if(pathDist(x,y)<(k<.15?150:115) || wet(x,y,35) || !clear(x,y,60)) continue;
    things.push(k<.15 ? {t:'rock',x,y,r:36,a:sr()*6.3,s:.8+sr()*.5} : {t:k<.6?'bush':'fern',x,y,a:sr()*6.3,s:.75+sr()*.6,shake:0}); }
  const on = (l,f,off = 0) => { const i = Math.round(f*l.length), p = l[i], n = l[i+1], a = Math.atan2(n[1]-p[1],n[0]-p[0]); return {x:p[0]-Math.sin(a)*off,y:p[1]+Math.cos(a)*off,a}; };
  for(const [l,f] of [[LEFT,.16],[LEFT,.34],[LEFT,.52],[LEFT,.72],[RIGHT,.25],[RIGHT,.42],[RIGHT,.6],[RIGHT,.86]]){ const p = on(l,f), s = Math.sin(p.a)*78, c = Math.cos(p.a)*78; const o = {t:'log',x:p.x,y:p.y,ax:p.x-s,ay:p.y+c,bx:p.x+s,by:p.y-c}; if(o.ay>o.by) [o.ax,o.ay,o.bx,o.by] = [o.bx,o.by,o.ax,o.ay]; logs.push(o); things.push(o); }
  for(const [l,f,o] of [[LEFT,.25,-35],[LEFT,.44,35],[LEFT,.62,-30],[RIGHT,.33,35],[RIGHT,.5,-35],[RIGHT,.93,35]]) muds.push(on(l,f,o));
  for(const [l,f,o] of [[LEFT,.09,30],[LEFT,.29,40],[LEFT,.4,-40],[LEFT,.58,35],[LEFT,.8,-30],[RIGHT,.09,-30],[RIGHT,.29,-40],[RIGHT,.46,35],[RIGHT,.66,-35],[RIGHT,.8,35]]) for(const s of [0,1]) foods.push({t:'food',...on(l,f+s*.012,o*(s?-1:1)),gone:0});
  for(const [x,y] of [[850,1700],[1500,1250],[2450,1900],[3300,1900],[2350,1150],[2100,2750],[900,2800],[3850,1000]]) foods.push({t:'food',x,y,gone:0});
  for(const [l,f,o] of [[LEFT,.2,60],[LEFT,.48,-55],[LEFT,.88,55],[RIGHT,.2,-60],[RIGHT,.55,55],[RIGHT,.73,-55]]) things.push({t:'shroom',...on(l,f,o),sq:0});
  for(const [x,y] of [[1750,1500],[800,1300],[1300,2750],[2500,2150],[3400,2750],[3850,1850],[2450,300],[900,400]]) for(let i=0;i<4;i++) birds.push({t:'bird',hx:x+sr()*130-65,hy:y+sr()*90-45,x:0,y:0,z:0,fly:0,blue:i%4===3,a:sr()*6.3,p:sr()*9});
  for(const b of birds){ b.x = b.hx; b.y = b.hy; }
  things.push(...foods,...birds);
}
function pick2(a){ return a[sr()*a.length|0]; }
export const solids = things.filter(o => o.r), stillThings = things.filter(o => o.t!=='bird');



// ---------- The shape of the land (heights in meters) ----------
const smooth = (a,b,x) => { const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const hash = (x,y) => { const s = Math.sin(x*127.1+y*311.7)*43758.5453; return s-Math.floor(s); };
export function noise(x,y){ const i = Math.floor(x), j = Math.floor(y), u = smooth(0,1,x-i), v = smooth(0,1,y-j); return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v; }
export const WATER = -.14, GRID = 25, GX = -900, GY = -900, GW = Math.round((WW+1800)/GRID)+1, GH = Math.round((WH+1800)/GRID)+1;
export const dP = new Float32Array(GW*GH), dW = new Float32Array(GW*GH), land = new Float32Array(GW*GH); // distance to path, distance to water's edge (negative = in the water), height
for(let j=0;j<GH;j++) for(let i=0;i<GW;i++){
  const x = GX+i*GRID, y = GY+j*GRID, k = j*GW+i, p = dP[k] = pathDist(x,y); let w = far(RIVER,x,y); if(y<RIVER[0][1]) w = Math.abs(x-RIVER[0][0]); if(y>RIVER[RIVER.length-1][1]) w = Math.abs(x-RIVER[RIVER.length-1][0]);
  w = Math.min(w-95,(Math.sqrt(oval(LAKE,x,y))-1)*300); w = dW[k] = Math.max(w,(1-Math.sqrt(oval(ISLE,x,y)))*90);
  const out = Math.max(-x,x-WW,-y,y-WH), dry = smooth(10,160,w); // hills away from the path, rising into forest past the edges
  land[k] = w<0 ? -.10-.72*smooth(0,60,-w) : -.10*(1-smooth(0,40,w))+dry*smooth(100,330,p)*(noise(x*.0045,y*.0045)*1.5+noise(x*.013+9,y*.013)*.5-.35)*smooth(200,330,Math.hypot(x-TEMPLE.x,y-TEMPLE.y))+dry*(smooth(-160,150,out)*1.6+smooth(100,900,out)*(9+noise(x*.004,y*.004)*8)); }
export function sample(A,x,y){ const u = clamp((x-GX)/GRID,0,GW-1.001), v = clamp((y-GY)/GRID,0,GH-1.001), i = u|0, j = v|0, a = u-i, b = v-j, k = j*GW+i; return (A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+GW]*(1-a)+A[k+GW+1]*a)*b; }
export const deck = w => .30*smooth(42,2,w); // bridges arch up from the banks
export function ground(x,y,wade = .7){ const w = sample(dW,x,y), h = sample(land,x,y); return w<42 && sample(dP,x,y)<92 && Math.abs(x-LAKE.x)<400 ? Math.max(h,deck(w)) : Math.max(h,w<0?WATER-wade:-9); }

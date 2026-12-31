// The world: a grid of blocks, the floating islands it starts with, and the shapes the graphics chip draws.
import * as T from '../adventures/three.js';
export const W = 128, H = 64;                       // blocks across (both ways) and up
export const cells = new Uint16Array(W*W*H);        // 0 = air, below 0x8000 = a kind from KIND, from 0x8000 on = any color (5 bits each for red, green, blue)
export const at = (x,y,z) => x+z*W+y*W*W, inside = (x,y,z) => x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<W;
export const get = (x,y,z) => inside(x,y,z) ? cells[at(x,y,z)] : 0;
export const paint = (r,g,b) => 0x8000|(r>>3)<<10|(g>>3)<<5|b>>3;

// Surfaces (layers of the texture). Everything is painted in code, in grays; the block's color goes on top.
const SMOOTH = 0, MOSS = 1, ROCK = 2, BARK = 3, LEAF = 4, CRYSTAL = 5, CLOUD = 6, PLANK = 7, SAND = 8, LAYERS = 9;
// [surface, cartoon color, realistic color, glow 0..1]
export const KIND = [null,
  [MOSS,0x35c9a0,0x4f8f68],[ROCK,0xff8f7a,0xa8674f],[ROCK,0xa99bea,0x8b88a0],[BARK,0x8a4f8f,0x6b4b3e],[LEAF,0xffc83d,0xc99a34],[LEAF,0xff86b8,0xc97a92],[LEAF,0x3fb6d9,0x4f8a86],
  [CRYSTAL,0x7df5ff,0x8fdcf0,.75],[CLOUD,0xffffff,0xeef2f6,.25],[PLANK,0xf0a35e,0xa9794c],[SAND,0xffe9b0,0xd9c39a],
  [SMOOTH,0xef3f36,0xb8352c],[SMOOTH,0xff8a24,0xcf7427],[SMOOTH,0xffd52e,0xd9b02f],[SMOOTH,0x56c840,0x4c8f3c],[SMOOTH,0x2f86f0,0x2f66ad],[SMOOTH,0x9a55e0,0x70499c],[SMOOTH,0xffffff,0xe9e7e2],[SMOOTH,0x3a3344,0x2c2a30],[SMOOTH,0x94603a,0x6e4a31],[SMOOTH,0xf4f0ff,0xe9e6ee],[ROCK,0x4a4378,0x3a3846]];
export const K = {moss:1,clay:2,rock:3,bark:4,gold:5,pink:6,teal:7,crystal:8,cloud:9,plank:10,sand:11,red:12,orange:13,yellow:14,green:15,blue:16,purple:17,white:18,black:19,brown:20,bed:21,bedrock:22};
export const colorOf = (v,real) => v>=0x8000 ? [(v>>10&31)*8.226,(v>>5&31)*8.226,(v&31)*8.226] : (c => [c>>16,c>>8&255,c&255])(KIND[v][real ? 2 : 1]);

// ---------- The islands at the start ----------
const hash = (x,y) => { let h = Math.imul(x,374761393)^Math.imul(y,668265263); h = Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296; };
const noise = (x,y) => { const i = Math.floor(x), j = Math.floor(y), s = t => t*t*(3-2*t), u = s(x-i), v = s(y-j), m = (a,b,t) => a+(b-a)*t; return m(m(hash(i,j),hash(i+1,j),u),m(hash(i,j+1),hash(i+1,j+1),u),v); };
// x, z, radius, height, what the top is made of, leaves, how hilly, trees
const ISLES = [[64,64,35,22,K.moss,K.gold,6,13],[20,28,14,28,K.moss,K.pink,3,9],[108,26,15,18,K.sand,K.teal,2,3],[18,100,13,17,K.rock,K.teal,7,2],[107,104,15,27,K.cloud,K.pink,3,4]];
export const START = [64.5,30,72.5];
// The lowest block under every spot of an island is bedrock: nothing can break it (see change() in game.js)
const floors = new Map(); export function bedrock(){ for(const [i,y] of floors) cells[i+y*W*W] = K.bedrock; }
export function grow(){
  floors.clear();  cells.fill(0); const put = (x,y,z,v,over) => { if(inside(x,y,z) && (over || !cells[at(x,y,z)])) cells[at(x,y,z)] = v; };
  ISLES.forEach(([cx,cz,r,y0,top,,hill],k) => { for(let x=cx-r-4;x<=cx+r+4;x++) for(let z=cz-r-4;z<=cz+r+4;z++){
    if(x<0||z<0||x>=W||z>=W) continue; const a = Math.hypot(x-cx,z-cz), rr = r*(.86+.24*noise(x*.13+cx,z*.13)); if(a>=rr) continue;
    const e = 1-(a/rr)**2, far = Math.min(1,Math.max(0,(a/r-(k ? .3 : .58))/.3)), t = y0+Math.floor(noise(x*.09,z*.09+cx)*hill*far*Math.min(1,e*2.4)), b = y0-1-Math.floor(e**.8*r*.42*(.6+.7*noise(x*.2,z*.2+9)));
    floors.set(x+z*W,Math.max(1,Math.min(b,t-1))); for(let y=Math.max(1,Math.min(b,t-1));y<=t;y++) put(x,y,z,y===t ? top : y>t-3 ? (top===K.moss ? K.clay : top) : (top===K.cloud && y>t-6 ? K.cloud : K.rock),true);
  } });
  // arched rainbow bridges from the big island to the others
  const RAIN = [K.red,K.orange,K.yellow,K.green,K.blue,K.purple];
  for(const [bx,bz,br,by] of ISLES.slice(1)){ const [ax,az,ar,ay] = ISLES[0], L = Math.hypot(bx-ax,bz-az), ux = (bx-ax)/L, uz = (bz-az)/L, from = ar*.72, to = L-br*.62;
    for(let s=from;s<=to;s+=.4){ const t = (s-from)/(to-from), y = Math.round(ay+(by-ay)*t+Math.sin(t*Math.PI)*4);
      for(let w=-2.5;w<=2.5;w+=.5){ const x = Math.round(ax+ux*s-uz*w), z = Math.round(az+uz*s+ux*w); if(!inside(x,y,z)) continue; put(x,y,z,RAIN[Math.min(5,Math.floor(w+2.5))],true); for(let u=1;u<4;u++) if(cells[at(x,y+u,z)]) cells[at(x,y+u,z)] = 0; } } }
  // round trees, and crystals on the stony island
  ISLES.forEach(([cx,cz,r,,,leaf,,n],k) => { for(let i=0,made=0;i<200&&made<n;i++){
    const a = hash(i,k*7+1)*6.283, q = (k ? .15+.6*hash(i,k*7+2) : .68+.2*hash(i,k*7+2))*r, x = Math.round(cx+Math.cos(a)*q), z = Math.round(cz+Math.sin(a)*q), y = ground(x,z); if(y<0) continue; const g = cells[at(x,y,z)]; if(g>=K.red||g===leaf||g===K.crystal||g===K.bark||(g>=K.gold&&g<=K.teal)) continue; made++;
    const tall = 4+Math.floor(hash(i,k+40)*3), R = 2.3+hash(i,k+50)*1.1, l = k===0 ? [K.gold,K.pink,K.teal][made%3] : leaf; for(let u=1;u<=tall;u++) put(x,y+u,z,K.bark,true);
    for(let a=-4;a<=4;a++) for(let b=-4;b<=4;b++) for(let c=-4;c<=4;c++) if(Math.hypot(a,b*1.15,c)<=R) put(x+a,y+tall+1+b,z+c,l); } });
  for(let i=0;i<9;i++){ const a = i*.7, q = 3+hash(i,77)*7, x = Math.round(18+Math.cos(a)*q), z = Math.round(100+Math.sin(a)*q), y = ground(x,z), h = 2+Math.floor(hash(i,78)*5); if(y>0) for(let u=1;u<=h;u++){ put(x,y+u,z,K.crystal); if(u<h-1) put(x+(i&1 ? 1 : -1),y+u,z,K.crystal); } }
  bedrock();
}
export function ground(x,z,from=H-1){ for(let y=from;y>=0;y--) if(cells[at(x,y,z)]) return y; return -1; }

// ---------- Saving: runs of the same block ----------
export function pack(){ const out = []; for(let i=0;i<cells.length;){ const v = cells[i]; let n = 1; while(n<65535 && cells[i+n]===v && i+n<cells.length) n++; out.push(n,v); i += n; } return Uint16Array.from(out); }
export function unpack(a){ let n = 0; for(let i=0;i<a.length;i+=2) n += a[i]; if(n!==cells.length) return false; for(let i=0,p=0;i<a.length;i+=2){ cells.fill(a[i+1],p,p+a[i]); p += a[i]; } return true; }

// ---------- Surfaces ----------
export function makeMaterial(real,sharp){
  const S = 64, px = new Uint8Array(S*S*4*LAYERS);
  for(let l=0;l<LAYERS;l++) for(let y=0;y<S;y++) for(let x=0;x<S;x++){
    const u = (x+.5)/S, v = (y+.5)/S, wrap = (f,o) => { const a = noise(u*f+o,v*f+l*17), b = noise(u*f+o-f,v*f+l*17), t = Math.max(0,u*4-3); return a+(b-a)*t; }, big = wrap(5,3), fine = wrap(real ? 24 : 13,50); let g = 1;
    if(l===MOSS) g = real ? .7+.35*fine+.25*big : .94+.12*(Math.sin(u*25)*Math.sin(v*25+Math.sin(u*12))>.45);
    if(l===ROCK){ g = real ? .72+.3*big+.25*fine : .96+.08*(big>.5); if(Math.abs(big-.5)<(real ? .03 : .025)) g *= .82; }
    if(l===BARK) g = (real ? .75+.35*wrap(9,2)+.15*fine : .95)*(Math.sin(v*31+big*5)>.55 ? .84 : 1.04);
    if(l===LEAF) g = real ? .62+.6*(fine>.48 ? fine : fine*.5)+.15*big : .9+.2*((Math.hypot(u*3%1-.5,v*3%1-.5)<.33) ? 1 : 0);
    if(l===CRYSTAL) g = .86+.3*Math.abs(((u+v)*2%1)-.5)+.2*((u-v+1)*1.5%1>.5);
    if(l===CLOUD) g = .93+.1*big;
    if(l===PLANK) g = (v*3%1<.07 ? .72 : .96+.07*Math.floor(v*3)%2)+(real ? .22*(wrap(4,Math.floor(v*3)*9)-.5)+.2*(fine-.5) : 0);
    if(l===SAND) g = real ? .84+.28*fine : .97+.07*(fine>.62);
    if(l===SMOOTH && real) g = .94+.1*fine;
    // soft rounded edges, lit from the top left, so that every block shows
    const e = Math.min(u,v,1-u,1-v), c = Math.max(0,Math.hypot(Math.max(0,.2-Math.min(u,1-u)),Math.max(0,.2-Math.min(v,1-v)))-.15), w = real ? .045 : .075;
    if(e<w) g *= 1+(Math.min(u,1-v)<Math.min(1-u,v) ? 1 : -1)*(real ? .1 : .13)*(1-e/w*.6); g *= 1-Math.min(.35,c*(real ? 4 : 5)); if(e<.016) g *= .86;
    const i = (l*S*S+y*S+x)*4; px[i] = px[i+1] = px[i+2] = Math.max(0,Math.min(255,g*170)); px[i+3] = 255;
  }
  const tex = new T.DataArrayTexture(px,S,S,LAYERS); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = sharp; tex.needsUpdate = true;
  const make = ghost => new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:ghost,uniforms:{tex:{value:tex},fog:{value:new T.Color()},time:{value:0},day:{value:1},real:{value:real ? 1 : 0}},
    vertexShader:`in vec4 aPos; in vec4 aCol; in vec4 aInf; out vec3 vUv; out vec3 vCol; out float vL; out float vGlow; out float vFar; flat out float vFace;
      void main(){ vec4 p = modelViewMatrix*vec4(aPos.xyz,1.); vUv = vec3(aInf.xy,aPos.w); vCol = aCol.rgb; vL = aCol.a; vFace = aInf.z; vGlow = aInf.w/255.; vFar = length(p.xyz); gl_Position = projectionMatrix*p; }`,
    fragmentShader:`precision highp sampler2DArray; uniform sampler2DArray tex; uniform vec3 fog; uniform float time, real, day; in vec3 vUv; in vec3 vCol; in float vL; in float vGlow; in float vFar; flat in float vFace; out vec4 o;
      void main(){ float g = texture(tex,vUv).r*1.5; int f = int(vFace+.5); // sides: +x -x +y -y +z -z
        vec3 sun = f==2 ? vec3(1.06,1.04,1.) : f==0 ? vec3(.95,.92,.9) : f==4 ? vec3(.86,.85,.88) : f==5 ? vec3(.74,.74,.84) : f==1 ? vec3(.68,.68,.8) : vec3(.55,.55,.7);
        vec3 lit = sun*mix(vec3(.36,.36,.5),vec3(1.),vL); lit *= mix(vec3(.3,.36,.66),vec3(1.),day); lit = mix(lit,vec3(mix(1.3,1.12,day)),vGlow); vec3 c = vCol*g*lit; if(real>.5) c = pow(max(c,0.),vec3(1.08));
        float h = clamp((vFar-55.)/110.,0.,.75); c = mix(c,fog,h*h*1.3); o = vec4(c,${ghost ? '.72+.16*sin(time*5.)' : '1.'}); }`});
  return {solid:make(false),ghost:make(true)};
}

// ---------- Blocks into triangles: only sides that touch air, darker in corners and under roofs ----------
const SIDES = [ // direction, then the four corners with their place on the picture
  [[1,0,0],[[1,0,1,0,0],[1,0,0,1,0],[1,1,0,1,1],[1,1,1,0,1]]],[[-1,0,0],[[0,0,0,0,0],[0,0,1,1,0],[0,1,1,1,1],[0,1,0,0,1]]],
  [[0,1,0],[[0,1,1,0,0],[1,1,1,1,0],[1,1,0,1,1],[0,1,0,0,1]]],[[0,-1,0],[[0,0,0,0,0],[1,0,0,1,0],[1,0,1,1,1],[0,0,1,0,1]]],
  [[0,0,1],[[0,0,1,0,0],[1,0,1,1,0],[1,1,1,1,1],[0,1,1,0,1]]],[[0,0,-1],[[1,0,0,0,0],[0,0,0,1,0],[0,1,0,1,1],[1,1,0,0,1]]]];
let pos = new Uint8Array(1<<18), col = new Uint8Array(1<<18), inf = new Uint8Array(1<<18);
export function mesh(get,sky,x0,x1,y1,z0,z1,real){
  let n = 0; const idx = [];
  for(let y=0;y<y1;y++) for(let z=z0;z<z1;z++) for(let x=x0;x<x1;x++){
    const v = get(x,y,z); if(!v || v===K.bed) continue; let rgb = null, kind;
    for(let s=0;s<6;s++){ const [d,cs] = SIDES[s], ax = x+d[0], ay = y+d[1], az = z+d[2]; if(get(ax,ay,az)) continue;
      if(!rgb){ rgb = colorOf(v,real); kind = v<0x8000 ? KIND[v] : null; const j = v<0x8000 && kind[0]!==SMOOTH ? .94+.12*hash(x*7+y,z*5-y) : 1; rgb = rgb.map(c => Math.min(255,c*j)); }
      if(n*4+16>pos.length){ const big = a => { const b = new Uint8Array(a.length*2); b.set(a); return b; }; pos = big(pos); col = big(col); inf = big(inf); }
      const L = []; for(const [cx,cy,cz,u,w] of cs){
        // the three cells next to this corner, on the airy side
        const q = [cx*2-1,cy*2-1,cz*2-1], t = d[0] ? [[0,q[1],0],[0,0,q[2]]] : d[1] ? [[q[0],0,0],[0,0,q[2]]] : [[q[0],0,0],[0,q[1],0]], a = t[0], b = t[1];
        const A = get(ax+a[0],ay+a[1],az+a[2]) ? 1 : 0, B = get(ax+b[0],ay+b[1],az+b[2]) ? 1 : 0, C = get(ax+a[0]+b[0],ay+a[1]+b[1],az+a[2]+b[2]) ? 1 : 0, ao = [1,.8,.64,.5][A&&B ? 3 : A+B+C];
        const l = ao*(sky(ax,ay,az)+sky(ax+a[0],ay+a[1],az+a[2])+sky(ax+b[0],ay+b[1],az+b[2])+sky(ax+a[0]+b[0],ay+a[1]+b[1],az+a[2]+b[2]))/4; L.push(l); const i = n*4;
        pos[i] = x+cx; pos[i+1] = y+cy; pos[i+2] = z+cz; pos[i+3] = kind ? kind[0] : SMOOTH; col[i] = rgb[0]; col[i+1] = rgb[1]; col[i+2] = rgb[2]; col[i+3] = l*255; inf[i] = u; inf[i+1] = w; inf[i+2] = s; inf[i+3] = (kind?.[3] || 0)*255; n++; }
      const k = n-4; if(L[0]+L[2]>=L[1]+L[3]) idx.push(k,k+1,k+2,k,k+2,k+3); else idx.push(k+1,k+2,k+3,k+1,k+3,k);
    } }
  const g = new T.BufferGeometry(); g.setAttribute('aPos',new T.BufferAttribute(pos.slice(0,n*4),4)); g.setAttribute('aCol',new T.BufferAttribute(col.slice(0,n*4),4,true)); g.setAttribute('aInf',new T.BufferAttribute(inf.slice(0,n*4),4)); g.setIndex(idx);
  g.boundingSphere = new T.Sphere(new T.Vector3((x0+x1)/2,y1/2,(z0+z1)/2),Math.hypot(x1-x0,y1,z1-z0)/2); return g;
}
const C = 16, N = W/C, high = new Uint8Array(W*W);
export function chunks(scene,mat,real,beds){
  const parts = [], dirty = new Set(), column = (x,z) => { high[x+z*W] = ground(x,z)+1; };
  const sky = (x,y,z) => x<0||z<0||x>=W||z>=W||y>=high[x+z*W] ? 1 : Math.max(.45,.8-(high[x+z*W]-y)*.03), fast = (x,y,z) => x<0||y<0||z<0||x>=W||y>=H||z>=W ? 0 : (v => v===K.bed ? 0 : v)(cells[x+z*W+y*W*W]);
  for(let i=0;i<N*N;i++){ const m = new T.Mesh(new T.BufferGeometry(),mat); m.visible = false; m.matrixAutoUpdate = false; scene.add(m); parts.push(m); }
  const build = i => { const x = i%N*C, z = (i/N|0)*C; let top = 0; for(let a=x;a<x+C;a++) for(let b=z;b<z+C;b++) top = Math.max(top,high[a+b*W]); const g = mesh(fast,sky,x,x+C,top,z,z+C,real); parts[i].geometry.dispose(); parts[i].geometry = g; parts[i].visible = g.index.count>0; };
  const all = () => { for(let x=0;x<W;x++) for(let z=0;z<W;z++) column(x,z); for(let i=0;i<N*N;i++) build(i); dirty.clear(); beds.all(); };
  const calmly = async () => { for(let x=0;x<W;x++) for(let z=0;z<W;z++) column(x,z); let t = performance.now(); for(let i=0;i<N*N;i++){ build(i); if(performance.now()-t>40){ await new Promise(r => setTimeout(r)); t = performance.now(); } } dirty.clear(); beds.all(); }; // while loading: lets the page breathe
  const set = (x,y,z,v) => { cells[at(x,y,z)] = v; beds.set(at(x,y,z),v); column(x,z); for(let a=x-1;a<=x+1;a++) for(let b=z-1;b<=z+1;b++) if(a>=0&&b>=0&&a<W&&b<W) dirty.add((a/C|0)+(b/C|0)*N); };
  const flush = (n=99) => { for(const i of dirty){ if(n--<=0) break; dirty.delete(i); build(i); } };
  return {all,calmly,set,flush};
}

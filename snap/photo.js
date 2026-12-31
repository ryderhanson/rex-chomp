// From a photo to a sculpture: cut the thing out, make a coarse picture of it, and puff that up into a solid shape.
import {paint} from './world.js?v=4';
const COLORS = 14;      // how many colors one sculpture may have
let worker, turn = 0; const waiting = new Map();
export function warm(){ if(worker) return; worker = new Worker(new URL('cutout.js?v=4',import.meta.url),{type:'module'}); worker.onmessage = e => { const m = e.data, w = waiting.get(m.n); if(!w) return; waiting.delete(m.n); m.type==='mask' ? w[0](m) : w[1](Error(m.text)); }; worker.onerror = () => { for(const w of waiting.values()) w[1](Error('worker')); waiting.clear(); worker = null; }; worker.postMessage({type:'load'}); }
const canvas = (w,h) => { const c = document.createElement('canvas'); c.width = Math.max(1,Math.round(w)); c.height = Math.max(1,Math.round(h)); return c; };

// picture: anything a canvas can draw. Gives {url, whole}: the thing on a see-through background, or the whole picture if nothing stood out.
export async function cutOut(picture,w,h){
  const k = Math.min(1,640/Math.max(w,h)), full = canvas(w*k,h*k), f = full.getContext('2d',{willReadFrequently:true}); f.drawImage(picture,0,0,full.width,full.height);
  const sm = canvas(320,320), s = sm.getContext('2d',{willReadFrequently:true}); s.imageSmoothingQuality = 'high'; s.drawImage(full,0,0,320,320);
  let mask = null; try{ warm(); const n = ++turn, r = await new Promise((ok,no) => { waiting.set(n,[ok,no]); worker.postMessage({type:'cut',n,rgba:s.getImageData(0,0,320,320).data}); setTimeout(() => { if(waiting.delete(n)) no(Error('slow')); },45000); }); if(r.sure>.35) mask = tidy(r.mask); }catch(e){ console.warn('cutout:',e.message); }
  let box = [0,0,320,320]; if(mask){ // put the mask in the picture's see-through channel
    const m = canvas(320,320), c = m.getContext('2d'), d = c.createImageData(320,320); box = [320,320,0,0]; for(let i=0;i<mask.length;i++){ d.data[i*4+3] = mask[i]; if(mask[i]>127){ const x = i%320, y = i/320|0; box = [Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x+1),Math.max(box[3],y+1)]; } }
    c.putImageData(d,0,0); f.globalCompositeOperation = 'destination-in'; f.imageSmoothingQuality = 'high'; f.drawImage(m,0,0,full.width,full.height); }
  const bx = box[0]/320*full.width, by = box[1]/320*full.height, bw = (box[2]-box[0])/320*full.width, bh = (box[3]-box[1])/320*full.height, q = Math.min(1,220/Math.max(bw,bh)), out = canvas(bw*q,bh*q), o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(full,bx,by,bw,bh,0,0,out.width,out.height);
  return {url:out.toDataURL('image/png'),whole:!mask};
}
function tidy(m){ // keep the biggest blob and any other big ones; null when there is hardly anything, or everything
  const S = 320, id = new Int32Array(S*S), size = [0], stack = []; for(let i=0;i<m.length;i++){ if(m[i]<=127 || id[i]) continue; const k = size.push(0)-1; stack.push(i); id[i] = k; while(stack.length){ const p = stack.pop(), x = p%S; size[k]++; for(const q of [x ? p-1 : -1,x<S-1 ? p+1 : -1,p-S,p+S]) if(q>=0 && q<m.length && m[q]>127 && !id[q]){ id[q] = k; stack.push(q); } } }
  const most = Math.max(...size); if(most<S*S*.012 || most>S*S*.97) return null; const out = new Uint8Array(m.length); for(let i=0;i<m.length;i++) if(id[i] ? size[id[i]]>=most*.12 : near(i)) out[i] = m[i]; return out;
  function near(i){ return m[i]>20 && [i-1,i+1,i-S,i+S].some(q => id[q] && size[id[q]]>=most*.12); }
}
export const picture = url => new Promise((ok,no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

// tall: the longest side in blocks. round: puffed up like a balloon, or flat like a cookie. Gives {w,h,d,at(x,y,z),count}; z = d-1 is the front.
export function sculpt(img,tall,round){
  const k = tall/Math.max(img.width,img.height), w = Math.max(1,Math.round(img.width*k)), h = Math.max(1,Math.round(img.height*k)), Q = 6, c = canvas(w*Q,h*Q), x2 = c.getContext('2d',{willReadFrequently:true}); x2.imageSmoothingQuality = 'high'; x2.drawImage(img,0,0,c.width,c.height); const px = x2.getImageData(0,0,c.width,c.height).data;
  // One color per block, from the pixels that are surely the thing (its edge has some background mixed in)
  const on = new Uint8Array(w*h), rgb = new Float32Array(w*h*3);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let a = 0, s = 0, r = 0, g = 0, b = 0; for(let j=0;j<Q;j++) for(let i=0;i<Q;i++){ const p = ((y*Q+j)*c.width+x*Q+i)*4, v = px[p+3]/255; a += v; const z = v>.9 ? 1 : v*v*.05; s += z; r += px[p]*z; g += px[p+1]*z; b += px[p+2]*z; } if(a/Q/Q>=.42 && s>0){ const i = x+y*w; on[i] = 1; rgb[i*3] = r/s; rgb[i*3+1] = g/s; rgb[i*3+2] = b/s; } }
  const list = []; for(let i=0;i<w*h;i++) if(on[i]) list.push(i); if(!list.length) return null;
  // Loose crumbs next to the thing would hang in the air: leave them out
  { const id = new Int32Array(w*h), size = [0]; for(const i of list){ if(id[i]) continue; const k = size.push(0)-1, todo = [i]; id[i] = k; while(todo.length){ const p = todo.pop(), x = p%w, y = p/w|0; size[k]++; for(let b=-1;b<=1;b++) for(let a=-1;a<=1;a++){ const q = p+a+b*w; if(x+a>=0 && x+a<w && y+b>=0 && y+b<h && on[q] && !id[q]){ id[q] = k; todo.push(q); } } } }
    const most = Math.max(...size); for(let n=list.length;n--;) if(size[id[list[n]]]<most*.1){ on[list[n]] = 0; list.splice(n,1); } }
  // Photos taken indoors are dull: stretch light and dark a little, and make the colors stronger
  const lum = i => .3*rgb[i*3]+.59*rgb[i*3+1]+.11*rgb[i*3+2], ls = list.map(lum).sort((a,b) => a-b), lo = Math.min(35,ls[ls.length*.02|0]*.5), hi = Math.max(150,ls[ls.length*.97|0]), gain = 240/(hi-lo);
  for(const i of list){ const l = lum(i); for(let q=0;q<3;q++) rgb[i*3+q] = 22+233*(Math.max(0,Math.min(255,(l+(rgb[i*3+q]-l)*1.2-lo)*Math.min(1.7,gain)))/255)**.8; }
  // A few clear colors instead of hundreds: start from the most different ones, so small things like eyes keep theirs
  const dist = (i,m) => 2*(rgb[i*3]-m[0])**2+4*(rgb[i*3+1]-m[1])**2+3*(rgb[i*3+2]-m[2])**2, of = i => [rgb[i*3],rgb[i*3+1],rgb[i*3+2]]; let mid = [of(list[list.length>>1])];
  while(mid.length<COLORS){ let far = 0, pick = -1; for(const i of list){ const e = Math.min(...mid.map(m => dist(i,m))); if(e>far){ far = e; pick = i; } } if(far<1500) break; mid.push(of(pick)); }
  const mine = new Uint8Array(w*h); for(let t=0;t<7;t++){ const sum = mid.map(() => [0,0,0,0]); for(const i of list){ let b = 0, e = 1e12; mid.forEach((m,j) => { const v = dist(i,m); if(v<e){ e = v; b = j; } }); mine[i] = b; const s = sum[b]; s[0] += rgb[i*3]; s[1] += rgb[i*3+1]; s[2] += rgb[i*3+2]; s[3]++; } if(t<6) mid = mid.map((m,j) => sum[j][3] ? sum[j].slice(0,3).map(v => v/sum[j][3]) : m); }
  const ink = mid.map(m => paint(...m.map(v => Math.max(0,Math.min(255,Math.round(v)))))), has = (x,y) => x>=0&&y>=0&&x<w&&y<h&&on[x+y*w];
  // How thick: for every spot, the biggest circle that fits in the outline and covers it, seen as a ball
  const edge = new Float32Array(w*h), R = new Float32Array(w*h); for(const i of list){ const x = i%w, y = i/w|0; let e = 1e9; for(let r=1;r<=Math.max(w,h)+1 && r-1<e;r++) for(let t=-r;t<=r;t++) for(const [a,b] of [[t,-r],[t,r],[-r,t],[r,t]]) if(!has(x+a,y+b)) e = Math.min(e,Math.hypot(a,b)); edge[i] = e-.5; }
  for(const i of list){ const x = i%w, y = i/w|0, e = edge[i], n = Math.ceil(e); for(let b=-n;b<=n;b++) for(let a=-n;a<=n;a++) if(has(x+a,y+b) && Math.hypot(a,b)<=e){ const j = x+a+(y+b)*w; if(R[j]<e) R[j] = e; } }
  const thick = new Float32Array(w*h); let most = 0; const flat = Math.max(1,Math.round(tall/16));
  for(const i of list){ let t = flat; if(round){ let s = 0, n = 0; const x = i%w, y = i/w|0; for(let b=-1;b<=1;b++) for(let a=-1;a<=1;a++) if(has(x+a,y+b)){ s += R[x+a+(y+b)*w]; n++; } const r = s/n; t = Math.max(.6,.9*Math.sqrt(Math.max(0,r*r-Math.max(0,r-edge[i])**2))); } thick[i] = Math.round(t); most = Math.max(most,thick[i]); }
  // The back can't be seen in a photo: it gets the most common color around each spot, so there is no second face there
  const back = new Uint8Array(w*h), reach = Math.max(2,Math.round(tall/7)); for(const i of list){ const x = i%w, y = i/w|0, n = new Uint16Array(COLORS); for(let b=-reach;b<=reach;b++) for(let a=-reach;a<=reach;a++) if(has(x+a,y+b)) n[mine[x+a+(y+b)*w]]++; let m = 0; for(let q=1;q<n.length;q++) if(n[q]>n[m]) m = q; back[i] = m; }
  const d = most*2+1, data = new Uint16Array(w*h*d); const foot = Math.max(...list.map(i => i/w|0)); let count = 0; for(const i of list){ const x = i%w, y = foot-(i/w|0); for(let z=-thick[i];z<=thick[i];z++){ data[x+y*w+(z+most)*w*h] = ink[z>=0 || !round ? mine[i] : back[i]]; count++; } }
  return {w,h,d,count,data,at:(x,y,z) => x<0||y<0||z<0||x>=w||y>=h||z>=d ? 0 : data[x+y*w+z*w*h]};
}
export function turned(s,q){ // quarter turns, seen from above
  if(!(q&=3)) return s; const {w,d,h} = s, a = q&1 ? d : w, b = q&1 ? w : d; return {w:a,h,d:b,count:s.count,at:(x,y,z) => x<0||z<0||x>=a||z>=b ? 0 : q===1 ? s.at(w-1-z,y,x) : q===2 ? s.at(w-1-x,y,d-1-z) : s.at(z,y,d-1-x)};
}

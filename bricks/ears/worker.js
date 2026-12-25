// The ears: turns a short recording into the thing in the game's word list that it sounds most like.
// Everything happens on this device; no sound is sent anywhere.
// The speech model is icefall's small LibriSpeech Zipformer transducer (see LICENSES.txt), run by ONNX Runtime Web (ort.js, ort.wasm).
// It is never asked "what was said?" but "how well does each thing on the list fit?", which works far better for one or two
// words from a child, and means that nothing outside the list can ever come out of it.
//   in:  {type:'load', words:[{id, say:['T REX','TEE REX']}]}   {type:'hear', n, sound:Float32Array at 16000 per second}
//   out: {type:'progress', p:0..1}  {type:'ready'}  {type:'heard', n, best:[{id, said, score, from, to}], none, empty, ms}  {type:'error', text}
import * as ort from './ort.js';

const VERSION = 'ears-1';   // raise after changing one of the big files
const FILES = {wasm:['ort.wasm',14848852],encoder:['encoder.onnx',26015366],decoder:['decoder.onnx',1307236],joiner:['joiner.onnx',259335],tokens:['tokens.txt',5048]};
const OUTSIDE = 1.5;        // what a sound costs that isn't part of the thing: too low and short words win, too high and "build me a" confuses
const LONGER = .9;          // a little back for every piece of a longer word, which has more chances to go wrong
const BEAM = 16;            // readings this much worse than the best one are dropped early

// ---------- Fetching, once: later visits take the files from the browser's own store ----------
async function files(){
  let store = null; try{ store = await caches.open(VERSION); for(const k of await caches.keys()) if(k.startsWith('ears-') && k!==VERSION) caches.delete(k); }catch(e){}
  const total = Object.values(FILES).reduce((a,f) => a+f[1],0), out = {}; let got = 0, told = 0;
  await Promise.all(Object.entries(FILES).map(async ([k,[name,size]]) => {
    const url = new URL(name+'?v='+VERSION,import.meta.url).href; let r = null; try{ r = await store?.match(url); }catch(e){}
    if(r){ out[k] = new Uint8Array(await r.arrayBuffer()); got += size; if(out[k].length===size) return; got -= size; }
    r = await fetch(url); if(!r.ok) throw Error(name+' '+r.status);
    const parts = []; let n = 0; const rd = r.body.getReader();
    for(;;){ const {done,value} = await rd.read(); if(done) break; parts.push(value); n += value.length; got += value.length; if(got-told>4e5){ told = got; postMessage({type:'progress',p:Math.min(1,got/total)}); } }
    const all = new Uint8Array(n); let at = 0; for(const p of parts){ all.set(p,at); at += p.length; } if(n!==size) throw Error(name+' is cut short');
    out[k] = all; try{ await store?.put(url,new Response(all)); }catch(e){}
  })); return out;
}

// ---------- Sound to picture: 80 bands, 100 times a second, the way the model was taught (Kaldi's filter bank) ----------
const N = 512, LEN = 400, HOP = 160, BANDS = 80, win = Float64Array.from({length:LEN},(_,i) => (.5-.5*Math.cos(2*Math.PI*i/(LEN-1)))**.85);
const mel = f => 1127*Math.log(1+f/700), bank = (() => { const lo = mel(20), d = (mel(7600)-lo)/(BANDS+1), out = [];
  for(let b=0;b<BANDS;b++){ const l = lo+b*d, w = []; let first = -1; for(let i=0;i<N/2;i++){ const m = mel(i*16000/N), v = m<=l||m>=l+2*d ? 0 : m<=l+d ? (m-l)/d : (l+2*d-m)/d; if(v>0){ if(first<0) first = i; w.push(v); } } out.push([first,w]); } return out; })();
const cos = Float64Array.from({length:N/2},(_,i) => Math.cos(2*Math.PI*i/N)), sin = Float64Array.from({length:N/2},(_,i) => -Math.sin(2*Math.PI*i/N));
function fft(re,im){
  for(let i=1,j=0;i<N;i++){ let b = N>>1; for(;j&b;b>>=1) j ^= b; j ^= b; if(i<j){ [re[i],re[j]] = [re[j],re[i]]; [im[i],im[j]] = [im[j],im[i]]; } }
  for(let s=2;s<=N;s<<=1) for(let i=0,h=s>>1,q=N/s;i<N;i+=s) for(let k=0;k<h;k++){ const c = cos[k*q], z = sin[k*q], a = i+k, b = a+h, x = re[b]*c-im[b]*z, y = re[b]*z+im[b]*c; re[b] = re[a]-x; im[b] = im[a]-y; re[a] += x; im[a] += y; }
}
function picture(x){
  const T = Math.floor((x.length+HOP/2)/HOP), out = new Float32Array(T*BANDS), re = new Float64Array(N), im = new Float64Array(N), at = i => { while(i<0||i>=x.length) i = i<0 ? -i-1 : 2*x.length-1-i; return x[i]; };
  for(let t=0;t<T;t++){
    const s = t*HOP+HOP/2-LEN/2; let mean = 0; re.fill(0); im.fill(0); for(let i=0;i<LEN;i++) mean += re[i] = at(s+i); mean /= LEN; for(let i=0;i<LEN;i++) re[i] -= mean;
    for(let i=LEN-1;i>0;i--) re[i] -= .97*re[i-1]; re[0] *= .03; for(let i=0;i<LEN;i++) re[i] *= win[i]; fft(re,im);
    for(let b=0;b<BANDS;b++){ const [f,w] = bank[b]; let e = 0; for(let i=0;i<w.length;i++) e += w[i]*(re[f+i]**2+im[f+i]**2); out[t*BANDS+b] = Math.log(Math.max(e,1.1920929e-7)); }
  } return {T,data:out};
}

// ---------- The word list: each word cut into the model's pieces, in up to three ways ----------
let enc, dec, joi, V, list = [], ctx = new Map(), ctxOut, DIM;
function cuts(text){
  const s = '▁'+text.toUpperCase().replace(/ /g,'▁'), best = [[[0,[]]]];
  for(let j=1;j<=s.length;j++){ const c = []; for(let i=Math.max(0,j-14);i<j;i++){ const k = V.get(s.slice(i,j)); if(k!==undefined) for(const [q,p] of best[i]) c.push([q+Math.log(k+4)+1.5,[...p,k]]); } best.push(c.sort((a,b) => a[0]-b[0]).slice(0,3)); }
  return best[s.length].map(b => b[1]);
}
const tensor = (t,d,dims) => new ort.Tensor(t,d,dims), context = (a,b) => { const k = a*1000+b; if(!ctx.has(k)) ctx.set(k,ctx.size); return ctx.get(k); };
async function load(words){
  const f = await files(); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = f.wasm.buffer; ort.env.logLevel = 'error';
  const open = b => ort.InferenceSession.create(b,{executionProviders:['wasm'],logSeverityLevel:3}); enc = await open(f.encoder); dec = await open(f.decoder); joi = await open(f.joiner);
  V = new Map(new TextDecoder().decode(f.tokens).trim().split('\n').map(l => { const [a,b] = l.trim().split(' '); return [a,+b]; })); context(0,0);
  words.forEach((w,id) => { w.say.forEach((s,said) => { for(const y of cuts(s)){ const c = [0]; let a = 0; for(let i=0;i<y.length-1;i++){ c.push(context(a,y[i])); a = y[i]; } list.push({id,said,y,c}); } }); });
  const keys = new BigInt64Array(ctx.size*2); [...ctx.keys()].forEach((k,i) => { keys[i*2] = BigInt(Math.floor(k/1000)); keys[i*2+1] = BigInt(k%1000); });
  const o = (await dec.run({[dec.inputNames[0]]:tensor('int64',keys,[ctx.size,2])}))[dec.outputNames[0]]; DIM = o.dims[o.dims.length-1]; ctxOut = o.data.slice();
  await hear(new Float32Array(16000).map(() => (Math.random()-.5)*.01)); // the first time is slow, so get it over with
}

// ---------- Listening ----------
async function join(row,which){ // how likely each piece is next, for several readings of the same moment
  const n = which.length, a = new Float32Array(n*DIM), b = new Float32Array(n*DIM); which.forEach((c,i) => { a.set(row,i*DIM); b.set(ctxOut.subarray(c*DIM,c*DIM+DIM),i*DIM); });
  const o = (await joi.run({[joi.inputNames[0]]:tensor('float32',a,[n,DIM]),[joi.inputNames[1]]:tensor('float32',b,[n,DIM])}))[joi.outputNames[0]].data, S = o.length/n, out = new Map();
  which.forEach((c,i) => { const r = o.slice(i*S,i*S+S); let m = -1e9, z = 0; for(const v of r) if(v>m) m = v; for(const v of r) z += Math.exp(v-m); z = m+Math.log(z); for(let k=0;k<S;k++) r[k] -= z; out.set(c,r); }); return out;
}
async function hear(sound){
  if(sound.length<4000) return {best:[],empty:true};
  const p = picture(sound), eo = await enc.run({[enc.inputNames[0]]:tensor('float32',p.data,[1,p.T,BANDS]),[enc.inputNames[1]]:tensor('int64',new BigInt64Array([BigInt(p.T)]),[1])}), E = eo[enc.outputNames[0]], T = E.dims[1], D = E.dims[2];
  // First what the model itself would write down: only how sure it is, and when it hears something, is used
  const g = new Float32Array(T), hit = new Uint8Array(T); let a = 0, b = 0, sounds = 0;
  for(let t=0;t<T;t++){ const row = E.data.subarray(t*D,t*D+D); let c = ctx.get(a*1000+b), r;
    if(c===undefined){ const o = (await dec.run({[dec.inputNames[0]]:tensor('int64',new BigInt64Array([BigInt(a),BigInt(b)]),[1,2])}))[dec.outputNames[0]].data; const big = new Float32Array(ctxOut.length+DIM); big.set(ctxOut); big.set(o,ctxOut.length); ctxOut = big; c = context(a,b); }
    r = (await join(row,[c])).get(c); let k = 0; for(let i=1;i<r.length;i++) if(r[i]>r[k]) k = i; g[t] = r[k]; if(k){ hit[t] = 1; sounds++; a = b; b = k; } }
  if(!sounds) return {best:[],empty:true};
  // Then every word on the list at once: before it, inside it (piece by piece), after it
  const S = list.map(w => ({v:new Float32Array(w.y.length+1).fill(-1e9),s:new Int16Array(w.y.length+1),e:0})); for(const s of S) s.v[0] = 0; let top = 0;
  for(let t=0;t<T;t++){
    const out = g[t]-OUTSIDE*hit[t], need = new Set([0]); list.forEach((w,i) => { for(let u=0;u<w.y.length;u++) if(S[i].v[u]>top-BEAM) need.add(w.c[u]); });
    const L = await join(E.data.subarray(t*D,t*D+D),[...need]); let best = -1e9;
    list.forEach((w,i) => { const {v,s} = S[i], U = w.y.length;
      let end = v[U]+out, from = s[U]; const last = v[U-1]>top-BEAM ? v[U-1]+L.get(w.c[U-1])[w.y[U-1]]+LONGER : -1e9; if(last>end){ end = last; from = U===1 ? t : s[U-1]; S[i].e = t; } v[U] = end; s[U] = from;
      for(let u=U-1;u>0;u--){ const l = v[u]>top-BEAM ? L.get(w.c[u]) : null, stay = l ? v[u]+l[0] : -1e9, go = v[u-1]>top-BEAM ? v[u-1]+L.get(w.c[u-1])[w.y[u-1]]+LONGER : -1e9; if(go>stay){ v[u] = go; s[u] = u===1 ? t : s[u-1]; } else v[u] = stay; }
      v[0] += out; for(let u=0;u<=U;u++) if(v[u]>best) best = v[u]; }); top = best;
  }
  const by = new Map(); list.forEach((w,i) => { const q = S[i], score = q.v[w.y.length]; if(score>-1e8 && !(by.get(w.id)?.score>=score)) by.set(w.id,{id:w.id,said:w.said,score,from:q.s[w.y.length]/T,to:(q.e+1)/T}); });
  const none = g.reduce((s,v,t) => s+v-OUTSIDE*hit[t],0); return {best:[...by.values()].sort((a,b) => b.score-a.score),none};
}
let line = Promise.resolve();
onmessage = ({data:m}) => { line = line.then(async () => { try{
  if(m.type==='load'){ await load(m.words); postMessage({type:'ready'}); }
  if(m.type==='hear'){ const t = performance.now(), r = await hear(m.sound); postMessage({type:'heard',n:m.n,ms:Math.round(performance.now()-t),...r}); }
}catch(e){ postMessage({type:'error',text:String(e?.message||e),during:m.type,n:m.n}); } }); };

// Finds the thing in a photo. Everything happens on this device; the picture is never sent anywhere.
// The model is U2-Net's small version (see LICENSES.txt), run by the ONNX Runtime that Say and build already has.
//   in:  {type:'load'}   {type:'cut', n, rgba: 320x320 pixels}      out: {type:'ready'}  {type:'mask', n, mask: 320x320, 0..255, sure: 0..1}  {type:'error', text}
import * as ort from '../bricks/ears/ort.js';
const S = 320, STORE = 'cutout-1', EARS = 'ears-1';   // raise STORE after changing cutout.onnx
async function file(path,store,size){
  const url = new URL(path+'?v='+store,import.meta.url).href; let c = null, r = null; try{ c = await caches.open(store); r = await c.match(url); }catch(e){}
  if(r){ const b = await r.arrayBuffer(); if(b.byteLength===size) return b; }
  r = await fetch(url); if(!r.ok) throw Error(path+' '+r.status); const b = await r.arrayBuffer(); if(b.byteLength!==size) throw Error(path+' is cut short'); try{ await c?.put(url,new Response(b.slice(0))); }catch(e){} return b;
}
let net, ready;
async function load(){
  const [wasm,model] = await Promise.all([file('../bricks/ears/ort.wasm',EARS,14848852),file('cutout.onnx',STORE,4574861)]);
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm; ort.env.logLevel = 'error'; net = await ort.InferenceSession.create(new Uint8Array(model),{executionProviders:['wasm'],logSeverityLevel:3});
}
async function cut(px){
  const x = new Float32Array(3*S*S), mean = [.485,.456,.406], dev = [.229,.224,.225]; let top = 1; for(let i=0;i<px.length;i++) if(i%4<3 && px[i]>top) top = px[i];
  for(let i=0;i<S*S;i++) for(let k=0;k<3;k++) x[k*S*S+i] = (px[i*4+k]/top-mean[k])/dev[k];
  const o = (await net.run({[net.inputNames[0]]:new ort.Tensor('float32',x,[1,3,S,S])}))[net.outputNames[0]].data; let lo = 1, hi = 0; for(const v of o){ if(v<lo) lo = v; if(v>hi) hi = v; }
  return {mask:Uint8Array.from(o,v => 255*(v-lo)/(hi-lo||1)),sure:hi};
}
onmessage = async e => { const m = e.data; try{ await (ready ||= load().then(() => postMessage({type:'ready'}))); if(m.type==='cut'){ const r = await cut(m.rgba); postMessage({type:'mask',n:m.n,...r},[r.mask.buffer]); } }catch(err){ ready = null; postMessage({type:'error',n:m.n,text:String(err?.message || err)}); } };

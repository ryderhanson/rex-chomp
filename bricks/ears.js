// The microphone: records until the talking stops, then lets ears/worker.js work out what it was.
import {forEars} from './words.js?v=1';
const RATE = 16000, WAIT = 5, LONGEST = 6, QUIET = .75; // seconds: to start talking, to talk at most, of silence that means "done"
let worker = null, waiting = new Map(), count = 0, ac = null;
export const ears = {ready:false,failed:null,progress:0,change(){}};

export function wakeEars(){
  if(worker) return; ears.failed = null; ears.progress = 0;
  try{ worker = new Worker(new URL('./ears/worker.js?v=1',import.meta.url),{type:'module'}); }catch(e){ ears.failed = String(e); ears.change(); return; }
  const lost = t => { if(ears.ready) return; ears.failed = t; worker.terminate(); worker = null; ears.change(); };
  worker.onerror = e => lost(e.message||'could not start');
  worker.onmessage = ({data:m}) => {
    if(m.type==='progress') ears.progress = m.p; if(m.type==='ready') ears.ready = true; if(m.type==='error' && m.during==='load') return lost(m.text);
    if(m.n){ waiting.get(m.n)?.(m.type==='heard' ? m : {best:[],empty:true}); waiting.delete(m.n); } else ears.change(); };
  worker.postMessage({type:'load',words:forEars()});
}
const guess = sound => new Promise(r => { waiting.set(++count,r); worker.postMessage({type:'hear',n:count,sound},[sound.buffer]); });

function slower(x,from){ // to 16000 per second, each new point the average of what it covers, so nothing folds over
  if(from===RATE) return x; const k = from/RATE, n = Math.floor(x.length/k)-1, y = new Float32Array(Math.max(0,n)); for(let i=0;i<n;i++){ const a = i*k, b = a+k; let s = 0, w = 0; for(let j=Math.floor(a-k/2);j<=b+k/2;j++){ if(j<0||j>=x.length) continue; const h = Math.max(0,1-Math.abs(j-(a+k/2))/(k*1.05)); s += x[j]*h; w += h; } y[i] = w ? s/w : 0; } return y;
}
const TAP = 'registerProcessor("tap",class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c)for(const v of c){this.b[this.n++]=v;if(this.n===1024){this.port.postMessage(this.b);this.b=new Float32Array(1024);this.n=0}}return true}})';
let session = null;
export const stopListening = () => session?.();
// level(0..1) is called while listening. The answer: {type:'heard',best,none} | {type:'silence'} | {type:'blocked'} | {type:'broken'}
export async function listen(level,opened){
  if(session) return {type:'silence'}; let stream; const ctl = navigator.audioSession;
  if(!navigator.mediaDevices?.getUserMedia) return {type:'broken'};
  ac ??= new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); // inside the tap, or Safari keeps it asleep
  let cancelled = false; session = () => { cancelled = true; };
  try{ if(ctl) ctl.type = 'play-and-record'; stream = await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); }catch(e){ session = null; if(ctl) ctl.type = 'auto'; return {type:/NotAllowed|Security/.test(e.name) ? 'blocked' : 'broken'}; }
  const off = [() => { for(const t of stream.getTracks()) t.stop(); if(ctl) ctl.type = 'auto'; }];
  try{
    if(ac.state!=='running') await Promise.race([ac.resume(),new Promise(r => setTimeout(r,800))]);
    const rate = ac.sampleRate, parts = [], src = ac.createMediaStreamSource(stream), mute = ac.createGain(); mute.gain.value = 0; mute.connect(ac.destination); off.push(() => { src.disconnect(); mute.disconnect(); });
    let node; if(ac.audioWorklet){ if(!ac.tapped){ const u = URL.createObjectURL(new Blob([TAP],{type:'text/javascript'})); await ac.audioWorklet.addModule(u); ac.tapped = true; URL.revokeObjectURL(u); } node = new AudioWorkletNode(ac,'tap'); } else node = ac.createScriptProcessor(1024,1,1);
    off.push(() => node.disconnect()); let floor = .004, began = -1, last = 0, n = 0, loud = 0; opened?.();
    await new Promise(done => {
      session = done; if(cancelled) done(); const over = setTimeout(done,(WAIT+LONGEST+1)*1000); off.push(() => clearTimeout(over));
      const take = b => { parts.push(b); n += b.length; let e = 0; for(const v of b) e += v*v; e = Math.sqrt(e/b.length); const t = n/rate; if(t<.12) return; // the click of switching on
        if(began<0) floor = Math.min(.03,floor*.9+Math.min(e,floor*3)*.1); const talking = e>Math.max(.009,floor*2.6); level(Math.min(1,e*9)); if(talking){ loud += b.length/rate; last = t; if(began<0) began = t; } else if(began>=0 && loud<.09 && t-last>.3){ began = -1; loud = 0; }
        if((began<0 && t>WAIT) || (began>=0 && (t-last>QUIET || t-began>LONGEST))) done(); };
      if(node.port) node.port.onmessage = e => take(e.data); else node.onaudioprocess = e => take(new Float32Array(e.inputBuffer.getChannelData(0))); src.connect(node); node.connect(mute);
    });
    if(began<0) return {type:'silence'};
    const all = new Float32Array(n); let at = 0; for(const p of parts){ all.set(p,at); at += p.length; }
    const cut = all.slice(Math.max(0,Math.floor((began-.35)*rate)),Math.min(n,Math.ceil((last+.35)*rate))), x = slower(cut,rate); let top = 0; for(const v of x) top = Math.max(top,Math.abs(v)); if(top>0) for(let i=0;i<x.length;i++) x[i] *= .5/top;
    while(off.length) off.pop()(); level(-1); const r = await guess(x); return r.empty ? {type:'silence'} : {...r,type:'heard'};
  }catch(e){ return {type:'broken',why:String(e)}; }finally{ session = null; while(off.length) off.pop()(); }
}

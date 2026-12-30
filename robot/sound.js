// Every sound is made in code. Nothing plays until the first touch, because the iPad doesn't allow it earlier.
let ac, out, noise, hum, on = true;
export function wake(){
  if(!ac){ const A = window.AudioContext||window.webkitAudioContext; if(!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .5; const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination); noise = ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const n = noise.getChannelData(0); for(let i=0;i<n.length;i++) n[i] = Math.random()*2-1;
    const f = ac.createBiquadFilter(), v = ac.createGain(), a = ac.createOscillator(), b = ac.createOscillator(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; f.frequency.value = 300; v.gain.value = 0; a.connect(f); b.connect(f); f.connect(v); v.connect(out); a.start(); b.start(); hum = {f,v,a,b}; }
  if(ac.state!=='running') ac.resume().catch(() => {});
}
const heard = () => ac && on && ac.state==='running';
export const mute = v => { on = v; if(hum && !on) hum.v.gain.setTargetAtTime(0,ac.currentTime,.03); };
export const sleep = () => ac?.suspend().catch(() => {});
export function hiss(at,len,from,to,vol,type = 'lowpass'){ if(!heard()) return; const t = ac.currentTime+at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(from,t); f.frequency.exponentialRampToValueAtTime(to,t+len); v.gain.setValueAtTime(vol,t); v.gain.exponentialRampToValueAtTime(.001,t+len); s.connect(f); f.connect(v); v.connect(out); s.start(t,Math.random()*.9); s.stop(t+len); }
export function tone(at,len,a,b,vol,type = 'sine'){ if(!heard()) return; const t = ac.currentTime+at, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a,t); o.frequency.exponentialRampToValueAtTime(b,t+len); v.gain.setValueAtTime(.001,t); v.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,len/4)); v.gain.exponentialRampToValueAtTime(.001,t+len); o.connect(v); v.connect(out); o.start(t); o.stop(t+len); }
export function engine(speed,boost){ if(!hum) return; const t = ac.currentTime, gear = speed%11/11, f = 46+gear*46+speed*1.7+(boost ? 24 : 0); hum.a.frequency.setTargetAtTime(f,t,.06); hum.b.frequency.setTargetAtTime(f/2,t,.06); hum.f.frequency.setTargetAtTime(240+speed*22+(boost ? 500 : 0),t,.08); hum.v.gain.setTargetAtTime(heard() && speed>=0 ? .07+Math.min(.07,speed*.004) : 0,t,.08); }
export const quiet = () => { if(hum) hum.v.gain.setTargetAtTime(0,ac.currentTime,.1); };
const last = {}; const often = (k,gap) => { const n = performance.now(); if(n-(last[k]||0)<gap) return false; last[k] = n; return true; }; // so that fifty falling rooms don't make fifty noises at once
export const crunch = () => { if(!often('crunch',55)) return; const r = Math.random(); hiss(0,.25+r*.2,2600+r*2200,180,.42); tone(0,.18,120+r*60,45,.4,'triangle'); if(r<.4) tone(.02,.12,1500+r*2400,900,.05,'square'); };
export const thud = () => { if(!often('thud',70)) return; tone(0,.22,95,38,.5); hiss(0,.16,700,120,.3); };
export const down = () => { hiss(0,1.7,1400,70,.8); tone(0,1.3,75,28,.7); [523,659,784].forEach((f,i) => tone(.25+i*.09,.22,f,f,.13,'triangle')); };
export const stomp = () => { tone(0,.2,78,34,.55); hiss(0,.08,1300,300,.12); };
export const swing = () => hiss(0,.24,500,2600,.22,'bandpass');
export const boom = () => { tone(0,.7,110,26,.9); hiss(0,.8,1800,70,.7); };
export const laser = () => { tone(0,.09,1500,700,.10,'sawtooth'); tone(0,.09,760,340,.12,'square'); };
export const honk = (vol = .22) => { for(const f of [392,494]){ tone(0,.16,f,f,vol,'sawtooth'); tone(.22,.32,f,f,vol,'sawtooth'); } };
export const beep = () => { if(often('beep',900)) for(const f of [330,415]) tone(0,.25,f,f,.05,'sawtooth'); };
export const zoom = () => { hiss(0,.8,400,3800,.26,'bandpass'); tone(0,.6,160,620,.12,'sawtooth'); };
export const pop = () => { if(often('pop',50)) tone(0,.12,420,160,.25,'triangle'); };
export const bonk = () => { if(often('bonk',260)){ tone(0,.18,190,80,.45,'triangle'); hiss(0,.1,1600,400,.2); } };
export const charge = n => [0,1,2].forEach(i => tone(i*.07,.17,440*2**((n%10*2+i*4)/12),440*2**((n%10*2+i*4)/12),.22,'triangle'));
export const cheer = () => [523,659,784,1047,784,1047].forEach((f,i) => tone(i*.12,i>4 ? .5 : .16,f,f,.25,'triangle'));
export function change(up){ // the big transformation: gears, clanks and a rising (or falling) whirr
  tone(0,2.6,up ? 90 : 340,up ? 420 : 80,.16,'sawtooth'); tone(0,2.6,up ? 180 : 680,up ? 850 : 160,.07,'square'); for(let i=0;i<11;i++){ const t = .1+i*.23, f = 500+(up ? i : 11-i)*70; hiss(t,.09,5200,900,.3); tone(t,.1,f,f*.55,.13,'square'); tone(t+.03,.22,f*3.1,f*3,.05); } tone(2.65,.6,up ? 70 : 260,up ? 35 : 520,up ? .8 : .25,up ? 'sine' : 'triangle'); if(up) hiss(2.65,.5,1500,90,.6); }
export const levelUp = n => { [0,4,7,12,16,19,24].forEach((k,i) => { tone(i*.085,i>5 ? .8 : .2,330*2**((k+n)/12),330*2**((k+n)/12),.24,'triangle'); tone(i*.085,.12,660*2**((k+n)/12),660*2**((k+n)/12),.07,'square'); }); tone(0,.9,60,240,.3,'sawtooth'); };
export const rocket = () => { if(often('rocket',60)){ hiss(0,.5,900,3600,.22,'bandpass'); tone(0,.35,240,700,.08,'sawtooth'); } };
export const blast = () => { if(often('blast',80)){ tone(0,.4,130,32,.6); hiss(0,.5,2400,90,.5); } };
export const zap = () => { if(often('zap',90)) for(let i=0;i<5;i++) tone(i*.028,.03,900+Math.random()*2600,300+Math.random()*900,.09,'sawtooth'); };
export const spit = () => { if(often('spit',80)){ tone(0,.22,620,170,.16,'sawtooth'); hiss(0,.14,2200,600,.16,'bandpass'); } };
export const splat = () => { if(often('splat',70)){ hiss(0,.2,1500,250,.3); tone(0,.16,300,90,.2,'triangle'); } };
export const clank = () => { if(often('clank',70)) for(const [f,v] of [[410,.2],[1130,.1],[1790,.07]]) tone(0,.2+v,f*(.92+Math.random()*.16),f*.96,v,'triangle'); };
export const roar = () => { if(often('roar',500)){ tone(0,1.1,170,55,.4,'sawtooth'); tone(.05,1,240,70,.22,'square'); hiss(0,1.1,900,180,.55); } };
export const siren = () => { for(let i=0;i<3;i++){ tone(i*.5,.26,440,740,.17,'square'); tone(i*.5+.25,.25,740,440,.17,'square'); } tone(0,1.6,55,50,.4,'sawtooth'); };
export const shield = () => { tone(0,.5,900,1800,.2); tone(0,.35,1350,700,.12,'triangle'); hiss(0,.25,6000,1500,.15,'bandpass'); };
export const pew = () => { if(often('pew',120)) tone(0,.12,1700,520,.07,'square'); };
export const flame = () => { hiss(0,.6,700,2400,.34,'bandpass'); tone(0,.4,120,60,.25,'sawtooth'); };
export const wind = () => { hiss(0,3,300,1300,.4,'bandpass'); hiss(2.2,3,1300,250,.36,'bandpass'); };
let beat = 0, wait = 0; const DAY = [0,7,12,7,9,7,12,14,5,9,12,9,7,11,14,11], NIGHT = [0,0,12,0,3,0,10,0,0,0,12,0,5,3,10,7];
export function music(dt,night,boss){ if((wait -= dt)>0) return; const step = night ? (boss ? .126 : .155) : .19; wait = Math.max(0,wait+step); const i = beat++%16, up = [0,0,5,3][(beat>>5)%4];
  if(night){ if(i%4===0) tone(0,.16,110,42,.34); if(i%8===4) hiss(0,.11,3200,900,.13); if(NIGHT[i]||i%4<1) tone(0,.14,55*2**((NIGHT[i]+up)/12),55*2**((NIGHT[i]+up)/12),.13,'sawtooth'); if(i%2) hiss(0,.03,9000,7000,.035); if(boss && i%4===2) tone(0,.2,220*2**(([0,1,0,3][(beat>>2)%4]+up)/12),220*2**(([0,1,0,3][(beat>>2)%4]+up)/12),.07,'square'); }
  else { if(i%2===0) tone(0,.2,262*2**((DAY[i]+up-12*(i%4>1))/12),262*2**((DAY[i]+up-12*(i%4>1))/12),.055,'triangle'); if(i%4===0) tone(0,.18,65.4*2**(up/12),65.4*2**(up/12),.15,'triangle'); if(i%4===2) hiss(0,.035,8000,6000,.03); } }

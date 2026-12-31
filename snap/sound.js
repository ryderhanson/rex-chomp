// Every sound is made in code.
let ac, out; export let on = true; try{ on = localStorage.getItem('snap1snd')!=='off'; }catch(e){}
export function wake(){ if(!ac){ const A = window.AudioContext||window.webkitAudioContext; if(!A) return; ac = new A(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .55; out.connect(g).connect(ac.destination); } if(ac.state!=='running') ac.resume(); }
export function toggle(){ on = !on; try{ localStorage.setItem('snap1snd',on ? 'on' : 'off'); }catch(e){} return on; }
function tone(f,t,len,vol,type='sine',to=f){ const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime+t; o.type = type; o.frequency.setValueAtTime(f,s); o.frequency.exponentialRampToValueAtTime(to,s+len); g.gain.setValueAtTime(.0001,s); g.gain.exponentialRampToValueAtTime(vol,s+.008); g.gain.exponentialRampToValueAtTime(.0001,s+len); o.connect(g).connect(out); o.start(s); o.stop(s+len+.02); }
let hiss; function puff(t,len,vol,f){ if(!hiss){ hiss = ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate); const d = hiss.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; } const b = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime+t; b.buffer = hiss; q.type = 'bandpass'; q.frequency.value = f; g.gain.setValueAtTime(vol,s); g.gain.exponentialRampToValueAtTime(.0001,s+len); b.connect(q).connect(g).connect(out); b.start(s,Math.random()*.2); b.stop(s+len); }
const NOTES = [0,2,4,7,9,12,14,16,19,21,24];
const S = {
  dig(){ const f = 180+Math.random()*60; tone(f*1.8,0,.12,.4,'triangle',f*.7); puff(0,.1,.5,900); },
  put(){ const f = 330+Math.random()*50; tone(f,0,.1,.45,'triangle',f*1.5); puff(0,.04,.35,1800); },
  hop(){ tone(260,0,.16,.22,'sine',520); }, boing(){ tone(160,0,.35,.4,'sine',620); tone(320,.03,.3,.15,'sine',900); },
  tap(){ tone(620,0,.07,.25,'sine',760); }, no(){ tone(240,0,.16,.25,'triangle',180); },
  shutter(){ puff(0,.05,.9,3200); puff(.09,.06,.7,2200); }, back(){ tone(900,0,.5,.2,'sine',240); },
  giggle(){ const f = 620+Math.random()*260; for(let i=0;i<4;i++) tone(f*(1+i*.09),i*.085,.08,.22,'triangle',f*(1.25+i*.09)); },
  layer(t){ const n = NOTES[Math.min(10,t*11|0)]; tone(262*2**(n/12),0,.22,.3,'triangle'); puff(0,.05,.3,1600); },
  swing(){ puff(0,.16,.5,1400); tone(420,0,.12,.12,'sine',760); }, zap(){ tone(1200,0,.2,.16,'sine',2100); tone(1800,.04,.16,.08,'triangle',900); }, thump(){ tone(130,0,.3,.7,'sine',50); puff(0,.18,.8,300); }, clank(){ tone(1500,0,.12,.14,'triangle',1350); tone(2230,0,.09,.08,'sine'); },
  bop(){ tone(300,0,.1,.4,'triangle',150); puff(0,.06,.4,1100); }, poof(){ puff(0,.3,.8,700); [0,5,9].forEach((n,i) => tone(440*2**(n/12),.05+i*.06,.16,.18,'triangle')); }, ouch(){ tone(360,0,.22,.3,'triangle',170); }, growl(){ tone(90,0,.7,.4,'sawtooth',60); tone(95,.05,.6,.2,'square',58); }, heal(){ tone(660,0,.14,.12,'sine',880); },
  sleep(){ [16,12,9,7,4,0].forEach((n,i) => tone(262*2**(n/12),i*.55,1.3,.16,'sine')); }, morning(){ [0,7,4,12,9,16].forEach((n,i) => tone(523*2**(n/12),i*.12,.4,.18,'triangle')); },
  done(){ [0,4,7,12,16].forEach((n,i) => tone(392*2**(n/12),i*.09,.5,.26,'triangle')); }
};
export function play(n,...a){ if(on && ac?.state==='running') try{ S[n](...a); }catch(e){} }

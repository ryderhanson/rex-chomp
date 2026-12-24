/* Every sound of the Music room, made in code. There are two kinds:
     Sound.hit(kind, note, loud, pan, wait)   something struck or plucked. It is worked out once per note, kept, and then only played back
     Sound.hold(kind, note)                   something blown, bowed or squeezed: gives back {set({note, loud, tone}), stop()}
   Sound.start() must be called from a touch: a browser stays silent until then. Notes are piano key numbers (60 = middle C). */
const Sound = (() => {
  const RATE = 44100, hz = n => 440 * 2 ** ((n - 69) / 12), TAU = Math.PI * 2;
  let ac = null, dry, wet, noise, bus = {};

  // ---------- Building blocks ----------
  const blank = sec => new Float32Array(Math.round(sec * RATE));
  function ring(d, f, loud, tau, at = 0) { // adds one tone that dies away; tau = seconds until it is about a third as loud
    if (f > RATE * .45) return; const w = TAU * f / RATE, k = Math.exp(-1 / (tau * RATE)), a = 2 * k * Math.cos(w), b = k * k; let y2 = 0, y1 = Math.sin(w) * loud; const from = Math.round(at * RATE);
    for (let i = from; i < d.length; i++) { d[i] += y2; const y = a * y1 - b * y2; y2 = y1; y1 = y; }
  }
  function sweep(d, f0, f1, fall, loud, tau) { let p = 0; for (let i = 0; i < d.length; i++) { const t = i / RATE; p += TAU * (f1 + (f0 - f1) * Math.exp(-t / fall)) / RATE; d[i] += Math.sin(p) * loud * Math.exp(-t / tau); } } // a drum skin: the tone drops as it settles
  function filter(d, type, f, q = .7) {
    const w = TAU * Math.min(f, RATE * .45) / RATE, c = Math.cos(w), s = Math.sin(w) / (2 * q), a0 = 1 + s; let b0, b1, b2;
    if (type === 'low') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'high') { b1 = -1 - c; b0 = b2 = -b1 / 2; } else { b0 = s; b1 = 0; b2 = -s; }
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - s) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; } return d;
  }
  function hiss(d, loud, tau, type, f, q, rise = 0, at = 0) { const n = new Float32Array(d.length), from = Math.round(at * RATE); for (let i = from; i < n.length; i++) { const t = (i - from) / RATE; n[i] = (Math.random() * 2 - 1) * Math.exp(-t / tau) * (rise ? Math.min(1, t / rise) : 1); } filter(n, type, f, q); if (type === 'high') filter(n, type, f, q); for (let i = 0; i < d.length; i++) d[i] += n[i] * loud; }
  function string(f, sec, { soft = .5, fade = 3, where = .18, dull = .35 }) { // a plucked string: a burst of noise goes round and round and gets softer
    const d = blank(sec), loop = RATE / f, whole = Math.floor(loop - dull - .1), rest = loop - dull - whole, c = (1 - rest) / (1 + rest), line = new Float32Array(whole), keep = 10 ** (-3 / (f * fade));
    let y = 0, sum = 0; for (let i = 0; i < whole * 3; i++) { y += ((Math.random() * 2 - 1) - y) * (1 - soft); line[i % whole] = y; } for (const v of line) sum += v; for (let i = 0; i < whole; i++) line[i] -= sum / whole;
    const comb = Math.max(1, Math.round(whole * where)), raw = line.slice(); for (let i = 0; i < whole; i++) line[i] = raw[i] - raw[(i - comb + whole) % whole];
    let last = 0, v1 = 0, a1 = 0; for (let i = 0, k = 0; i < d.length; i++) { const x = line[k]; d[i] = x; const v = keep * ((1 - dull) * x + dull * last); last = x; const a = c * v + v1 - c * a1; v1 = v; a1 = a; line[k] = a; if (++k === whole) k = 0; } return d;
  }
  function level(d, want, cap = .95) { // evens out how loud things are, and ends every sound softly
    let sum = 0, top = 0; const n = Math.min(d.length, RATE * .25 | 0); for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > top) top = v; if (i < n) sum += v * v; }
    const k = Math.min(want / (Math.sqrt(sum / n) || 1), cap / (top || 1)), out = Math.min(d.length, RATE * .15 | 0); for (let i = 0; i < d.length; i++) d[i] *= k * Math.min(1, i / 40) * Math.min(1, (d.length - i) / out); return d;
  }

  // ---------- Things that are struck or plucked ----------
  const METAL = [2.05, 3.0, 4.15, 5.43, 6.79, 8.21];
  const MAKE = {
    piano(n) { const f = hz(n), long = 2.6 * 2 ** ((60 - n) / 22), d = blank(Math.min(4, long * 1.7)), stiff = .00035 * 2 ** ((n - 60) / 12);
      for (let k = 1; k <= 16 && f * k < 9000; k++) { const g = k * Math.sqrt(1 + stiff * k * k), a = Math.exp(-.33 * (k - 1) * 2 ** ((n - 60) / 30)) * (k % 7 ? 1 : .3) / (k < 3 ? 1 : 1.25), tau = long * .5 / (1 + .32 * (k - 1)); for (const [cents, part] of [[-.7, .5], [.8, .5]]) { const h = f * g * 2 ** (cents / 1200); ring(d, h, a * part * .7, tau * .35); ring(d, h, a * part * .4, tau); } }
      hiss(d, .5, .012, 'band', 900, .8); ring(d, 95, .12, .04); return level(d, .2); },
    xylo(n) { const f = hz(n), d = blank(1.3); ring(d, f, 1, .28); ring(d, f * 3, .42, .1); ring(d, f * 6.1, .22, .035); hiss(d, .6, .006, 'band', 2600, .8); return level(d, .2); },
    thumb(n) { const f = hz(n), d = blank(2.4); ring(d, f, 1, .55); ring(d, f * 1.003, .3, .7); ring(d, f * 2, .12, .3); ring(d, f * 5.42, .16, .06); ring(d, f * 9.1, .06, .025); ring(d, 190, .25, .03); return level(d, .2); },
    steel(n) { const f = hz(n), d = blank(2); ring(d, f, 1, .42); ring(d, f * 1.004, .35, .5); for (let k = 2; k < 7; k++) { const e = blank(2); ring(e, f * k * (1 + (k - 2) * .0015), [0, 0, .85, .42, .3, .12, .1][k], .42 / k ** .7); for (let i = 0; i < d.length; i++) d[i] += e[i] * (1 - Math.exp(-i / RATE / .012)); } hiss(d, .3, .008, 'band', 1500, .8); return level(d, .19); },
    guitar(n) { const d = string(hz(n), 3.2, { soft: .45, fade: 3.4 * 2 ** ((50 - n) / 24), where: .19, dull: .32 }); const b = filter(d.slice(), 'band', 110, 1.4), c = filter(d.slice(), 'band', 220, 1.6); for (let i = 0; i < d.length; i++) d[i] += b[i] * .8 + c[i] * .6; return level(d, .16); },
    rock(n) { return level(string(hz(n), 4, { soft: .25, fade: 9, where: .1, dull: .16 }), .2); },
    harp(n) { const d = string(hz(n), 3.4, { soft: .72, fade: 4.5 * 2 ** ((60 - n) / 26), where: .42, dull: .4 }); ring(d, hz(n), .25, .7); return level(d, .17); },
    kick() { const d = blank(.7); sweep(d, 165, 50, .035, 1, .17); hiss(d, .5, .005, 'band', 2200, .6); return level(d, .5); },
    snare() { const d = blank(.45); ring(d, 186, .6, .06); ring(d, 332, .4, .04); hiss(d, .55, .085, 'high', 1300, .7); hiss(d, .5, .02, 'band', 4500, .7); return level(d, .24); },
    hat() { const d = blank(.35); for (const m of METAL) ring(d, 1650 * m, .12, .035); hiss(d, .7, .04, 'high', 7000, .8); return level(d, .12); },
    crash() { const d = blank(3); for (let i = 0; i < 46; i++) ring(d, 320 * 1.085 ** i * (1 + Math.random() * .06), .05, .35 + Math.random() * .9); hiss(d, .5, .5, 'high', 3800, .6, .004); hiss(d, .3, .09, 'band', 2600, .5); return level(d, .15); },
    ride() { const d = blank(2.4); for (const m of METAL) ring(d, 980 * m, .13, .3 + Math.random() * .5); ring(d, 3150, .3, .22); ring(d, 4720, .22, .16); hiss(d, .16, .45, 'high', 6500, .7); return level(d, .12); },
    tom(n) { const f = hz(n), d = blank(1); sweep(d, f * 1.45, f, .05, 1, .22); sweep(d, f * 2.3, f * 1.6, .05, .3, .1); hiss(d, .35, .012, 'band', 1400, .7); return level(d, .34); },
    bongo(n) { const f = hz(n), d = blank(.5); sweep(d, f * 1.12, f, .02, 1, .075); ring(d, f * 2.2, .3, .03); ring(d, f * 3.4, .16, .018); hiss(d, .5, .009, 'band', 2400, .8); return level(d, .26); },
    jingle() { const d = blank(.6); for (const at of [0, .018, .041]) { for (const f of [5200, 6750, 8300, 9900, 11800]) ring(d, f * (1 + Math.random() * .05), .16, .05 + Math.random() * .07, at); hiss(d, .5, .03, 'high', 6000, .8, 0, at); } return level(d, .12); },
    maraca() { const d = blank(.16); hiss(d, 1, .026, 'high', 4200, .8, .012); return level(d, .13); },
    scrape() { const d = blank(.05); hiss(d, 1, .008, 'band', 2700, 2.2); ring(d, 1350, .3, .006); return level(d, .07, .6); },
    triangle() { const d = blank(3.6); for (const [f, a, t] of [[1310, .2, .8], [2790, .5, 1.1], [4180, .55, .9], [5590, .4, .7], [7350, .3, .5], [9800, .2, .3]]) { ring(d, f, a, t); ring(d, f * 1.0012, a * .5, t); } return level(d, .1); },
    cowbell(n) { const d = blank(.6), k = 2 ** ((n - 60) / 12); for (const f of [562, 845]) for (const h of [1, 3, 5, 7]) ring(d, f * h * k, .6 / h, .09); ring(d, 700, .3, .012); return level(d, .2); },
    gong() { const d = blank(6); for (const [m, a] of [[1, 1], [1.49, .6], [1.93, .55], [2.42, .5], [2.78, .45], [3.31, .4], [3.94, .35], [4.62, .3], [5.37, .28], [6.21, .24], [7.3, .2], [8.6, .16]]) { const e = blank(6); ring(e, 98 * m, a * .6, 2.4 / m ** .5); ring(e, 98 * m * 1.004, a * .4, 2.1 / m ** .5); const up = m > 1.6 ? .05 * m : .004; for (let i = 0; i < d.length; i++) d[i] += e[i] * (1 - Math.exp(-i / RATE / up)); } hiss(d, .3, .03, 'low', 500, .7); return level(d, .26); },
    wood(n) { const f = hz(n), d = blank(.25); ring(d, f, 1, .028); ring(d, f * 2.57, .4, .014); hiss(d, .5, .004, 'band', 3000, .8); return level(d, .15); },
  };
  const LOUD = { piano: 1, xylo: .85, thumb: 1, steel: .9, guitar: 1.3, snare: 1.25, maraca: 1.5, hat: 1.2, scrape: 1.4, rock: 1, harp: .9 }, SEND = { piano: .16, xylo: .2, thumb: .25, steel: .28, guitar: .14, harp: .34, rock: 0, gong: .3, triangle: .25, kick: .05 };
  const made = new Map(), todo = [];
  function sound(kind, n) { const key = kind + n; let b = made.get(key); if (!b) { const d = MAKE[kind](n); b = new AudioBuffer({ length: d.length, sampleRate: RATE, numberOfChannels: 1 }); b.copyToChannel(d, 0); made.set(key, b); } return b; }
  let busy = 0; function ready(list) { todo.length = 0; todo.push(...list); if (!busy) busy = setTimeout(more, 60); } // works out the notes of the open instrument before they are needed, one at a time
  function more() { busy = 0; const t = todo.shift(); if (!t) return; sound(t[0], t[1] || 0); busy = setTimeout(more, 4); }

  // ---------- The room ----------
  function room(ctx) {
    ac = ctx; const g = (v, to) => { const x = ac.createGain(); x.gain.value = v; if (to) x.connect(to); return x; }, eq = (type, f, q, gain, to) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.gain.value = gain; x.connect(to); return x; };
    const curve = (n, f) => Float32Array.from({ length: n }, (_, i) => f(i / (n - 1) * 2 - 1));
    const cap = ac.createWaveShaper(); cap.curve = curve(2049, x => { const a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36)); }); cap.connect(ac.destination); // never crackles, however many fingers
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.attack.value = .003; lim.release.value = .16; lim.connect(g(.8, cap)); dry = g(1, lim);
    const n = RATE * 2; noise = ac.createBuffer(1, n, RATE); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, RATE * 1.6 | 0, RATE); for (let k = 0; k < 2; k++) { const e = ir.getChannelData(k); let y = 0; for (let i = 0; i < e.length; i++) { y += (Math.random() * 2 - 1 - y) * .42; e[i] = y * (1 - i / e.length) ** 3; } }
    wet = ac.createConvolver(); wet.buffer = ir; wet.connect(g(.55, dry));
    const line = (v, send) => { const x = g(v, dry); x.connect(g(send, wet)); return x; };
    { const o = line(.21, .12), low = eq('lowpass', 4200, .6, 0, eq('peaking', 900, .8, 4, eq('highpass', 90, .7, 0, o))), sh = ac.createWaveShaper(); sh.curve = curve(1025, x => Math.tanh(x * 9 + .25) - Math.tanh(.25)); try { sh.oversample = '2x'; } catch (e) {} sh.connect(low); bus.rock = g(.9, sh); }
    bus.violin = eq('peaking', 480, 1.4, 6, eq('peaking', 1150, 1.6, 4, eq('peaking', 2900, 1.2, 6, eq('lowpass', 6200, .6, 0, line(.2, .3)))));
    bus.trombone = eq('peaking', 620, 1, 4, line(.42, .22)); bus.flute = line(.38, .32); bus.squeeze = eq('peaking', 1400, 1, 3, line(.2, .16));
    { const o = line(.26, .28), e = ac.createDelay(1), fb = g(.42); e.delayTime.value = .31; bus.space = g(1, o); bus.space.connect(e); e.connect(fb); fb.connect(e); e.connect(g(.45, o)); }
  }
  function start() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} room(new A({ latencyHint: 'interactive' })); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  const playing = [];
  function hit(kind, n = 0, loud = 1, pan = 0, wait = 0) {
    if (!ac) return null; const s = ac.createBufferSource(), v = ac.createGain(), t = ac.currentTime + wait; s.buffer = sound(kind, n); v.gain.value = loud * (LOUD[kind] || 1); s.connect(v); let end = v;
    if (ac.createStereoPanner && pan) { end = ac.createStereoPanner(); end.pan.value = pan; v.connect(end); }
    end.connect(bus[kind] || dry); let w = null; if (SEND[kind] !== 0) { w = ac.createGain(); w.gain.value = SEND[kind] || .1; end.connect(w); w.connect(wet); }
    s.start(t); const it = { stop(sec = .3) { const a = ac.currentTime; v.gain.setTargetAtTime(0, Math.max(a, t + .06), sec / 3); try { s.stop(Math.max(a, t) + sec * 2 + .1); } catch (e) {} } };
    playing.push(it); if (playing.length > 40) playing.shift().stop(.08); s.onended = () => { const i = playing.indexOf(it); if (i >= 0) playing.splice(i, 1); end.disconnect(); v.disconnect(); if (w) w.disconnect(); }; return it;
  }

  // ---------- Things that sound for as long as you hold them ----------
  function hold(kind, n) {
    if (!ac) return null; const t = ac.currentTime, out = ac.createGain(), made = [], keep = []; out.gain.value = 0; out.connect(bus[kind]);
    const osc = (type, k = 1, cents = 0, loud = 1, to = out) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = hz(n) * k; o.detune.value = cents; v.gain.value = loud; o.connect(v); v.connect(to); o.start(t); made.push({ o, k }); return o; };
    const lfo = (rate, deep, to, late = 0) => { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = rate; v.gain.setValueAtTime(late ? 0 : deep, t); if (late) v.gain.setTargetAtTime(deep, t + late, .25); o.connect(v); for (const p of to) v.connect(p); o.start(t); keep.push(o); return v.gain; };
    const air = (f, q, loud) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; v.gain.value = loud; s.connect(b); b.connect(v); v.connect(out); s.start(t, Math.random()); keep.push(s); return { v: v.gain, f: b.frequency }; };
    const low = f => { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.connect(out); return b; };
    let shape = () => {}, on = .03, off = .08, slide = .03;
    if (kind === 'violin') { const a = osc('sawtooth', 1, -2, .6), b = osc('sawtooth', 1, 3, .4); lfo(5.6, 13, [a.detune, b.detune], .18); air(3200, .7, .13); on = .045; off = .1; slide = .022; }
    if (kind === 'trombone') { const b = low(300); osc('sawtooth', 1, 0, .8, b); osc('sawtooth', 1, 4, .3, b); on = .035; off = .05; slide = .02; b.frequency.setTargetAtTime(hz(n) * 7, t, .05); shape = (s, a) => b.frequency.setTargetAtTime(hz(s.note) * (3 + 5 * s.loud), a, .05); }
    if (kind === 'flute') { const a = osc('sine', 1, 0, .8), b = osc('triangle', 2, 0, .1); osc('sine', 3, 0, .05); lfo(5, 7, [a.detune, b.detune], .35); const w = air(hz(n) * 2, 2, .9); w.v.setTargetAtTime(.22, t + .03, .04); on = .03; off = .07; shape = (s, q) => w.f.setTargetAtTime(hz(s.note) * 2, q, .02); }
    if (kind === 'squeeze') { const b = low(3400); osc('sawtooth', 1, -7, .5, b); osc('sawtooth', 1, 7, .5, b); osc('square', 2, 0, .16, b); on = .03; off = .06; }
    if (kind === 'space') { const b = low(900), a = osc('sine', 1, 0, .8), c = osc('sawtooth', 1, 6, .35, b), e = osc('square', .5, -4, .22, b), deep = lfo(5.2, 6, [a.detune, c.detune, e.detune]); on = .06; off = .18; slide = .05; shape = (s, q) => { b.frequency.setTargetAtTime(300 + 5200 * s.tone ** 2, q, .06); deep.setTargetAtTime(6 + 55 * (1 - s.tone) ** 3, q, .08); }; }
    const s = { note: n, loud: 1, tone: .5 }; out.gain.setTargetAtTime(1, t, on); shape(s, t); let gone = false;
    return {
      set(x) { if (gone) return; const q = ac.currentTime; if (x.note !== undefined && x.note !== s.note) for (const { o, k } of made) o.frequency.setTargetAtTime(hz(x.note) * k, q, slide); if (x.loud !== undefined && Math.abs(x.loud - s.loud) > .01) out.gain.setTargetAtTime(x.loud, q, on); Object.assign(s, x); shape(s, q); },
      stop() { if (gone) return; gone = true; const q = Math.max(ac.currentTime, t + .09); out.gain.setTargetAtTime(0, q, off); for (const o of [...made.map(m => m.o), ...keep]) o.stop(q + off * 8); setTimeout(() => out.disconnect(), 1500 + off * 8000); },
    };
  }
  const sleep = () => { if (ac) ac.suspend(); }, wake = () => { if (ac) ac.resume().catch(() => {}); };
  return { start, hit, hold, ready, sleep, wake, MAKE, room, hz, get on() { return !!ac; } };
})();

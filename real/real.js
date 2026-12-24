/* The realistic look. The switch on the main menu saves look = 'real' on this iPad; anything else is the cartoon look.
   A game loads this file before its own script, and then:
     REAL                        true when the realistic look is on
     Real.load(names, cover)     fetches pictures from real/art (a promise; cover = hide the page until they are here, 12 s at most)
     Real.has(name)              true once that picture can be drawn
     Real.draw(c, name, f, s)    draws frame f with its anchor at 0,0, at s times its natural game size; false if it isn't here yet
     Real.fill(c, name, w)       a repeating pattern to use as fillStyle, one tile being w wide; null if it isn't here yet
     Real.cover(c, name, x, y, w, h, ay)   fills a box with a picture, cropping what doesn't fit (ay: 0 keeps the top, 1 the bottom)
     Real.tint(name, color)      the name of a copy washed over with a see-through color (or a solid one, for a silhouette)
     Real.puff / bead / drop / bubble / shadow (c, x, y, r, ...)   soft smoke or glow, a shaded ball, water, and shadows
     Real.text(c, text, x, y, size, color)   words with a soft shadow instead of a thick outline
     Real.keep(c, key, x, y, w, h, paint)    draws a box that paint(ctx) paints once and that is only copied after that; the key must
                                 name everything the look of it depends on. Use it for anything with a blur, a clip or big gradients
     Real.dpr()                  how many canvas dots to use per screen point: use it in place of devicePixelRatio when sizing a canvas
   Speed: pictures are copied from small ready-made canvases, never scaled down from the big files on every frame. If a game still can't
   keep up, Real.dpr() gets lower by itself and the page gets a 'resize' event, so resize() must be safe to call in the middle of play.
   From the moment REAL is found to be on, a plain cover hides the page until the first Real.load(names, true) is done.
   Every call is safe when the look is off: draw returns false, so "if (!Real.draw(...)) cartoon()" is all a game needs. */
const REAL = (() => { try { return localStorage.getItem('look') === 'real'; } catch (e) { return false; } })();
const Real = (() => {
  const base = document.currentScript.src.replace(/real\.js.*$/, ''), pics = {}, tiles = {};
  if (REAL) { document.documentElement.classList.add('real'); document.write('<script src="' + base + 'art.js"><\/script>'); }
  const info = n => typeof ART === 'undefined' ? null : ART[n];
  function one(n) {
    if (pics[n]) return pics[n].wait;
    const a = info(n); if (!a) return Promise.resolve();
    const im = new Image(), p = pics[n] = { im, a, ok: false };
    im.src = base + 'art/' + n + '.webp?v=' + a.v;
    return p.wait = im.decode().catch(() => new Promise(r => { if (im.complete) r(); else im.onload = im.onerror = r; })).then(() => { p.ok = im.naturalWidth > 0; if (!p.ok) delete pics[n]; });
  }
  let veil = null;
  if (REAL) {
    document.write('<link rel="stylesheet" href="' + base + 'real.css?v=1">');
    veil = document.createElement('div'); veil.textContent = 'Loading…'; veil.id = 'veil'; veil.style.cssText = 'position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:#1d2a33;color:#e8eef0;font:28px "Lilita One",sans-serif;transition:opacity .4s'; document.documentElement.append(veil); setTimeout(lift, 15000);
  }
  function lift() { if (!veil) return; const v = veil; veil = null; watch(); v.style.opacity = 0; v.style.pointerEvents = 'none'; setTimeout(() => v.remove(), 450); }
  function load(names, cover) {
    if (!REAL) return Promise.resolve();
    const all = Promise.all([...new Set(names)].map(one));
    return cover ? Promise.race([all, new Promise(r => setTimeout(r, 12000))]).then(lift, lift) : all;
  }
  const has = n => !!(pics[n] && pics[n].ok);
  // ---------- Ready-made copies: made once at about the size they are shown, then only copied ----------
  const copies = new Map(); let area = 0, tick = 0;
  if (REAL) (function count() { tick++; requestAnimationFrame(count); })();
  const zoomOf = c => { const m = c.getTransform(); return Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)); };
  const step = z => 2 ** (Math.ceil(Math.log2(Math.max(z, .01)) * 2 - .15) / 2); // so a picture that grows slowly doesn't need a new copy on every frame
  function copy(key, w, h, paint) {
    let e = copies.get(key); if (e) { e.t = tick; return e.k; }
    const k = document.createElement('canvas'); k.width = Math.max(1, w); k.height = Math.max(1, h); area += k.width * k.height;
    if (area > 3e7) for (const [n, o] of [...copies].sort((a, b) => a[1].t - b[1].t)) { if (area < 2e7 || o.t > tick - 3) break; area -= o.k.width * o.k.height; o.k.width = o.k.height = 0; copies.delete(n); }
    copies.set(key, { k, t: tick }); const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; paint(x); return k;
  }
  function frame(n, f, z) { // one frame of a picture on its own canvas, z times the size it has in the file, with an empty edge so nothing bleeds in
    const { im, a } = pics[n], w = Math.max(1, Math.round(a.w * z)), h = Math.max(1, Math.round(a.h * z));
    return copy(n + '|' + f + '|' + z, w + 2, h + 2, x => x.drawImage(im, f * a.w, 0, a.w, a.h, 1, 1, w, h));
  }
  function draw(c, n, f = 0, s = 1) {
    if (!has(n)) return false;
    const { a } = pics[n], k = (a.s || 1) * s, z = Math.min(1, step(zoomOf(c) * k)); f = Math.min(f, (a.n || 1) - 1);
    const o = frame(n, f, z), px = a.w * k / (o.width - 2), py = a.h * k / (o.height - 2);
    c.drawImage(o, -(a.x || 0) * k - px, -(a.y || 0) * k - py, a.w * k + 2 * px, a.h * k + 2 * py);
    return true;
  }
  function keep(c, key, x, y, w, h, paint, exact) {
    const q = zoomOf(c), z = exact ? q : Math.min(4, step(q));
    c.drawImage(copy(key + '|' + z.toFixed(3), Math.ceil(w * z), Math.ceil(h * z), k => { k.scale(z, z); k.translate(-x, -y); paint(k); }), x, y, Math.ceil(w * z) / z, Math.ceil(h * z) / z);
  }

  // ---------- Sharpness: starts a little under full, and steps down when the game can't keep up ----------
  const SHARP = [1.5, 1.25, 1]; let sharp = 0;
  try { sharp = Math.min(2, +sessionStorage.getItem('look-sharp' + location.pathname) || 0); } catch (e) {}
  const dpr = () => Math.min(devicePixelRatio || 1, REAL ? SHARP[sharp] : 2);
  function watch() {
    let last = 0, times = [], before = 0, skip = 40, bad = 0;
    const set = n => { sharp = n; try { sessionStorage.setItem('look-sharp' + location.pathname, n); } catch (e) {} dispatchEvent(new Event('resize')); times = []; skip = 40; };
    requestAnimationFrame(function look(t) {
      const d = t - last; last = t; if (skip > 0) skip--; else if (d < 250) times.push(d);
      if (times.length >= 50) {
        const m = times.sort((a, b) => a - b)[25]; times = [];
        if (before && m > before * .9) { set(sharp - 1); return; } // fewer dots didn't help (the iPad is saving power, say), so go back and leave it
        before = 0; bad = m > 21 ? bad + 1 : 0;
        if (bad > 1 && sharp < 2 && (devicePixelRatio || 1) > SHARP[sharp + 1]) { before = m; bad = 0; set(sharp + 1); }
      }
      requestAnimationFrame(look);
    });
  }
  function fill(c, n, w) {
    if (!has(n)) return null;
    const key = n + '|' + w; if (tiles[key]) return tiles[key];
    const { im, a } = pics[n], k = document.createElement('canvas'), q = Math.min(a.w, Math.max(64, Math.round(w * 2))); k.width = q; k.height = Math.round(q * a.h / a.w);
    k.getContext('2d').drawImage(im, 0, 0, k.width, k.height);
    const p = c.createPattern(k, 'repeat'); p.setTransform(new DOMMatrix().scale(w / q)); return tiles[key] = p;
  }
  function cover(c, n, x, y, w, h, ay = .5, ax = .5) {
    if (!has(n)) return false;
    const { im, a } = pics[n], k = Math.max(w / a.w, h / a.h), sw = w / k, sh = h / k;
    c.drawImage(im, (a.w - sw) * ax, (a.h - sh) * ay, sw, sh, x, y, w, h); return true;
  }
  function tint(n, col) {
    const key = n + col; if (pics[key]) return key; if (!has(n)) return n;
    const { im, a } = pics[n], k = document.createElement('canvas'), x = k.getContext('2d'); k.width = im.width; k.height = im.height;
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, k.width, k.height);
    pics[key] = { im: k, a, ok: true }; return key;
  }
  const spots = {}; // soft round things are painted once per color and then only copied
  function spot(kind, col, paint) {
    const key = kind + col; if (spots[key]) return spots[key];
    const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = k.height = 96; x.translate(48, 48); x.scale(48, 48); paint(x, col); return spots[key] = k;
  }
  const rgb = h => { if (h[0] !== '#') return (h.match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map(Number); if (h.length < 7) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const shade = (h, k, a = 1) => 'rgba(' + rgb(h).map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)) + ',' + a + ')';
  const disc = (x, r = 1) => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
  const grad = (x, stops, fx = 0, fy = 0, r0 = 0) => { const q = x.createRadialGradient(fx, fy, r0, 0, 0, 1); for (const [t, k] of stops) q.addColorStop(t, k); x.fillStyle = q; };
  const put = (c, k, x, y, r, ry = r) => c.drawImage(k, x - r, y - ry, r * 2, ry * 2);
  const puff = (c, x, y, r, col) => put(c, spot('p', col, x => { grad(x, [[0, shade(col, .25, .95)], [.35, shade(col, 0, .7)], [1, shade(col, -.1, 0)]]); disc(x); }), x, y, r);
  const bead = (c, x, y, r, col) => put(c, spot('b', col, x => { grad(x, [[0, shade(col, .55)], [.35, shade(col, .08)], [.8, shade(col, -.32)], [1, shade(col, -.5)]], -.35, -.4); disc(x, .97); }), x, y, r);
  const drop = (c, x, y, r) => put(c, spot('d', '', x => { grad(x, [[0, 'rgba(255,255,255,.95)'], [.3, 'rgba(225,244,252,.55)'], [.75, 'rgba(140,198,224,.5)'], [.93, 'rgba(205,235,247,.55)'], [1, 'rgba(255,255,255,0)']], -.3, -.4); disc(x); }), x, y, r);
  const bubble = (c, x, y, r) => put(c, spot('o', '', x => { grad(x, [[0, 'rgba(255,255,255,.05)'], [.7, 'rgba(220,245,255,.10)'], [.92, 'rgba(235,250,255,.65)'], [1, 'rgba(255,255,255,0)']]); disc(x); x.translate(-.38, -.42); x.scale(.2, .15); grad(x, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]); disc(x); }), x, y, r);
  const shadow = (c, x, y, r, ry, a = .4) => { const o = c.globalAlpha; c.globalAlpha = o * a; put(c, spot('s', '', x => { grad(x, [[0, 'rgba(8,12,18,1)'], [.45, 'rgba(8,12,18,.75)'], [1, 'rgba(8,12,18,0)']]); disc(x); }), x, y, r, ry); c.globalAlpha = o; };
  function text(c, t, x, y, size, col = '#fffaf0') { // the blurred shadow is slow, so every word is painted once
    const { font, textAlign: al, textBaseline: bl } = c, w = c.measureText(t).width, p = size * .45, l = al === 'center' ? w / 2 : al === 'right' || al === 'end' ? w : 0;
    c.save(); c.translate(x, y);
    keep(c, ['text', t, size, col, font, al, bl].join('|'), -l - p, -size - p, w + 2 * p, size * 2 + 2 * p, k => {
      const z = zoomOf(k); k.font = font; k.textAlign = al; k.textBaseline = bl; k.shadowColor = 'rgba(0,0,0,.75)'; k.shadowBlur = size * .22 * z / dpr() * 1.5; k.shadowOffsetY = size * .06 * z / dpr() * 1.5;
      const q = k.createLinearGradient(0, -size * .5, 0, size * .5); q.addColorStop(0, shade(col, .45)); q.addColorStop(1, shade(col, -.06)); k.fillStyle = q; k.fillText(t, 0, 0);
    });
    c.restore();
  }
  return { load, has, draw, frame, keep, dpr, fill, cover, tint, info, pics, puff, bead, drop, bubble, shadow, text, shade };
})();

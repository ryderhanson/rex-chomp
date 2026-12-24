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
  function lift() { if (!veil) return; const v = veil; veil = null; v.style.opacity = 0; v.style.pointerEvents = 'none'; setTimeout(() => v.remove(), 450); }
  function load(names, cover) {
    if (!REAL) return Promise.resolve();
    const all = Promise.all([...new Set(names)].map(one));
    return cover ? Promise.race([all, new Promise(r => setTimeout(r, 12000))]).then(lift, lift) : all;
  }
  const has = n => !!(pics[n] && pics[n].ok);
  function draw(c, n, f = 0, s = 1) {
    if (!has(n)) return false;
    const { im, a } = pics[n], k = (a.s || 1) * s; f = Math.min(f, (a.n || 1) - 1);
    c.drawImage(im, f * a.w, 0, a.w, a.h, -(a.x || 0) * k, -(a.y || 0) * k, a.w * k, a.h * k);
    return true;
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
  function text(c, t, x, y, size, col = '#fffaf0') {
    c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * .22; c.shadowOffsetY = size * .06; const q = c.createLinearGradient(0, y - size * .5, 0, y + size * .5); q.addColorStop(0, shade(col, .45)); q.addColorStop(1, shade(col, -.06)); c.fillStyle = q; c.fillText(t, x, y); c.restore();
  }
  return { load, has, draw, fill, cover, tint, info, pics, puff, bead, drop, bubble, shadow, text, shade };
})();

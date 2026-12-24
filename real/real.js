/* The realistic look. The switch on the main menu saves look = 'real' on this iPad; anything else is the cartoon look.
   A game loads this file before its own script, and then:
     REAL                        true when the realistic look is on
     Real.load(names, cover)     fetches pictures from real/art (a promise; cover = hide the page until they are here, 12 s at most)
     Real.has(name)              true once that picture can be drawn
     Real.draw(c, name, f, s)    draws frame f with its anchor at 0,0, at s times its natural game size; false if it isn't here yet
     Real.fill(c, name, w)       a repeating pattern to use as fillStyle, one tile being w wide; null if it isn't here yet
     Real.cover(c, name, x, y, w, h, ay)   fills a box with a picture, cropping what doesn't fit (ay: 0 keeps the top, 1 the bottom)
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
  function load(names, cover) {
    if (!REAL) return Promise.resolve();
    const all = Promise.all([...new Set(names)].map(one));
    if (!cover) return all;
    if (!veil) { veil = document.createElement('div'); veil.textContent = 'Loading…'; veil.style.cssText = 'position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:#1d2a33;color:#e8eef0;font:28px "Lilita One",sans-serif;transition:opacity .4s'; (document.body || document.documentElement).append(veil); }
    const v = veil, off = () => { if (veil === v) veil = null; v.style.opacity = 0; v.style.pointerEvents = 'none'; setTimeout(() => v.remove(), 450); };
    return Promise.race([all, new Promise(r => setTimeout(r, 12000))]).then(off, off);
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
  return { load, has, draw, fill, cover, info, pics };
})();

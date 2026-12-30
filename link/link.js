/* Two screens: lets one game be played on two devices, such as an iPad and a phone. A game loads this file before its own script, and then:
     Link.open(game, on)   shows the way in. One screen shows a code; the other scans it, types it, or remembers it from last time.
                           on.start(me)   the two are connected, and a new game should begin; me = 0 for the screen that is in charge, 1 for the other
                           on.back(me)    the other screen was gone for a while and has come back
                           on.got(o)      a message from the other screen came in
                           on.stop()      someone stopped: go back to the game's menu
     Link.on               true from start until stop
     Link.me               0 or 1
     Link.wait             true while the other screen can't be reached; the game should stand still
     Link.send(o)          sends a small object. Every message arrives, but not always in the order it was sent
     Link.share(fns, both, kind)  wraps functions (a sound, a burst): when the screen in charge calls one, the other screen calls it too
                           (both = true: it works in both directions; kind: put before the names, which must all be different). Link.said() gives the calls to put in the next message, Link.replay(list) does them
     Link.leave()          stops on both screens
     Link.asked(game, on)  opens by itself when the page was opened with a scanned code
   The code belongs to one device and stays the same, so the other one only has to scan it once. It is random, and it only works while its
   device is waiting or playing. After a game has begun, only the screen that is already playing can come back in.
   Nothing is loaded and no other website is contacted until Link.open. Then PeerJS's free server (0.peerjs.com) introduces the two devices,
   and after that the game goes straight from one to the other. */
const Link = (() => {
  const here = document.currentScript.src.replace(/link\.js.*$/, ''), GAMES = { hockey: 'hockey/', tanks: 'tanks/', lunch: 'lunch/', sumo: 'sumo/', rex: 'rex/?2', adventures: 'adventures/', snap: 'snap/' }; // every game that can do this, and where it is
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' /* no I, O, 0 or 1: they look alike */, LONG = 8, SERVER = '0.peerjs.com', GONE = 2500; // GONE = silence, in thousandths of a second, before the game stands still
  const random = n => [...crypto.getRandomValues(new Uint8Array(n))].map(v => ABC[v % 32]).join('');
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } return null; };
  const clean = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const good = t => t.length === LONG && [...t].every(k => ABC.includes(k));
  const own = (k, n) => { let v = store(k); if (!v || !good(v.slice(0, LONG)) || v.length !== n) { v = random(n); store(k, v); } return v; };
  const L = { on: false, me: 0, wait: false };
  let game = '', on = {}, peer = null, con = null, trying = null, tryT = 0, partner = '', heard = 0, timer = 0, box = null, view = '', friend = '', fails = 0, made = 0, ready = false, code = '', self = '', out = [], ran = 0, trouble = false;
  const fns = {};

  // ---------- What is on the screen while the two are finding each other ----------
  const CSS = `#link{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2vmin,20px);padding:max(14px,env(safe-area-inset-top)) 18px max(14px,env(safe-area-inset-bottom));background:#2b1a2eea;color:#fff6dc;text-align:center;font:clamp(18px,3.4vmin,28px)/1.2 "Lilita One","Arial Rounded MT Bold",ui-rounded,sans-serif;overflow:auto;touch-action:auto}
#link>*{flex:none;margin:0;max-width:min(620px,100%)}#link h2{font-weight:400;font-size:clamp(26px,5.4vmin,50px);line-height:1.05}
#link .qr{background:#fff;border-radius:24px;padding:4px;overflow:hidden;width:min(46vh,72vw,380px);height:min(46vh,72vw,380px)}#link .qr svg{display:block;width:100%;height:100%;stroke:none;shape-rendering:crispEdges}
#link .code{font-size:clamp(30px,6.4vmin,58px);letter-spacing:.08em;color:#ffd23c}#link .sub{opacity:.85;font-size:clamp(16px,2.8vmin,23px)}
#link .bad{background:#ffd23c;color:#2b1a2e;border-radius:18px;padding:10px 16px;font-size:clamp(16px,2.6vmin,22px)}#link .bad b{-webkit-user-select:text;user-select:text;font-weight:400;text-decoration:underline}
#link .row{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}#link button,#link input{font:inherit;color:#2b1a2e;background:#fff6dc;border:4px solid #2b1a2e;border-radius:22px;padding:10px 20px}#link button{cursor:pointer}#link button.yes{background:#ffd23c}
#link input{-webkit-user-select:text;user-select:text;width:min(11em,80vw);text-align:center;text-transform:uppercase;letter-spacing:.1em;font-size:clamp(24px,5vmin,42px)}
#link .pair{width:clamp(130px,30vmin,250px)}#link .pair svg{display:block;width:100%;height:auto;fill:none;stroke:#2b1a2e;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}#link .pair circle{fill:#ffd23c;stroke:none;animation:linkdot 1.2s infinite}#link .pair circle:nth-of-type(2){animation-delay:.2s}#link .pair circle:nth-of-type(3){animation-delay:.4s}
@keyframes linkdot{0%,60%,100%{opacity:.25}30%{opacity:1}}@media(max-height:480px){#link .pair{display:none}#link .qr{width:52vh;height:52vh}}@media(prefers-reduced-motion:reduce){#link .pair circle{animation:none}}`;
  const PAIR = '<div class="pair" aria-hidden="true"><svg viewBox="0 0 200 100"><rect x="6" y="8" width="66" height="84" rx="9" fill="#fff6dc"/><rect x="14" y="17" width="50" height="66" rx="3" fill="#6cc544"/><circle cx="92" cy="50" r="6"/><circle cx="114" cy="50" r="6"/><circle cx="136" cy="50" r="6"/><rect x="154" y="20" width="38" height="66" rx="8" fill="#fff6dc"/><rect x="160" y="29" width="26" height="48" rx="2" fill="#4fc3f0"/></svg></div>';
  function show(v) { // 'mine' = our code, 'type' = typing the other one, 'look' = looking for a screen we know, 'lost' = it went away in the middle of a game, '' = nothing
    view = v; if (!v) { if (box) box.remove(); box = null; return; }
    if (!document.getElementById('linkcss')) { const s = document.createElement('style'); s.id = 'linkcss'; s.textContent = CSS; document.head.append(s); }
    if (!box) { box = document.createElement('div'); box.id = 'link'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Play on two screens'); document.body.append(box); }
    const nice = c => c.slice(0, 4) + ' ' + c.slice(4);
    if (v === 'mine') box.innerHTML = `<h2>Scan me with your phone’s camera!</h2><div class="qr" role="img" aria-label="A code to scan">${square()}</div><div class="code">${nice(code)}</div><p class="sub">You only need to scan once. Next time, tap “2 screens” on both.</p><p class="bad" hidden></p><div class="row"><button data-do="type">Type a code</button><button data-do="stop">Go back</button></div>`;
    if (v === 'type') box.innerHTML = '<h2>Type the code from the other screen</h2><input maxlength="12" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Code"><p class="bad" hidden></p><div class="row"><button class="yes" data-do="join">Play!</button><button data-do="mine">Show my code</button><button data-do="stop">Go back</button></div>';
    if (v === 'look') box.innerHTML = `${PAIR}<h2>Looking for the other screen…</h2><p class="sub">Tap “2 screens” on the other one too.</p><p class="bad" hidden></p><div class="row"><button data-do="mine">Show my code</button><button data-do="stop">Go back</button></div>`;
    if (v === 'lost') box.innerHTML = `${PAIR}<h2>Waiting for the other screen…</h2><p class="sub">The game will go on when it is back.</p><p class="bad" hidden></p><div class="row"><button data-do="stop">Stop playing</button></div>`;
    if (v === 'type') box.querySelector('input').focus(); help();
  }
  const square = () => { if (typeof qrcode === 'undefined') return ''; const q = qrcode(0, 'M'); q.addData(location.origin + location.pathname + location.search + '#' + code); q.make(); return q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); };
  function help() { // what a grown-up can do when it doesn't work
    const p = box && box.querySelector('.bad'); if (!p) return; let t = '';
    if (trouble) t = navigator.onLine === false ? 'There is no internet here right now.' : `This device can’t reach the helper that connects the two screens. Grown-ups: if websites are limited on it, add <b>https://${SERVER}</b> to the allowed ones.`;
    else if (view === 'type' && fails === -1) t = 'That code isn’t right. It has 8 letters and numbers.';
    else if (fails > 1) t = 'Found it, but the two can’t connect. Put both on the same Wi-Fi.';
    p.innerHTML = t; p.hidden = !t;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#link button'); if (!b) return; const d = b.dataset.do;
    if (d === 'stop') L.leave(); if (d === 'type') { fails = 0; show('type'); } if (d === 'mine') { friend = ''; fails = 0; drop(); show('mine'); }
    if (d === 'join') join(box.querySelector('input').value);
  });
  document.addEventListener('keydown', e => { if (box) e.stopPropagation(); if (e.key === 'Enter' && view === 'type' && e.target.tagName === 'INPUT') join(e.target.value); }, true);
  function join(t) { const c = clean(t); if (!good(c) || c === code) { fails = -1; help(); return; } friend = c; fails = 0; drop(); show('look'); tryT = 0; }

  // ---------- Finding each other ----------
  const script = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = here + n; s.onload = ok; s.onerror = no; document.head.append(s); });
  const name = c => 'my-games-' + c;
  L.open = async (g, calls, scanned) => {
    if (L.on || view) return; const run = ++ran; game = g; on = calls; code = own('linkcode', LONG); self = own('linkself', 24); friend = scanned || store('linkfriend') || ''; if (!good(friend) || friend === code) friend = '';
    fails = 0; trouble = false; partner = ''; out = []; show(friend ? 'look' : 'mine');
    try { if (typeof Peer === 'undefined') await script('peerjs.js?v=1'); if (typeof qrcode === 'undefined') await script('qrcode.js?v=1'); } catch (e) { if (run === ran) { trouble = true; help(); } return; }
    if (run !== ran) return; if (view === 'mine') show('mine'); clearInterval(timer); timer = setInterval(tick, 250); hello();
  };
  L.asked = (g, calls) => { const c = clean(location.hash.slice(1)); if (good(c)) L.open(g, calls, c); };
  function hello() { // say to the server that we are here
    if (peer) { const p = peer; peer = null; p.destroy(); } ready = false; made = Date.now();
    const p = peer = new Peer(name(code), { token: self, debug: 0, ...(window.LINK_SERVER || {}) }); // LINK_SERVER: another PeerServer, for testing
    p.on('open', () => { if (p !== peer) return; ready = true; trouble = false; tryT = 0; help(); });
    p.on('connection', c => { if (p === peer) c.on('open', () => meet(c, 0)); });
    p.on('disconnected', () => { if (p === peer) { ready = false; made = Date.now(); } });
    p.on('error', e => { if (p !== peer) return; if (e.type === 'peer-unavailable') { if (trying) { trying.close(); trying = null; } tryT = Date.now() + 1500; fails = 0; help(); } else if (e.type !== 'webrtc') { ready = false; if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { trouble = !live(); help(); } } });
  }
  const live = () => con && con.open && Date.now() - heard < GONE;
  function drop() { if (trying) { const t = trying; trying = null; t.close(); } }
  function tick() {
    const now = Date.now();
    if (L.on) { if (con && con.open && !document.hidden) raw({ t: 'hi' }); const w = !live(); if (w !== L.wait) { L.wait = w; show(w ? 'lost' : ''); } }
    if (document.hidden) return;
    if (!live()) { // a game that is going well doesn't need the server any more
      if (!ready && now - made > 7000) { trouble = true; help(); }
      if (!ready && now - made > (trouble ? 5000 : 7000)) { hello(); return; }
    }
    const guest = L.on ? L.me === 1 : !!friend; if (!guest || !ready || live()) return;
    if (trying && now - tryT > 9000) { drop(); fails++; help(); tryT = now; }
    if (!trying && now >= tryT) { tryT = now; const c = trying = peer.connect(name(friend), { reliable: false, serialization: 'json' }); if (!c) { ready = false; trying = null; return; } c.on('open', () => { if (trying === c) meet(c, 1); else c.close(); }); }
  }
  // Two devices have a line to each other. The one that asked says who it is; the one in charge says whether the game can start
  function meet(c, me) {
    const early = []; // messages can overtake each other: what comes before the "yes" waits for it
    const take = o => { heard = Date.now(); if (o.t === 'bye') return stop(); if (o.t !== 'hi' && L.on) on.got(o); };
    c.on('data', o => { if (!o || typeof o !== 'object') return; if (o.t === 'who' && !me) return answer(c, o); if (me && c === trying && o.t === 'yes') { begin(c, 1); for (const e of early) if (c === con) take(e); return; } if (me && c === trying && o.t === 'other') { if (Object.hasOwn(GAMES, o.game) && o.game !== game) location.replace(`../${GAMES[o.game]}#${friend}`); return; }
      if (c === con) take(o); else if (me && c === trying && early.length < 50) early.push(o); });
    c.on('close', () => { if (c === trying) trying = null; if (c === con) heard = 0; });
    if (me) c.send({ t: 'who', id: self, code, game });
    else setTimeout(() => { if (c !== con) c.close(); }, 5000);
  }
  function answer(c, o) {
    if (typeof o.id !== 'string' || o.id.length !== 24) return c.close(); if (L.on && (L.me || o.id !== partner)) return c.close(); // someone else is playing already
    if (friend && o.code === friend && code > friend) return c.close(); // both are asking each other: one of the two gives way
    if (o.game !== game) { c.send({ t: 'other', game }); return; }
    partner = o.id; c.send({ t: 'yes' }); begin(c, 0);
  }
  function begin(c, me) {
    const old = con, was = L.on; con = c; trying = null; heard = Date.now(); fails = 0; if (old && old !== c) old.close(); store('linkfriend', me ? friend : null); if (!me) friend = '';
    L.on = true; L.me = me; L.wait = false; out = []; show(''); was ? on.back(me) : on.start(me);
  }
  function raw(o) { try { con.send(o); } catch (e) { } }
  L.send = o => { if (L.on && con && con.open) raw(o); };
  function stop() {
    ran++; clearInterval(timer); timer = 0; const was = L.on, p = peer, c = con; L.on = L.wait = false; L.me = 0; peer = con = trying = null; ready = false; show(''); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    setTimeout(() => { if (c) c.close(); if (p) p.destroy(); }, 300); if (was) on.stop(); // a moment, so that the goodbye gets there
  }
  L.leave = () => { L.send({ t: 'bye' }); stop(); };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href="../"]'); if (!a || !L.on) return; e.preventDefault(); L.leave(); setTimeout(() => { location.href = a.href; }, 200); }); // going back to all games says goodbye first
  addEventListener('pagehide', () => { if (peer) peer.destroy(); peer = null; ready = false; made = 0; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && timer && !ready && !live()) made = 0; });

  // ---------- Doing the same thing on both screens ----------
  L.share = (list, both, kind = '') => { const w = {}; for (const k in list) { const n = kind + k; fns[n] = list[k]; w[k] = (...a) => { if (L.on && (both || !L.me)) out.push([n, ...a]); return list[k](...a); }; } return w; };
  L.said = () => { const o = out; out = []; return o; };
  L.replay = list => { if (Array.isArray(list)) for (const [k, ...a] of list) if (Object.hasOwn(fns, k)) fns[k](...a); };
  return L;
})();

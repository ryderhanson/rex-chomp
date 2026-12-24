// ---------- Things to tweak ----------
const MAX_FRIENDS = 6;
const HP = 100;                       // your friend's health
const monsterHP = i => 62+7*i;        // health of monster number i
const MOVE_HIT = 11, THROW_HIT = 3, BLOCK_HIT = 8, TEAM_HIT = 34; // how hard things hit a monster
const monsterHit = i => 13+i*.8;      // how hard a monster hits your friend
const REST = 2.1;                     // seconds until the same move can be used again
const MONSTER_WAIT = [4.6,6.6];       // seconds between a monster's attacks
const WARN = 1.9;                     // seconds to press Block
const TEAM_AFTER = 6;                 // hits until "Team up!"

// What each mouth, arm and tail does in a fight. k = the kind of show, c = its color, w = the word that pops up
const MOVES = {
  song:{n:'Sing',k:'shoot',p:'note',w:'LA LA!'}, chomp:{n:'Chomp',k:'bite',w:'CHOMP!'}, peck:{n:'Peck',k:'bite',hits:4,w:'PECK!'}, crunch:{n:'Crunch',k:'bite',w:'CRUNCH!'},
  slurp:{n:'Slurp',k:'bite',hits:2,w:'SLURP!'}, laser:{n:'Laser',k:'beam',c:'#4ff0ff',w:'ZWOOM!'}, water:{n:'Water blast',k:'beam',c:'#3f9ff0',wet:1,w:'SPLOOSH!'}, kiss:{n:'Kisses',k:'shoot',p:'heart',w:'MWAH!'},
  mega:{n:'Mega bite',k:'bite',hits:3,w:'MEGA CHOMP!'}, fire:{n:'Fire breath',k:'beam',c:'#ff8a1f',hot:1,w:'FWOOSH!'},
  slap:{n:'High five',k:'arm',w:'SMACK!'}, punch:{n:'Punch',k:'arm',hits:4,w:'POW!'}, snip:{n:'Snip snap',k:'arm',hits:3,w:'SNIP!'}, rocket:{n:'Robot zap',k:'zap',w:'BZZT!'}, tickle:{n:'Tickle',k:'tickle',w:'HA HA!'},
  bonk:{n:'Bonk',k:'arm',w:'BONK!'}, flap:{n:'Big wind',k:'shoot',p:'feather',count:7,w:'WHOOSH!'}, ink:{n:'Ink splat',k:'shoot',p:'ink',w:'SPLAT!'}, snow:{n:'Snowballs',k:'shoot',p:'snow',count:5,w:'BRRR!'}, drill:{n:'Drill',k:'arm',hits:5,w:'BRRRT!'},
  jump:{n:'Big jump',k:'jump',w:'BOOM!'}, whack:{n:'Tail whack',k:'spin',w:'WHACK!'}, splash:{n:'Splash',k:'shoot',p:'drop',count:7,w:'SPLASH!'}, boing:{n:'Boing',k:'jump',hits:3,w:'BOING!'}, zap:{n:'Lightning',k:'zap',w:'KA-ZAP!'},
  bump:{n:'Bum bump',k:'spin',w:'BUMP!'}, sting:{n:'Sting',k:'spin',hits:2,w:'OUCH!'}, ball:{n:'Fireballs',k:'shoot',p:'fire',count:3,w:'FOOM!'},
};
const PLACES = { // d = what stands around, pic + tile = the realistic picture
  meadow:{sky:['#5cc3ea','#d8f6ee'],hill:'#7fcf6a',g:['#9be070','#5fb850'],d:'tree',pic:'b_4'}, woods:{sky:['#3f8f7a','#b8e0a0'],hill:'#2f7a4a',g:['#5fa850','#3a7a40'],d:'pine',pic:'b_1'},
  night:{sky:['#1b1c56','#6a5aae'],hill:'#33346e',g:['#5a5a9a','#3a3a72'],d:'tomb',stars:1,pic:'k_islandnight',tile:'g_forest'}, desert:{sky:['#ff9a6a','#ffe2a8'],hill:'#e0a860',g:['#f3d48c','#dcae62'],d:'cactus',pic:'b_5'},
  lagoon:{sky:['#3fb4e8','#c0f2f0'],hill:'#2f9fd0',g:['#f8e6ac','#e8c878'],d:'shell',pic:'b_3'}, snow:{sky:['#8fc4ee','#eef8ff'],hill:'#b8d8f0',g:['#ffffff','#cfe4f6'],d:'snowpine',pic:'b_0'},
  candy:{sky:['#ff9fd0','#ffe8f4'],hill:'#c99af0',g:['#ffc8e4','#f59ac8'],d:'lolly',pic:'k_candy',tile:'g_candy'}, space:{sky:['#140f3a','#4a3a8a'],hill:'#5a5484',g:['#a8a2c4','#7a7498'],d:'crater',stars:1,pic:'k_space',tile:'g_moon'},
  volcano:{sky:['#4a1a3a','#ff7a4a'],hill:'#5a2a3e',g:['#7a4a58','#4a2a3a'],d:'spike',pic:'b_2'},
};
const mk = (n,place,won,parts,cols) => { const b = {n,place,won,c:{}}, c = cols.split(' '); parts.split(' ').forEach((p,i) => b[SLOTS[i]] = p); PAINTED.forEach((s,i) => b.c[s] = '#'+(c[i]||c[0])); return b; };
// The monsters, from easy to hard. Pieces: head eyes mouth top body arms legs back tail. Colors: head top body arms legs back tail. won = the two pieces you can win.
const MONSTERS = [
  mk('Gloop','meadow',['body/slime','eyes/cyclops'],'gum cyclops smile ant slime noodle feet none none','7fd858 ffd23c 7fd858 7fd858 5fb850'),
  mk('Webby','woods',['legs/spider','eyes/spider'],'fuzz spider fang none fuzz paw spider none none','5a4a78 5a4a78 5a4a78 7a62a8 7a62a8'),
  mk('Bone King','desert',['head/skull','top/crown'],'skull mad grin crown robot claw boot cape bolt','f6f1e6 ffd23c 9aa6b4 f6f1e6 f6f1e6 a83a4a'),
  mk('Pumpkin Jack','night',['head/pump','top/flame'],'pump mad fang flame pear noodle spring cape curl','ff9640 ff9640 4a4458 2fa866 2fa866 5a3a8a 2fa866'),
  mk('Sharktopus','lagoon',['mouth/shark','arms/tent'],'dino three shark none ball tent frog none fish','3f9ff0 3f9ff0 3f9ff0 a76bea 3f9ff0 3f9ff0 3f9ff0'),
  mk('Frostbite','snow',['body/ice','arms/ice'],'fuzz mad fang horn ice ice boot spikes pom','dcefff dcefff 8fd0f0 dcefff dcefff 8fd0f0'),
  mk('Queen Buzz','candy',['back/bug','tail/sting'],'cat big lips ant snail glove bird bug sting','ffd23c 4a4458 ffd23c 4a4458 4a4458 ffd23c ffd23c'),
  mk('Mega Bot','space',['arms/drill','legs/rocket'],'box cyclops grille ant robot drill rocket jet bolt','9aa6b4 ff5f5f 7a86d8 9aa6b4 9aa6b4'),
  mk('Magmo','volcano',['body/lava','tail/fire'],'star mad fire flame lava claw feet spikes fire','b04a3a ff9640 5a4450 b04a3a b04a3a ff7a3a b04a3a'),
  mk('Dragon','volcano',['back/dragon','mouth/fire'],'dino mad fire horn pear claw bird dragon fire','e0484a f6f1e6 e0484a e0484a ffa62b 8a2a5a e0484a'),
];

// ---------- Helpers ----------
const $ = i => document.getElementById(i), cv = $('c'), g = cv.getContext('2d');
const rnd = (a,b) => a+Math.random()*(b-a), pick = a => a[Math.random()*a.length|0], clamp = (v,a,b) => Math.max(a,Math.min(b,v)), lerp = (a,b,u) => a+(b-a)*u;
const eOut = u => 1-(1-u)*(1-u), eIn = u => u*u, eIO = u => u<.5 ? 2*u*u : 1-2*(1-u)*(1-u), eBack = u => 1+2.7*(u-1)**3+1.7*(u-1)**2, hump = u => Math.sin(Math.PI*u);
const store = (k,v) => { try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){} return null; };
const sheet = (w,h) => { const k = document.createElement('canvas'); k.width = Math.max(1,Math.ceil(w)); k.height = Math.max(1,Math.ceil(h)); return k; };
let S = 1, W = 1100, H = 760, D = 1, land = true, T = 0;

// ---------- Saved things ----------
const has = p => { const [s,i] = p.split('/'); return !PIECES[s][i].won || save.won.includes(p); };
const free = s => Object.keys(PIECES[s]).filter(i => !PIECES[s][i].won || save.won.includes(s+'/'+i));
const color = c => /^#[0-9a-f]{6}$/i.test(c) ? c : null;
const TITLES = ['','Super ','Captain ','Mega ','Little ','King ','Queen ','Doctor ','Magic '];
function tidy(b){ // makes sure that a saved friend can always be drawn
  b = b && typeof b==='object' ? b : {}; const o = {t:TITLES[b.t] ? b.t : 0,c:{}}, plain = {head:'ball',eyes:'round',mouth:'smile',top:'none',body:'ball',arms:'paw',legs:'feet',back:'none',tail:'none'};
  for(const s of SLOTS) o[s] = Object.hasOwn(PIECES[s],b[s]) ? b[s] : plain[s];
  for(const s of PAINTED) o.c[s] = color(b.c?.[s]) || '#7fd858'; return o;
}
const save = (() => {
  let s = {}; try{ s = JSON.parse(store('buddy1'))||{}; }catch(e){}
  const m = s.me||{}, key = (k,v,d) => Object.hasOwn(ME[k],v) ? v : d, num = (v,a) => a[v] ? +v : 0;
  return {friends:(Array.isArray(s.friends) ? s.friends : []).slice(0,MAX_FRIENDS).map(tidy), cur:0|s.cur, won:(Array.isArray(s.won) ? s.won : []).filter(p => { const [a,b] = String(p).split('/'); return PIECES[a]?.[b]; }), beat:(Array.isArray(s.beat) ? s.beat : []).filter(i => MONSTERS[i]),
    me:{skin:num(m.skin,SKINS),hair:key('hair',m.hair,'short'),hairc:num(m.hairc,HAIRS),hat:key('hat',m.hat,'cap'),suit:key('suit',m.suit,'tee'),throw:key('throw',m.throw,'ball')}};
})();
save.cur = clamp(save.cur,0,Math.max(0,save.friends.length-1));
const keep = () => store('buddy1',JSON.stringify(save));
const cur = () => save.friends[save.cur];
const nameOf = b => b.n || TITLES[b.t||0]+PIECES.head[b.head].s+PIECES.body[b.body].s;
function randomBuddy(pieces = free){ const b = {t:0,c:{}}, a = pick(COLORS), c = pick(COLORS.filter(x => x!==a)), d = pick(COLORS); for(const s of SLOTS) b[s] = pick(pieces(s)); for(const s of PAINTED) b.c[s] = {head:a,body:a,arms:c,legs:c,top:d,back:d,tail:a}[s]; return b; }
function newBuddy(){ const c = pick(COLORS.slice(0,10)); const b = tidy({}); for(const s of PAINTED) b.c[s] = c; return b; }

// ---------- Animation: every step is a promise that ends with the scene it belongs to ----------
let tasks = [], bits = [], words = [], shots = [];
const tw = (d,f) => new Promise(res => tasks.push({t:0,d,f,res})), wait = d => tw(d,() => {});
function runTasks(dt){ const now = tasks; tasks = []; for(const k of now){ k.t += dt; const u = Math.min(1,k.t/k.d); k.f(u); if(u<1) tasks.push(k); else k.res(); } }

// ---------- Pictures of pieces for the buttons, cropped to fit ----------
const boxes = {}, probe = sheet(300,300).getContext('2d',{willReadFrequently:true});
function fitted(k,key,paint,fade){ // paints something in the middle of canvas k, as big as fits
  let b = boxes[key];
  if(!b){ probe.setTransform(1,0,0,1,0,0); probe.clearRect(0,0,300,300); probe.translate(150,170); probe.scale(.62,.62); paint(probe); const a = probe.getImageData(0,0,300,300).data; let x0 = 300, y0 = 300, x1 = 0, y1 = 0; for(let y=0;y<300;y+=2) for(let x=0;x<300;x+=2) if(a[(y*300+x)*4+3]>30){ x0 = Math.min(x0,x); x1 = Math.max(x1,x); y0 = Math.min(y0,y); y1 = Math.max(y1,y); }
    b = boxes[key] = x1<x0 ? [0,0,60,60] : [(x0-150)/.62-3,(y0-170)/.62-3,(x1-x0)/.62+8,(y1-y0)/.62+8]; }
  const c = k.getContext('2d'), z = Math.min(k.width/b[2],k.height/b[3],k.width/70); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,k.width,k.height); c.translate(k.width/2,k.height/2); c.scale(z,z); c.translate(-b[0]-b[2]/2,-b[1]-b[3]/2); paint(c);
  if(fade){ c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#8a7a80'; c.fillRect(0,0,k.width,k.height); c.globalCompositeOperation = 'source-over'; }
  return k;
}
const canvas = (n,h = n) => { const k = sheet(n,h); k.className = 't'; return k; };
const cross = c => { c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = '#d8a8a0'; c.beginPath(); c.arc(0,0,34,0,7); c.moveTo(-23,23); c.lineTo(23,-23); c.stroke(); };
function pieceArt(k,slot,id,b,fade){
  const p = PIECES[slot][id], col = b.c[slot]||b.c.head; if(!p.d) return fitted(k,'cross',cross);
  const pair = p.wide ? 34 : slot==='legs' ? 34 : slot==='back'&&!p.whole ? 0 : null;
  return fitted(k,slot+id,c => { if(pair!==null) for(const s of [-1,1]){ c.save(); c.translate(s*pair,0); c.scale(s,1); piece(c,slot,id,col); c.restore(); } else piece(c,slot,id,col); },fade);
}
function meArt(k,slot,id){
  if(slot==='skin'||slot==='hairc') return fitted(k,'dot',c => { c.lineWidth = 6; c.strokeStyle = INK; c.fillStyle = (slot==='skin' ? SKINS : HAIRS)[id]; c.beginPath(); c.arc(0,0,30,0,7); c.fill(); c.stroke(); });
  if(id==='none') return fitted(k,'cross',cross);
  return fitted(k,slot+id,c => { if(slot==='hair') mePiece(c,'hair',id,HAIRS[save.me.hairc],true); if(slot==='suit' && Real.has('me_suit_'+id)) Real.draw(c,'me_suit_'+id); else mePiece(c,slot,id,HAIRS[save.me.hairc]); });
}
const whole = (k,key,b,o = {}) => fitted(k,key,c => { c.save(); c.scale(.55,.55); c.translate(0,190); drawBuddy(c,b,o); c.restore(); });

// ---------- Places, painted once ----------
let bg, bgKey = '';
function word(c,t,x,y,size,col = '#fff6dc',align = 'center'){
  c.font = size+'px "Lilita One","Arial Rounded MT Bold",sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; if(REAL) return Real.text(c,t,x,y,size,col);
  c.lineJoin = 'round'; c.lineWidth = size*.24; c.strokeStyle = INK; c.strokeText(t,x,y); c.fillStyle = col; c.fillText(t,x,y);
}
const DECO = {
  tree(c){ F(c,'M-9 0L-6 -60H6L9 0Z','#a8672b',5); O(c,0,-92,44,42,'#4fb84a',5); O(c,-14,-106,12,9,'#8fe06a',0); }, pine(c,s){ F(c,'M-8 0V-24H8V0Z','#8a5230',5); for(let i=0;i<3;i++) F(c,`M${-44+i*9} ${-20-i*36}L0 ${-78-i*36}L${44-i*9} ${-20-i*36}Z`,s ? '#e8f4ff' : '#2f8a4a',5); }, snowpine(c){ DECO.pine(c,1); },
  tomb(c){ F(c,'M-24 0V-44Q-24 -70 0 -70Q24 -70 24 -44V0Z','#a8a8c8',5); F(c,'M0 -56V-26M-10 -46H10',0,5); }, cactus(c){ F(c,'M-12 0V-84Q-12 -98 0 -98Q12 -98 12 -84V-40H26V-62Q26 -70 33 -70Q40 -70 40 -62V-26H12V0Z','#5fb86a',5); },
  shell(c){ F(c,'M0 0C-60 -10 -40 -62 0 -62C40 -62 60 -10 0 0Z','#ffb3c8',5); F(c,'M0 -2V-60M-4 -4L-26 -48M4 -4L26 -48',0,4); }, lolly(c){ F(c,'M-4 0V-70H4V0Z','#fff6dc',4); O(c,0,-92,34,34,'#ff5f8f',5); F(c,'M0 -92Q18 -104 8 -118M0 -92Q-18 -80 -8 -66M0 -92Q12 -74 26 -84M0 -92Q-12 -110 -26 -100',0,6); },
  crater(c){ O(c,0,-8,54,13,'#6a6488',5); O(c,0,-6,38,7,'#5a5478',0); }, spike(c){ F(c,'M-34 0L-14 -84L4 -30L18 -62L40 0Z','#3a2030',5); F(c,'M-14 -80L-8 -20',0,0); },
};
function paintPlace(id,gy){ // gy = where the grass begins, in game units
  const key = [id,cv.width,cv.height,gy|0].join(); if(key===bgKey) return; bgKey = key;
  const p = PLACES[id]; bg = sheet(cv.width,cv.height); const c = bg.getContext('2d'); c.scale(D,D); c.imageSmoothingQuality = 'high'; c.lineJoin = c.lineCap = 'round';
  if(Real.has(p.pic)){
    if(!p.tile){ Real.cover(c,p.pic,0,0,W,H,.6); return; }
    Real.cover(c,p.pic,0,0,W,gy+8,1); c.fillStyle = Real.fill(c,p.tile,230)||'#777'; c.fillRect(0,gy,W,H-gy); const q = c.createLinearGradient(0,gy,0,gy+130); q.addColorStop(0,id==='candy' ? 'rgba(255,190,220,.5)' : 'rgba(6,8,30,.75)'); q.addColorStop(1,id==='candy' ? 'rgba(255,190,220,0)' : 'rgba(6,8,30,.25)'); c.fillStyle = q; c.fillRect(0,gy,W,H-gy); return;
  }
  let seed = id.length*77+5; const r = () => (seed = seed*16807%2147483647)/2147483647; r();
  let q = c.createLinearGradient(0,0,0,gy); q.addColorStop(0,p.sky[0]); q.addColorStop(1,p.sky[1]); c.fillStyle = q; c.fillRect(0,0,W,gy+20);
  if(p.stars){ for(let i=0;i<60;i++) O(c,r()*W,r()*gy,1.5+r()*2.5,1.5+r()*2.5,'#fff',0); O(c,W*.82,gy*.26,46,46,'#fdf6d8',0); O(c,W*.82-20,gy*.26-8,40,40,mixc(p.sky[0],.08),0); }
  else { O(c,W*.84,gy*.26,84,84,'rgba(255,240,170,.35)',0); O(c,W*.84,gy*.26,54,54,'#ffe98a',0); for(const [x,y,z] of [[.14,.3,1],[.5,.18,1.3]]) for(const [a,b,d] of [[-46,6,26],[-12,-10,38],[32,2,30]]) O(c,W*x+a*z,gy*y+b*z,d*z,d*z*.72,'rgba(255,255,255,.75)',0); }
  c.fillStyle = p.hill; c.beginPath(); c.moveTo(0,H); c.lineTo(0,gy-70); c.bezierCurveTo(W*.2,gy-170,W*.35,gy-20,W*.55,gy-80); c.bezierCurveTo(W*.75,gy-150,W*.85,gy-30,W,gy-90); c.lineTo(W,H); c.fill();
  q = c.createLinearGradient(0,gy-20,0,H); q.addColorStop(0,p.g[0]); q.addColorStop(1,p.g[1]); c.fillStyle = q; c.beginPath(); c.moveTo(0,H); c.lineTo(0,gy); c.quadraticCurveTo(W/2,gy-36,W,gy); c.lineTo(W,H); c.fill();
  for(let i=0;i<9;i++){ const x = (i+.2+r()*.6)/9*W, z = .7+r()*.55; c.save(); c.translate(x,gy+4+r()*14); c.scale(z,z); DECO[p.d](c); c.restore(); }
  for(let i=0;i<26;i++){ const y = gy+50+r()*(H-gy-50), z = .5+(y-gy)/(H-gy); O(c,r()*W,y,(10+r()*30)*z,(3+r()*6)*z,mixc(p.g[1],r()<.5 ? -.08 : .18),0); }
}

// ---------- Scenes ----------
let mode = '', view = {x:0,y:0,s:1}, hop = 0, hopSlot = null, cheer = 0, slot = 'head', brush = null, editing = null, prize = null;
const SHOW = {home:['home','name'],build:['panel','name'],me:['panel'],pick:['pick'],fight:['moves'],gift:[],after:['after']};
const visible = id => (SHOW[mode]||[]).includes(id);
function go(m){
  mode = m; if(m!=='after' && m!=='gift'){ tasks = []; shots = []; words = []; bits = []; } hop = 0; $('shout').hidden = true; $('sure').hidden = true;
  for(const id of ['home','name','panel','pick','moves','after']) $(id).hidden = !visible(id);
  if(m==='home'){ prize = null; for(const f of save.friends) f.p ??= rnd(0,6); $('bnew').hidden = save.friends.length>=MAX_FRIENDS; $('bfix').hidden = $('bfight').hidden = !save.friends.length; $('name').hidden = !save.friends.length; keep(); }
  if(m==='build'){ slot = SLOTS.includes(slot) ? slot : 'head'; $('bin').hidden = save.friends.length<2; panel(); }
  if(m==='me'){ slot = MESLOTS.includes(slot) ? slot : 'hat'; $('bin').hidden = true; panel(); }
  if(m==='pick') cards();
  $('name').className = m==='build' ? 'b' : ''; if(cur() && visible('name')) $('name').textContent = nameOf(cur());
  place();
}
function place(){ // where everything stands, for this screen size
  land = W>H; if(mode==='build'||mode==='me'){ const w = land ? W*.44 : W, h = land ? H : H*.47, top = 100/S+10; view.s = Math.min((h-top-(land ? 60 : 0))/(mode==='me' ? 260 : 440),w/(mode==='me' ? 230 : 400)); view.x = w/2; view.y = h-(land ? 60 : 14); if(land) view.y = Math.min(view.y,H*.5+view.s*215); }
  paintPlace(mode==='fight'||mode==='gift'||mode==='after' ? fight.place : mode==='pick' ? 'night' : 'meadow',groundY());
}
const groundY = () => mode==='build'||mode==='me' ? view.y-70*view.s : mode==='home' ? H*.5 : H*(land ? .5 : .47);
const spots = () => { // home: the chosen friend in front, the others behind
  const o = [], z = land ? 1 : .92, hx = W/2, fy = H*.82; const others = save.friends.map((b,i) => i).filter(i => i!==save.cur);
  const xs = land ? [.89,.11,.76,.24,.5] : [.86,.14,.62,.38,.5]; others.forEach((i,k) => o.push({i,x:W*xs[k],y:H*(k<2 ? .68 : .6),s:.72*z}));
  o.push({me:1,x:hx-(land ? 150 : 190),y:fy,s:1.5*z}); if(cur()) o.push({i:save.cur,x:hx+(land ? 130 : 120),y:fy+8,s:1.12*z}); return o;
};

// ---------- The workshop ----------
const isMe = () => mode==='me';
function choose(id){
  if(isMe()){ save.me[slot] = id; } else if(!has(slot+'/'+id)){ const m = MONSTERS.find(m => m.won.includes(slot+'/'+id)); sfx.no(); return speak('Beat '+m.n+' to win this!'); } else cur()[slot] = id;
  hop = 1; hopSlot = slot; sfx.snap(); keep(); panel(true); if(!isMe()){ $('name').textContent = nameOf(cur()); const mv = PIECES[slot][id].mv; if(mv) say(MOVES[mv].n,view.x,view.y-view.s*395); }
}
function panel(){
  const b = cur(), slots = isMe() ? MESLOTS : SLOTS, tabs = $('tabs'), grid = $('grid'), cols = $('cols');
  tabs.replaceChildren(...slots.map(s => { const e = document.createElement('button'), k = canvas(110); e.setAttribute('role','tab'); e.setAttribute('aria-selected',s===slot); e.setAttribute('aria-label',s==='hairc' ? 'hair color' : s); if(isMe()) meArt(k,s,save.me[s]); else pieceArt(k,s,PIECES[s][b[s]].d ? b[s] : {top:'party',back:'bird',tail:'dino'}[s],b,!PIECES[s][b[s]].d); e.append(k); e.onclick = () => { slot = s; sfx.tap(); panel(); }; return e; }));
  const ids = isMe() ? (slot==='skin' ? SKINS : slot==='hairc' ? HAIRS : Object.keys(ME[slot])).map((v,i) => slot==='skin'||slot==='hairc' ? i : v) : Object.keys(PIECES[slot]);
  grid.style.gridTemplateColumns = `repeat(${ids.length<=6 ? 3 : 4},minmax(0,1fr))`;
  grid.replaceChildren(...ids.map(id => { const e = document.createElement('button'), k = canvas(190,150); e.setAttribute('aria-label',slot+' '+id); if(isMe()) meArt(k,slot,id); else { const ok = has(slot+'/'+id); e.className = ok ? '' : 'no'; pieceArt(k,slot,id,b,!ok); if(!ok) word(k.getContext('2d'),'?',95,80,70); } e.setAttribute('aria-pressed',(isMe() ? save.me : b)[slot]===id); e.append(k); e.onclick = () => choose(id); return e; }));
  cols.hidden = isMe() || !PAINTED.includes(slot);
  if(!cols.hidden){
    const all = document.createElement('button'), k = canvas(120,70); all.id = 'all'; all.setAttribute('aria-label','Paint everything in this color'); fitted(k,'bucket',c => { c.lineJoin = c.lineCap = 'round'; F(c,'M-30 -20L0 -50L44 -6L10 28Q0 34 -10 26L-34 2Q-42 -8 -30 -20Z','#dfe6ee'); F(c,'M-26 -14L38 -4L10 28Q0 34 -10 26L-34 2Q-38 -6 -26 -14Z',b.c[slot]); F(c,'M46 0Q60 22 48 28Q34 26 46 0Z',b.c[slot],5); }); all.append(k);
    all.onclick = () => { const c = b.c[slot]; for(const s of PAINTED) b.c[s] = c; hop = 1; hopSlot = null; sfx.splat(); keep(); panel(); };
    cols.replaceChildren(...COLORS.map(c => { const e = document.createElement('button'); e.style.background = c; e.setAttribute('aria-label','Color '+c); e.setAttribute('aria-pressed',b.c[slot]===c); e.onclick = () => { b.c[slot] = c; hop = 1; hopSlot = slot; sfx.splat(); keep(); panel(); }; return e; }),all);
  }
}
$('dice').onclick = () => {
  sfx.dice(); if(isMe()){ for(const s of MESLOTS) save.me[s] = s==='skin' ? Math.random()*SKINS.length|0 : s==='hairc' ? Math.random()*HAIRS.length|0 : pick(Object.keys(ME[s])); } else { const b = randomBuddy(); b.t = cur().t; save.friends[save.cur] = b; }
  hop = 1; hopSlot = null; keep(); go(mode);
  hop = 1; for(let i=0;i<20;i++) bits.push(bit(view.x+rnd(-90,90),view.y-rnd(40,320)*view.s,pick(COLORS)));
};
$('done').onclick = () => { sfx.win(); if(!isMe()) speak(nameOf(cur())); go('home'); cheer = 1.6; };
$('name').onclick = () => { const b = cur(); if(mode==='home'){ speak(nameOf(b)); return; } b.t = ((b.t||0)+1)%TITLES.length; $('name').textContent = nameOf(b); speak(nameOf(b)); keep(); };
$('bin').onclick = () => { $('who').textContent = nameOf(cur()); $('sure').hidden = false; };
$('no').onclick = () => { $('sure').hidden = true; };
$('yes').onclick = () => { if(save.friends.length>1){ save.friends.splice(save.cur,1); save.cur = 0; } go('home'); };
$('bnew').onclick = () => { if(save.friends.length>=MAX_FRIENDS) return; save.friends.push(newBuddy()); save.cur = save.friends.length-1; slot = 'head'; sfx.tap(); go('build'); };
$('bfix').onclick = () => { sfx.tap(); go('build'); };
$('bme').onclick = () => { sfx.tap(); slot = 'hat'; go('me'); };
$('bfight').onclick = () => { sfx.tap(); go('pick'); };
$('back').onclick = () => { if(mode==='home') location.href = '../'; else if(mode==='fight'||mode==='gift'||mode==='after') go('pick'); else go('home'); };

// ---------- Choosing a monster ----------
function cards(){
  const next = MONSTERS.findIndex((_,i) => !save.beat.includes(i));
  $('pick').replaceChildren(...MONSTERS.map((m,i) => { const e = document.createElement('button'), k = canvas(260,220), s = document.createElement('span'), st = document.createElement('i'), n = m.won.filter(has).length; whole(k,'m'+i,m); s.textContent = m.n; st.innerHTML = '<b>'+'★'.repeat(n)+'</b>'+'★'.repeat(2-n); st.setAttribute('aria-label',n+' of 2 pieces won'); e.className = i===next ? 'next' : ''; e.append(k,s,st); e.onclick = () => startFight(i); return e; }),
    (() => { const e = document.createElement('button'), k = canvas(260,220), s = document.createElement('span'), c = k.getContext('2d'); word(c,'?',130,120,190,'#ffd23c'); s.textContent = 'Mystery'; e.append(k,s); e.onclick = () => startFight(-1); return e; })());
}

// ---------- The fight ----------
let fight = {place:'meadow'}, me, bud, mon, ride = 0;
const actor = (b,o) => Object.assign({b,x:0,y:0,s:1,ox:0,oy:0,rot:0,sx:1,sy:1,o:{},flash:0,shake:0,p:rnd(0,6),blink:rnd(1,4),head:-260},o);
function startFight(i){
  const m = i<0 ? Object.assign(randomBuddy(s => Object.keys(PIECES[s])),{n:'Mystery '+pick(['Blob','Beast','Thing','Goof','Muncher']),place:pick(Object.keys(PLACES)),won:[]}) : MONSTERS[i], lv = i<0 ? Math.min(6,save.beat.length) : i;
  fight = {i,m,place:m.place,lv,team:0,wait:rnd(5,6),rest:{},cool:0,state:'intro',shield:0,busy:true}; const k = PLACES[m.place]; sfx.go();
  const start = () => { if(mode!=='pick') return; go('fight'); setStage(); moveButtons();
    bud.ox = -400; me.ox = -400; mon.ox = 500; speak(m.n+'!'); say(m.n+'!',W/2,H*.2,2,58);
    tw(.8,u => { bud.ox = me.ox = -400*(1-eOut(u)); bud.o.walk = me.o.walk = u<1; mon.ox = 500*(1-eOut(u)); }).then(async () => { mon.o.mouth = 1; mon.shake = .5; sfx.roar(); await wait(.7); mon.o.mouth = 0; fight.state = 'on'; fight.busy = false; }); };
  Real.load([k.pic,k.tile].filter(Boolean)).then(start);
}
function setStage(){
  const gy = land ? H*.73 : H*.7, keepOld = (a,n) => a && fight.set ? Object.assign(a,n) : null, z = land ? 1.1 : 1;
  me = keepOld(me,{x:W*(land ? .1 : .13),y:gy+16,s:1.12*z})||actor(null,{x:W*(land ? .1 : .13),y:gy+16,s:1.12*z});
  bud = keepOld(bud,{x:W*(land ? .31 : .38),y:gy,s:.92*z})||actor(cur(),{x:W*(land ? .31 : .38),y:gy,s:.92*z,hp:HP,max:HP,show:HP});
  const hp = monsterHP(fight.lv); mon = keepOld(mon,{x:W*.76,y:gy,s:1.12*z})||actor(fight.m,{x:W*.76,y:gy,s:1.12*z,hp,max:hp,show:hp}); fight.set = true;
}
const moveOf = (b,s) => PIECES[s][b[s]].mv;
function moveButtons(){
  const b = cur(), box = $('moves'), btn = (cls,label,k,fn) => { const e = document.createElement('button'); e.className = cls; const t = document.createElement('span'); t.textContent = label; e.append(k,t); const u = document.createElement('u'); e.append(u); e.onpointerdown = ev => { ev.preventDefault(); audio(); fn(); }; e.onclick = ev => { if(!ev.detail) fn(); }; box.append(e); return u; };
  box.replaceChildren(); const k0 = canvas(130,90); fitted(k0,'throw'+save.me.throw,c => mePiece(c,'throw',save.me.throw)); btn('t','Throw!',k0,toss); fight.bars = {};
  for(const s of ['mouth','arms','tail']){ const id = moveOf(b,s), k = canvas(130,90); if(PIECES[s][b[s]].d) pieceArt(k,s,b[s],b); else pieceArt(k,'legs',b.legs,b); fight.bars[s] = btn('m',MOVES[id].n,k,() => useMove(s)); }
  const k = canvas(130,90); fitted(k,'teamstar',c => { c.lineJoin = 'round'; c.save(); c.scale(.6,.6); F(c,STAR,'#fff6dc',9); c.restore(); }); fight.teamBar = btn('m','Team up!',k,team); fight.teamBar.style.transformOrigin = '0 0'; box.lastChild.id = 'team';
}
const pop = (a,w) => say(w,a.x+a.ox+rnd(-30,30),Math.max(130,a.y+a.oy+a.head*a.s*.75),.9,50,pick(['#ffd23c','#ff9640','#8fe06a','#6fd6ff','#ff9fd0']));
const say = (t,x,y,life = 1.1,size = 40,col = '#fff6dc') => { if(words.length>5) words.shift(); words.push({t,x,y,life,t0:life,size,col}); };
const bit = (x,y,col,v = 260) => { const a = rnd(0,6.28), q = rnd(.3,1)*v; return {x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-140,r:rnd(5,13),c:col,t:rnd(.5,.9),star:Math.random()<.4,a}; };
const burst = (x,y,n,cols) => { for(let i=0;i<n;i++) bits.push(bit(x,y,pick(cols))); if(bits.length>180) bits.splice(0,bits.length-180); };
const mid = a => [a.x+a.ox,a.y+a.oy+a.head*a.s*.5];
function hit(a,n,cols = ['#ffd23c','#fff6dc','#ff9640']){ // a is hit for n
  const [x,y] = mid(a); if(a===bud && fight.shield){ sfx.ding(); burst(x+100,y,8,['#8fe3f7','#ffffff']); fight.blocked = true; return; }
  a.hp = Math.max(0,a.hp-n); a.flash = .18; a.shake = .35; burst(x+rnd(-40,40),y+rnd(-40,40),7,cols); sfx.hit();
}
const foe = a => a===bud ? mon : bud, dirOf = a => a===mon ? -1 : 1;
const PROJ = { // the things that fly
  note(c){ F(c,'M-6 14V-22L16 -28V8',0,7); O(c,-13,14,10,8,'#a76bea',4); O(c,9,8,10,8,'#a76bea',4); }, heart(c){ if(!pic(c,'i_heart',44)) F(c,'M0 20C-38 -4 -22 -28 0 -10C22 -28 38 -4 0 20Z','#ff4f7b',5); }, feather(c){ if(!pic(c,'i_feather',48)) F(c,'M-26 8Q-6 -20 28 -12Q14 14 -26 8ZM-20 6L14 -7','#fff',4); },
  ink(c){ if(REAL) return Real.bead(c,0,0,20,'#3a2a6a'); F(c,'M-20 0Q-18 -20 0 -18Q22 -18 20 2Q18 20 0 18Q-18 18 -20 0Z','#4a3a8a',5); }, snow(c){ if(!pic(c,'i_snow',42)) O(c,0,0,19,19,'#f4faff',5); }, drop(c){ if(REAL) return Real.bead(c,0,0,17,'#3f9ff0'); F(c,'M0 -24C8 -8 18 0 16 10C12 22 -12 22 -16 10C-18 0 -8 -8 0 -24Z','#5fc0f8',5); },
  fire(c){ if(REAL){ Real.puff(c,0,0,46,'#ff6a10'); return Real.puff(c,0,0,26,'#ffe070'); } O(c,0,0,25,25,'#ff7a1a',5); O(c,0,3,14,14,'#ffe14d',0); }, snack(c){ if(!pic(c,'food_drumstick',62)){ F(c,'M8 8L26 26',0,15); F(c,'M8 8L26 26',0,0); L(c,'M8 8L26 26','#fff6dc',6); O(c,-6,-6,22,19,'#c8782c',5); } },
};
function pic(c,n,size){ if(!Real.has(n)) return false; const a = Real.info(n); return Real.draw(c,n,0,size/(Math.max(a.w,a.h)*(a.s||1))); }
function shoot(draw,x0,y0,x1,y1,d,arc,spin,done){ const s = {draw,x:x0,y:y0,a:0,z:.4}; shots.push(s); return tw(d,u => { s.x = lerp(x0,x1,u); s.y = lerp(y0,y1,u)-hump(u)*arc; s.a = spin*u; s.z = Math.min(1,.4+u*3); }).then(() => { shots = shots.filter(q => q!==s); done && done(); }); }
async function act(a,id,total){ // a does its move
  const b = foe(a), m = MOVES[id], d = dirOf(a), near = b.x-a.x-d*(125*b.s+70*a.s), hits = m.hits||(m.k==='shoot' ? m.count||4 : 1), each = total/hits; a.o.wide = 1.12;
  await tw(.16,u => { a.sy = 1-.12*hump(u); a.sx = 1+.1*hump(u); }); sfx.whoosh();
  const dash = (h = 60) => tw(.26,u => { a.ox = near*eIO(u); a.oy = -hump(u)*h; a.rot = d*.12*hump(u); }), back = async () => { a.o.arm = a.o.armL = a.o.mouth = a.o.tail = 0; a.rot = 0; await tw(.32,u => { a.ox = near*(1-eIO(u)); a.oy = -hump(u)*70; }); a.ox = a.oy = 0; };
  if(m.k==='bite'){ await dash(); for(let i=0;i<hits;i++){ await tw(.12,u => { a.o.mouth = 1.6*u; a.rot = -d*.12*u; }); await tw(.09,u => { a.o.mouth = 1.6*(1-u); a.rot = d*(.3*u-.12); a.ox = near+d*34*u; }); hit(b,each); if(!i) pop(b,m.w); a.ox = near; } await back(); }
  if(m.k==='arm'){ await dash(); for(let i=0;i<hits;i++){ const w = i%2 ? 'armL' : 'arm', o = d>0 ? w : (i%2 ? 'arm' : 'armL'); await tw(.11,u => { a.o[o] = 2.4*eOut(u); }); await tw(.08,u => { a.o[o] = 2.4-1.5*u; a.ox = near+d*30*u; a.rot = d*.14*u; }); hit(b,each); if(!i) pop(b,m.w); a.o[o] = 0; a.ox = near; } await back(); }
  if(m.k==='spin'){ await dash(90); for(let i=0;i<hits;i++){ await tw(.28,u => { a.sx = Math.cos(u*6.283)||.01; a.o.tail = -1.1*hump(u); a.ox = near+d*22*hump(u); }); a.sx = 1; hit(b,each); if(!i) pop(b,m.w); } await back(); }
  if(m.k==='jump'){ const at = b.x-a.x; for(let i=0;i<hits;i++){ const x0 = a.ox, y0 = a.oy; await tw(.42,u => { a.ox = lerp(x0,at,u); a.oy = lerp(y0,b.head*b.s*.8,u)-hump(u)*230; a.sy = 1+.12*hump(u); }); b.sy = .7; tw(.3,u => { b.sy = .7+.3*eBack(u); }); hit(b,each); if(!i) pop(b,m.w); sfx.thud(); } await tw(.5,u => { a.ox = lerp(at,0,u); a.oy = b.head*b.s*.8*(1-u)-hump(u)*120; a.rot = -d*6.283*u; }); a.rot = a.ox = a.oy = 0; }
  if(m.k==='tickle'){ await dash(30); pop(b,m.w); sfx.giggle(); let k = 0; await tw(1,u => { a.o.arm = 1.3+Math.sin(u*50)*.3; a.o.armL = 1.3+Math.cos(u*50)*.3; b.rot = Math.sin(u*34)*.12; b.o.mouth = 1; if(u>k/3){ k++; hit(b,total/3,['#ff9fd0','#fff']); } }); b.rot = 0; b.o.mouth = 0; await back(); }
  if(m.k==='shoot'){ const all = []; for(let i=0;i<hits;i++){ const arm = m.p==='snow'||m.p==='ink'||m.p==='feather', [x1,y1] = mid(b), x0 = a.x+d*(arm ? 90 : 50)*a.s, y0 = a.y+a.head*a.s*(arm ? .55 : m.p==='note'||m.p==='heart' ? .7 : .4); tw(.16,u => { if(arm){ a.o.arm = 2*hump(u); a.o.armL = 2*hump(u); } else if(m.p==='fire'||m.p==='drop') a.o.tail = -hump(u); else a.o.mouth = 1.4*hump(u); a.o.flap = arm; }); if(m.p==='note') sfx.note(i); else sfx.pew(); const last = i; all.push(shoot(PROJ[m.p],x0,y0,x1+rnd(-30,30),y1+rnd(-50,50),.42,rnd(30,110),m.p==='note'||m.p==='heart' ? 0 : 6,() => { hit(b,each,PCOL[m.p]); if(!last) pop(b,m.w); })); await wait(.13); } await Promise.all(all); }
  if(m.k==='beam'){ const [x1,y1] = mid(b), x0 = a.x+d*62*a.s, y0 = a.y+a.head*a.s*.68, bm = {beam:m,x0,y0,x1:x0,y1:y0,t:0}; a.o.mouth = 1.3; if(m.hot||m.wet) sfx.blast(); else sfx.laser(); shots.push(bm); let k = 0; await tw(.95,u => { const q = Math.min(1,u*5); bm.x1 = lerp(x0,x1,q); bm.y1 = lerp(y0,y1,q); bm.t = u; if(u>.2+k*.2 && k<4){ hit(b,total/4,[m.c,'#fff']); if(!k) pop(b,m.w); k++; } }); shots = shots.filter(q => q!==bm); a.o.mouth = 0; }
  if(m.k==='zap'){ a.o.arm = a.o.armL = 2.6; for(let i=0;i<3;i++){ const [x,y] = mid(b), z = {zap:1,x:x+rnd(-40,40),y:y+40,seed:Math.random()*99}; shots.push(z); sfx.zap(); hit(b,total/3,['#ffe14d','#fff']); if(!i) pop(b,m.w); await wait(.2); shots = shots.filter(q => q!==z); await wait(.07); } a.o.arm = a.o.armL = 0; }
  a.o.wide = 1; a.o.flap = 0; a.ox = a.oy = a.rot = 0; a.sx = a.sy = 1; a.o.mouth = a.o.arm = a.o.armL = a.o.tail = 0;
}
const PCOL = {note:['#a76bea','#ff9fd0'],heart:['#ff4f7b','#ffb3c8'],feather:['#ffffff','#cfe4f8'],ink:['#4a3a8a','#7a6ac8'],snow:['#ffffff','#bfe6ff'],drop:['#5fc0f8','#cfeaff'],fire:['#ff7a1a','#ffe14d']};
const charge = n => { fight.team = Math.min(TEAM_AFTER,fight.team+n); };
async function useMove(s){
  if(mode!=='fight'||fight.state!=='on'||fight.busy||(fight.rest[s]||0)>0) return;
  fight.busy = true; fight.rest[s] = REST+1; await act(bud,moveOf(bud.b,s),MOVE_HIT); charge(1); fight.busy = false; check();
}
function toss(){ // the trainer helps by throwing things
  if(mode!=='fight'||(fight.state!=='on' && fight.state!=='warn')||fight.cool>0||ride||mon.hp<=0) return;
  fight.cool = .55; tw(.3,u => { me.o.arm = 2.6*hump(u); me.o.happy = 1; }); sfx.pew(); const [x,y] = mid(mon);
  shoot(c => mePiece(c,'throw',save.me.throw),me.x+50*me.s,me.y-130*me.s,x+rnd(-20,20),y+rnd(-40,30),.5,170,8,() => { hit(mon,THROW_HIT); if(Math.random()<.5) pop(mon,ME.throw[save.me.throw].w); fight.tosses = (fight.tosses||0)+1; if(fight.tosses%3===0) charge(1); if(!fight.busy) check(); });
}
async function team(){
  if(mode!=='fight'||fight.state!=='on'||fight.busy||fight.team<TEAM_AFTER) return;
  fight.busy = true; fight.state = 'team'; fight.team = 0; sfx.power(); speak('Team up!'); say('TEAM UP!',W/2,H*.2,1.6,72,'#ffd23c'); const tx = bud.x-me.x, ty = () => Math.max(290-me.y,bud.y-me.y+(bud.top||-300)*bud.s); // on the friend's head, but never off the screen
  let glow = 0; await tw(.55,u => { me.ox = tx*eIO(u); me.oy = ty()*eIO(u)-hump(u)*160; me.rot = 6.283*u; }); me.rot = 0; me.o.happy = 1; me.o.arm = me.o.armL = 2.6;
  const follow = () => { me.ox = tx+bud.ox; me.oy = ty()+bud.oy; }; ride = 1; const s0 = bud.s;
  await tw(.6,u => { glow = eBack(u); bud.s = s0*(1+.2*glow); bud.shake = .1; follow(); });
  const d = mon.x-bud.x; await tw(.25,u => { bud.ox = -60*hump(u*.5); follow(); }); sfx.whoosh();
  await tw(.28,u => { bud.ox = lerp(-60,d-90,eIn(u)); bud.oy = -hump(u)*90; follow(); burst(bud.x+bud.ox-60,bud.y-120,1,COLORS); });
  hit(mon,TEAM_HIT); sfx.boom(); burst(mon.x,mon.y-150,50,COLORS); say('KA-BOOM!',mon.x-40,H*.3,1.3,80,'#ffd23c'); fight.quake = .6; tw(.5,u => { mon.rot = 6.283*eOut(u); mon.oy = -hump(u)*150; }).then(() => { mon.rot = mon.oy = 0; });
  await wait(.35); await tw(.5,u => { bud.ox = (d-90)*(1-eIO(u)); bud.oy = -hump(u)*120; glow = 1-u; bud.s = s0*(1+.2*glow); follow(); });
  bud.s = s0; bud.ox = bud.oy = 0; ride = 0; const x0 = me.ox, y0 = me.oy; await tw(.4,u => { me.ox = x0*(1-u); me.oy = y0*(1-u)-hump(u)*90; }); me.ox = me.oy = 0; me.o = {}; fight.state = 'on'; fight.busy = false; check();
}
// The monster warns first; pressing Block in time makes its attack bounce back.
async function monsterTurn(){
  fight.busy = true; fight.state = 'warn'; fight.shield = 0; fight.blocked = false; mon.o.wide = 1.25; sfx.warn(); const b = $('shout'); b.className = 'big red'; b.innerHTML = '<svg viewBox="0 0 32 32"><path d="M16 3Q22 7 28 7Q28 22 16 29Q4 22 4 7Q10 7 16 3Z" fill="#8fdcf5"/></svg>Block!'; b.hidden = false;
  await tw(WARN,u => { mon.sx = 1+.05*Math.sin(u*40); mon.sy = 1+.1*u; mon.o.arm = mon.o.armL = 1.6*u; }); mon.o.arm = mon.o.armL = 0; mon.sx = mon.sy = 1; b.hidden = true; fight.state = 'attack';
  if(mon.hp<=0){ fight.busy = false; fight.state = 'on'; return check(); }
  await act(mon,moveOf(mon.b,pick(['mouth','arms','tail'])),monsterHit(fight.lv));
  if(fight.blocked){ say('Great block!',W/2,H*.2,1.2,56,'#8fe3f7'); const [x,y] = mid(mon); await shoot(c => { c.save(); c.scale(.4,.4); if(!pic(c,'i_star',130)) F(c,STAR,'#ffd23c',12); c.restore(); },bud.x+60,bud.y-160,x,y,.35,60,8); hit(mon,BLOCK_HIT); charge(1); }
  fight.shield = 0; mon.o.wide = 1; fight.wait = rnd(...MONSTER_WAIT); fight.state = 'on'; fight.busy = false; check();
}
$('shout').onpointerdown = e => { e.preventDefault(); audio(); shout(); }; $('shout').onclick = e => { if(!e.detail) shout(); };
function shout(){ if(fight.state==='warn'){ if(!fight.shield){ fight.shield = 1; sfx.shield(); $('shout').hidden = true; } } else if(fight.state==='dizzy') snack(); }
function check(){ if(mode!=='fight'||fight.state==='end') return; if(mon.hp<=0) return win(); if(bud.hp<=0) dizzy(); }
function dizzy(){ // nobody loses: a snack from the trainer and the friend is up again
  fight.state = 'dizzy'; fight.busy = true; sfx.dizzy(); tw(.4,u => { bud.rot = -.35*u; }); const b = $('shout'); b.className = 'big go'; b.textContent = 'Give a snack!'; b.hidden = false; const f = fight; wait(6).then(() => { if(f===fight && f.state==='dizzy') snack(); });
}
async function snack(){
  if(fight.state!=='dizzy') return; fight.state = 'snack'; $('shout').hidden = true; tw(.3,u => { me.o.arm = 2.4*hump(u); }); sfx.pew(); await shoot(PROJ.snack,me.x+50,me.y-140,bud.x+20,bud.y-190,.5,120,6); sfx.munch(); say('Yum!',bud.x,bud.y-330,1.1,50);
  await tw(.6,u => { bud.hp = HP*u; bud.rot = -.35*(1-eBack(u)); bud.o.mouth = Math.abs(Math.sin(u*14)); }); bud.o.mouth = 0; bud.rot = 0; sfx.power(); burst(bud.x,bud.y-150,20,['#8fe06a','#ffd23c']); fight.state = 'on'; fight.busy = false; fight.wait = 5; check();
}
async function win(){
  fight.state = 'end'; fight.busy = true; $('moves').hidden = true; $('shout').hidden = true; sfx.win(); say('You did it!',W/2,H*.2,2.4,74,'#ffd23c'); me.o.happy = bud.o.happy = 1; const dance = () => tw(.5,u => { bud.oy = -hump(u)*70; me.oy = -hump(1-Math.abs(u-.5)*2)*40; bud.o.arm = bud.o.armL = me.o.arm = me.o.armL = 2.4; }).then(() => { bud.oy = me.oy = 0; if(mode==='fight'||mode==='gift') dance(); }); dance();
  const s0 = mon.s; await tw(.9,u => { mon.rot = 12.566*eIO(u); mon.s = s0*(1-.62*eIO(u)); }); mon.rot = 0; burst(mon.x,mon.y-60,16,['#ffffff','#e4f2ff']); say('Bye bye!',mon.x,mon.y-190,1.2,38);
  await tw(.7,u => { mon.o.arm = 2+Math.sin(u*26)*.5; }); await tw(.9,u => { mon.ox = u*(W-mon.x+150); mon.oy = -Math.abs(Math.sin(u*12))*46; mon.o.walk = 1; }); mon.gone = 1;
  const left = fight.i>=0 ? fight.m.won.filter(p => !has(p)) : []; if(fight.i>=0 && !save.beat.includes(fight.i)) save.beat.push(fight.i); prize = left.length ? {p:left[0],y:-200,open:0} : {y:-200,open:0}; keep(); go('gift');
  await tw(.8,u => { prize.y = lerp(-120,H*.62,u<.7 ? eIn(u/.7) : 1-.12*hump((u-.7)/.3)); }); sfx.thud(); fight.gift = 'wait'; speak('A present!');
}
async function openGift(){
  if(fight.gift!=='wait') return; fight.gift = 'open'; await tw(.4,u => { prize.shake = Math.sin(u*40)*.12; }); prize.shake = 0; sfx.win(); burst(W*.66,H*.52,60,COLORS);
  if(prize.p){ save.won.push(prize.p); keep(); speak('You won a new piece!'); } else speak('Hooray!');
  await tw(.6,u => { prize.open = eBack(u); }); go('after'); $('wear').hidden = !prize.p; $('again').textContent = fight.i<0 ? 'Another!' : 'Next monster';
}
$('wear').onclick = () => { if(!prize?.p) return; const [s,i] = prize.p.split('/'); cur()[s] = i; slot = s; sfx.snap(); keep(); go('build'); hop = 1; hopSlot = s; };
$('ahome').onclick = () => go('home');
$('again').onclick = () => { sfx.tap(); const n = MONSTERS.findIndex((_,i) => !save.beat.includes(i)), i = fight.i<0 ? -1 : n>=0 ? n : (fight.i+1)%MONSTERS.length; go('pick'); startFight(i); };

// ---------- Every frame ----------
function update(dt){
  T += dt; runTasks(dt); hop = Math.max(0,hop-dt*2.4); cheer = Math.max(0,cheer-dt);
  for(const b of bits){ b.t -= dt; b.x += b.vx*dt; b.y += b.vy*dt; b.vy += 560*dt; b.a += dt*5; } bits = bits.filter(b => b.t>0);
  for(const w of words){ w.life -= dt; w.y -= 26*dt; } words = words.filter(w => w.life>0);
  if(mode==='fight'||mode==='gift'||mode==='after') for(const a of [me,bud,mon]) if(a){ a.flash = Math.max(0,a.flash-dt); a.shake = Math.max(0,a.shake-dt); a.blink -= dt; if(a.blink<-.12) a.blink = rnd(1.5,5); if(a.max){ a.show += (a.hp-a.show)*Math.min(1,dt*7); } }
  if(mode!=='fight') return;
  fight.cool -= dt; fight.quake = Math.max(0,(fight.quake||0)-dt);
  for(const s in fight.bars){ const r = fight.rest[s] = Math.max(0,(fight.rest[s]||0)-dt); fight.bars[s].style.transform = `scaleY(${Math.min(1,Math.round(r/REST*30)/30)})`; }
  if(fight.teamBar){ fight.teamBar.style.transform = `scaleY(${1-fight.team/TEAM_AFTER})`; const full = fight.team>=TEAM_AFTER; if(full!==fight.full){ fight.full = full; $('team').style.animation = full ? 'nudge .35s infinite alternate' : ''; if(full) sfx.ready(); } }
  $('moves').classList.toggle('off',fight.state!=='on');
  if(fight.state==='on' && !fight.busy){ fight.wait -= dt; if(fight.wait<=0) monsterTurn(); }
}
const blinkAt = (t,p) => (t*.31+p)%1<.03;
function shadow(x,y,r){ if(REAL) Real.shadow(g,x,y,r*1.2,r*.3,.55); else O(g,x,y,r,r*.22,'rgba(43,26,46,.22)',0); }
function show(a,isMe,pose){ // draws the trainer, the friend or the monster in a fight
  const sh = a.shake>0 ? Math.sin(T*70)*a.shake*22 : 0; if(!ride||!isMe) shadow(a.x+a.ox,a.y+2,(isMe ? 46 : 92)*a.s*clamp(1+a.oy/700,.4,1));
  g.save(); g.translate(a.x+a.ox+sh,a.y+a.oy); if(a.rot){ const c = isMe ? -90 : a.head*.5; g.translate(0,c*a.s); g.rotate(a.rot); g.translate(0,-c*a.s); } g.scale(a.s*a.sx,a.s*a.sy); if(a.flash>0) g.globalAlpha = .55;
  const o = Object.assign({t:T+a.p,blink:a.blink<0},pose,a.o); if(isMe) drawTrainer(g,save.me,Object.assign({look:1},o)); else { const r = drawBuddy(g,a.b,Object.assign({look:a===mon ? -1 : 1},o)); a.top = r.hy+PIECES.head[a.b.head].ty+10; a.head = a.top-20; }
  g.restore(); g.globalAlpha = 1;
}
function bar(a,name,col){ // a health bar over the head
  const w = land ? 250 : 220, x = clamp(a.x-w/2,16,W-w-16), y = Math.max(land ? 96 : 110,a.y+(a===mon ? -500 : -440)*a.s*(land ? .93 : 1)), u = clamp(a.show/a.max,0,1);
  const box = (x,y,w,h,f) => { g.beginPath(); g.roundRect(x,y,w,h,h/2); g.fillStyle = f; g.fill(); }; box(x-5,y-5,w+10,36,REAL ? 'rgba(12,18,24,.6)' : INK); box(x,y,w,26,REAL ? 'rgba(255,255,255,.2)' : '#fff6dc'); if(u>.02) box(x,y,Math.max(26,w*u),26,col); box(x+10,y+4,Math.max(8,w*u-24),6,'rgba(255,255,255,.4)'); word(g,name,x+w/2,y-24,27);
}
function drawShots(){
  for(const s of shots){
    if(s.beam){ const m = s.beam, n = 16, w = (m.hot||m.wet ? 1 : .6)*(s.t<.85 ? 1 : (1-s.t)*6.6); if(!m.hot && !m.wet){ g.lineCap = 'round'; for(const [q,c] of [[34,REAL ? 'rgba(80,220,255,.35)' : INK],[24,m.c],[10,'#fff']]){ g.lineWidth = q*w*1.5+Math.sin(T*50)*3; g.strokeStyle = c; g.beginPath(); g.moveTo(s.x0,s.y0); g.lineTo(s.x1,s.y1); g.stroke(); } continue; }
      for(let i=0;i<n;i++){ const u = (i/n+T*2.6)%1, x = lerp(s.x0,s.x1,u), y = lerp(s.y0,s.y1,u)+Math.sin(T*22+i*2)*20*u, r = (12+42*u)*w; if(REAL) Real.puff(g,x,y,r*1.5,m.hot ? (u<.4 ? '#ffe070' : '#ff6a10') : '#58b4f4'); else { O(g,x,y,r,r*.9,m.hot ? (i%3 ? '#ff8a1f' : '#ffe14d') : (i%3 ? '#4fb0f6' : '#cfeaff'),4); } } continue; }
    if(s.zap){ let q = s.seed*1000|0; const r = () => (q = q*16807%2147483647)/2147483647; r(); const p = new Path2D(); p.moveTo(s.x+60,-20); for(let i=1;i<7;i++) p.lineTo(s.x+(r()-.5)*110*(1-i/8),-20+(s.y+20)*i/6); g.lineJoin = 'round'; g.lineWidth = 24; g.strokeStyle = REAL ? 'rgba(150,200,255,.45)' : INK; g.stroke(p); g.lineWidth = 12; g.strokeStyle = REAL ? '#f4faff' : '#ffe14d'; g.stroke(p); continue; }
    g.save(); g.translate(s.x,s.y); g.rotate(s.a); g.scale(s.z*1.15,s.z*1.15); g.lineJoin = g.lineCap = 'round'; s.draw(g); g.restore();
  }
}
function drawGift(){
  const x = W*.66, y = prize.y, o = prize.open; g.save(); g.translate(x,y); g.lineJoin = g.lineCap = 'round';
  if(o>0){ g.save(); g.translate(0,-150); g.rotate(T*.4); g.globalAlpha = .5*Math.min(1,o); for(let i=0;i<12;i++){ g.rotate(.5236); g.fillStyle = i%2 ? '#ffe98a' : '#fff'; g.beginPath(); g.moveTo(0,0); g.lineTo(-52,-330); g.lineTo(52,-330); g.fill(); } g.restore(); }
  shadow(0,4,100); g.rotate(prize.shake||(fight.gift==='wait' ? Math.sin(T*9)*.04 : 0)); 
  const lid = () => { g.save(); g.translate(o*120,-104-o*50); g.rotate(o*.9); F(g,'M-86 0V-32H86V0Z','#ff8a7a'); F(g,'M-14 0V-32H14V0Z','#ffd23c',5); F(g,'M0 -32C-60 -90 -70 -20 0 -32C70 -20 60 -90 0 -32Z','#ffd23c'); g.restore(); };
  F(g,'M-76 0V-106H76V0Z','#ff6a5a'); F(g,'M-14 0V-106H14V0Z','#ffd23c',5); lid(); g.restore();
  if(o>0){ g.save(); g.translate(x,y-160-Math.sin(T*3)*8); g.scale(o,o); if(prize.p){ prize.k ||= pieceArt(sheet(460,460),...prize.p.split('/'),cur()); g.drawImage(prize.k,-115,-115,230,230); } else { g.scale(1.3,1.3); if(!pic(g,'i_star',160)) F(g,STAR,'#ffd23c'); } g.restore(); }
  if(fight.gift==='wait') word(g,'Tap!',x,y-240+Math.sin(T*6)*8,60);
}
function draw(){
  g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1; g.drawImage(bg,0,0); g.setTransform(D,0,0,D,0,0); if(fight.quake>0) g.translate(Math.sin(T*60)*fight.quake*22,Math.cos(T*53)*fight.quake*16);
  if(mode==='pick'){ g.fillStyle = 'rgba(20,14,40,.35)'; g.fillRect(0,0,W,H); return; }
  if(mode==='home') for(const s of spots()){
    const main = s.me||s.i===save.cur, j = cheer>0&&main ? Math.abs(Math.sin(cheer*6))*46 : (s.i===hopWho ? hump(hop)*50 : 0); shadow(s.x,s.y+2,(s.me ? 46 : 92)*s.s); g.save(); g.translate(s.x,s.y-j); g.scale(s.s,s.s);
    if(s.me) drawTrainer(g,save.me,{t:T,look:.6,blink:blinkAt(T,.4),hold:1,happy:cheer>0,armL:cheer>0 ? 2.4 : 0}); else { const b = save.friends[s.i], up = cheer>0&&main ? 2.4 : 0; drawBuddy(g,b,{t:T+(b.p||0),look:main ? -.5 : s.x>W/2 ? -.8 : .8,blink:blinkAt(T,b.p||0),arm:up,armL:up,mouth:up ? .8 : 0}); } g.restore();
  }
  if(mode==='build'||mode==='me'){
    const j = 1+.1*Math.sin(hop*9)*hop; shadow(view.x,view.y+3,(isMe() ? 46 : 100)*view.s); g.save(); g.translate(view.x,view.y-hump(hop)*14); g.scale(view.s*(2-j),view.s*j);
    if(isMe()) drawTrainer(g,save.me,{t:T,blink:blinkAt(T,.4),hold:1,happy:hop>0||slot==='throw',arm:slot==='throw' ? 1+Math.sin(T*5)*.6 : 0}); else drawBuddy(g,cur(),{t:T,blink:blinkAt(T,.2),mouth:hop>0&&hopSlot==='mouth' ? 1.3*hump(hop) : 0,arm:hopSlot==='arms' ? 2.2*hump(hop) : 0,armL:hopSlot==='arms' ? 2.2*hump(hop) : 0,walk:hop>0&&hopSlot==='legs',flap:hop>0&&hopSlot==='back',tail:hopSlot==='tail' ? -Math.sin(hop*12)*.5*hop : 0,wide:hopSlot==='eyes' ? 1+.3*hump(hop) : 1}); g.restore();
  }
  if(mode==='fight'||mode==='gift'||mode==='after'){
    if(!mon.gone) show(mon,false); if(!ride) show(me,true); if(fight.state==='team'){ const [x,y] = mid(bud); g.save(); g.globalAlpha = .55; for(let i=0;i<6;i++){ if(REAL) Real.puff(g,x,y,(260-i*32)*bud.s,COLORS[(i+(T*10|0))%6]); else O(g,x,y,(200-i*24)*bud.s,(220-i*26)*bud.s,COLORS[(i+(T*10|0))%6],0); } g.restore(); } show(bud,false); if(ride) show(me,true);
    if(fight.shield){ const [x,y] = mid(bud); if(REAL){ Real.bubble(g,x,y,190*bud.s); } else { O(g,x,y,170*bud.s,185*bud.s,'rgba(143,220,245,.4)',7); g.lineWidth = 12; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x,y,145*bud.s,3.6,4.4); g.stroke(); } }
    if(fight.state==='dizzy') for(let i=0;i<4;i++){ const a = T*4+i*1.571; g.save(); g.translate(bud.x-60+Math.cos(a)*80,bud.y+bud.head*bud.s+Math.sin(a)*22); g.scale(.22,.22); F(g,STAR,'#ffd23c',18); g.restore(); }
    if(mode==='fight' && fight.state!=='end' && fight.state!=='team'){ bar(bud,nameOf(bud.b),'#6cc544'); bar(mon,fight.m.n,'#ff5f4a'); if(fight.state==='warn') word(g,'!',mon.x,mon.y+mon.head*mon.s-50+Math.sin(T*18)*8,130,'#ff5f4a'); }
    drawShots(); if(mode!=='fight' && prize) drawGift();
  }
  for(const b of bits){ const r = b.r*Math.min(1,b.t*3); if(b.star && !REAL){ g.save(); g.translate(b.x,b.y); g.rotate(b.a); g.scale(r/60,r/60); F(g,STAR,b.c,18); g.restore(); } else if(REAL) Real.bead(g,b.x,b.y,r,b.c); else O(g,b.x,b.y,r,r,b.c,3); }
  for(const w of words){ const k = w.t0-w.life, z = Math.min(1,k*7); g.save(); g.globalAlpha = Math.min(1,w.life*4); g.translate(clamp(w.x,w.t.length*w.size*.28,W-w.t.length*w.size*.28),w.y); g.scale(eBack(z),eBack(z)); g.rotate(-.05); word(g,w.t,0,0,w.size,w.col); g.restore(); }
}
let last = 0; function frame(now){ requestAnimationFrame(frame); const dt = Math.min(.05,(now-last)/1000||.016); last = now; if(window.HOLD||document.hidden) return; try{ update(dt); draw(); }catch(e){ console.error(e); } }

// ---------- Touch ----------
let hopWho = -1;
cv.addEventListener('pointerdown',e => {
  e.preventDefault(); const x = e.clientX/S, y = e.clientY/S;
  if(mode==='home'){ for(const s of spots().reverse()){ const h = (s.me ? 200 : 340)*s.s, w = (s.me ? 62 : 105)*s.s; if(Math.abs(x-s.x)<w && y<s.y+20 && y>s.y-h){ sfx.tap(); if(s.me){ slot = 'hat'; return go('me'); } if(s.i===save.cur) return go('build'); save.cur = s.i; go('home'); hopWho = s.i; hop = 1; speak(nameOf(cur())); return; } } return; }
  if(mode==='build'){ // tapping a part of the friend opens its pieces
    const b = cur(), H_ = PIECES.head[b.head], B = PIECES.body[b.body], G = PIECES.legs[b.legs], px = (x-view.x)/view.s, py = (y-view.y)/view.s, by = -(G.h+B.h-12), hy = by-B.top-H_.b+16; if(Math.abs(px)>190||py>20||py<hy-170) return;
    slot = py<hy+H_.ty ? 'top' : py<hy+H_.ey+14 && Math.abs(px)<52 ? 'eyes' : py<hy+H_.b-6 ? (Math.abs(px)<40 && py>hy+H_.my-16 ? 'mouth' : Math.abs(px)<90 ? 'head' : 'back') : py>-G.h+4 && Math.abs(px)<80 ? 'legs' : Math.abs(px)<48 ? 'body' : px<-95 && py>by ? 'tail' : 'arms'; hop = 1; hopSlot = slot; sfx.tap(); panel(); return; }
  if(mode==='gift') return openGift();
  if(mode==='fight'){ if(fight.state==='dizzy') return snack(); if(fight.state==='warn' && x<W*.52){ shout(); return; } if(x>W*.5) toss(); }
});
addEventListener('pointerup',() => audio());
for(const n of ['touchstart','touchmove','gesturestart','dblclick','contextmenu']) document.addEventListener(n,e => { if(e.cancelable && (n!=='touchstart' || e.target===cv)) e.preventDefault(); },{passive:false});

// ---------- Sound, all made in code ----------
let ac, out, hiss, muted = store('buddymute')==='1', hitT = 0;
function audio(){
  if(!ac){ const A = window.AudioContext||window.webkitAudioContext; if(!A) return; ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : .42; const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination); hiss = ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate); const d = hiss.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
  if(ac.state!=='running') ac.resume().catch(() => {});
}
function tone(f,f2,len,vol,type = 'sine',at = 0){ if(!ac||muted) return; const t = ac.currentTime+at, a = ac.createOscillator(), v = ac.createGain(); a.type = type; a.frequency.setValueAtTime(f,t); a.frequency.exponentialRampToValueAtTime(f2,t+len); v.gain.setValueAtTime(.0001,t); v.gain.linearRampToValueAtTime(vol,t+.012); v.gain.exponentialRampToValueAtTime(.0001,t+len); a.connect(v); v.connect(out); a.start(t); a.stop(t+len+.02); }
function noise(f,len,vol,at = 0){ if(!ac||muted) return; const t = ac.currentTime+at, a = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); a.buffer = hiss; a.loop = true; b.type = 'bandpass'; b.frequency.value = f; v.gain.setValueAtTime(vol,t); v.gain.exponentialRampToValueAtTime(.0001,t+len); a.connect(b); b.connect(v); v.connect(out); a.start(t,Math.random()*.2); a.stop(t+len); }
const tune = (ns,gap,len,vol = .2,type = 'triangle') => ns.forEach((n,i) => tone(523*2**(n/12),523*2**(n/12),len,vol,type,i*gap));
const sfx = {
  tap(){ tone(520,700,.08,.2); }, snap(){ tone(300,900,.09,.3); tone(1200,1500,.08,.14,'triangle',.07); }, splat(){ noise(700,.18,.7); tone(500,180,.16,.25); }, dice(){ for(let i=0;i<6;i++) tone(rnd(400,1100),rnd(400,1100),.06,.16,'triangle',i*.05); }, no(){ tone(240,180,.18,.25,'triangle'); },
  go(){ tune([0,5,12],.12,.2,.25); }, whoosh(){ noise(1400,.25,.5); tone(240,700,.2,.12); }, pew(){ tone(900,340,.14,.18); }, note(i){ const n = [0,4,7,12,9][i%5]; tone(523*2**(n/12),523*2**(n/12),.35,.28); },
  hit(){ if(T-hitT<.05) return; hitT = T; noise(500,.12,.9); tone(230,90,.14,.4,'triangle'); }, thud(){ tone(130,38,.4,.8); noise(180,.3,1); }, boom(){ tone(110,30,.8,.9); noise(140,.7,1.2); noise(900,.4,.6); }, ding(){ tone(1568,1560,.4,.25); tone(2093,2080,.5,.2,'sine',.05); },
  blast(){ noise(900,.95,.7); noise(300,.95,.7); }, laser(){ tone(1300,320,.9,.13,'sawtooth'); tone(650,1500,.9,.12,'square'); }, zap(){ noise(3200,.16,.7); tone(1700,160,.17,.2,'sawtooth'); }, roar(){ tone(150,70,.6,.4,'sawtooth'); noise(260,.6,.7); }, warn(){ tone(392,392,.13,.25,'square'); tone(523,523,.2,.25,'square',.17); },
  shield(){ tone(400,1300,.25,.25); }, giggle(){ for(let i=0;i<7;i++) tone(rnd(700,900),rnd(900,1200),.09,.18,'triangle',i*.12); }, dizzy(){ for(let i=0;i<5;i++) tone(700-i*90,560-i*90,.16,.2,'sine',i*.13); }, munch(){ for(let i=0;i<4;i++) noise(1100,.08,.8,i*.13); },
  power(){ for(let i=0;i<8;i++) tone(220*1.18**i,260*1.18**i,.13,.22,'triangle',i*.06); }, ready(){ tune([7,12,16],.09,.25); }, win(){ tune([0,4,7,12,16,19,24],.09,.4); },
};
function speak(text){ if(muted||!window.speechSynthesis) return; try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.pitch = 1.2; speechSynthesis.speak(u); }catch(e){} }
const snd = $('snd'); snd.setAttribute('aria-pressed',!muted);
snd.onclick = () => { muted = !muted; store('buddymute',muted ? '1' : '0'); audio(); if(out) out.gain.value = muted ? 0 : .42; if(muted && window.speechSynthesis) speechSynthesis.cancel(); snd.setAttribute('aria-pressed',!muted); };
document.addEventListener('visibilitychange',() => { if(ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {}); });

// ---------- Start ----------
function resize(){
  const w = innerWidth, h = innerHeight, d = Real.dpr(); if(!w||!h) return; land = w>h; S = land ? Math.min(w/1120,h/760) : Math.min(w/860,h/1120); W = w/S; H = h/S; cv.width = Math.round(w*d); cv.height = Math.round(h*d); D = cv.width/W; bgKey = ''; bg ||= sheet(1,1);
  if(!mode) return; place(); if(fight.set) setStage(); // safe in the middle of a fight: only the places to stand change
}
function start(){ resize(); addEventListener('resize',resize); if(!save.friends.length){ save.friends.push(newBuddy()); save.cur = 0; go('build'); } else go('home'); requestAnimationFrame(frame); }
const pictures = () => [...SLOTS.flatMap(s => Object.keys(PIECES[s]).map(i => 'bf_'+s+'_'+i)),...['hair','hat','suit'].flatMap(s => Object.keys(ME[s]).flatMap(i => ['me_'+s+'_'+i,'me_'+s+'_'+i+'_b'])),'me_head','me_face','me_arm','me_sleeve','me_leg','me_cape',...Object.values(ME.throw).map(t => t.pic).filter(Boolean),'i_heart','i_feather','i_snow','i_star','food_drumstick','b_4','k_islandnight','g_forest'];
(document.fonts?.load ? Promise.race([document.fonts.load('20px "Lilita One"'),new Promise(r => setTimeout(r,1500))]) : Promise.resolve()).catch(() => {}).then(() => REAL ? Real.load(pictures(),true) : 0).then(start);

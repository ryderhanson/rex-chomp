/* The pieces friends and monsters are made of, and the trainer. Every piece is drawn around the spot where it is attached:
   head: its middle, eyes and mouth: their own middle, top: the top of the head, body: its middle, back: the middle of the body,
   arms: the right shoulder, legs: the right hip, tail: where it starts (pointing right). Arms, legs and wings are mirrored for the other side.
   In the realistic look the same piece comes from real/make/build.py; the names and sizes there must match the ones here. */
const INK = '#2b1a2e', CREAM = '#fff6dc';
const paths = {}, P2 = d => paths[d] ||= new Path2D(d);
const F = (c,d,fill,lw = 6) => { const p = typeof d==='string' ? P2(d) : d; if(fill){ c.fillStyle = fill; c.fill(p); } if(lw){ c.lineWidth = lw; c.strokeStyle = INK; c.stroke(p); } };
const O = (c,x,y,r,ry,fill,lw = 6) => { c.beginPath(); c.ellipse(x,y,r,ry,0,0,7); if(fill){ c.fillStyle = fill; c.fill(); } if(lw){ c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const L = (c,d,col,w) => { c.lineWidth = w+11; c.strokeStyle = INK; c.stroke(P2(d)); c.lineWidth = w; c.strokeStyle = col; c.stroke(P2(d)); }; // a thick line with an outline
const mixc = (h,k) => '#'+[1,3,5].map(i => { const v = parseInt(h.slice(i,i+2),16); return Math.round(k<0 ? v*(1+k) : v+(255-v)*k).toString(16).padStart(2,'0'); }).join('');
const flip = (c,fn) => { c.save(); c.scale(-1,1); fn(); c.restore(); };
const both = (c,fn) => { fn(); flip(c,fn); };
const puffs = (n,r,q,sx = 1,sy = 1) => { const p = new Path2D(); for(let i=0;i<=n;i++){ const a = i/n*6.2832, b = (i-.5)/n*6.2832; if(!i) p.moveTo(Math.cos(a)*r*sx,Math.sin(a)*r*sy); else p.quadraticCurveTo(Math.cos(b)*q*sx,Math.sin(b)*q*sy,Math.cos(a)*r*sx,Math.sin(a)*r*sy); } p.closePath(); return p; };
const FUZZ1 = puffs(12,62,86), FUZZ2 = puffs(13,68,92), STAR = 'M0 -84Q8 -84 13 -72L27 -38L66 -36Q84 -33 72 -20L42 6L54 44Q58 62 40 54L0 32L-40 54Q-58 62 -54 44L-42 6L-72 -20Q-84 -33 -66 -36L-27 -38L-13 -72Q-8 -84 0 -84Z';
const teeth = (c,x0,x1,y,n,h) => { const w = (x1-x0)/n; let d = ''; for(let i=0;i<n;i++) d += `M${x0+i*w} ${y}L${x0+(i+.5)*w} ${y+h}L${x0+(i+1)*w} ${y}Z`; F(c,d,'#fff',3.5); };

// k.c = the piece's color, k.d = a darker one, k.l = a lighter one
const PIECES = {
  // ey, my = where the eyes and mouth go, ty = the top, w = half the width up there, f = size of the face, b = how far the bottom is below the middle
  head:{
    ball:{s:'Bo',ey:-8,my:28,ty:-58,w:40,f:1,b:58,d:(c,k) => { O(c,0,0,66,62,k.c); O(c,-28,-38,13,8,k.l,0); both(c,() => O(c,46,20,10,7,k.d,0)); }},
    box:{s:'Robo',ey:-8,my:28,ty:-52,w:46,f:1,b:52,d:(c,k) => { both(c,() => { F(c,'M60 -14H78V16H60Z',k.d); }); F(c,'M-54 -56H54Q68 -56 68 -42V42Q68 56 54 56H-54Q-68 56 -68 42V-42Q-68 -56 -54 -56Z',k.c); F(c,'M-46 -44H46Q54 -44 54 -36V-30H-54V-36Q-54 -44 -46 -44Z',k.l,0); both(c,() => O(c,54,42,4,4,INK,0)); }},
    egg:{s:'Eggo',ey:-14,my:26,ty:-72,w:26,f:.86,b:64,d:(c,k) => { F(c,'M0 -76C34 -76 60 -20 60 14C60 48 34 68 0 68C-34 68 -60 48 -60 14C-60 -20 -34 -76 0 -76Z',k.c); O(c,-20,-48,8,12,k.l,0); }},
    cat:{s:'Meow',ey:-4,my:26,ty:-46,w:50,f:1,b:50,d:(c,k) => { F(c,'M-62 -34C-30 -58 30 -58 62 -34C78 -20 80 -4 92 6L76 12L88 26L68 28C48 60 -48 60 -68 28L-88 26L-76 12L-92 6C-80 -4 -78 -20 -62 -34Z',k.c); F(c,'M-14 -49V-32M0 -51V-28M14 -49V-32',0,6); O(c,0,28,32,20,k.l,0); }},
    dino:{s:'Dino',ey:-26,my:30,ty:-62,w:32,f:1.05,b:56,d:(c,k) => { F(c,'M-42 -50C-20 -70 20 -70 42 -50C54 -34 52 -16 74 4C92 40 44 60 0 60C-44 60 -92 40 -74 4C-52 -16 -54 -34 -42 -50Z',k.c); F(c,'M-58 14C-30 0 30 0 58 14C72 40 30 52 0 52C-30 52 -72 40 -58 14Z',k.l,0); both(c,() => O(c,14,7,4,5,INK,0)); }},
    gum:{s:'Gummo',ey:-2,my:32,ty:-68,w:20,f:.9,b:56,d:(c,k) => { F(c,'M0 -72C26 -72 44 -26 68 28C78 54 52 60 0 60C-52 60 -78 54 -68 28C-44 -26 -26 -72 0 -72Z',k.c); F(c,'M-16 -44Q-26 -26 -32 -10',0,0); O(c,-15,-42,6,12,k.l,0); }},
    star:{s:'Staro',ey:-12,my:16,ty:-76,w:16,f:.82,b:46,d:(c,k) => { F(c,STAR,k.c); O(c,-6,-56,5,9,k.l,0); }},
    fuzz:{s:'Fluffo',ey:-8,my:26,ty:-66,w:40,f:1,b:58,d:(c,k) => { F(c,FUZZ1,k.c); O(c,0,6,50,42,k.l,0); }},
    skull:{s:'Bony',ey:-10,my:38,ty:-66,w:40,f:1.05,b:58,won:1,d:(c,k) => { F(c,'M0 -68C46 -68 68 -40 64 -4C62 14 46 20 42 28V52Q20 62 0 62Q-20 62 -42 52V28C-46 20 -62 14 -64 -4C-68 -40 -46 -68 0 -68Z',k.c); both(c,() => O(c,26,-8,24,25,'#4a3550',0)); F(c,'M0 12L8 24H-8Z','#4a3550',0); }},
    pump:{s:'Pumpko',ey:-10,my:26,ty:-52,w:40,f:1,b:56,won:1,d:(c,k) => { F(c,'M-6 -46Q-10 -72 10 -80L18 -70Q8 -66 10 -46Z','#5fae44'); both(c,() => O(c,44,2,32,48,k.c)); both(c,() => O(c,20,2,34,54,k.c)); O(c,0,2,24,57,k.c); O(c,0,4,44,50,k.c,0); O(c,-44,-20,7,14,k.l,0); }},
  },
  eyes:{
    round:{d:c => both(c,() => { O(c,24,0,18,20,'#fff',5); O(c,22,2,9,10,INK,0); O(c,25,-3,3.5,3.5,'#fff',0); })},
    dot:{d:c => both(c,() => { O(c,25,0,10,13,INK,0); O(c,28,-5,4,4,'#fff',0); })},
    joy:{d:c => both(c,() => F(c,'M10 6Q25 -18 40 6',0,8))},
    mad:{d:c => both(c,() => { O(c,25,2,18,18,'#fff',5); O(c,20,5,8,8,'#c8231c',0); O(c,20,5,4,4,INK,0); F(c,'M4 -6L44 -26L46 -14L6 4Z',INK,3); })},
    three:{d:c => { O(c,0,-24,15,16,'#fff',5); O(c,0,-22,7,8,INK,0); both(c,() => { O(c,28,4,15,16,'#fff',5); O(c,26,6,7,8,INK,0); }); }},
    big:{d:c => { O(c,-26,0,26,27,'#fff',5); O(c,28,2,17,18,'#fff',5); O(c,-22,3,11,12,'#2f8fe8',0); O(c,-22,3,6,7,INK,0); O(c,27,4,8,9,INK,0); O(c,-18,-3,4,4,'#fff',0); }},
    stalk:{up:1,d:(c,k) => both(c,() => { L(c,'M22 12Q26 -20 32 -40',k.c,11); O(c,33,-54,20,20,'#fff',5); O(c,31,-52,9,10,INK,0); O(c,34,-57,3.5,3.5,'#fff',0); })},
    cool:{d:c => { F(c,'M-54 -14H54L50 10Q46 20 32 20H20Q8 18 6 2H-6Q-8 18 -20 20H-32Q-46 20 -50 10Z','#2b1a2e',5); both(c,() => F(c,'M18 -6H34L26 8Z','#8fdcf5',0)); }},
    cyclops:{won:1,d:c => { O(c,0,-2,36,36,'#fff'); O(c,0,0,20,21,'#58b83a',0); O(c,0,0,11,12,INK,0); O(c,8,-9,6,6,'#fff',0); }},
    spider:{won:1,d:c => both(c,() => { for(const [x,y,r] of [[17,6,14],[42,-4,10],[14,-22,8],[34,-26,7]]){ O(c,x,y,r,r,'#d02a3a',4.5); O(c,x+r*.3,y-r*.35,r*.28,r*.28,'#fff',0); } })},
  },
  mouth:{
    smile:{mv:'song',d:c => { F(c,'M-24 -8Q0 2 24 -8Q22 20 0 20Q-22 20 -24 -8Z','#7a1f3d',5); F(c,'M-13 13Q0 2 13 13Q8 18 0 18Q-8 18 -13 13Z','#ff7e8f',0); }},
    fang:{mv:'chomp',d:c => { F(c,'M-32 -9Q0 4 32 -9Q28 22 0 22Q-28 22 -32 -9Z','#7a1f3d',5); both(c,() => F(c,'M10 -4L15 14L23 -7Z','#fff',3)); }},
    beak:{mv:'peck',d:c => { F(c,'M-26 -2Q0 -22 26 -2Q18 10 0 28Q-18 10 -26 -2Z','#ffa62b',5); F(c,'M-24 -1Q0 10 24 -1',0,4); both(c,() => O(c,7,-9,2.5,2.5,INK,0)); }},
    grin:{mv:'crunch',d:c => { F(c,'M-36 -12H36Q40 16 18 18H-18Q-40 16 -36 -12Z','#fff',5); F(c,'M-20 -12V17M-6 -12V18M8 -12V18M22 -12V17M-37 2H37',0,3.5); }},
    tongue:{mv:'slurp',d:c => { F(c,'M-28 -6Q0 4 28 -6Q24 14 0 14Q-24 14 -28 -6Z','#7a1f3d',5); F(c,'M-10 4H14V28Q14 40 2 40Q-10 40 -10 28Z','#ff6f8f',5); F(c,'M2 8V26',0,3); }},
    grille:{mv:'laser',d:c => { F(c,'M-32 -10H32V14H-32Z','#5a6a78',5); for(let i=0;i<4;i++) O(c,-21+i*14,2,4.5,7,'#8ff0ff',0); }},
    trunk:{mv:'water',d:(c,k) => { L(c,'M0 -6Q4 24 -4 38Q-10 54 -26 48',k.c,18); F(c,'M-9 14Q0 20 9 14M-10 28Q-2 33 7 29',0,3.5); }},
    lips:{mv:'kiss',d:c => { F(c,'M-26 0Q-12 -16 0 -6Q12 -16 26 0Q12 18 0 18Q-12 18 -26 0Z','#ff3f6f',5); F(c,'M-24 0Q0 8 24 0',0,4); }},
    shark:{won:1,mv:'mega',d:c => { F(c,'M-48 -20Q0 -4 48 -20Q46 32 0 34Q-46 32 -48 -20Z','#5a1230'); teeth(c,-42,42,-13,6,20); c.save(); c.scale(1,-1); teeth(c,-30,30,-27,5,14); c.restore(); }},
    fire:{won:1,mv:'fire',d:c => { F(c,'M-34 -12Q0 0 34 -12Q32 24 0 24Q-32 24 -34 -12Z','#7a1a10',5); F(c,'M-18 24Q-26 4 -10 -2Q-8 6 0 -6Q10 4 10 -2Q26 6 18 24Q0 34 -18 24Z','#ff8a1f',4); F(c,'M-8 24Q-10 12 0 8Q10 14 8 24Q0 28 -8 24Z','#ffe14d',0); }},
  },
  top:{ // behind = drawn before the head, wide = one half, moved out to the sides of the head and mirrored
    none:{},
    bunny:{behind:1,d:(c,k) => both(c,() => { F(c,'M10 20C0 -30 10 -86 34 -84C58 -82 52 -20 38 20Z',k.c); F(c,'M22 6C16 -28 22 -66 33 -66C44 -64 40 -20 33 6Z','#ffb3c8',0); })},
    cat:{behind:1,wide:1,d:(c,k) => { F(c,'M-26 24L10 -46Q18 -52 22 -42L34 34Z',k.c); F(c,'M-8 18L10 -24L20 22Z','#ffb3c8',0); }},
    horn:{behind:1,wide:1,d:c => { F(c,'M-14 14C-4 -6 14 -8 14 -44C38 -20 36 12 10 28Z',CREAM); F(c,'M12 -12L28 -8M4 0L24 8',0,3.5); }},
    ant:{behind:1,d:(c,k) => both(c,() => { F(c,'M14 14Q16 -30 36 -46',0,7); O(c,38,-52,13,13,k.c); O(c,34,-56,4,4,k.l,0); })},
    mohawk:{d:(c,k) => F(c,'M-22 14Q-34 -20 -20 -40Q-10 -34 -8 -26Q-8 -48 6 -58Q14 -46 12 -34Q24 -46 36 -40Q38 -10 22 14Q0 4 -22 14Z',k.c)},
    party:{d:c => { F(c,'M-30 12L0 -66L30 12Q0 24 -30 12Z','#2fb4f2'); F(c,'M-20 -12Q0 -2 12 -34L6 -50L-4 -54Z','#ffe14d',0); F(c,'M-30 12L0 -66L30 12Q0 24 -30 12Z',0); O(c,0,-68,11,11,'#ff5f8f'); }},
    flower:{d:c => { F(c,'M0 14Q-6 -8 0 -20',0,8); for(let i=0;i<6;i++) O(c,Math.cos(i*1.047)*20,-36+Math.sin(i*1.047)*20,14,14,'#ff9fd0',5); O(c,0,-36,13,13,'#ffd23c',5); }},
    prop:{d:c => { F(c,'M-38 14Q-38 -24 0 -24Q38 -24 38 14Q0 24 -38 14Z','#ff5f4a'); F(c,'M-14 19Q-16 -14 0 -24Q16 -14 14 19Q0 21 -14 19Z','#ffd23c',4); F(c,'M0 -24V-42',0,7); F(c,'M0 -42Q-44 -60 -52 -42Q-44 -28 0 -42Q44 -56 52 -42Q44 -26 0 -42Z','#6cc544',5); }},
    crown:{won:1,d:c => { F(c,'M-38 12L-46 -36L-20 -14L0 -50L20 -14L46 -36L38 12Q0 22 -38 12Z','#ffd23c'); O(c,0,-4,7,8,'#e8402f',4); both(c,() => O(c,24,0,5,6,'#2fb4f2',3.5)); }},
    flame:{won:1,behind:1,d:c => { F(c,'M-36 24C-58 -14 -30 -30 -30 -58C-14 -52 -10 -38 -8 -28C-8 -58 2 -74 14 -84C14 -62 26 -52 26 -32C34 -38 36 -48 36 -54C56 -26 50 6 34 24Z','#ff7a1a'); F(c,'M-20 22C-30 -6 -8 -16 -4 -34C10 -22 26 -4 18 22Z','#ffe14d',0); }},
  },
  // top and h = how far the top and bottom are from the middle; ax, ay = shoulders; lx = hips; tx, ty = tail
  body:{
    ball:{s:'ball',top:60,h:62,ax:58,ay:-22,lx:30,tx:52,ty:34,d:(c,k) => { O(c,0,0,68,66,k.c); O(c,0,16,42,40,k.l,0); }},
    pear:{s:'bop',top:66,h:66,ax:44,ay:-30,lx:34,tx:62,ty:36,d:(c,k) => { F(c,'M0 -70C34 -70 42 -38 56 -8C82 34 58 70 0 70C-58 70 -82 34 -56 -8C-42 -38 -34 -70 0 -70Z',k.c); O(c,0,24,42,36,k.l,0); }},
    robot:{s:'bot',top:58,h:60,ax:60,ay:-32,lx:32,tx:60,ty:36,d:(c,k) => { F(c,'M-52 -62H52Q64 -62 64 -50V50Q64 64 50 64H-50Q-64 64 -64 50V-50Q-64 -62 -52 -62Z',k.c); F(c,'M-38 -36H38V18H-38Z','#dff4ff',5); F(c,'M-28 0H-14L-6 -20L6 12L14 0H28',0,5); both(c,() => O(c,24,40,8,8,'#ff5f4a',4)); O(c,0,40,8,8,'#ffd23c',4); }},
    fuzz:{s:'puff',top:62,h:66,ax:60,ay:-20,lx:32,tx:58,ty:32,d:(c,k) => { F(c,FUZZ2,k.c); O(c,0,16,40,38,k.l,0); F(c,'M-12 -44Q-6 -36 0 -44Q6 -36 12 -44',0,4); }},
    heart:{s:'heart',top:46,h:66,ax:66,ay:-24,lx:18,tx:46,ty:26,d:(c,k) => { F(c,'M0 72C-112 8 -78 -76 -24 -62Q-8 -58 0 -46Q8 -58 24 -62C78 -76 112 8 0 72Z',k.c); O(c,-42,-34,14,10,k.l,0); }},
    snail:{s:'roll',top:56,h:62,ax:52,ay:-24,lx:32,tx:60,ty:38,d:(c,k) => { O(c,0,2,66,64,k.d); O(c,0,4,46,46,k.c); F(c,'M8 6C8 -4 -10 -4 -10 8C-10 24 18 24 20 2C20 -20 -26 -24 -28 8',0,6); }},
    egg:{s:'egg',top:62,h:62,ax:50,ay:-26,lx:28,tx:54,ty:34,d:(c,k) => { F(c,'M0 -66C32 -66 62 -14 62 18C62 50 34 66 0 66C-34 66 -62 50 -62 18C-62 -14 -32 -66 0 -66Z',k.c); F(c,'M-61 10L-42 -6L-22 14L0 -6L22 14L42 -6L61 10L58 34L42 20L22 40L0 20L-22 40L-42 20L-58 34Z',k.l,0); F(c,'M0 -66C32 -66 62 -14 62 18C62 50 34 66 0 66C-34 66 -62 50 -62 18C-62 -14 -32 -66 0 -66Z',0); }},
    slime:{won:1,s:'goo',top:58,h:62,ax:52,ay:-18,lx:34,tx:62,ty:40,d:(c,k) => { F(c,'M0 -64C40 -64 54 -20 62 18C66 40 82 46 80 60Q66 76 50 62Q36 80 18 66Q0 82 -18 66Q-36 80 -50 62Q-66 76 -80 60C-82 46 -66 40 -62 18C-54 -20 -40 -64 0 -64Z',k.c); O(c,-28,-26,9,16,k.l,0); O(c,24,20,12,12,k.l,4); O(c,-14,34,8,8,k.l,4); O(c,30,-14,6,6,k.l,3.5); }},
    ice:{won:1,s:'frost',top:56,h:62,ax:52,ay:-26,lx:30,tx:56,ty:32,d:(c,k) => { F(c,'M-22 -62H24L64 -20L56 40L18 66H-24L-60 36L-64 -18Z',k.c); F(c,'M-22 -62L-10 -20L-64 -18L-34 20L-60 36L-24 66L-34 20L-10 -20L30 6L64 -20L24 -62L-10 -20L30 6L56 40L18 66L30 6L-34 20Z',0,3); F(c,'M-22 -62L-10 -20L24 -62Z',k.l,3); }},
    lava:{won:1,s:'rock',top:58,h:62,ax:56,ay:-22,lx:32,tx:58,ty:34,d:(c,k) => { F(c,'M-30 -60L28 -62L60 -30L68 20L44 60L-40 64L-68 24L-58 -32Z',k.c); L(c,'M-20 -58L-8 -26L-34 2L-14 30L-24 60',"#ff8a1f",6); L(c,'M-8 -26L28 -14L56 -26M28 -14L18 22L44 40',"#ff8a1f",6); }},
  },
  arms:{
    paw:{mv:'slap',d:(c,k) => { L(c,'M0 0Q22 14 26 42',k.c,22); O(c,28,50,20,18,k.c); O(c,28,54,8,6,k.l,0); }},
    glove:{mv:'punch',d:(c,k) => { L(c,'M0 0Q20 10 26 34',k.c,18); F(c,'M12 34H44Q58 40 56 62Q52 82 30 82Q8 82 8 60Q-4 56 0 44Q6 36 12 46Z','#e8402f'); F(c,'M12 26H42V40H12Z','#fff',5); }},
    claw:{mv:'snip',d:(c,k) => { L(c,'M0 0Q24 6 30 28',k.c,16); F(c,'M28 24C62 14 82 48 58 82C58 64 50 60 42 58C36 66 34 74 38 86C8 76 4 36 28 24Z',k.c); O(c,34,42,6,5,k.l,0); }},
    robot:{mv:'rocket',d:(c,k) => { L(c,'M0 0L22 14L26 40','#9fb0bc',14); O(c,22,14,8,8,'#ffd23c',4); F(c,'M8 40H46V56H8Z',k.c); F(c,'M8 56H20V76L12 70ZM34 56H46L42 70L34 76Z','#9fb0bc',5); }},
    noodle:{mv:'tickle',d:(c,k) => { L(c,'M0 0Q34 -4 26 22Q18 46 40 56',k.c,12); for(const [x,y] of [[60,50],[58,68],[42,76]]) L(c,`M42 58L${x} ${y}`,k.c,7); O(c,42,58,11,11,k.c,0); }},
    hammer:{mv:'bonk',d:(c,k) => { L(c,'M34 60L62 -22','#a8672b',9); F(c,'M34 -56L92 -38L82 -4L24 -22Z','#9fb0bc'); F(c,'M40 -48L84 -34',0,0); L(c,'M0 0Q18 18 34 40',k.c,18); O(c,42,42,15,14,k.c); }},
    wing:{mv:'flap',d:(c,k) => { F(c,'M-6 -14C40 -24 72 0 84 42C70 40 66 38 62 34C64 48 62 54 58 58C46 54 42 50 40 44C40 56 36 60 30 62C10 46 -8 24 -6 -14Z',k.c); F(c,'M10 6Q30 14 40 44M22 0Q48 10 62 34',0,4); }},
    tent:{won:1,mv:'ink',d:(c,k) => { F(c,'M-6 -14C40 -18 56 10 48 40C44 56 56 64 66 54C74 44 88 52 82 68C72 92 26 92 22 56C22 36 24 18 -8 16Z',k.c); for(const [x,y,r] of [[30,10,5],[35,30,5],[34,50,5],[46,68,4.5]]) O(c,x,y,r,r,k.l,3); }},
    ice:{won:1,mv:'snow',d:(c,k) => { L(c,'M0 0Q22 12 26 34',k.c,18); F(c,'M4 40L28 24L56 38L60 66L42 84L14 80L0 62Z','#aee7f8'); F(c,'M28 24L24 50L0 62M24 50L60 66M24 50L42 84',0,3); }},
    drill:{won:1,mv:'drill',d:(c,k) => { L(c,'M0 0Q18 8 24 26',k.c,18); F(c,'M4 26H50V42H4Z','#ffd23c'); F(c,'M8 42H46L28 98Z','#b8c4cc'); F(c,'M12 54L42 50M17 68L37 63M22 82L33 78',0,4); }},
  },
  legs:{ // h = how long
    feet:{h:34,d:(c,k) => { L(c,'M0 -10V20',k.c,22); F(c,'M-18 34Q-20 14 4 14Q30 14 30 34Z',k.c); F(c,'M12 34V26M21 33V27',0,3.5); }},
    bird:{h:52,d:c => { F(c,'M0 -14V42',0,17); F(c,'M0 -14V42',0,0); c.lineWidth = 7; c.strokeStyle = '#ffa62b'; c.stroke(P2('M0 -14V42')); L(c,'M0 44L-16 50M0 44L6 52M0 44L24 50','#ffa62b',7); }},
    spring:{h:56,d:(c,k) => { L(c,'M-12 -6L14 4L-14 14L14 24L-14 34L10 42','#c4ced4',5); F(c,'M-20 58Q-20 40 4 40Q28 40 28 58Z',k.c); }},
    wheel:{h:46,d:(c,k) => { L(c,'M0 -12V18','#9fb0bc',10); O(c,2,22,25,25,'#3f3550'); O(c,2,22,12,12,k.c,5); O(c,2,22,3,3,INK,0); }},
    boot:{h:46,d:(c,k) => { L(c,'M0 -12V6',k.c,18); F(c,'M-16 -2H16V22Q36 24 36 46H-16Z','#e8402f'); F(c,'M-19 -6H19V8H-19Z','#fff',5); F(c,'M-17 40H36V47H-17Z','#5a2a2e',4); }},
    frog:{h:34,d:(c,k) => { F(c,'M-14 6C-14 -24 34 -26 38 4C40 14 32 20 26 22L50 34H-6Z',k.c); F(c,'M8 14Q20 4 26 22',0,4); }},
    tutu:{h:50,d:(c,k) => { F(c,'M-34 4Q-28 -22 6 -20L54 -4Q60 6 48 10Q40 18 32 10Q24 18 14 12Q4 20 -6 12Q-18 18 -34 4Z','#ff9fd0',5); L(c,'M0 14V40',k.c,11); F(c,'M-10 50Q-10 34 4 34Q18 36 24 50Z','#ff5fa2',5); }},
    spider:{won:1,h:56,d:(c,k) => { L(c,'M-8 -12L42 -42L78 52',k.c,9); L(c,'M-8 -8L30 -20L50 54',k.c,9); L(c,'M-8 0L12 6L20 54',k.c,9); }},
    rocket:{won:1,h:58,d:c => { F(c,'M-8 30Q-12 50 2 62Q18 50 14 30Z','#ff8a1f',5); F(c,'M-2 32Q-2 44 3 48Q9 42 8 32Z','#ffe14d',0); F(c,'M-18 34L-14 -12H18L24 34Q3 42 -18 34Z','#c4ced4'); F(c,'M-15 0H20V12H-16Z','#e8402f',4); }},
  },
  back:{ // whole = one piece in the middle, otherwise mirrored
    none:{},
    bird:{d:(c,k) => { F(c,'M36 -14C60 -74 110 -84 142 -66C140 -52 132 -46 126 -42C134 -34 126 -20 116 -18C120 -6 108 4 96 4C80 22 50 20 36 10Z',k.c); F(c,'M62 -16Q90 -44 126 -42M66 -2Q90 -16 116 -18',0,4); }},
    fly:{d:(c,k) => { F(c,'M30 -8C40 -84 116 -104 132 -72C142 -44 108 -10 34 0Z',k.c); F(c,'M32 0C80 -6 116 14 104 42C90 66 48 50 30 16Z',k.c); O(c,96,-58,14,13,k.l,4); O(c,80,26,9,9,k.l,4); }},
    cape:{whole:1,d:(c,k) => { F(c,'M-40 -58H40C64 -10 88 50 96 92Q72 80 56 94Q36 80 18 96Q0 82 -18 96Q-36 80 -56 94Q-72 80 -96 92C-88 50 -64 -10 -40 -58Z',k.c); F(c,'M-52 78Q-46 20 -30 -20M52 78Q46 20 30 -20',0,4); }},
    spikes:{whole:1,d:(c,k) => { for(const [a,r] of [[-1.25,1],[1.25,1],[-.75,1.15],[.75,1.15]]){ c.save(); c.rotate(a); F(c,`M-26 -46L0 ${-104*r}L26 -46Z`,k.c); c.restore(); } }},
    jet:{d:c => { F(c,'M66 44Q60 66 74 82Q90 66 84 44Z','#ff8a1f',5); F(c,'M54 -34Q56 -66 74 -70Q94 -66 96 -34V44H54Z','#c4ced4'); F(c,'M54 -20H96V-4H54Z','#e8402f',5); }},
    shell:{whole:1,d:(c,k) => { O(c,0,2,94,88,k.c); O(c,0,2,78,72,k.l,4); both(c,() => F(c,'M72 -28L90 -36M78 4L94 4M70 36L86 46',0,4)); }},
    bug:{won:1,d:c => { F(c,'M30 -10C60 -80 140 -96 150 -66C150 -36 90 -8 34 0Z','rgba(216,244,255,.85)',5); F(c,'M32 0C80 0 128 14 120 36C104 54 54 36 30 14Z','rgba(216,244,255,.85)',5); F(c,'M40 -8Q90 -40 136 -66M40 6Q80 16 108 30',0,3); }},
    dragon:{won:1,d:(c,k) => { F(c,'M34 -10L74 -92L150 -96Q132 -66 146 -34Q120 -36 112 -8Q92 -16 78 14Q58 0 34 14Z',k.c); F(c,'M74 -92L78 14M74 -92L112 -8M74 -92L146 -34',0,4); F(c,'M74 -92L66 -112L88 -96Z',CREAM,4); }},
  },
  tail:{
    none:{mv:'jump'},
    dino:{mv:'whack',d:(c,k) => { F(c,'M-14 -26C30 -20 60 0 100 -40C100 20 50 40 -14 26Z',k.c); for(const [x,y] of [[22,-16],[46,-16],[68,-24]]) F(c,`M${x-9} ${y+4}L${x+4} ${y-18}L${x+12} ${y}Z`,k.l,4); }},
    fox:{mv:'tickle',d:(c,k) => { F(c,'M-10 14C-10 -20 20 -70 66 -64C104 -58 104 -16 80 8C56 30 20 30 -10 14Z',k.c); F(c,'M58 -64C104 -66 108 -20 82 6C78 -8 70 -14 60 -16C70 -30 66 -50 58 -64Z',CREAM,4); }},
    fish:{mv:'splash',d:(c,k) => { F(c,'M-10 -14C20 -14 34 -10 48 -20C58 -44 80 -54 98 -52C90 -28 90 -4 100 24C78 22 60 12 48 0C34 12 20 16 -10 14Z',k.c); F(c,'M64 -20L84 -32M64 -8L86 6',0,4); }},
    curl:{mv:'boing',d:(c,k) => L(c,'M-6 0C30 10 40 -34 20 -34C2 -34 14 6 46 -2C74 -10 70 -48 52 -44C38 -40 52 -10 82 -24',k.c,10)},
    bolt:{mv:'zap',d:c => F(c,'M-10 -10L34 -20L30 -2L70 -16L62 6L112 -30L78 34L70 18L40 36L42 18L-10 18Z','#ffe14d')},
    pom:{mv:'bump',d:(c,k) => { c.save(); c.translate(20,-4); c.scale(.42,.42); F(c,FUZZ1,k.l,14); c.restore(); }},
    sting:{won:1,mv:'sting',d:(c,k) => { L(c,'M-6 0Q44 22 62 -16Q72 -50 48 -70',k.c,18); F(c,'M56 -62C62 -92 26 -106 6 -84C22 -86 28 -76 34 -58Z','#7a3fb8'); F(c,'M36 8L30 -2M60 -6L50 -14',0,4); }},
    fire:{won:1,mv:'ball',d:(c,k) => { F(c,'M-14 -22C26 -14 44 -6 62 -28L78 -10C58 24 26 32 -14 24Z',k.c); F(c,'M54 -12C40 -44 62 -52 60 -84C78 -74 82 -62 84 -54C92 -60 94 -68 94 -74C116 -40 104 -4 78 0C66 0 58 -4 54 -12Z','#ff7a1a',5); F(c,'M68 -10C60 -30 74 -36 76 -48C92 -32 94 -12 80 -8Z','#ffe14d',0); }},
  },
};
const SLOTS = ['head','eyes','mouth','top','body','arms','legs','back','tail'];
const PAINTED = ['head','top','body','arms','legs','back','tail']; // the slots that have a color of their own
const COLORS = ['#ff5f5f','#ff9640','#ffd23c','#7fd858','#2fa866','#4fd3d6','#3f9ff0','#5a62d8','#a76bea','#ff8fc4','#b07a4a','#f6f1e6','#9aa6b4','#4a4458'];
const real1 = (slot,id) => REAL && Real.has('bf_'+slot+'_'+id) ? 'bf_'+slot+'_'+id : null;

// A realistic piece is a picture in neutral white plus a second one that says which parts take the color.
function tinted(c,n,col){
  const a = Real.info(n), s = a.s||1, x = -a.x*s, y = -a.y*s, w = a.w*s, h = a.h*s;
  if(a.n<2){ Real.draw(c,n); return; }
  Real.keep(c,n+col,x,y,w,h,k => {
    const m = k.getTransform(), t = document.createElement('canvas'); t.width = k.canvas.width; t.height = k.canvas.height; const q = t.getContext('2d'); q.setTransform(m);
    Real.draw(k,n,0); Real.draw(q,n,0); q.globalCompositeOperation = 'multiply'; q.fillStyle = mixc(col,.2); q.fillRect(x,y,w,h); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .2; q.fillStyle = col; q.fillRect(x,y,w,h); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; Real.draw(q,n,1); k.setTransform(1,0,0,1,0,0); k.drawImage(t,0,0);
  });
}
function piece(c,slot,id,col = '#9aa6b4'){
  const p = PIECES[slot][id]; if(!p || !p.d) return;
  const n = real1(slot,id); if(n) return tinted(c,n,col);
  c.lineJoin = c.lineCap = 'round'; p.d(c,{c:col,d:mixc(col,-.22),l:mixc(col,.45)});
}

/* Draws a friend or a monster standing at 0,0. b = {head,eyes,...,c:{head:color,...}}. o = how it is moving:
   t time, look (-1..1 which way the face points), arm / armL (turn), mouth (0..1 open), tail, walk, blink, flap, talk */
function drawBuddy(c,b,o = {}){
  const H = PIECES.head[b.head], B = PIECES.body[b.body], G = PIECES.legs[b.legs], t = o.t||0, br = Math.sin(t*2.6), look = o.look||0, C = b.c;
  const by = -(G.h+B.h-12)+br*1.5, hy = by-B.top-H.b+16+br*1.5+(o.nod||0);
  const at = (x,y,r,fn,sx = 1,sy = 1) => { c.save(); c.translate(x,y); if(r) c.rotate(r); if(sx!==1||sy!==1) c.scale(sx,sy); fn(); c.restore(); };
  if(b.back!=='none'){ const K = PIECES.back[b.back], fl = 1+Math.sin(t*(o.flap ? 22 : 3))*(o.flap ? .22 : .05);
    if(K.whole) at(-look*4,by,0,() => piece(c,'back',b.back,C.back),b.back==='cape' ? fl : 1); else for(const s of [1,-1]) at(-look*4,by,0,() => piece(c,'back',b.back,C.back),s*(b.back==='jet' ? 1 : fl)); }
  const side = look>=0 ? -1 : 1; at(side*(B.tx-14),by+B.ty,side*((o.tail||0)+Math.sin(t*3)*.08),() => piece(c,'tail',b.tail,C.tail),side,1);
  for(const s of [1,-1]) at(s*B.lx,-G.h+4,s*(o.walk ? Math.sin(t*14+(s>0 ? 0 : 3.14))*.35 : 0),() => piece(c,'legs',b.legs,C.legs),s);
  const T = PIECES.top[b.top], cap = () => { if(T.wide) for(const s of [1,-1]) at(look*3+s*(H.w-10),hy+H.ty+14,0,() => piece(c,'top',b.top,C.top),s); else at(look*3,hy+H.ty+6,0,() => piece(c,'top',b.top,C.top)); };
  at(0,by,0,() => piece(c,'body',b.body,C.body),1+br*.012,1-br*.012);
  if(T.behind) cap();
  at(look*3,hy,(o.tilt||0),() => {
    piece(c,'head',b.head,C.head);
    const f = H.f*1.12, bl = o.blink ? .12 : 1; 
    const mouth = () => at(look*9,H.my,0,() => piece(c,'mouth',b.mouth,C.head),f*(1+(o.mouth||0)*.25),f*(1+(o.mouth||0)*.8)), eyes = () => at(look*8,H.ey,0,() => piece(c,'eyes',b.eyes,C.head),f*(o.wide||1),f*bl*(o.wide||1));
    if(b.mouth==='trunk'){ eyes(); mouth(); } else { mouth(); eyes(); }
  });
  if(!T.behind) cap();
  for(const s of [1,-1]){ const r = s>0 ? o.arm||0 : o.armL||0; at(s*(B.ax-6),by+B.ay,-s*(r+Math.sin(t*2.6+1)*.05),() => piece(c,'arms',b.arms,C.arms),s); }
  return {by,hy};
}

/* ---------- The trainer ----------
   Stands at 0,0 and is about 190 tall. me = {skin,hair,hairc,hat,suit,throw} */
const SKINS = ['#ffdcc0','#f5c096','#d99a68','#a86c42','#7a4a2c','#8fd86a'], HAIRS = ['#3a2418','#7a4a22','#c8782c','#f2cc5a','#d8402c','#3f9ff0','#a76bea','#ff8fc4'];
const ME = {
  hair:{ // around the middle of the head, radius 44; k.c = hair color. b = the part behind the head
    short:{d:(c,k) => F(c,'M-47 2C-56 -58 56 -58 47 2C42 -14 34 -24 24 -28C4 -18 -26 -18 -34 -24C-42 -18 -44 -8 -47 2Z',k.c)},
    spiky:{d:(c,k) => F(c,'M-47 4L-60 -20L-46 -24L-52 -50L-30 -44L-24 -68L-6 -52L8 -72L18 -50L42 -58L40 -36L60 -28L46 -14L47 4C42 -10 36 -20 24 -24C4 -16 -20 -16 -34 -22C-42 -14 -44 -8 -47 4Z',k.c)},
    curly:{d:(c,k) => { const p = new Path2D(); for(const [x,y,r] of [[-42,-14,16],[-34,-36,18],[-12,-48,19],[14,-48,19],[36,-34,18],[43,-12,15]]){ p.moveTo(x+r,y); p.arc(x,y,r,0,7); } F(c,p,k.c,10); F(c,p,k.c,0); F(c,'M-38 -20Q0 -36 38 -20L30 -44H-30Z',k.c,0); }},
    long:{b:(c,k) => F(c,'M-50 -8C-52 -62 52 -62 50 -8C52 30 58 44 54 58Q30 66 0 56Q-30 66 -54 58C-58 44 -52 30 -50 -8Z',k.c),d:(c,k) => F(c,'M-48 4C-56 -60 56 -60 48 4C44 -14 30 -30 8 -34C-6 -22 -34 -16 -48 4Z',k.c)},
    pig:{b:(c,k) => both(c,() => { F(c,'M44 -18C70 -34 88 -4 74 26C64 30 56 10 42 0Z',k.c); O(c,46,-10,7,8,'#ff5f8f',4); }),d:(c,k) => F(c,'M-47 0C-56 -58 56 -58 47 0C40 -16 22 -28 0 -32C-22 -28 -40 -16 -47 0Z',k.c)},
    none:{},
  },
  hat:{ none:{}, cap:{d:c => { F(c,'M-47 -14C-50 -62 50 -62 47 -14Q0 -30 -47 -14Z','#e8402f'); F(c,'M-10 -22Q40 -28 72 -8Q60 4 44 -8Q18 -18 -10 -22Z','#b82a1a'); O(c,0,-39,10,10,'#fff',4); }}, wiz:{d:c => { F(c,'M-34 -26Q-10 -70 26 -104Q22 -60 36 -26Z','#5a62d8'); F(c,'M-64 -20Q0 -44 64 -20Q40 -8 0 -12Q-40 -8 -64 -20Z','#5a62d8'); F(c,'M0 -66L5 -55L16 -54L8 -46L10 -35L0 -41L-10 -35L-8 -46L-16 -54L-5 -55Z','#ffd23c',0); }},
    space:{d:c => { O(c,0,0,60,60,'rgba(200,236,255,.25)',0); O(c,0,0,60,60,null,8); F(c,'M-40 -24Q-32 -42 -14 -48',0,0); c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke(P2('M-42 -18Q-36 -38 -18 -46')); }},
    crown:{d:c => { c.save(); c.translate(0,-42); PIECES.top.crown.d(c); c.restore(); }}, dino:{d:c => { F(c,'M-52 6C-62 -72 62 -72 52 6L42 -6C38 -26 -38 -26 -42 -6Z','#6cc544'); for(const x of [-24,0,24]) F(c,`M${x-11} ${-49+Math.abs(x)*.2}L${x} ${-68+Math.abs(x)*.3}L${x+11} ${-49+Math.abs(x)*.2}Z`,'#ffd23c',4); both(c,() => { O(c,24,-36,8,9,'#fff',4); O(c,24,-35,4,4,INK,0); }); }} },
  // body: neck at 0,0, hips at 0,56; sleeve = arm color, pants
  suit:{ tee:{sleeve:'#2fb4f2',pants:'#4a5aa8',d:c => { F(c,'M-26 -4Q0 6 26 -4Q38 0 38 20L34 60H-34L-38 20Q-38 0 -26 -4Z','#2fb4f2'); F(c,'M6 8L-14 34H-2L-8 54L16 26H4Z','#ffe14d',3.5); }},
    hero:{sleeve:'#e8402f',pants:'#2f5ac8',cape:'#ffd23c',d:c => { F(c,'M-26 -4Q0 6 26 -4Q38 0 38 20L34 60H-34L-38 20Q-38 0 -26 -4Z','#e8402f'); F(c,'M0 10L6 22L19 24L10 33L12 46L0 40L-12 46L-10 33L-19 24L-6 22Z','#ffd23c',3.5); }},
    space:{sleeve:'#f4f4f8',pants:'#f4f4f8',d:c => { F(c,'M-28 -4Q0 6 28 -4Q42 0 42 20L38 60H-38L-42 20Q-42 0 -28 -4Z','#f4f4f8'); F(c,'M-20 14H20V38H-20Z','#9fb0bc',4); O(c,-9,26,5,5,'#ff5f4a',0); O(c,8,26,5,5,'#6cc544',0); }},
    ninja:{sleeve:'#3a3450',pants:'#3a3450',d:c => { F(c,'M-26 -4Q0 6 26 -4Q38 0 38 20L34 60H-34L-38 20Q-38 0 -26 -4Z','#3a3450'); F(c,'M-14 -1L10 34M14 -1L-6 28',0,4); F(c,'M-36 38H36V50H-36Z','#e8402f',4); }},
    stripe:{sleeve:'#ff9640',pants:'#2fa866',d:c => { const p = 'M-26 -4Q0 6 26 -4Q38 0 38 20L34 60H-34L-38 20Q-38 0 -26 -4Z'; F(c,p,'#ff9640',0); F(c,'M-38 14H38V26H-37ZM-36 38H36L35 50H-35Z','#fff6dc',0); F(c,p,0); }},
    tutu:{sleeve:'#ff8fc4',pants:'#f6d8ee',d:c => { F(c,'M-26 -4Q0 6 26 -4Q34 0 34 18L30 44H-30L-34 18Q-34 0 -26 -4Z','#ff8fc4'); F(c,'M-26 36H26L58 64Q44 76 34 66Q22 78 12 67Q0 78 -12 67Q-22 78 -34 66Q-44 76 -58 64Z','#ffb8dc',5); }} },
  throw:{ // what the trainer throws, about 24 in radius
    ball:{pic:'splash_ball',w:'BOING!',d:c => { O(c,0,0,23,23,'#fff',5); for(let i=0;i<3;i++){ const a = i*2.094; F(c,`M0 0L${Math.cos(a)*21} ${Math.sin(a)*21}A21 21 0 0 1 ${Math.cos(a+1.047)*21} ${Math.sin(a+1.047)*21}Z`,['#ff5f4a','#2fb4f2','#ffd23c'][i],0); } O(c,0,0,23,23,null,5); }},
    water:{w:'SPLOSH!',d:c => { if(REAL){ c.save(); Real.bead(c,0,0,23,'#3f9ff0'); c.restore(); return; } F(c,'M0 -20C28 -20 30 24 0 24C-30 24 -28 -20 0 -20ZM-6 -28H6L0 -19Z','#3f9ff0',5); O(c,-9,-5,4,7,'#cfeaff',0); }},
    pie:{pic:'food_pizza',w:'SPLAT!',d:c => { F(c,'M-28 4H28L20 20H-20Z','#d99a4c',5); F(c,'M-30 4Q-30 -10 -16 -8Q-14 -24 0 -22Q16 -24 16 -8Q30 -10 30 4Q0 12 -30 4Z','#fff6dc',5); O(c,0,-24,6,6,'#e8402f',4); }},
    banana:{pic:'food_banana',w:'SPLAT!',d:c => F(c,'M-24 -10Q-6 14 24 -14L30 -8Q14 32 -20 14Q-34 4 -24 -10Z','#ffe14d',5)},
    snow:{pic:'i_snow',w:'POOF!',d:c => { O(c,0,0,21,21,'#f4faff',5); O(c,6,7,9,7,'#cfe4f8',0); }},
    star:{pic:'i_star',w:'PING!',d:c => { c.save(); c.scale(.32,.32); F(c,STAR,'#ffd23c',15); c.restore(); }},
  },
};
const MESLOTS = ['skin','hair','hairc','hat','suit','throw'];
function mePiece(c,slot,id,col = '#7a4a22',back){
  const p = ME[slot][id]; if(!p) return; c.lineJoin = c.lineCap = 'round';
  if(slot==='throw'){ if(p.pic && Real.has(p.pic)){ const a = Real.info(p.pic); Real.draw(c,p.pic,0,50/(Math.max(a.w,a.h)*(a.s||1))); } else p.d(c); return; }
  const n = 'me_'+slot+'_'+id+(back ? '_b' : ''); if(back && !p.b) return; if(!p.d) return;
  if(Real.has(n)) return tinted(c,n,col); (back ? p.b : p.d)(c,{c:col});
}
function drawTrainer(c,me,o = {}){
  const t = o.t||0, br = Math.sin(t*2.4+1), S = ME.suit[me.suit], skin = SKINS[me.skin], hc = HAIRS[me.hairc], look = o.look||0, hy = -152+br*1.2+(o.nod||0);
  const at = (x,y,r,fn,sx = 1,sy = 1) => { c.save(); c.translate(x,y); if(r) c.rotate(r); c.scale(sx,sy); fn(); c.restore(); }, fake = me.hat==='dino'||me.hat==='wiz';
  c.lineJoin = c.lineCap = 'round';
  if(S.cape) at(0,-104,Math.sin(t*3)*.04+(o.lean||0),() => Real.has('me_cape') ? Real.draw(c,'me_cape') : F(c,'M-24 0H24Q40 50 48 82Q30 74 20 84Q0 72 -20 84Q-30 74 -48 82Q-40 50 -24 0Z',S.cape));
  for(const s of [1,-1]) at(s*15,-48,s*(o.walk ? Math.sin(t*14+(s>0 ? 0 : 3.14))*.4 : 0),() => { if(Real.has('me_leg')) tinted(c,'me_leg',S.pants); else { L(c,'M0 0V32',S.pants,16); F(c,'M-11 48Q-12 32 2 32Q22 34 24 48Z','#fff',5); F(c,'M-11 46H24',0,4); } },s);
  at(0,hy,(o.tilt||0),() => mePiece(c,'hair',fake ? 'none' : me.hair,hc,true));
  const arm = (s,r) => at(s*30,-94,-s*r,() => { if(Real.has('me_arm')){ tinted(c,'me_arm',skin); tinted(c,'me_sleeve',S.sleeve); } else { L(c,'M0 0Q14 14 16 34',skin,13); O(c,17,40,11,11,skin,5); L(c,'M0 0Q8 7 11 15',S.sleeve,17); } if(s>0 && o.hold) at(20,50,0,() => mePiece(c,'throw',me.throw),1,1); },s);
  arm(-1,(o.armL||0)+br*.05); at(0,-104,0,() => Real.has('me_suit_'+me.suit) ? Real.draw(c,'me_suit_'+me.suit) : S.d(c)); arm(1,(o.arm||0)+br*.05);
  at(0,hy,(o.tilt||0),() => {
    if(Real.has('me_head')) tinted(c,'me_head',skin); else { both(c,() => O(c,45,6,9,11,skin,5)); O(c,0,0,46,45,skin); }
    at(look*6,2,0,() => {
      const e = o.blink ? .12 : 1; if(Real.has('me_face')) at(0,0,0,() => Real.draw(c,'me_face',o.happy ? 1 : 0)); else {
      for(const s of [1,-1]) at(s*17,0,0,() => { if(o.happy) F(c,'M-9 3Q0 -11 9 3',0,6); else { O(c,0,0,6,8,INK,0); O(c,2,-3,2,2,'#fff',0); } },1,e);
      both(c,() => O(c,29,13,8,5,'rgba(255,110,110,.42)',0)); if(o.happy||o.mouth) F(c,'M-14 13Q0 18 14 13Q12 31 0 31Q-12 31 -14 13Z','#7a1f3d',4.5); else F(c,'M-10 16Q0 25 10 16',0,5); }
    });
    if(!fake) mePiece(c,'hair',me.hair,hc); if(me.hat==='wiz') mePiece(c,'hair','short',hc); mePiece(c,'hat',me.hat);
  });
}

/* The drawings. The paper is 600 by 600, with 0,0 at the top left.
   Each drawing has steps (the words, then the lines to draw) and fills: a point inside a closed area and the color the example has there.
   To add one, copy a drawing and change it. The helpers make lines, and "hide" cuts away the part of a line that is behind another shape,
   so that nothing has to be rubbed out:
     p('M.. L.. Q.. C.. Z')   a line written like an SVG path (big letters only)
     c(x, y, r)  e(x, y, rx, ry)  box(x, y, w, h, round)   circle, oval, box
     both(line)               the line and its mirror image
     hide(line, shape, ...)   only the part outside the shapes
     keep(line, shape)        only the part inside the shape */
const DRAWINGS = (() => {
  const p = d => { // to a list of lines, each a list of points about 2 apart
    const t = d.match(/[MLQCZ]|-?[\d.]+/g), out = []; let i = 0, cur, at, cmd; const n = () => +t[i++];
    const curve = (len,f) => { const k = Math.max(1,Math.ceil(len/2)); for(let j=1;j<=k;j++) cur.push(f(j/k)); at = cur[cur.length-1]; };
    const line = b => { const a = at; curve(Math.hypot(b[0]-a[0],b[1]-a[1]),u => [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]); };
    const far = (...q) => q.slice(1).reduce((s,b,j) => s+Math.hypot(b[0]-q[j][0],b[1]-q[j][1]),0);
    while(i<t.length){
      if(/[A-Z]/.test(t[i])) cmd = t[i++];
      if(cmd==='M'){ at = [n(),n()]; out.push(cur = [at]); cmd = 'L'; }
      else if(cmd==='L') line([n(),n()]);
      else if(cmd==='Z') line(cur[0]);
      else if(cmd==='Q'){ const a = at, b = [n(),n()], d = [n(),n()]; curve(far(a,b,d),u => [0,1].map(k => (1-u)**2*a[k]+2*u*(1-u)*b[k]+u*u*d[k])); }
      else if(cmd==='C'){ const a = at, b = [n(),n()], d = [n(),n()], z = [n(),n()]; curve(far(a,b,d,z),u => [0,1].map(k => (1-u)**3*a[k]+3*u*(1-u)**2*b[k]+3*u*u*(1-u)*d[k]+u**3*z[k])); }
    }
    return out;
  };
  const e = (x,y,rx,ry) => { const k = Math.ceil(3.2*Math.max(rx,ry,4)), l = []; for(let i=0;i<=k;i++){ const a = i/k*2*Math.PI-Math.PI/2; l.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry]); } return [l]; };
  const c = (x,y,r) => e(x,y,r,r);
  const box = (x,y,w,h,r) => p(`M${x+r} ${y} L${x+w-r} ${y} Q${x+w} ${y} ${x+w} ${y+r} L${x+w} ${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} L${x+r} ${y+h} Q${x} ${y+h} ${x} ${y+h-r} L${x} ${y+r} Q${x} ${y} ${x+r} ${y} Z`);
  const flip = l => l.map(a => a.map(([x,y]) => [600-x,y])), both = l => [...l,...flip(l)];
  const star = (x,y,r) => { const q = []; for(let i=0;i<10;i++){ const a = i*Math.PI/5-Math.PI/2, k = i%2 ? r*.45 : r; q.push((x+Math.cos(a)*k).toFixed(1)+' '+(y+Math.sin(a)*k).toFixed(1)); } return p('M'+q.join(' L')+' Z'); };
  const inside = (s,[x,y]) => { let on = false; for(const l of s) for(let i=0,j=l.length-1;i<l.length;j=i++) if((l[i][1]>y)!==(l[j][1]>y) && x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0]) on = !on; return on; };
  const cut = (l,ok) => l.flatMap(a => { const runs = []; let r = null; a.forEach((q,i) => { if(ok(q)){ if(!r) runs.push(r = i && !ok(a[i-1]) ? [a[i-1]] : []); r.push(q); } else { if(r) r.push(q); r = null; } });
    if(runs.length>1 && ok(a[0]) && ok(a[a.length-1]) && Math.hypot(a[0][0]-a[a.length-1][0],a[0][1]-a[a.length-1][1])<1) runs[0] = [...runs.pop(),...runs[0]]; // a circle that starts in the middle of what shows
    return runs.filter(r => r.length>2); });
  const hide = (l,...s) => cut(l,q => !s.some(o => inside(o,q))), keep = (l,s) => cut(l,q => inside(s,q));

  const list = [], add = (id,name,hello,steps,fills) => list.push({id,name,hello,fills,steps:steps.map(([say,...l]) => ({say,lines:l.flat()}))});
  const INK = '#2b1a2e', W = '#ffffff';

  { // ---------- Tiger ----------
    const head = e(300,205,140,118), muzzle = e(300,260,66,44), paw = both(e(234,534,50,26)), body = p('M215 285 C160 360 160 470 192 530 L408 530 C440 470 440 360 385 285 Z');
    const O = '#ff9a2e';
    add('tiger','tiger','Roar!',[
      ['Draw a big round head',head],
      ['Add two round ears',hide(both(c(188,104,42)),head),hide(both(c(188,104,20)),head)],
      ['Draw the eyes, the nose and a round muzzle',both(e(238,186,15,20)),hide(muzzle,p('M276 240 Q300 230 324 240 Q318 258 300 264 Q282 258 276 240 Z')),p('M276 240 Q300 230 324 240 Q318 258 300 264 Q282 258 276 240 Z')],
      ['Give it a smile and whiskers',p('M300 264 L300 274'),both(p('M300 274 Q284 296 260 280')),both(p('M222 252 L118 236 M224 272 L122 282'))],
      ['Draw two big front paws',paw,both(p('M222 558 L222 542 M246 558 L246 542'))],
      ['Now the body and the legs',hide(p('M215 285 C160 360 160 470 192 530 M385 285 C440 360 440 470 408 530'),head,paw),hide(p('M260 534 L340 534'),paw),hide(both(p('M266 530 L266 420')),paw)],
      ['Add a curly tail',hide(p('M400 520 C500 545 570 470 536 385 C524 358 486 370 494 398 C510 445 480 485 412 478'),body,paw)],
      ['Last, the stripes!',keep(p('M280 70 L300 142 L320 70'),head),keep(both(p('M228 70 L254 132 L264 70')),head),keep(both(p('M150 158 L206 180 L150 196')),head),keep(both(p('M150 372 L220 386 L150 402 M150 432 L222 444 L150 460')),body),keep(p('M568 440 L506 424 M556 474 L496 452'),p('M400 520 C500 545 570 470 536 385 C524 358 486 370 494 398 C510 445 480 485 412 478 Z'))]
    ],[[300,170,O],[165,85,O],[435,85,O],[188,104,'#ffc4d6'],[412,104,'#ffc4d6'],[238,186,INK],[362,186,INK],[265,252,W],[300,248,'#ff7f9f'],[215,540,'#fff2dc'],[385,540,'#fff2dc'],[300,420,O],[520,400,O],[528,452,INK],[470,500,O],[300,100,INK],[246,104,INK],[354,104,INK],[176,177,INK],[424,177,INK],[186,387,INK],[414,387,INK],[186,446,INK],[414,446,INK]]);
  }
  { // ---------- T. rex ----------
    const head = p('M285 110 C285 55 335 42 390 50 C450 56 495 80 494 120 C493 160 440 172 390 172 C330 175 285 165 285 110 Z');
    const body = p('M300 120 C285 200 250 255 200 300 C150 345 95 360 35 345 C80 420 150 460 230 465 C330 475 410 430 408 330 C406 260 375 220 385 160 Z'), G = '#6cc544';
    add('rex','T. rex','Roar!',[
      ['Draw a big head',head],
      ['Add an eye, a nose and a mouth full of teeth',c(365,98,18),c(371,98,8),c(462,92,5),p('M493 130 C460 150 410 150 380 135'),p('M460 143 L448 161 L435 146 L423 162 L411 144')],
      ['Draw the back, all the way to the tail',hide(p('M300 120 C285 200 250 255 200 300 C150 345 95 360 35 345'),head)],
      ['Now a big round tummy',hide(p('M35 345 C80 420 150 460 230 465 C330 475 410 430 408 330 C406 260 375 220 385 160'),head)],
      ['Two strong legs',hide(p('M215 440 L215 535 Q215 560 240 560 L296 560 Q306 535 283 528 L283 440'),body),hide(p('M320 440 L320 535 Q320 560 345 560 L402 560 Q412 535 388 528 L388 380'),body)],
      ['One tiny arm',hide(p('M385 258 C430 250 456 262 460 288 L442 296 C434 284 420 284 385 294'),body)],
      ['Add spikes and spots',hide(p('M300 158 L243 160 L275 225 L208 220 L238 282 L164 266 L185 328 L108 298 L122 362'),body,head),c(262,320,17),c(210,365,14),c(280,385,13),c(145,395,11)]
    ],[[330,140,G],[352,96,W],[371,98,INK],[462,92,INK],[448,150,W],[423,153,W],[330,300,G],[240,520,G],[345,520,G],[430,270,G],[264,175,'#ff8a1f'],[226,235,'#ff8a1f'],[180,285,'#ff8a1f'],[125,320,'#ff8a1f'],[262,320,'#3f8f2a'],[210,365,'#3f8f2a'],[280,385,'#3f8f2a'],[145,395,'#3f8f2a']]);
  }
  { // ---------- Rocket ----------
    const body = p('M300 50 C380 130 390 250 380 420 L220 420 C210 250 220 130 300 50 Z');
    add('rocket','rocket','Three, two, one, blast off!',[
      ['Draw a tall pointy rocket',body],
      ['Two lines across, top and bottom',keep(p('M200 140 Q300 185 400 140'),body),keep(p('M200 380 L400 380'),body)],
      ['A round window',c(300,250,44),c(300,250,28)],
      ['A fin on each side',hide(both(p('M230 310 Q150 360 142 470 Q185 425 230 415')),body)],
      ['Fire! Whoosh!',p('M250 420 L240 452 L360 452 L350 420'),p('M250 452 Q225 510 300 575 Q375 510 350 452'),p('M275 452 Q265 498 300 528 Q335 498 325 452')],
      ['Fill the sky with stars',star(110,140,34),star(490,200,38),star(75,330,24),star(500,60,22)]
    ],[[300,110,'#e8402f'],[300,190,'#f4f7fb'],[300,400,'#e8402f'],[300,250,'#8fdcf5'],[300,215,'#ffd23c'],[185,390,'#2f8fe8'],[415,390,'#2f8fe8'],[300,436,'#9aa3ad'],[255,490,'#ff8a1f'],[300,485,'#ffe03c'],[110,140,'#ffe03c'],[490,200,'#ffe03c'],[75,330,'#ffe03c'],[500,60,'#ffe03c']]);
  }
  { // ---------- Shark ----------
    const body = p('M90 300 C170 180 400 170 550 290 C440 410 200 400 90 300 Z'), B = '#6fa8cf';
    add('shark','shark','Chomp chomp!',[
      ['Draw a long body, like a leaf',body],
      ['Add the tail',hide(p('M120 285 L28 195 Q70 300 28 405 L120 315'),body)],
      ['A big fin on top, and one below',hide(p('M265 240 Q295 135 370 108 Q350 170 390 240'),body),hide(p('M290 360 Q280 440 225 475 Q320 480 370 365'),body)],
      ['An eye and a toothy smile',c(452,258,14),p('M515 303 Q470 322 425 303'),p('M497 309 L488 324 L479 311 L470 328 L461 311 L452 327 L443 309')],
      ['Three lines on its neck, for breathing',p('M390 260 Q374 285 390 310 M366 258 Q350 284 366 311 M342 256 Q326 283 342 311')],
      ['A line for its white tummy',keep(p('M100 316 C230 346 380 342 500 340'),body)],
      ['Blow some bubbles',c(545,205,17),c(572,160,12),c(535,125,20)]
    ],[[250,270,B],[55,280,B],[325,190,B],[300,420,B],[452,258,INK],[488,316,W],[470,318,W],[452,316,W],[280,360,'#eef6fb'],[545,205,'#c9effa'],[572,160,'#c9effa'],[535,125,'#c9effa']]);
  }
  { // ---------- Butterfly ----------
    const body = e(300,325,22,112), head = c(300,186,32), wing = p('M290 270 C240 130 90 90 70 190 C55 280 190 330 290 312 Z');
    add('butterfly','butterfly','Flutter, flutter!',[
      ['Draw a long thin body and a round head',body,hide(head,body)],
      ['A happy face and two curly feelers',both(c(289,182,4)),p('M288 196 Q300 208 312 196'),hide(both(p('M290 165 C278 110 245 90 215 108')),head)],
      ['Two big wings on top',hide(both(wing),body,head)],
      ['Two smaller wings below',hide(both(p('M292 315 C180 330 105 390 150 462 C190 520 280 450 295 385')),body,wing,flip(wing))],
      ['Put big dots on the wings',both(c(145,200,30)),both(c(188,420,26)),both(c(222,262,15))],
      ['Stripes on the body',keep(p('M260 270 Q300 284 340 270 M260 315 Q300 329 340 315 M260 360 Q300 374 340 360'),body)]
    ],[[300,175,'#ffd9b8'],[300,245,'#8a5530'],[300,298,'#ffd23c'],[300,345,'#8a5530'],[300,400,'#ffd23c'],[110,240,'#ff6fae'],[490,240,'#ff6fae'],[235,370,'#a765d8'],[365,370,'#a765d8'],...[145,455].flatMap(x => [[x,200,'#ffe03c']]),[188,420,'#8fdcf5'],[412,420,'#8fdcf5'],[222,262,'#ffffff'],[378,262,'#ffffff']]);
  }
  { // ---------- Race car ----------
    const wheels = [...c(170,420,56),...c(430,420,56)], body = p('M70 434 L58 375 Q65 342 130 332 L470 322 Q545 336 552 390 L546 434 Z');
    add('car','race car','Vroom, vroom!',[
      ['Draw two wheels',wheels,c(170,420,24),c(430,420,24)],
      ['Now the car, over the wheels',hide(body,wheels)],
      ['Add the roof',hide(p('M185 340 Q225 236 300 236 Q385 236 420 335'),body)],
      ['Two windows',p('M222 316 Q245 262 294 260 L294 314 Z'),p('M310 260 Q362 262 386 311 L310 314 Z')],
      ['A wing on the back',hide(p('M88 350 L82 292 L45 292 L45 264 L152 264 L152 292 L112 292 L118 345'),body)],
      ['A light, and your number',e(522,366,12,18),c(300,376,37),p('M288 364 L302 354 L302 398')],
      ['Road and speed lines. Go, go, go!',p('M20 477 L580 477'),p('M10 365 L42 365 M4 395 L46 395 M14 425 L50 425')]
    ],[[170,420,'#e6e9ee'],[430,420,'#e6e9ee'],[170,380,'#4a4550'],[430,380,'#4a4550'],[240,400,'#e8402f'],[300,248,'#e8402f'],[270,290,'#bfeaf8'],[335,290,'#bfeaf8'],[60,278,'#2f8fe8'],[522,366,'#ffe03c'],[285,390,W]]);
  }
  { // ---------- Penguin ----------
    const body = p('M300 90 C400 90 450 220 450 340 C450 460 390 520 300 520 C210 520 150 460 150 340 C150 220 200 90 300 90 Z');
    add('penguin','penguin','Waddle, waddle!',[
      ['Draw a big egg',body],
      ['A white tummy with a heart shape on top',p('M300 190 C320 150 390 150 390 215 C390 250 410 280 410 350 C410 450 360 500 300 500 C240 500 190 450 190 350 C190 280 210 250 210 215 C210 150 280 150 300 190 Z')],
      ['Two eyes and a beak',both(e(256,214,11,15)),p('M274 246 L326 246 L300 280 Z')],
      ['Two wings',hide(both(p('M172 262 C110 305 76 380 92 416 C122 420 150 395 162 372')),body)],
      ['Two feet',hide(both(e(236,524,56,26)),body)],
      ['A bow tie and two buttons',both(p('M300 320 L258 296 L258 344 Z')),c(300,378,9),c(300,418,9)]
    ],[[300,120,'#35425e'],[300,460,W],[256,214,INK],[344,214,INK],[300,258,'#ff9a2e'],[110,390,'#35425e'],[490,390,'#35425e'],[210,540,'#ff9a2e'],[390,540,'#ff9a2e'],[272,320,'#e8402f'],[328,320,'#e8402f'],[300,378,INK],[300,418,INK]]);
  }
  { // ---------- Elephant ----------
    const ear = e(336,222,70,92), head = c(412,210,90), body = e(220,330,160,115), GR = '#a9b7c9';
    add('elephant','elephant','Toot toot!',[
      ['Draw a big floppy ear',ear],
      ['The head goes behind the ear',hide(head,ear)],
      ['A long curly trunk',hide(p('M484 226 C535 290 538 380 510 425 C500 450 522 456 538 440 L562 462 C535 502 468 492 466 435 C472 380 468 330 430 285'),head,ear)],
      ['An eye and a smile',c(440,186,10),p('M432 238 Q450 264 476 248')],
      ['Now a big round body',hide(body,ear,head)],
      ['Strong legs with toes',hide(p('M100 390 L100 540 L168 540 L168 420 M280 420 L280 540 L348 540 L348 370'),body),p('M112 540 Q123 502 134 540 M136 540 Q147 502 158 540 M292 540 Q303 502 314 540 M316 540 Q327 502 338 540')],
      ['A little tail',hide(p('M75 300 Q28 330 38 388'),body),e(38,404,10,16)]
    ],[[336,222,'#f3b9cb'],[430,150,GR],[520,340,GR],[440,186,INK],[200,330,GR],[134,480,GR],[314,480,GR],[123,532,W],[147,532,W],[303,532,W],[327,532,W],[38,404,'#5d6b80']]);
  }
  { // ---------- Robot ----------
    const head = box(200,90,200,140,26), arm = p('M190 280 L122 300 L92 380 L128 392 L152 332 L190 322 Z'), body = box(180,250,240,180,22);
    add('robot','robot','Beep boop!',[
      ['Draw a box for the head',head],
      ['Two round eyes and a mouth',both(c(255,146,25)),both(c(255,146,10)),box(250,190,100,22,5),p('M275 190 L275 212 M300 190 L300 212 M325 190 L325 212')],
      ['An antenna and two ears',p('M300 90 L300 58'),c(300,44,14),hide(both(box(174,130,40,54,8)),head)],
      ['A bigger box for the body',p('M280 230 L280 250 M320 230 L320 250'),body],
      ['Two bendy arms',hide(both(arm),body),hide(both(c(108,408,28)),arm,flip(arm))],
      ['Legs and feet',both(p('M222 430 L222 508 M266 430 L266 508')),both(p('M204 548 Q204 508 244 508 Q284 508 284 548 Z'))],
      ['A heart and some buttons',p('M300 356 C240 316 262 270 300 302 C338 270 360 316 300 356 Z'),c(240,396,14),c(300,396,14),c(360,396,14)]
    ],[[300,120,'#8fc7e8'],[237,146,W],[363,146,W],[255,146,INK],[345,146,INK],[262,201,W],[287,201,W],[312,201,W],[337,201,W],[300,44,'#e8402f'],[186,156,'#ffd23c'],[414,156,'#ffd23c'],[300,240,'#9aa3ad'],[210,300,'#8fc7e8'],[130,320,'#b9c3cc'],[470,320,'#b9c3cc'],[108,412,'#ffd23c'],[492,412,'#ffd23c'],[244,470,'#b9c3cc'],[356,470,'#b9c3cc'],[244,530,'#ffd23c'],[356,530,'#ffd23c'],[300,325,'#ff5f7f'],[240,396,'#6cc544'],[300,396,'#ff8a1f'],[360,396,'#e8402f']]);
  }
  { // ---------- Longneck ----------
    const head = e(140,120,64,44), body = e(340,380,150,95), P = '#8f7fe0', D = '#5f4fb8';
    add('longneck','longneck','Hello up there!',[
      ['Draw a small head, up high',head],
      ['A big body, down low',body],
      ['Join them with a long neck',hide(p('M182 130 C215 200 215 280 272 322 M118 150 C140 240 150 330 206 400'),head,body)],
      ['Two strong legs with toes',hide(p('M245 440 L245 545 L305 545 L305 460 M385 460 L385 545 L445 545 L445 430'),body),p('M253 545 Q263 509 273 545 M277 545 Q287 509 297 545 M393 545 Q403 509 413 545 M417 545 Q427 509 437 545')],
      ['A long pointy tail',hide(p('M460 325 C530 350 560 420 584 486 C520 470 490 445 450 430'),body)],
      ['An eye and a smile',c(128,108,9),p('M88 134 Q108 152 134 142')],
      ['Lots of spots',c(330,340,24),c(395,385,19),c(275,390,17),c(340,420,13),c(178,230,11),c(192,290,13)]
    ],[[165,120,P],[420,340,P],[165,200,P],[275,500,P],[415,500,P],[520,410,P],[128,108,INK],[330,340,D],[395,385,D],[275,390,D],[340,420,D],[178,230,D],[192,290,D],[263,537,W],[287,537,W],[403,537,W],[427,537,W]]);
  }
  { // ---------- Octopus ----------
    add('octopus','octopus','Eight arms for hugs!',[
      ['Draw a big round head, open at the bottom',p('M170 300 C140 70 460 70 430 300')],
      ['Two big eyes and a smile',both(c(246,218,29)),both(c(252,222,13)),p('M268 278 Q300 306 332 278')],
      ['Arms one and two, on the outside',both(p('M170 300 C160 350 90 350 60 400 C45 435 85 445 100 415 C115 385 180 385 200 345'))],
      ['Arms three and four',both(p('M200 345 C195 400 120 420 105 475 C100 510 138 512 145 480 C155 440 220 430 235 365'))],
      ['Arms five and six',both(p('M235 365 C235 430 180 470 180 520 C182 550 215 545 217 515 C222 480 262 450 268 375'))],
      ['Arms seven and eight, in the middle',both(p('M268 375 C272 440 235 490 240 545 C248 570 278 565 280 540 C282 500 300 440 300 380'))],
      ['Spots, and some bubbles',c(300,166,15),c(260,176,10),c(340,176,10),c(500,170,19),c(530,120,13),c(95,210,16),c(70,160,11)]
    ],[[300,250,'#ff7f6e'],[228,208,W],[372,208,W],[252,222,INK],[348,222,INK],[300,166,'#ffc36e'],[260,176,'#ffc36e'],[340,176,'#ffc36e'],[500,170,'#c9effa'],[530,120,'#c9effa'],[95,210,'#c9effa'],[70,160,'#c9effa']]);
  }
  { // ---------- Turtle ----------
    const shell = p('M110 380 C120 170 420 170 430 380 Z'), head = e(492,306,56,46), leg = [...p('M150 370 L145 440 Q145 457 165 457 L198 457 Q213 457 213 440 L215 370 Z'),...p('M325 370 L325 440 Q325 457 342 457 L378 457 Q393 457 393 440 L390 370 Z')], S = '#4fae5a', L = '#a8dd6a';
    add('turtle','turtle','Slow and steady!',[
      ['Draw a round shell, flat at the bottom',shell],
      ['A shape in the middle, with lines to the edge',p('M218 290 L270 252 L322 290 L306 342 L234 342 Z'),keep(p('M270 252 L270 200 M218 290 L120 262 M322 290 L420 262 M234 342 L222 400 M306 342 L318 400'),shell)],
      ['Now the head and neck',hide(head,shell),hide(p('M412 326 L460 306 M425 372 L490 335'),shell,head)],
      ['An eye and a smile',c(508,294,9),p('M494 324 Q514 338 534 320')],
      ['Two legs and a little tail',hide(leg,shell),hide(p('M118 356 L62 384 L128 379'),shell)],
      ['Grass, and a flower to eat',hide(p('M30 457 L570 457'),leg),p('M510 457 L510 418'),c(510,406,12),hide(c(510,384,14),c(510,406,12)),hide(c(488,406,14),c(510,406,12),c(510,384,14)),hide(c(532,406,14),c(510,406,12),c(510,384,14))]
    ],[[270,300,'#ffd23c'],[230,240,S],[310,240,S],[170,330,S],[370,330,S],[270,362,S],[490,280,L],[438,340,L],[508,294,INK],[180,420,L],[360,420,L],[92,374,L],[510,406,'#ffd23c'],[510,378,'#ff6fae'],[482,408,'#ff6fae'],[538,408,'#ff6fae']]);
  }
  return list;
})();

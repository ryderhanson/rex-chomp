/* Dinosaurs, magic, vehicles, food and other things. lines.js explains how they are written. */
{
const {p,e,c,box,both,star,hide,keep,on,tube,bumpy,Group,add,two} = Lines, INK = '#2b1a2e', W = '#ffffff';
const grin = (x,y,w,d) => p(`M${x-w} ${y} Q${x} ${y+d*2} ${x+w} ${y}`), cloud = (x,y,r) => { const f = (...l) => l.map((v,i) => (i%2 ? y : x)+v*r).join(' '); return p(`M${f(-1.1,.5)} C${f(-1.9,.5,-1.8,-.4,-1,-.3)} C${f(-.9,-1.1,.3,-1.2,.5,-.5)} C${f(1.3,-.8,1.8,.5,1.1,.5)} Z`); }, wheel = (x,y,r,h) => [...c(x,y,r),...c(x,y,h)], TIRE = '#4a4550', RIM = '#e6e9ee', SKY = '#e8f7fd';
Group('Dinosaurs and magic');
{ const face = e(410,275,92,82), horn = p('M362 215 L330 85 L402 198 Z M458 215 L490 85 L418 198 Z'), frill = bumpy(410,240,128,11,18), body = e(200,385,150,95), G = '#5fb0a0', O = '#ff9a5a', B = '#fff2dc';
  add('triceratops','triceratops','Three horns! Stomp stomp!',[
    ['Draw a round face',face],
    ['Two long horns on top',hide(horn,face)],
    ['One small horn on the nose',p('M390 290 L410 238 L430 290 Z')],
    ['Two eyes and a smile',c(362,258,10),c(458,258,10),grin(410,315,36,14)],
    ['A big wavy collar behind the head',hide(frill,face,horn)],
    ['A body, and strong legs',hide(body,frill),hide(p('M95 430 L95 545 L155 545 L155 460 M250 460 L250 545 L310 545 L310 370'),body,frill)],
    ['A pointy tail',hide(p('M80 335 C40 350 25 400 12 450 C50 440 80 440 110 430'),body)]
  ],[[410,205,G],[350,140,B],[470,140,B],[410,275,B],[362,258,INK],[458,258,INK],[410,140,O],[300,250,O],[520,250,O],[180,380,G],[125,510,G],[280,510,G],[50,410,G]]); }
{ const body = e(290,370,155,98), head = e(505,390,60,42), pl = [[165,285,-.5],[230,250,-.2],[305,240,.1],[375,262,.4]].map(([x,y,a]) => { const q = [[0,45],[-36,-8],[0,-72],[36,-8]].map(([u,v]) => (x+u*Math.cos(a)-v*Math.sin(a)).toFixed(1)+' '+(y+u*Math.sin(a)+v*Math.cos(a)).toFixed(1)); return p('M'+q.join(' L')+' Z'); }), tail = p('M155 330 C95 340 55 380 25 440 C80 445 130 440 175 425 Z'), P = '#8fc85a';
  add('stegosaurus','stegosaurus','Swish goes my tail!',[
    ['Draw a big oval body',body],
    ['A small head, and a neck',head,hide(p('M425 318 Q460 335 480 355 M418 430 Q450 440 480 425'),body,head)],
    ['A long pointy tail',hide(tail,body)],
    ['Big plates on its back',hide(pl[0],body),hide(pl[1],body,pl[0]),hide(pl[2],body,pl[1]),hide(pl[3],body,pl[2])],
    ['Strong legs',hide(p('M185 430 L185 550 L245 550 L245 455 M335 455 L335 550 L395 550 L395 430'),body)],
    ['Spikes on the tail',hide(p('M50 400 L20 345 L78 372 M85 366 L68 306 L118 344'),tail)],
    ['An eye, a smile and some spots',c(515,376,8),p('M560 398 Q535 418 510 408'),c(240,350,17),c(300,395,19),c(350,340,14),c(205,400,12)]
  ],[[290,310,P],[480,395,P],[456,348,P],[454,424,P],[80,420,P],[150,235,'#ff8a3c'],[218,200,'#ffc02e'],[312,195,'#ff8a3c'],[395,220,'#ffc02e'],[215,520,P],[365,520,P],[45,375,W],[88,335,W],[515,376,INK],[240,350,'#5a9a34'],[300,395,'#5a9a34'],[350,340,'#5a9a34'],[205,400,'#5a9a34']]); }
{ const head = c(300,205,108), hand = both(e(212,330,27,20)), egg = p('M140 370 L190 325 L235 372 L268 328 L300 372 L332 328 L365 372 L410 325 L460 370 C465 490 390 560 300 560 C210 560 135 490 140 370 Z'), G = '#7ccf8f';
  add('hatchling','baby dinosaur','Peekaboo!',[
    ['Draw a round head',head],
    ['Two big eyes and a smile',both(c(258,195,20)),both(c(262,198,9)),grin(300,238,38,16)],
    ['Three spikes on top',hide(p('M222 135 L212 72 L268 105 M266 105 L300 42 L334 105 M332 105 L388 72 L378 135'),head)],
    ['Two little hands',hand],
    ['An egg with a cracked top',hide(egg,hand)],
    ['Join the head to the egg',hide(both(p('M238 285 L234 380')),head,hand,egg)],
    ['Spots on the egg',both(c(215,450,24)),c(300,480,28),both(c(255,405,12)),both(c(250,525,10))]
  ],[[300,130,G],...two(246,184,W),...two(262,198,INK),...two(232,95,'#ff8a3c'),[300,80,'#ff8a3c'],...two(212,330,G),[300,425,'#fff2dc'],[300,325,G],...two(215,450,'#8fc7f0'),[300,480,'#8fc7f0'],...two(255,405,'#8fc7f0'),...two(250,525,'#8fc7f0')]); }
{ const head = e(300,185,112,88), foot = both(e(242,528,48,22)), body = e(300,400,98,130), wing = both(p('M225 370 C180 240 100 205 30 235 Q70 270 62 315 Q105 300 122 350 Q158 338 172 385 Q200 372 225 410 Z')), tail = tube(p('M375 470 C450 520 520 500 520 425'),24,10), R = '#e8553f', Y = '#ffd98a';
  add('dragon','dragon','Fire breath! Whoosh!',[
    ['Draw a wide head',head],
    ['A snout with nose holes and a smile',e(300,222,66,37),both(c(278,210,5)),grin(300,228,34,10)],
    ['Two eyes and two horns',both(c(252,160,14)),hide(both(p('M218 130 L192 45 L268 102')),head)],
    ['Feet, and a tall body',foot,hide(body,head,foot)],
    ['A stripy tummy',hide(e(300,400,58,100),foot,head),keep(p('M200 350 L400 350 M200 395 L400 395 M200 440 L400 440'),e(300,400,58,100))],
    ['Two big wings',hide(wing,body,head)],
    ['A tail with a pointy tip',hide(tail,body,foot),hide(p('M480 430 L522 345 L562 430 Z'),tail)]
  ],[[300,130,R],[300,195,'#ff8f70'],...two(252,160,INK),...two(212,90,Y),...two(242,528,R),[218,440,R],[300,325,Y],[300,375,Y],[300,420,Y],[300,470,Y],...two(120,280,'#ff9a2e'),[470,490,R],[522,385,Y]]); }
{ const head = e(175,215,80,50), body = e(330,375,140,82), ear = p('M205 180 L222 120 L246 190 Z'), neck = [...p('M185 255 C200 300 200 330 215 370'),...p('M238 190 C285 215 315 250 345 305')], mane = p('M222 150 C260 110 305 145 292 182 C335 178 355 220 330 246 C372 252 380 290 352 306'), M = '#ff8fc6';
  add('unicorn','unicorn','Neigh! Sparkle!',[
    ['Draw a long head',head],
    ['A magic horn and an ear',hide(p('M138 180 L105 58 L176 168'),head),keep(p('M100 135 L170 118 M100 162 L180 142'),p('M138 180 L105 58 L176 168 Z')),hide(ear,head)],
    ['A round body',body],
    ['A neck to join them',hide(neck,head,body,ear)],
    ['A curly mane',hide(mane,head,ear,body)],
    ['Four legs with shiny hooves',hide(p('M215 420 L215 555 L250 555 L250 440 M270 445 L270 555 L305 555 L305 450 M360 450 L360 555 L395 555 L395 440 M412 435 L412 555 L447 555 L447 400'),body),p('M215 528 L250 528 M270 528 L305 528 M360 528 L395 528 M412 528 L447 528')],
    ['An eye, a smile, a flowing tail and a star',c(165,205,9),p('M102 226 Q122 244 146 236'),hide(p('M455 340 C540 290 585 390 545 490 C520 470 500 420 462 400'),body),star(350,375,32)]
  ],[[120,90,'#ffe03c'],[132,142,'#ffb3d9'],[140,162,'#ffe03c'],[224,155,W],[165,205,INK],[300,210,M],[265,330,'#fbf3ff'],[165,245,'#fbf3ff'],[270,390,'#fbf3ff'],[232,500,'#fbf3ff'],[287,500,'#fbf3ff'],[377,500,'#fbf3ff'],[430,500,'#fbf3ff'],[232,542,'#c9a6f3'],[287,542,'#c9a6f3'],[377,542,'#c9a6f3'],[430,542,'#c9a6f3'],[520,390,'#8fdcf5'],[350,375,'#ffe03c']]); }
{ const body = p('M150 520 C110 -20 490 -20 450 520 Q412 488 375 520 Q337 488 300 520 Q262 488 225 520 Q187 488 150 520 Z'), P = '#a765d8';
  add('monster','monster','Blah! Just kidding!',[
    ['Draw a tall blob with a wavy bottom',body],
    ['One giant eye',c(300,235,62),c(300,238,27)],
    ['A great big mouth',p('M200 335 Q300 360 400 335 Q392 432 300 435 Q208 432 200 335 Z')],
    ['Pointy teeth',p('M222 340 L238 370 L255 345 M282 348 L300 380 L318 348 M345 345 L362 370 L378 340')],
    ['Two horns',hide(both(p('M190 235 C140 200 130 130 150 90 C180 130 215 150 245 165')),body)],
    ['Two arms, waving',hide(both(tube(p('M175 390 C100 400 70 340 72 280'),17)),body)],
    ['Spots everywhere',both(c(190,290,13)),both(c(180,460,15)),both(c(235,470,10)),c(300,475,13)]
  ],[[300,150,P],[300,190,W],[300,238,INK],[300,410,'#c23350'],[238,354,W],[300,362,W],[362,354,W],...two(165,150,'#ffd23c'),...two(80,330,P),...two(190,290,'#7ed957'),...two(180,460,'#7ed957'),...two(235,470,'#7ed957'),[300,475,'#7ed957']]); }
{ const body = p('M130 500 C120 350 120 90 275 90 C430 90 420 350 415 500 Q392 545 358 500 Q324 545 283 500 Q245 545 205 500 Q165 545 130 500 Z'), pump = e(500,500,72,52);
  add('ghost','ghost','Boo!',[
    ['Draw a tall ghost with a wavy bottom',body],
    ['Two eyes and an open mouth',e(230,215,17,25),e(320,215,17,25),e(275,290,24,30)],
    ['Two pink cheeks',c(182,270,18),c(368,270,18)],
    ['Two little arms',hide(p('M140 330 C70 310 55 360 75 385 C95 400 120 390 135 385 M408 330 C480 305 500 350 478 380 C455 398 430 392 410 385'),body)],
    ['A pumpkin friend',hide(pump,body),p('M492 450 Q488 425 510 415 L522 428 Q508 434 508 450')],
    ['The pumpkin smiles too',p('M462 495 L474 472 L486 495 Z M514 495 L526 472 L538 495 Z M462 512 Q500 545 538 512 Z')]
  ],[[275,150,'#f3f0ff'],[230,215,INK],[320,215,INK],[275,290,INK],[182,270,'#ffb3cb'],[368,270,'#ffb3cb'],[90,355,'#f3f0ff'],[465,350,'#f3f0ff'],[500,505,'#ff8a1f'],[502,435,'#5fae44'],[474,487,'#ffe03c'],[526,487,'#ffe03c'],[500,522,'#ffe03c']]); }
{ const head = p('M300 105 C440 105 465 215 400 300 C360 348 330 360 300 360 C270 360 240 348 200 300 C135 215 160 105 300 105 Z'), body = p('M250 330 L232 500 L368 500 L350 330 Z'), G = '#8fe07a';
  add('alien','alien','Beep! Take me to your snacks!',[
    ['Draw a head like an upside down egg',head],
    ['Two giant eyes and a smile',both(p('M202 200 C255 190 288 230 284 272 C235 278 200 245 202 200 Z')),both(e(248,232,9,13)),grin(300,308,30,10)],
    ['Two feelers with balls on top',hide(both(p('M255 125 L225 60')),head),both(c(221,48,13))],
    ['A small body',hide(body,head)],
    ['Two bendy arms',hide(both(tube(p('M250 395 C190 390 160 430 150 480'),14)),body,head)],
    ['Two feet',hide(both(p('M250 490 L250 535 M285 490 L285 535')),body),both(e(258,547,44,16))],
    ['A star on its tummy, and a planet',star(300,435,36),c(500,150,38),hide(e(500,150,68,14),c(500,150,38))]
  ],[[300,170,G],...two(228,218,INK),...two(248,232,W),...two(221,48,'#ff6fae'),[300,385,'#8f7fe0'],...two(165,430,G),...two(267,518,'#8f7fe0'),...two(240,548,'#ff8a3c'),[300,435,'#ffe03c'],[500,150,'#ff9a5a'],[448,150,'#ffe03c'],[552,150,'#ffe03c']]); }

Group('Things that go');
{ const wh = [wheel(165,455,46,17),wheel(300,462,39,14),wheel(410,462,39,14)].flat(), base = box(90,392,400,40,8), roof = box(85,150,180,30,10), cab = box(105,165,140,250,4), boiler = box(230,260,250,150,30), R = '#e8402f';
  add('train','train','Choo choo!',[
    ['Draw three wheels, one bigger',wh],
    ['A long bar on top of them',hide(base,wh)],
    ['A tall cabin with a roof',roof,hide(cab,roof,base),box(138,210,74,74,8)],
    ['A round engine in front',hide(boiler,cab,base)],
    ['A chimney, and a light',hide(p('M385 280 L385 205 L365 175 L455 175 L435 205 L435 280'),boiler),hide(box(470,300,26,42,8),boiler)],
    ['Puffs of smoke',cloud(400,110,34),cloud(310,65,24)],
    ['The track. Off we go!',p('M30 502 L570 502'),hide(p('M485 400 L550 460 L435 460'),base,wh)]
  ],[[165,425,TIRE],[300,435,TIRE],[410,435,TIRE],[165,455,'#ffe03c'],[300,462,'#ffe03c'],[410,462,'#ffe03c'],[110,412,'#6b7480'],[175,165,'#2f7fe8'],[120,300,R],[175,247,'#bfeaf8'],[350,340,'#2f7fe8'],[410,230,'#6b7480'],[485,320,'#ffe03c'],[400,110,'#e9edf2'],[310,65,'#e9edf2'],[505,440,R]]); }
{ const body = p('M60 290 C80 240 160 235 230 235 L440 235 C530 240 565 290 555 318 C530 352 470 360 420 360 L200 360 C120 358 70 330 60 290 Z'), wing = p('M270 318 L195 480 L262 480 L395 318 Z'), R = '#e8402f';
  add('airplane','airplane','Zoom! Up we go!',[
    ['A big wing first',wing],
    ['A long body behind it',hide(body,wing)],
    ['A tall tail',hide(p('M95 280 L50 145 L118 145 L200 240'),body)],
    ['A window for the pilot',keep(p('M455 225 L455 285 L580 285'),body)],
    ['Round windows in a row',c(185,280,17),c(240,280,17),c(295,280,17),c(350,280,17),c(405,280,17)],
    ['An engine under the wing',hide(box(300,392,92,42,20),wing)],
    ['Clouds to fly past',cloud(330,120,46),cloud(500,480,40),cloud(90,480,34)]
  ],[[300,400,'#2f7fe8'],[150,320,W],[75,170,R],[490,265,'#8fdcf5'],...[185,240,295,350,405].map(x => [x,280,'#8fdcf5']),[370,412,R],[330,120,SKY],[500,480,SKY],[90,480,SKY]]); }
{ const cab = e(225,310,145,108), rot = c(535,262,40), boom = p('M330 250 L535 245 L535 280 L350 350 Z'), Y = '#ffc02e';
  add('helicopter','helicopter','Chop chop chop!',[
    ['Draw a fat egg on its side',cab],
    ['A long tail',hide(boom,cab)],
    ['A small propeller on the tail',hide(rot,boom)],
    ['A big front window',keep(p('M215 180 L215 315 L60 315'),cab)],
    ['A door',box(245,265,62,92,8)],
    ['The giant propeller on top',hide(p('M212 220 L212 152 M238 220 L238 152'),cab),box(40,128,370,24,12)],
    ['Skis to land on',hide(p('M165 390 L150 462 M285 390 L300 462'),cab),box(80,462,300,20,10)]
  ],[[330,370,Y],[440,275,Y],[535,225,'#e8402f'],[150,270,'#bfeaf8'],[276,310,'#bfeaf8'],[225,175,'#6b7480'],[100,140,'#6b7480'],[120,472,'#6b7480']]); }
{ const hull = p('M80 400 L520 400 C505 460 465 500 410 500 L190 500 C135 500 95 460 80 400 Z');
  add('boat','sailboat','Ahoy, captain!',[
    ['Draw the boat, like a big smile',hull],
    ['A tall mast',p('M292 400 L292 75 L308 75 L308 400')],
    ['A big sail on one side',p('M320 130 C410 200 455 290 465 372 L320 372 Z')],
    ['A smaller sail on the other',p('M280 165 C230 230 185 300 165 372 L280 372 Z')],
    ['A flag on top',hide(p('M308 78 L372 96 L308 114'),box(292,75,15,300,1))],
    ['Three round windows',c(200,448,19),c(300,448,19),c(400,448,19)],
    ['Waves and sunshine',hide(p('M20 500 Q55 470 90 500 Q125 530 160 500 Q195 470 230 500 Q265 530 300 500 Q335 470 370 500 Q405 530 440 500 Q475 470 510 500 Q545 530 580 500'),hull),c(110,130,42)]
  ],[[120,425,'#e8402f'],[300,250,'#a8672b'],[380,300,W],[240,320,'#ffe03c'],[330,96,'#2f7fe8'],[200,448,'#bfeaf8'],[300,448,'#bfeaf8'],[400,448,'#bfeaf8'],[110,130,'#ffe03c']]); }
{ const body = e(270,350,205,112), Y = '#ffd23c';
  add('submarine','submarine','Dive, dive, dive!',[
    ['Draw a long oval',body],
    ['A tower on top',hide(p('M200 270 L215 180 L325 180 L340 270'),body)],
    ['A periscope to look around',p('M255 180 L255 95 L320 95 L320 128 L282 128 L282 180')],
    ['Three round windows',c(150,340,33),c(262,340,33),c(374,340,33),c(150,340,20),c(262,340,20),c(374,340,20)],
    ['A propeller at the back',hide(e(502,305,17,46),body),hide(e(502,395,17,46),body),hide(p('M465 335 L515 340 L515 360 L465 365'),body,e(502,305,17,46),e(502,395,17,46))],
    ['Bubbles and a little fish',c(400,190,17),c(435,140,12),c(405,95,20),e(75,130,38,22),p('M112 130 L145 105 L145 155 Z'),c(58,124,4)]
  ],[[270,430,Y],[270,220,'#ff8a3c'],[268,150,'#6b7480'],...[150,262,374].flatMap(x => [[x+27,340,'#6b7480'],[x,340,'#8fdcf5']]),[505,280,'#e8402f'],[505,420,'#e8402f'],[400,190,'#c9effa'],[435,140,'#c9effa'],[405,95,'#c9effa'],[80,135,'#ff8a3c'],[132,130,'#ff8a3c']]); }
{ const wh = [...wheel(155,458,50,20),...wheel(430,458,50,20)], back = box(45,268,315,192,8), cab = p('M340 460 L340 200 L465 200 Q492 202 508 300 L555 330 L555 460 Z'), R = '#e8402f';
  add('firetruck','fire truck','Wee-oo, wee-oo!',[
    ['Two big wheels',wh],
    ['A long red box',hide(back,wh)],
    ['The front, where the driver sits',hide(cab,back,wh)],
    ['A window and a light in front',p('M382 232 L452 232 Q468 234 480 305 L382 305 Z'),hide(e(548,375,11,18),p('M555 300 L600 300 L600 460 L555 460 Z'))],
    ['A ladder on top',box(45,205,280,40,6),p('M92 205 L92 245 M138 205 L138 245 M184 205 L184 245 M230 205 L230 245 M276 205 L276 245'),p('M85 245 L85 268 M285 245 L285 268')],
    ['A flashing light',p('M395 200 L395 168 Q395 155 420 155 Q445 155 445 168 L445 200'),p('M372 165 L345 150 M468 165 L495 150 M420 135 L420 105')],
    ['Doors and a hose',box(75,300,80,70,6),box(240,300,90,80,6),c(198,335,24),c(198,335,9)]
  ],[[155,415,TIRE],[430,415,TIRE],[155,458,RIM],[430,458,RIM],[220,430,R],[420,350,R],[430,270,'#bfeaf8'],[546,375,'#ffe03c'],...[68,115,161,207,253,300].map(x => [x,225,'#e6e9ee']),[420,180,'#39b8ee'],[115,335,'#e6e9ee'],[285,340,'#e6e9ee'],[198,316,'#ffe03c'],[198,335,'#6b7480']]); }
{ const wh = [...wheel(160,430,102,44),...wheel(440,430,102,44)], body = p('M50 325 L62 232 L205 225 L250 130 L385 130 L425 222 L545 238 L552 325 Z'), P = '#7a4fd0';
  add('monstertruck','monster truck','Crush! Vroom!',[
    ['Draw two giant wheels',wh],
    ['The truck sits way up high',hide(body,wh)],
    ['Two windows',p('M268 155 L312 155 L312 218 L240 218 Z M330 155 L368 155 L396 218 L330 218 Z')],
    ['Flames on the side!',keep(p('M40 318 L95 250 L110 290 L160 245 L170 290 L225 250 L228 300 L290 255 L345 335'),body)],
    ['Pipes for the smoke',hide(p('M95 240 L95 130 L122 130 L122 240 M140 240 L140 150 L166 150 L166 240'),body)],
    ['Lights on the roof and in front',hide(both(c(275,117,13)),body),e(530,268,9,15)],
    ['A bar between the wheels, and a hill',hide(p('M240 345 L360 345 M240 372 L360 372'),wh,body),p('M20 534 L580 534')]
  ],[[160,350,TIRE],[440,350,TIRE],[160,430,'#ffe03c'],[440,430,'#ffe03c'],[460,280,P],[300,140,P],[290,190,'#bfeaf8'],[350,190,'#bfeaf8'],[80,300,'#ff8a1f'],[108,170,'#9aa3ad'],[153,190,'#9aa3ad'],...two(275,114,'#ffe03c'),[530,268,'#ffe03c'],[300,358,'#9aa3ad']]); }
{ const bag = p('M300 45 C465 45 490 220 405 325 L345 410 L255 410 L195 325 C110 220 135 45 300 45 Z');
  add('balloon','hot air balloon','Up, up and away!',[
    ['Draw a big balloon, pointy at the bottom',bag],
    ['Two curved lines down the middle',keep(both(p('M300 45 C225 140 235 300 282 410')),bag)],
    ['Two more on the outside',keep(both(p('M300 45 C140 110 180 290 262 410')),bag)],
    ['Ropes and a basket',box(248,468,104,82,10),both(p('M260 410 L262 468 M285 410 L286 468'))],
    ['Lines on the basket',p('M248 495 L352 495 M248 522 L352 522')],
    ['Clouds and a bird',cloud(85,400,42),cloud(515,440,46),p('M470 110 Q490 90 508 112 Q526 90 546 110')]
  ],[[300,230,'#ffe03c'],...two(215,220,'#ff8a1f'),...two(165,190,'#e8402f'),[300,480,'#c98a4a'],[300,508,'#a8672b'],[300,536,'#c98a4a'],[85,400,SKY],[515,440,SKY]]); }
{ const wh = [...wheel(190,420,108,46),...wheel(465,462,66,26)], hood = box(285,295,250,130,18), roof = box(138,128,215,30,12), cab = p('M160 340 L172 145 L320 145 L330 300 Z'), G = '#4fae3c';
  add('tractor','tractor','Chug chug chug!',[
    ['One giant wheel and one smaller wheel',wh],
    ['A box for the engine',hide(hood,wh)],
    ['A roof, and the cabin under it',roof,hide(p('M160 340 L172 145 M320 145 L330 300'),roof,hood,wh)],
    ['A window',p('M200 185 L292 185 L298 280 L192 280 Z')],
    ['A pipe with a puff of smoke',hide(p('M430 300 L430 210 L458 210 L458 300'),hood),cloud(455,160,32)],
    ['Lines on the engine, and a light',p('M345 325 L345 385 M370 325 L370 385 M395 325 L395 385'),hide(c(535,335,16),box(536,300,60,80,2))],
    ['A bumpy field',p('M20 530 L580 530'),p('M60 565 L110 565 M200 560 L260 560 M350 566 L400 566 M490 560 L540 560')]
  ],[[190,335,TIRE],[465,412,TIRE],[190,420,'#ffe03c'],[465,462,'#ffe03c'],[450,360,G],[245,140,G],[245,170,G],[245,230,'#bfeaf8'],[444,250,'#6b7480'],[455,160,'#e9edf2'],[528,335,'#ffe03c']]); }

Group('Yummy food');
{ const s1 = p('M175 335 C160 185 440 185 425 335 Q400 368 372 336 Q340 372 306 336 Q274 372 240 336 Q208 368 175 335 Z'), s2 = c(300,165,92), cone = p('M195 330 L300 575 L405 330 Z');
  add('icecream','ice cream','Yum yum yum!',[
    ['A scoop with a drippy bottom',s1],
    ['Another scoop on top',hide(s2,s1)],
    ['A cherry with a stem',hide(c(300,62,25),s2),p('M300 38 Q305 15 330 12')],
    ['A pointy cone',hide(cone,s1)],
    ['Waffle lines, this way and that way',hide(keep(p('M190 400 L330 540 M200 330 L360 490 M260 320 L400 460 M410 400 L270 540 M400 330 L240 490 M340 320 L200 460'),cone),s1)],
    ['Sprinkles!',p('M240 150 L256 162 M300 125 L300 145 M350 160 L336 174 M280 195 L298 200 M215 280 L232 270 M285 262 L300 274 M350 270 L368 282 M325 310 L343 304 M245 312 L262 320')]
  ],[[300,300,'#ff9fc0'],[260,120,'#a8e6cf'],[300,58,'#e8402f'],...Array.from({length:16},(_,j) => Array.from({length:13},(_,i) => [222+i*13,365+j*13])).flat().filter(([x,y]) => Math.abs(x-300)<(545-y)*.40).map(q => [...q,'#e8b36a']),[300,350,'#e8b36a'],[236,352,'#e8b36a'],[364,352,'#e8b36a']]); }
{ const f1 = box(135,280,330,82,40), f2 = box(180,212,240,78,38), f3 = box(228,150,144,70,34), cup = p('M165 345 L208 545 L392 545 L435 345 Z'), P = '#ff9fd0';
  add('cupcake','cupcake','Happy cake day!',[
    ['A long squishy ring of icing',f1],
    ['A smaller one on top',hide(f2,f1)],
    ['And one more',hide(f3,f2)],
    ['A cherry',hide(c(300,132,30),f3),p('M300 102 Q305 70 335 62')],
    ['The paper cup',hide(cup,f1)],
    ['Lines on the cup',hide(both(p('M225 350 L248 545')),f1),p('M300 362 L300 545')],
    ['Sprinkles!',p('M190 315 L208 325 M255 330 L272 318 M330 316 L346 330 M400 326 L418 316 M235 245 L250 257 M300 258 L318 248 M362 246 L376 258 M268 178 L282 190 M325 188 L340 178')]
  ],[[300,300,P],[300,228,'#ffc6e3'],[300,205,P],[300,120,'#e8402f'],[205,450,'#8fdcf5'],[270,450,'#ffe98a'],[330,450,'#8fdcf5'],[395,450,'#ffe98a']]); }
{ const crust = p('M85 140 Q300 45 515 140 Q545 180 500 200 Q300 115 100 200 Q55 180 85 140 Z'), O = '#ffd45a', R = '#e0452f';
  add('pizza','pizza','Mamma mia!',[
    ['A curved crust on top',crust],
    ['Two long lines that meet at the bottom',hide(p('M110 185 L300 570 L490 185'),crust)],
    ['Round pepperoni',c(220,240,34),c(375,235,36),c(300,345,34),c(300,455,22)],
    ['Little green peppers',p('M282 210 Q300 190 318 210 Q312 228 300 220 Q288 228 282 210 Z M352 318 Q370 300 386 316 Q380 334 368 328 Q356 334 352 318 Z M212 318 Q228 300 244 316 Q240 334 228 328 Q216 334 212 318 Z')],
    ['Happy eyes and a smile on the crust',c(265,118,7),c(335,118,7),grin(300,126,16,7)]
  ],[[150,155,'#d98f45'],[300,270,O],[220,240,R],[375,235,R],[300,345,R],[300,455,R],...two(265,118,INK),[300,210,'#6cc544'],[368,316,'#6cc544'],[228,316,'#6cc544']]); }
{ const top = p('M115 262 C110 75 490 75 485 262 Z'), let1 = p('M122 262 C75 268 85 315 128 304 Q160 332 200 304 Q232 332 270 304 Q300 332 340 304 Q372 332 410 304 Q442 332 472 304 C515 315 525 268 478 262 Z'), patty = box(108,295,384,82,34), cheese = p('M130 352 L470 352 L400 352 L340 412 L280 352 Z'), B = '#e8a552';
  add('burger','burger','Om nom nom!',[
    ['A round bun on top',top],
    ['Wavy lettuce',hide(let1,top)],
    ['A thick burger',hide(patty,let1)],
    ['A corner of cheese hanging down',hide(p('M250 370 L320 428 L390 370'),patty)],
    ['The bottom bun',hide(p('M125 360 L125 420 Q128 485 200 485 L400 485 Q472 485 475 420 L475 360'),patty,p('M250 370 L320 428 L390 370 Z'))],
    ['Seeds on top',e(230,165,10,6),e(300,142,10,6),e(370,165,10,6),e(190,215,10,6),e(410,215,10,6)],
    ['Eyes and a smile. Hello, lunch!',both(c(262,200,10)),grin(300,216,24,10)]
  ],[[300,175,B],[150,285,'#6cc544'],[300,350,'#7a4526'],[320,398,'#ffd23c'],[200,450,B],[230,165,'#fff2dc'],[300,142,'#fff2dc'],[370,165,'#fff2dc'],[190,215,'#fff2dc'],[410,215,'#fff2dc'],...two(262,200,INK)]); }
{ const ice = bumpy(300,300,148,9,20);
  add('donut','donut','Sweet!',[
    ['Draw a big circle',c(300,300,205)],
    ['A hole in the middle',c(300,300,55)],
    ['Wavy icing around it',ice],
    ['Two eyes and a smile',both(c(262,392,10)),grin(300,400,24,9)],
    ['Sprinkles everywhere!',...Array.from({length:14},(_,i) => { const a = i*.449-.2, r = i%2 ? 122 : 92, t = i*1.9, x = 300+Math.cos(a)*r, y = 300+Math.sin(a)*r; return y>365 && Math.abs(x-300)<75 ? [] : p(`M${(x-Math.cos(t)*10).toFixed(1)} ${(y-Math.sin(t)*10).toFixed(1)} L${(x+Math.cos(t)*10).toFixed(1)} ${(y+Math.sin(t)*10).toFixed(1)}`); })]
  ],[[300,113,'#e0a45c'],[300,225,'#ff8fc6'],...two(262,392,INK)]); }

Group('Fun things');
{ const brim = box(205,82,190,24,10), scarf = box(228,216,144,34,14), head = c(300,155,80), mid = c(300,320,98), low = c(300,478,100);
  add('snowman','snowman','Brrr! Hello!',[
    ['A tall hat',brim,hide(box(245,12,110,90,8),brim)],
    ['A round head under it, and a scarf',scarf,hide(head,brim,scarf)],
    ['A bigger snowball',hide(mid,scarf,head)],
    ['And the biggest one',hide(low,mid),hide(p('M20 545 L580 545'),low)],
    ['Eyes, a carrot nose and a smile',c(272,145,9),c(328,145,9),p('M298 158 L372 172 L300 182 Z'),p('M262 184 Q285 204 312 200')],
    ['Two stick arms',hide(p('M215 300 L95 230 M130 250 L120 205 M130 250 L85 262 M385 300 L505 230 M470 250 L480 205 M470 250 L515 262'),mid)],
    ['Buttons, and falling snow',c(300,300,10),c(300,345,10),c(300,445,11),c(300,490,11),c(80,100,11),c(150,150,8),c(500,90,12),c(440,150,8),c(70,390,9),c(520,380,10)]
  ],[[300,50,INK],[220,94,INK],[245,232,'#e8402f'],[300,120,W],[330,170,'#ff8a1f'],[272,145,INK],[328,145,INK],[250,340,W],[250,500,W],[300,300,INK],[300,345,INK],[300,445,INK],[300,490,INK],...[[80,100],[150,150],[500,90],[440,150],[70,390],[520,380]].map(q => [...q,'#d6effa'])]); }
{ const t1 = p('M300 100 L395 230 L205 230 Z'), t2 = p('M300 150 L435 345 L165 345 Z'), t3 = p('M300 240 L480 475 L120 475 Z'), all = [t1,t2,t3], G = '#3f9e45';
  add('tree','Christmas tree','Merry Christmas!',[
    ['A star at the very top',star(300,62,42)],
    ['A triangle under it',hide(t1,star(300,62,42))],
    ['A bigger one, and an even bigger one',hide(t2,t1),hide(t3,t2)],
    ['The trunk',p('M270 475 L270 550 L330 550 L330 475')],
    ['Round shiny balls',c(300,175,14),c(255,295,16),c(345,285,16),c(200,430,17),c(300,405,18),c(395,430,17)],
    ['Lights on a string',hide(keep(p('M190 190 Q300 235 410 190'),t1),c(300,175,14)),hide(keep(p('M160 305 Q300 375 440 305'),t2),c(255,295,16),c(345,285,16)),hide(keep(p('M110 410 Q300 490 490 410'),t3),c(200,430,17),c(395,430,17))],
    ['A present with a bow',box(440,515,110,62,4),p('M495 515 L495 577 M440 540 L550 540'),p('M495 515 C425 455 415 520 495 515 M495 515 C565 455 575 520 495 515')]
  ],[[300,62,'#ffe03c'],[300,135,G],[300,223,G],[300,270,G],[195,337,G],[405,337,G],[300,370,G],[300,466,G],[300,510,'#8a5530'],[300,175,'#e8402f'],[255,295,'#ffd23c'],[345,285,'#2f7fe8'],[200,430,'#e8402f'],[300,405,'#ff8fc6'],[395,430,'#ffd23c'],[465,528,'#e8402f'],[525,528,'#e8402f'],[465,560,'#e8402f'],[525,560,'#e8402f'],[455,500,'#ffd23c'],[535,500,'#ffd23c']]); }
{ const roof = both(p('M85 235 L155 95 L225 235 Z')), S = '#c3c9d8', R = '#a765d8';
  add('castle','castle','Welcome, brave knight!',[
    ['Two pointy roofs',roof],
    ['A tall tower under each one',both(p('M105 235 L105 545 L205 545 L205 235'))],
    ['A wall between them, with square bumps',p('M205 340 L205 300 L236 300 L236 328 L268 328 L268 300 L332 300 L332 328 L364 328 L364 300 L395 300'),p('M205 545 L250 545 M350 545 L395 545')],
    ['A big round door',p('M250 545 L250 440 Q300 370 350 440 L350 545 Z'),p('M300 405 L300 545')],
    ['Windows in the towers',both(p('M138 330 L138 295 Q155 270 172 295 L172 330 Z')),both(p('M138 430 L138 395 Q155 370 172 395 L172 430 Z'))],
    ['Flags on top',both(p('M155 95 L155 38')),p('M155 40 L205 55 L155 72 M445 40 L495 55 L445 72')],
    ['Bricks in the wall',both(p('M115 270 L135 270 M175 360 L195 360 M118 470 L142 470 M165 500 L190 500 M218 370 L240 370')),p('M285 350 L315 350')]
  ],[...two(155,200,R),...two(120,400,S),[300,345,S],[275,480,'#a8672b'],[325,480,'#a8672b'],...two(155,310,'#ffe03c'),...two(155,410,'#ffe03c'),[172,56,'#e8402f'],[462,56,'#e8402f']]); }
{ const roof = p('M85 300 L300 115 L515 300 Z');
  add('house','house','Home sweet home!',[
    ['A big triangle roof',roof],
    ['Square walls under it',p('M130 300 L130 530 L470 530 L470 300')],
    ['A door with a knob',p('M255 530 L255 390 L345 390 L345 530'),c(328,462,6)],
    ['Two windows',both(box(160,350,66,66,4)),both(p('M193 350 L193 416 M160 383 L226 383'))],
    ['A chimney with smoke',hide(p('M390 240 L390 130 L440 130 L440 270'),roof),cloud(430,85,30)],
    ['A round window up high',c(300,230,30),p('M300 200 L300 260 M270 230 L330 230')],
    ['Sun, grass and a flower',c(95,95,40),p('M20 530 L130 530 M470 530 L580 530'),p('M530 530 L530 492'),c(530,460,9),bumpy(530,460,21,5,10)]
  ],[[300,170,'#e8553f'],[150,480,'#ffe9b8'],[290,470,'#2f7fe8'],[328,462,'#ffe03c'],...[[176,366],[210,366],[176,400],[210,400],[390,366],[424,366],[390,400],[424,400],[288,218],[312,218],[288,242],[312,242]].map(q => [...q,'#bfeaf8']),[415,160,'#b8713a'],[430,85,'#e9edf2'],[95,95,'#ffe03c'],[530,460,'#ffe03c'],[530,444,'#ff6fae']]); }
}

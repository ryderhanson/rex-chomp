/* More animals on land and under the sea. lines.js explains how they are written. */
{
const {p,e,c,box,both,pair,star,hide,keep,on,tube,band,bumpy,spiky,grin,cat3,cloud,wheel,legs,Group,add,two} = Lines, INK = '#2b1a2e', W = '#ffffff';
const BUB = '#c9effa', bubbles = l => l.map(([x,y]) => [x,y,BUB]);
Group('Animals');
{ const snout = e(430,292,62,37), head = e(430,215,70,92), body = e(240,350,165,105);
  add('cow','cow','Moooo!',[
    ['A wide snout and a tall head',snout,hide(head,snout)],
    ['Two eyes, two nose holes and a smile',pair(c(404,205,9),430),pair(e(408,286,7,9),430),grin(430,304,18,6)],
    ['Two ears and two horns',hide(pair(p('M372 195 C335 160 310 175 312 200 C330 222 352 222 366 215'),430),head),hide(pair(p('M392 150 C368 130 368 98 384 84 C392 112 408 126 418 134'),430),head)],
    ['A big body',hide(body,head,snout)],
    ['Four legs... we see two',hide(legs([125,300],54,400,530),body,head,snout),p('M125 508 L179 508 M300 508 L354 508')],
    ['A swishy tail',hide(p('M90 310 Q35 330 42 420'),body),e(42,438,11,18)],
    ['Big spots',e(160,320,42,32),e(260,385,46,30),e(292,292,38,24)]
  ],[[430,150,W],[430,275,'#ffb9c9'],...[404,456].map(x => [x,205,INK]),...[408,452].map(x => [x,286,INK]),[335,195,'#ffb9c9'],[525,195,'#ffb9c9'],[385,110,'#ffe0a8'],[475,110,'#ffe0a8'],[200,430,W],[152,480,W],[327,480,W],[152,520,INK],[327,520,INK],[42,438,INK],[160,320,INK],[260,385,INK],[292,292,INK]]); }
{ const face = e(430,275,52,68), wool = bumpy(265,310,150,13,24,.78);
  add('sheep','sheep','Baaaa!',[
    ['Draw a long face',face],
    ['Two eyes and a smile',pair(c(412,262,8),430),p('M424 296 L436 296 L430 304 Z'),grin(430,310,15,6)],
    ['Two floppy ears',hide(pair(p('M385 235 C350 225 335 250 340 272 C360 275 375 265 380 258'),430),face)],
    ['A fluffy, bumpy body',hide(wool,face,p('M385 235 C350 225 335 250 340 272 C360 275 375 265 380 258 Z'))],
    ['Thin legs',hide(legs([170,315],32,400,540),wool)],
    ['Curly wool, and grass to munch',p('M180 280 C180 255 220 255 215 282 C210 300 190 295 195 282 M260 340 C260 315 300 315 295 342 C290 360 270 355 275 342 M170 370 C170 345 210 345 205 372 C200 390 180 385 185 372'),p('M30 541 L570 541')]
  ],[[430,235,'#5b5266'],[412,262,W],[448,262,W],[352,252,'#5b5266'],[508,252,'#5b5266'],[260,250,'#fdf8ee'],[186,500,'#5b5266'],[331,500,'#5b5266']]); }
{ const head = e(432,190,84,46), body = e(270,372,145,82), ear = p('M372 172 L360 105 L404 150 Z'), M = '#5a3420', H = '#b8743c';
  add('horse','horse','Neigh! Clip clop!',[
    ['Draw a long head',head],
    ['A pointy ear and a round body',hide(ear,head),body],
    ['A strong neck',hide(p('M420 225 C405 280 402 310 396 345 M368 165 C325 195 290 230 258 300'),head,ear,body)],
    ['A wavy mane',hide(p('M382 150 C342 105 298 138 312 172 C268 170 254 205 282 230 C242 234 232 272 262 300'),head,ear,body)],
    ['Four legs with hooves',hide(legs([145,198,310,364],36,415,555),body),p('M145 528 L181 528 M198 528 L234 528 M310 528 L346 528 M364 528 L400 528')],
    ['A long tail',hide(p('M140 345 C60 290 20 380 55 485 C95 465 110 425 145 405'),body)],
    ['An eye, a nose hole and a smile',c(425,178,9),c(496,182,5),p('M503 208 Q484 222 462 212')]
  ],[[460,170,H],[374,140,H],[250,380,H],[350,250,H],[305,190,M],...[163,216,328,382].flatMap(x => [[x,490,H],[x,542,M]]),[80,400,M],[425,178,INK],[496,182,INK]]); }
{ const head = c(385,205,85), body = e(255,360,190,108), Y = '#ffe03c';
  add('duck','duck','Quack quack!',[
    ['Draw a round head',head],
    ['A big body, like a boat',hide(body,head)],
    ['A flat beak',hide(p('M455 180 C500 165 545 180 550 205 C540 230 500 238 460 232'),head),hide(p('M462 206 L549 204'),head)],
    ['An eye and a pointy tail',c(410,185,12),hide(p('M90 310 L32 245 L150 272'),body)],
    ['A wing',p('M150 330 C140 420 250 440 335 380 C290 378 300 350 270 330 C230 312 180 312 150 330 Z')],
    ['Water with little waves',hide(p('M20 440 Q50 415 80 440 Q110 465 140 440 Q170 415 200 440 Q230 465 260 440 Q290 415 320 440 Q350 465 380 440 Q410 415 440 440 Q470 465 500 440 Q530 415 580 440'),body),p('M60 510 Q90 485 120 510 Q150 535 180 510 M330 515 Q360 490 390 515 Q420 540 450 515')]
  ],[[370,160,Y],[120,370,Y],[510,192,'#ff8a1f'],[510,220,'#ff8a1f'],[410,185,INK],[70,270,Y],[200,360,'#ffc61f']]); }
{ const head = c(300,195,110), snout = e(300,238,52,38), foot = both(e(222,535,54,27)), body = e(300,415,118,125), B = '#a06a3c', T = '#e8c79a';
  add('bear','bear','Grrr! Hug?',[
    ['Draw a big round head',head],
    ['Two round ears',hide(both(c(205,108,38)),head),hide(both(c(203,106,18)),head)],
    ['A snout with a nose and a smile',snout,e(300,220,17,11),p('M300 231 L300 242'),cat3(242,24)],
    ['Two eyes',both(c(258,180,11))],
    ['Two feet and a big body',foot,hide(body,head,foot)],
    ['A round tummy',hide(e(300,425,68,78),foot)],
    ['Two arms',hide(both(tube(p('M215 365 C160 375 130 415 135 455'),24)),body,head)]
  ],[[300,120,B],...two(184,98,B),...two(203,106,T),[300,265,T],[300,220,INK],...two(258,180,INK),...two(215,545,B),[210,420,B],[300,425,T],...two(145,440,B)]); }
{ const head = e(300,215,125,108), foot = both(e(228,520,48,26)), body = e(300,410,100,118), G = '#a9b0bf';
  add('koala','koala','Zzz... hello!',[
    ['Draw a wide head',head],
    ['Two giant fluffy ears',hide(both(bumpy(165,145,58,9,13)),head),hide(both(c(165,147,30)),head)],
    ['A big long nose',e(300,228,27,40)],
    ['Two eyes and a smile',both(c(238,205,12)),grin(300,286,26,8)],
    ['Two feet and a body',foot,hide(body,head,foot)],
    ['A tummy and two arms',hide(e(300,420,54,66),foot),hide(both(tube(p('M225 370 C175 380 150 420 160 455'),20)),body,head)],
    ['A branch to sit on',p('M30 548 L570 548 M30 578 L570 578 M30 548 L30 578 M570 548 L570 578'),p('M520 548 C480 500 500 460 540 450 C560 490 550 530 520 548 Z')]
  ],[[300,140,G],...two(125,120,G),...two(165,147,'#ffc4d6'),[300,228,INK],...two(238,205,INK),...two(220,530,G),[222,420,G],[300,420,W],...two(168,440,G),[100,563,'#8a5530'],[525,500,'#6cc544']]); }
{ const muzzle = e(300,320,150,92), head = e(300,205,102,92), foot = both(e(215,540,52,24)), P = '#a48fb8';
  add('hippo','hippo','Hippo hooray!',[
    ['Draw a huge wide mouth',muzzle],
    ['The top of the head',hide(head,muzzle)],
    ['Two eyes and two nose holes',both(c(258,185,12)),both(e(240,280,13,9))],
    ['Two little ears',hide(both(c(212,122,25)),head)],
    ['A smile with two teeth',grin(300,335,95,30),both(p('M243 358 L245 384 L268 384 L270 364'))],
    ['Two feet and a round body',foot,hide(e(300,440,165,105),muzzle,foot)],
    ['A line for its tummy',p('M222 442 Q300 505 378 442')]
  ],[[300,150,P],[300,310,'#c0aed0'],...two(258,185,INK),...two(240,280,INK),...two(205,112,'#ffb9c9'),...two(257,374,W),...two(200,545,P),[180,460,P],[300,440,'#d6c9e2']]); }
{ const head = e(440,300,98,68), body = e(230,330,165,115), G = '#a3a9b8';
  add('rhino','rhino','Charge!',[
    ['Draw a big oval head',head],
    ['A giant horn and a small one',hide(p('M490 262 L548 130 L530 300'),head),hide(p('M432 250 L450 185 L480 250'),head)],
    ['A round ear',hide(p('M372 270 C335 235 340 195 362 188 C388 200 400 225 404 250'),head)],
    ['A great big body',hide(body,head)],
    ['Strong legs with toes',hide(legs([115,280],64,410,535),body,head),p('M121 535 Q132 505 143 535 M149 535 Q160 505 171 535 M286 535 Q297 505 308 535 M314 535 Q325 505 336 535')],
    ['An eye, a nose hole and a smile',c(440,285,10),c(512,300,6),p('M522 330 Q495 350 465 336')],
    ['A tail, and a fold in its skin',hide(p('M75 290 Q30 320 40 380'),body),e(40,394,8,14),hide(keep(p('M300 200 Q265 330 300 460'),body),head)]
  ],[[430,340,G],[532,210,W],[452,220,W],[368,218,G],[180,330,G],[320,400,G],[147,490,G],[312,490,G],[440,285,INK],[512,300,INK],[40,394,INK],...[132,160,297,325].map(x => [x,530,W])]); }
{ const head = p('M300 110 C385 110 395 190 378 260 C370 320 395 370 380 430 C365 495 235 495 220 430 C205 370 230 320 222 260 C205 190 215 110 300 110 Z'), nose = p('M190 385 Q300 345 410 385');
  add('zebra','zebra','Stripes are cool!',[
    ['Draw a long face',head],
    ['Two tall ears',hide(both(p('M232 150 C185 120 175 70 190 35 C225 55 255 90 268 122')),head)],
    ['A line for the dark nose',keep(nose,head)],
    ['Two eyes, two nose holes and a smile',both(e(258,235,11,15)),both(e(265,415,9,12)),grin(300,440,34,10)],
    ['A spiky mane in between',hide(p('M262 118 L268 55 L286 88 L300 35 L314 88 L332 55 L338 118'),head)],
    ['Stripes on both sides',keep(both(p('M190 170 L262 185 L190 205 M195 262 L268 285 L195 300 M195 322 L262 336 L195 350')),head)],
    ['Stripes on the forehead',p('M285 130 L300 205 L315 130 Z'),p('M288 235 L300 320 L312 235 Z')]
  ],[[300,340,W],[300,220,W],...two(200,80,W),[300,460,'#6b6475'],...two(258,235,INK),...two(265,415,INK),[300,75,INK],[275,100,INK],[325,100,INK],...two(230,187,INK),...two(236,282,INK),...two(236,336,INK),[300,150,INK],[300,250,INK]]); }
{ const head = p('M350 330 C360 270 405 262 430 300 L548 316 Q580 334 552 356 L360 356 Z'), jaw = p('M356 356 L545 356 Q545 396 500 398 L365 398 Z'), body = e(240,370,165,62), G = '#5fae44';
  add('crocodile','crocodile','Snap snap!',[
    ['A long top jaw',head],
    ['A bottom jaw',hide(jaw,head)],
    ['An eye and sharp teeth',c(392,300,11),c(545,332,4),p('M400 356 L412 376 L424 356 L436 376 L448 356 L460 376 L472 356 L484 376 L496 356 L508 376 L520 356')],
    ['A long low body',hide(body,head,jaw)],
    ['A pointy tail',hide(p('M100 335 C60 330 35 290 15 230 C10 330 30 420 120 415'),body)],
    ['Short legs',hide(p('M150 415 L135 485 L195 485 L200 425 M300 425 L295 485 L355 485 L350 395'),body,jaw)],
    ['Bumps all down its back',hide(p('M130 330 L145 285 L170 315 L190 268 L215 308 L238 262 L262 308 L285 268 L308 315 L330 290 L345 340'),body,head)]
  ],[[450,330,G],[440,388,G],[392,300,INK],...[412,436,460,484,508].map(x => [x,364,W]),[230,370,G],[40,350,G],[165,460,G],[325,460,G],[147,308,'#3f7f2c'],[190,295,'#3f7f2c'],[238,290,'#3f7f2c'],[285,292,'#3f7f2c'],[328,310,'#3f7f2c']]); }
{ const face = p('M390 270 C440 270 500 330 545 380 C555 410 520 430 480 430 L380 440 C340 400 340 300 390 270 Z'), sp = spiky(255,335,130,178,16,.88), T = '#f0cfa0';
  add('hedgehog','hedgehog','Careful, I am prickly!',[
    ['A pointy little face',face],
    ['An eye, a nose and a smile',c(455,350,11),hide(c(552,392,15),face),p('M505 408 Q480 422 458 408')],
    ['Spikes all over its back',hide(sp,face)],
    ['Little feet',hide(pair(e(210,486,32,16),290),sp)],
    ['A round ear',c(405,325,20)],
    ['More spikes inside',p('M170 300 L185 270 L200 300 M240 260 L255 230 L270 260 M150 380 L165 350 L180 380 M225 345 L240 315 L255 345 M290 330 L305 300 L320 330 M210 420 L225 390 L240 420 M280 410 L295 380 L310 410')]
  ],[[430,400,T],[455,350,INK],[557,392,INK],[250,300,'#8a5f3c'],[210,497,T],[370,497,T],[405,325,'#ffb9a0']]); }
{ const head = e(300,215,135,108), foot = both(e(245,535,44,22)), body = e(300,425,98,110), way = p('M385 490 C500 500 545 420 505 300'), G = '#9a9cab';
  add('raccoon','raccoon','Any snacks in here?',[
    ['Draw a wide head',head],
    ['Two pointy ears',hide(both(p('M188 160 L172 70 L262 122')),head)],
    ['A mask around the eyes',both(p('M285 215 C270 175 195 175 170 235 C200 270 265 265 285 215 Z')),both(c(240,215,12))],
    ['A nose and a smile',e(300,258,18,12),p('M300 270 L300 280'),cat3(280,34)],
    ['Two feet and a body',foot,hide(body,head,foot)],
    ['A big fluffy tail',hide(tube(way,34,26),body,foot)],
    ['Stripes on the tail',hide(band(way,.4,31),body),band(way,.55,30),band(way,.7,29),band(way,.85,28)]
  ],[[300,150,G],...two(195,115,G),...two(200,225,INK),...two(240,215,W),[300,258,INK],...two(240,540,INK),[300,430,G],[...on(way,.3),G],[...on(way,.48),INK],[...on(way,.62),G],[...on(way,.78),INK],[...on(way,.95),G]]); }
{ const nut = e(140,385,30,34), cap = p('M104 372 Q140 330 176 372 Z'), head = c(230,195,85), body = e(285,392,92,132), R = '#c8703a';
  add('squirrel','squirrel','Mine! All mine!',[
    ['Draw a round head',head],
    ['A pointy ear, an eye, a nose and a smile',hide(p('M215 118 L235 40 L275 125'),head),c(195,180,12),hide(c(146,205,12),p('M170 100 L300 100 L300 300 L170 300 L145 195 Z')),p('M160 228 Q180 246 205 232')],
    ['An egg-shaped body',hide(body,head)],
    ['An acorn',cap,hide(nut,cap),p('M140 350 L140 335')],
    ['An arm to hold it',hide(tube(p('M250 360 C220 385 190 392 160 392'),16),cap,nut)],
    ['A huge curly tail',hide(p('M345 500 C540 540 580 330 515 200 C480 120 365 125 370 200 C375 250 435 240 440 300 C445 360 400 380 365 380'),body)],
    ['A foot, and a tummy',hide(e(235,535,68,20),body),p('M300 380 C340 420 330 480 295 505')]
  ],[[250,170,R],[240,90,R],[195,180,INK],[140,205,INK],[330,350,R],[250,450,R],[140,360,'#7a4a26'],[140,400,'#d99a54'],[213,378,R],[185,390,R],[480,330,'#e08a4c'],[220,543,R]]); }
{ const body = e(300,310,72,92), wing = p('M245 270 C190 180 110 165 28 195 Q62 240 48 305 Q95 275 128 335 Q165 305 188 365 Q218 340 250 365 Z'), P = '#6b5a8e';
  add('bat','bat','Flap flap! Good night!',[
    ['Draw an egg shape',body],
    ['Two tall ears',hide(both(p('M242 255 L238 165 L292 222')),body)],
    ['Two big wings with pointy ends',hide(both(wing),body)],
    ['Two eyes',both(c(273,280,15)),both(c(276,282,6))],
    ['A smile with two fangs',grin(300,315,30,12),both(p('M280 322 L286 340 L294 326'))],
    ['Little feet',hide(both(p('M275 390 L275 425 M262 432 L275 418 L288 432')),body)],
    ['The moon and a star',p('M500 60 C450 70 440 140 490 160 C525 172 560 150 565 120 C520 135 490 100 500 60 Z'),star(90,90,30)]
  ],[[300,370,P],...two(250,220,P),...two(140,250,'#8f7fbe'),...two(264,276,W),...two(276,282,INK),...two(287,328,W),[475,120,'#ffe03c'],[90,90,'#ffe03c']]); }
{ const body = p('M110 390 C100 320 130 300 152 295 C160 185 235 185 250 285 C268 185 345 185 358 295 C400 310 410 380 385 425 C300 460 170 460 110 390 Z'), head = e(500,165,66,38), way = p('M375 370 C470 395 455 290 460 180'), T = '#dca765';
  add('camel','camel','Two humps!',[
    ['Draw a body with two bumps on top',body],
    ['A head, up high',head],
    ['A bendy neck',hide(tube(way,32,24),body,head)],
    ['Long thin legs',hide(legs([130,185,300,352],30,390,555),body)],
    ['An ear and a tail',hide(p('M455 140 L440 95 L480 130'),head),hide(p('M115 340 Q65 370 75 430'),body),e(75,444,9,15)],
    ['An eye and a smile',c(495,152,9),c(550,155,4),p('M555 180 Q530 195 508 182')]
  ],[[250,370,T],[510,185,T],[445,330,T],...[145,200,315,367].map(x => [x,510,T]),[456,118,T],[75,444,'#8a5a2c'],[495,152,INK]]); }
{ const head = p('M300 220 C385 220 400 300 375 370 C360 430 340 455 300 455 C260 455 240 430 225 370 C200 300 215 220 300 220 Z'), B = '#b07a48';
  add('reindeer','reindeer','Jingle jingle!',[
    ['Draw a long face',head],
    ['A big shiny red nose',c(300,390,34)],
    ['Two eyes and a smile',both(e(258,300,11,15)),grin(300,428,24,6)],
    ['Two ears',hide(both(p('M222 290 C170 290 130 260 115 225 C160 215 205 230 232 252')),head)],
    ['Tall antlers',hide(both(tube(p('M262 230 C250 170 200 150 185 50'),11,8)),head)],
    ['Branches on the antlers',hide(both(tube(p('M212 140 C180 145 150 130 140 100'),9,7)),both(tube(p('M262 230 C250 170 200 150 185 50'),11,8))),hide(both(tube(p('M238 172 C262 150 268 120 262 95'),9,7)),both(tube(p('M262 230 C250 170 200 150 185 50'),11,8)))],
    ['A collar with a bell',hide(p('M215 430 Q300 470 385 430 L395 475 Q300 518 205 475 Z'),head),hide(c(300,517,26),p('M215 430 Q300 470 385 430 L395 475 Q300 518 205 475 Z'))]
  ],[[300,250,B],[300,390,'#e8402f'],...two(258,300,INK),...two(170,250,'#d9a676'),...two(...on(p('M262 230 C250 170 200 150 185 50'),.8),'#8a5a34'),...two(148,122,'#8a5a34'),...two(265,115,'#8a5a34'),[250,475,'#3f9e45'],[300,530,'#ffd23c']]); }
{ const head = c(290,150,82), body = e(310,310,98,145), perch = box(80,440,440,24,12), R = '#e8402f';
  add('parrot','parrot','Polly wants a cracker!',[
    ['Draw a round head',head],
    ['A curved beak',hide(p('M222 105 C160 100 130 155 155 215 C175 195 200 190 220 190'),head)],
    ['An eye with a ring',c(265,135,26),c(262,137,11)],
    ['A perch, and an egg-shaped body',perch,hide(body,head,perch)],
    ['A long tail under the perch',hide(p('M260 440 L245 565 L285 545 L310 580 L335 545 L375 565 L360 440'),perch,body)],
    ['A wing with stripes',p('M330 235 C430 260 430 370 350 425 C300 380 290 290 330 235 Z'),keep(p('M280 310 Q360 340 440 310 M280 360 Q360 390 440 360'),p('M330 235 C430 260 430 370 350 425 C300 380 290 290 330 235 Z'))],
    ['Feet that hold on tight',p('M265 446 L265 460 M280 446 L280 460 M335 446 L335 460 M350 446 L350 460')]
  ],[[320,100,R],[175,140,'#ffd23c'],[280,120,W],[262,137,INK],[240,340,R],...[120,272,307,343,440].map(x => [x,452,'#a8672b']),[310,520,'#2f7fe8'],[350,280,'#ffe03c'],[350,350,'#6cc544'],[350,400,'#2f7fe8']]); }
{ const head = c(205,105,40), body = e(335,300,125,75), way = p('M235 310 C130 280 130 215 190 200 C255 180 265 145 225 110'), P = '#ff8fb5', beak = p('M175 80 C125 85 105 125 118 165 C145 155 165 140 180 135');
  add('flamingo','flamingo','I can stand on one leg!',[
    ['Draw a small round head',head],
    ['A curved beak with a dark tip',hide(beak,head),keep(p('M90 125 L172 142'),p('M175 80 C125 85 105 125 118 165 C145 155 165 140 180 135 Z'))],
    ['An oval body',body],
    ['A neck like the letter S',hide(tube(way,16,15),body,head)],
    ['Tail feathers and a wing',hide(p('M440 260 L520 235 L495 275 L545 285 L450 325'),body),p('M280 290 C300 350 390 350 430 290 C380 300 330 270 280 290 Z')],
    ['One straight leg, one bent leg',hide(p('M320 370 L320 545 M320 545 L275 552 M320 545 L355 552 M370 370 L420 440 L330 470'),body)],
    ['An eye, and some water',c(200,95,7),p('M170 555 Q200 540 230 555 M390 555 Q420 540 450 555 M230 580 Q260 565 290 580 Q320 565 350 580')]
  ],[[215,125,P],[145,105,'#ffe3ec'],[125,150,INK],[330,250,P],[...on(way,.4),P],[500,260,'#ff6f9f'],[350,315,'#ff6f9f'],[200,95,INK]]); }
{ const head = c(300,275,48), body = p('M262 300 C210 360 205 530 300 545 C395 530 390 360 338 300 Z'), fan = bumpy(300,300,205,15,26), dots = [-78,-52,-26,0,26,52,78].map(a => [300+Math.sin(a*Math.PI/180)*172,300-Math.cos(a*Math.PI/180)*172].map(Math.round));
  add('peacock','peacock','Look at my feathers!',[
    ['Draw a round head',head],
    ['A body like a pear',hide(body,head)],
    ['A giant fan of feathers',hide(fan,head,body)],
    ['Big dots on the feathers',...dots.map(q => c(...q,26))],
    ['Little dots inside them',...dots.map(q => c(...q,11))],
    ['Two eyes and a beak',both(c(282,268,6)),p('M290 282 L310 282 L300 298 Z')],
    ['Three feathers on its head, and lines on the fan',p('M300 227 L300 190 M288 229 L272 196 M312 229 L328 196'),both(p('M215 330 L150 350 M225 270 L185 240'))]
  ],[[300,245,'#2f7fe8'],[300,430,'#2f7fe8'],[300,95,'#3fae6a'],...dots.map(q => [q[0]+18,q[1],'#ffe03c']),...dots.map(q => [...q,'#2456c9']),...two(282,268,W),[300,288,'#ff9a2e']]); }
{ const body = c(300,330,115), P = '#7a5cc0';
  add('spider','spider','I spin webs!',[
    ['Draw a big round body',body],
    ['Two big eyes and two small ones',both(c(265,300,24)),both(c(269,304,10)),both(c(262,252,9))],
    ['A smile with two fangs',grin(300,360,42,18),both(p('M276 372 L282 392 L293 377'))],
    ['Four legs on one side',hide(p('M200 290 L120 210 L60 260 M190 325 L95 290 L40 360 M195 365 L105 385 L70 470 M215 400 L150 455 L145 540'),body)],
    ['Four legs on the other side',hide(p('M400 290 L480 210 L540 260 M410 325 L505 290 L560 360 M405 365 L495 385 L530 470 M385 400 L450 455 L455 540'),body)],
    ['A thread to hang from',p('M300 12 L300 215')],
    ['A little web in the corner',p('M15 15 L130 130 M15 15 L160 40 M15 15 L40 160 M65 24 Q60 60 24 66 M112 32 Q100 100 32 114')]
  ],[[300,240,P],...two(250,292,W),...two(269,304,INK),...two(262,252,W),...two(284,380,W)]); }
{ const head = e(435,285,78,66), mid = c(315,320,52), back = e(165,315,110,75), R = '#c8502f';
  add('ant','ant','I am very strong!',[
    ['Draw a round head',head],
    ['A small ball in the middle',hide(mid,head)],
    ['A big oval at the back',hide(back,mid)],
    ['An eye and a smile',c(455,268,12),p('M445 315 Q470 330 492 308')],
    ['Two bendy feelers',hide(p('M415 225 L395 150 L350 130 M455 222 L470 145 L520 125'),head)],
    ['Six bendy legs',hide(p('M290 365 L245 440 L215 530 M315 372 L315 440 L305 530 M345 362 L390 435 L400 530'),mid),p('M215 530 L190 530 M305 530 L280 530 M400 530 L425 530')],
    ['Stripes on its back',keep(p('M130 220 Q110 315 130 410 M190 220 Q170 315 190 410'),back)]
  ],[[420,300,R],[315,320,'#a83e22'],[90,315,R],[150,315,'#e8805a'],[230,315,R],[455,268,INK]]); }
{ const head = c(300,125,42), thorax = e(300,215,38,60), way = p('M300 255 L300 550'), w1 = p('M278 200 C190 110 60 105 35 160 C40 215 180 235 272 222 Z'), w2 = p('M272 232 C180 240 80 290 85 345 C120 380 230 320 282 262 Z');
  add('dragonfly','dragonfly','Zip! Zoom!',[
    ['Draw a round head',head],
    ['Two giant eyes on the sides',hide(both(c(260,108,24)),head)],
    ['A small oval body',hide(thorax,head)],
    ['A very long tail',hide(tube(way,17,9),thorax)],
    ['Two long wings on top',hide(both(w1),thorax,head)],
    ['Two more wings below',hide(both(w2),thorax,both(w1),tube(way,17,9))],
    ['Stripes on the tail and a smile',...[.25,.4,.55,.7,.85].map(t => band(way,t,17-8*t)),grin(300,135,16,8)]
  ],[[300,105,'#39b8c8'],...two(250,105,'#e8402f'),[300,200,'#39b8c8'],...[.17,.47,.78].map(t => [...on(way,t),'#39b8c8']),...[.32,.62,.93].map(t => [...on(way,t),'#8be0d8']),...two(130,170,'#dff5ff'),...two(150,310,'#dff5ff')]); }
{ const head = e(435,285,82,60), body = e(265,320,135,82), way = p('M150 345 C70 370 40 480 115 520 C185 545 215 465 160 445'), log = box(215,425,365,30,15), G = '#5fc06a';
  add('chameleon','chameleon','Now you see me...',[
    ['Draw an oval head',head],
    ['A pointy crest on top',hide(p('M375 245 L395 165 L470 232'),head)],
    ['A giant round eye and a smile',c(440,270,26),c(445,270,9),p('M508 305 Q480 325 445 316')],
    ['An arched body',hide(body,head)],
    ['Legs, and a branch to walk on',log,hide(legs([245,330],30,380,440),body,log)],
    ['A curly tail',hide(tube(way,20,9),body,log)],
    ['Stripes in any color you like',keep(p('M190 230 Q170 320 190 410 M250 225 Q230 320 250 415 M310 225 Q290 320 310 415'),body)]
  ],[[400,310,G],[405,215,'#ffc02e'],[425,255,'#ffe98a'],[445,270,INK],[150,320,G],[205,320,'#ff8a3c'],[270,320,G],[340,350,'#ff8a3c'],[260,415,G],[345,415,G],[...on(way,.3),G],[500,440,'#8a5530']]); }
{ const ear = p('M432 160 C390 160 375 230 395 275 C425 285 440 230 455 185 Z'), head = e(478,205,62,55), snout = e(545,232,34,25), body = box(95,265,370,100,48), B = '#b86f3c';
  add('sausagedog','sausage dog','Long dog! Woof!',[
    ['Draw a floppy ear',ear],
    ['A head and a snout',hide(head,ear),hide(snout,head)],
    ['A nose, an eye and a smile',c(570,222,10),c(495,192,10),p('M556 246 Q530 262 508 246')],
    ['A very, very long body',hide(body,ear,head)],
    ['Four tiny legs',hide(legs([125,180,355,410],34,350,420),body)],
    ['A waggy tail',hide(tube(p('M110 300 C70 290 45 250 50 210'),12,7),body)],
    ['A stripy sweater',keep(p('M175 250 L175 380 M225 250 L225 380 M275 250 L275 380 M325 250 L325 380'),body)]
  ],[[415,220,'#7a4526'],[470,230,B],[550,215,B],[570,222,INK],[495,192,INK],[130,320,B],[200,315,'#e8402f'],[250,315,'#ffe03c'],[300,315,'#e8402f'],[370,330,B],[142,400,B],[197,400,B],[372,400,B],[427,400,B],[52,230,B]]); }
{ const body = p('M55 300 C110 330 250 320 330 320 C410 300 455 340 440 395 C410 480 130 485 80 390 C65 360 55 330 55 300 Z'), way = p('M400 340 C490 290 390 220 400 150 C408 95 465 90 480 130');
  add('swan','swan','I am so fancy!',[
    ['Draw a body like a boat',body],
    ['A long curvy neck',hide(tube(way,21,24),body)],
    ['A beak and an eye',hide(p('M495 108 L560 142 L498 152'),tube(way,21,24)),c(482,122,7)],
    ['A tiny crown',hide(p('M428 100 L418 50 L442 72 L458 38 L472 72 L498 55 L490 105'),tube(way,21,24))],
    ['A big folded wing',p('M125 350 C190 330 280 340 350 370 C330 440 200 450 125 350 Z'),p('M190 385 Q240 400 300 385')],
    ['Water and ripples',hide(p('M20 445 L580 445'),body),p('M90 500 Q130 485 170 500 M250 515 Q300 500 350 515 M430 500 Q470 485 510 500')]
  ],[[90,350,W],[400,390,W],[...on(way,.5),W],[525,135,'#ff8a1f'],[482,122,INK],[458,80,'#ffe03c'],[230,365,'#eef3fb'],[250,415,'#eef3fb']]); }
{ const head = c(440,215,75), way = p('M70 500 C110 380 190 370 230 440 C275 530 350 500 365 400 C375 340 395 290 430 250'), hat = p('M385 130 L400 48 L490 48 L500 130 Z');
  add('worm','worm','Wiggle wiggle!',[
    ['Draw a round head',head],
    ['A long wiggly body',hide(tube(way,34),head)],
    ['Two eyes and a big smile',c(412,200,12),c(468,200,12),grin(440,232,34,16)],
    ['Lines all along its body',...[.12,.27,.42,.57,.72].map(t => band(way,t,34))],
    ['A fancy hat',hide(p('M360 142 L520 142 L520 122 L360 122 Z'),head),hide(hat,p('M360 142 L520 142 L520 122 L360 122 Z'),head),p('M389 100 L496 100')],
    ['Some dirt and a mushroom',p('M20 545 L580 545'),p('M500 545 L500 490 L530 490 L530 545'),p('M460 490 C465 430 565 430 570 490 Z')]
  ],[[440,265,'#ff9fb0'],[412,200,INK],[468,200,INK],...[.05,.2,.35,.5,.65,.82].map((t,i) => [...on(way,t),i%2 ? '#ffc4cf' : '#ff9fb0']),[375,131,INK],[440,75,INK],[440,111,'#e8402f'],[515,520,'#fff2dc'],[515,465,'#e8402f']]); }

Group('Under the sea');
{ const body = p('M85 415 C95 240 290 140 440 225 C470 242 485 262 545 268 Q562 282 545 296 C495 304 475 308 440 322 C330 355 200 340 118 425 Z'), B = '#5fa8dc';
  add('dolphin','dolphin','Eee eee! Splash!',[
    ['Draw a curved body with a long nose',body],
    ['A tail like a heart',hide(p('M105 405 C55 395 25 425 22 470 C60 475 85 465 98 448 C95 485 110 510 145 522 C160 475 150 435 112 405'),body)],
    ['A fin on top and one below',hide(p('M235 205 C240 140 275 105 310 95 C305 140 325 170 355 200'),body),hide(p('M330 320 C320 380 280 410 245 418 C245 380 250 350 268 325'),body)],
    ['An eye and a smile',c(430,255,10),p('M530 284 Q490 292 455 280')],
    ['A white tummy',keep(p('M110 440 C190 265 330 300 455 335'),body)],
    ['A ball to play with',c(530,130,45),keep(p('M485 105 Q530 130 575 105 M485 155 Q530 130 575 155'),c(530,130,45))],
    ['Splashy water',p('M30 560 Q60 535 90 560 Q120 585 150 560 Q180 535 210 560 Q240 585 270 560 Q300 535 330 560 Q360 585 390 560 Q420 535 450 560 Q480 585 510 560 Q540 535 570 560')]
  ],[[300,230,B],[60,440,B],[290,150,B],[280,380,B],[430,255,INK],[300,332,'#e8f4fc'],[530,95,'#e8402f'],[495,130,W],[530,165,'#e8402f']]); }
{ const head = c(285,135,62), way = p('M310 160 C410 250 375 340 320 400 C275 450 285 535 345 530 C395 520 385 460 345 470'), Y = '#ffb52e', bodyT = tube(way,62,9);
  add('seahorse','seahorse','Giddy up!',[
    ['Draw a round head',head],
    ['A long nose like a trumpet',hide(p('M235 120 L160 130 L150 115 L150 175 L160 160 L236 162'),head)],
    ['A body that curls at the end',hide(bodyT,head)],
    ['Spikes on its head',hide(p('M240 92 L225 45 L268 78 L285 25 L305 78 L345 45 L332 95'),head)],
    ['A wavy fin on its back',hide(p('M400 240 C450 220 490 250 470 280 C500 300 490 335 460 335 C465 360 430 370 390 350'),bodyT)],
    ['An eye and a smile',c(275,122,12),p('M245 150 Q255 172 278 170')],
    ['Lines across its tummy, and bubbles',...[.17,.27,.37,.47,.57].map((t,i) => band(way,t,62-53*t)),c(90,120,15),c(60,75,10),c(110,60,18)]
  ],[[310,110,Y],[190,145,Y],...[.12,.22,.32,.42,.52,.7].map((t,i) => [...on(way,t),i%2 ? '#ffd98a' : Y]),[285,60,'#ff7f5c'],[245,70,'#ff7f5c'],[327,70,'#ff7f5c'],[445,290,'#ff7f5c'],[275,122,INK],...bubbles([[90,120],[60,75],[110,60]])]); }
{ const ball = c(330,68,52), way = p('M330 215 C335 340 300 450 135 485'), body = tube(way,88,24), G = '#8d98ab';
  add('seal','seal','Ork ork ork!',[
    ['Draw a beach ball',ball,keep(p('M330 10 Q290 68 330 126 M330 10 Q370 68 330 126'),ball)],
    ['A smooth body under it, getting thinner',hide(body,ball)],
    ['Two eyes',c(298,195,12),c(362,195,12)],
    ['A nose, a smile and whiskers',e(330,225,17,11),p('M330 236 Q318 256 300 246 M330 236 Q342 256 360 246'),p('M290 235 L225 225 M290 248 L228 258 M370 235 L435 225 M370 248 L432 258')],
    ['Tail flippers',hide(p('M130 465 C90 420 50 420 30 440 C50 465 60 475 80 485 C55 500 45 520 45 545 C85 550 120 530 140 505'),body)],
    ['Two front flippers',hide(p('M380 315 C470 360 500 430 490 470 C450 470 390 440 340 400'),body),p('M280 350 C240 390 220 440 235 480 C275 475 310 430 320 385 Z')],
    ['An ice floor',p('M20 552 L580 552'),p('M100 575 L160 575 M380 575 L450 575')]
  ],[[300,68,'#e8402f'],[330,68,'#ffe03c'],[360,68,'#2f7fe8'],[330,300,G],[298,195,INK],[362,195,INK],[330,225,INK],[80,450,G],[85,520,G],[450,420,G],[270,430,'#76829a']]); }
{ const body = p('M300 105 Q410 130 550 285 Q425 335 300 440 Q175 335 50 285 Q190 130 300 105 Z'), way = p('M300 425 C290 490 350 510 400 575'), P = '#8f9fe0';
  add('stingray','stingray','Glide, glide, glide!',[
    ['Draw a big kite shape with curvy sides',body],
    ['A long thin tail',hide(tube(way,11,4),body)],
    ['Two eyes',both(c(262,185,20)),both(c(265,187,8))],
    ['A sweet smile',grin(300,235,38,14)],
    ['Spots on its back',both(c(200,260,15)),both(c(140,285,10)),both(c(245,320,13)),c(300,360,12),c(300,300,10)],
    ['Bubbles',c(80,140,17),c(50,95,11),c(100,70,14),c(530,160,16),c(555,115,10)]
  ],[[300,150,P],[...on(way,.4),P],...two(250,178,W),...two(265,187,INK),...two(200,260,'#c9d2ff'),...two(140,285,'#c9d2ff'),...two(245,320,'#c9d2ff'),[300,360,'#c9d2ff'],[300,300,'#c9d2ff'],...bubbles([[80,140],[50,95],[100,70],[530,160],[555,115]])]); }
{ const body = p('M300 30 C385 100 400 220 388 330 Q300 372 212 330 C200 220 215 100 300 30 Z'), ways = [p('M245 330 C200 400 260 450 215 530'),p('M282 340 C255 410 300 460 275 550')], long = p('M222 320 C130 360 170 440 100 480'), P = '#ff7fa0';
  add('squid','squid','Ten arms! High ten!',[
    ['Draw a tall pointy head',body],
    ['Two fins near the top',hide(both(p('M248 85 C170 100 120 150 110 205 C160 215 200 205 215 195')),body)],
    ['Two giant eyes and a smile',both(c(252,235,30)),both(c(257,238,13)),grin(300,290,28,12)],
    ['Four wiggly arms',hide(both(tube(ways[0],13,7)),body),hide(both(tube(ways[1],13,7)),body)],
    ['Two extra long arms',hide(both(tube(long,11)),body,both(tube(ways[0],13,7))),hide(both(e(88,492,34,22)),both(tube(long,11)))],
    ['Spots and bubbles',c(300,95,12),both(c(265,140,10)),c(300,170,9),c(480,90,16),c(520,50,11)]
  ],[[300,60,P],...two(170,170,'#ff9fb8'),...two(240,220,W),...two(257,238,INK),...ways.flatMap(w => two(...on(w,.6),P)),...two(...on(long,.5),P),...two(75,498,'#ff9fb8'),[300,95,W],...two(265,140,W),[300,170,W],...bubbles([[480,90],[520,50]])]); }
{ const body = p('M75 370 C65 195 340 185 415 310 C438 348 475 342 488 282 L532 292 C542 405 450 500 295 500 C150 500 80 460 75 370 Z'), horn = p('M112 270 L25 60 L175 232 Z'), B = '#9fb6d6';
  add('narwhal','narwhal','Unicorn of the sea!',[
    ['Draw a big round body with a tail',body],
    ['A tail fin like two leaves',hide(p('M510 305 C445 285 425 230 445 200 C485 202 508 230 512 258 C518 228 548 200 582 206 C590 255 562 292 510 305 Z'),body)],
    ['A long magic horn',hide(horn,body)],
    ['Stripes on the horn',keep(p('M30 130 L90 110 M50 180 L120 155 M72 226 L160 194'),horn)],
    ['An eye and a smile',c(180,345,12),p('M108 395 Q145 420 185 395')],
    ['A flipper and a tummy line',p('M255 392 C260 360 310 360 320 392 C325 420 295 432 282 428 C265 424 256 410 255 392 Z'),keep(p('M70 425 C170 465 350 462 540 350'),body)],
    ['Spots',c(250,265,13),c(305,255,10),c(345,290,14),c(290,305,9)]
  ],[[230,320,B],[515,250,B],[52,113,'#fff2c9'],[70,148,'#ffd98a'],[95,185,'#fff2c9'],[125,225,'#ffd98a'],[180,345,INK],[270,475,'#eef6ff'],[288,395,'#7d97bd'],[250,265,'#7d97bd'],[305,255,'#7d97bd'],[345,290,'#7d97bd'],[290,305,'#7d97bd']]); }
{ const body = e(330,330,165,140), mouth = p('M185 325 Q245 350 320 325 Q318 435 235 432 Q190 410 185 325 Z'), P = '#4a5a9e';
  add('angler','angler fish','I brought my own lamp!',[
    ['Draw a big round fish',body],
    ['A giant mouth',mouth],
    ['Lots of pointy teeth',p('M198 330 L208 356 L222 337 L236 366 L252 341 L266 366 L282 337 L296 356 L308 328')],
    ['A grumpy eye',c(280,265,32),c(272,270,13),p('M240 225 L312 238')],
    ['A lamp on a stick, shining bright',hide(p('M320 195 C310 80 190 50 130 110'),body),c(118,128,24),p('M85 100 L62 82 M78 135 L48 140 M95 165 L75 188 M135 168 L140 195')],
    ['A tail and fins',hide(p('M485 300 L570 230 Q545 330 570 430 L485 360'),body),hide(p('M400 210 Q440 140 490 160 Q480 220 455 240'),body),p('M385 350 Q440 330 450 380 Q415 410 385 350 Z')]
  ],[[370,240,P],[250,410,'#c23350'],[208,340,W],[236,346,W],[266,346,W],[295,340,W],[295,250,W],[272,270,INK],[118,128,'#ffe03c'],[530,330,'#7f8fd0'],[460,190,'#7f8fd0'],[425,370,'#7f8fd0']]); }
{ const pearl = c(300,345,54), top = p('M95 292 C65 70 535 70 505 292 Q300 262 95 292 Z'), low = p('M95 398 Q300 428 505 398 C490 540 110 540 95 398 Z');
  add('clam','clam','Look what I found!',[
    ['A round shell on top',top],
    ['A shell on the bottom',low],
    ['A shiny pearl in the middle',hide(pearl,top,low)],
    ['Join the shells at the sides',both(p('M95 292 Q130 345 95 398'))],
    ['Lines on the top shell',p('M300 277 L300 126'),both(p('M240 279 L205 140 M175 283 L125 190'))],
    ['Lines on the bottom shell',p('M300 413 L300 503'),both(p('M235 411 L215 495 M170 406 L140 470'))],
    ['A happy face on the pearl',both(c(282,340,6)),grin(300,355,14,7)]
  ],[[300,345,'#fdf6ff'],...two(270,200,'#ffb3cb'),...two(190,220,'#ffd0de'),...two(120,250,'#ffb3cb'),...two(265,460,'#ffb3cb'),...two(195,450,'#ffd0de'),...two(125,430,'#ffb3cb'),...two(160,345,'#a8556f'),...two(282,340,INK)]); }
{ const shell = e(300,315,125,150), head = c(300,125,52), G = '#8fd06a', S = '#3f9e6a', hex = p('M300 235 L355 275 L355 355 L300 395 L245 355 L245 275 Z');
  add('seaturtle','sea turtle','Surf\'s up!',[
    ['Draw a big egg for the shell',shell],
    ['A round head on top',hide(head,shell)],
    ['Two long front flippers',hide(both(p('M205 210 C120 160 50 230 35 350 C100 325 160 310 185 280')),shell)],
    ['Two short back flippers and a tail',hide(both(p('M205 415 C160 440 135 490 145 540 C195 530 235 500 250 455')),shell),hide(p('M285 455 L300 510 L315 455'),shell)],
    ['A shape in the middle of the shell',hex],
    ['Lines from the shape to the edge',keep(p('M300 235 L300 150 M355 275 L440 230 M355 355 L440 400 M300 395 L300 480 M245 355 L160 400 M245 275 L160 230'),shell)],
    ['Two eyes and a smile',both(c(280,115,8)),grin(300,135,16,7)]
  ],[[300,90,G],...two(100,270,G),...two(170,500,G),[300,485,G],[300,315,'#ffd23c'],...two(265,205,S),...two(205,315,S),...two(265,430,S),...two(280,115,INK)]); }
{ const head = c(300,205,125), cheek = both(c(248,262,51)), tusk = both(p('M228 300 L240 430 L272 306 Z')), B = '#a8785c';
  add('walrus','walrus','Brrr, lovely ice!',[
    ['Two round cheeks, side by side',cheek],
    ['A nose on top of them',hide(e(300,222,24,17),cheek)],
    ['A round head around them',hide(head,cheek)],
    ['Two long tusks',hide(tusk,cheek)],
    ['Two eyes and whisker dots',both(c(255,165,11)),both(c(230,255,4)),both(c(250,272,4)),both(c(262,248,4))],
    ['A great big body',hide(e(300,440,175,115),head,cheek,tusk)],
    ['Two flippers',hide(both(p('M140 420 C80 450 55 510 60 550 C120 555 170 530 185 505')),e(300,440,175,115))]
  ],[...two(225,275,'#d9b098'),[300,218,INK],[300,120,B],...two(245,380,W),...two(255,165,INK),[300,500,B],...two(100,510,'#8f624a'),[200,440,B],[300,320,B]]); }
{ const shell = c(225,250,140), spiral = [Array.from({length:240},(_,i) => { const a = i/239*Math.PI*4.6+1, r = 8+i/239*104; return [225+Math.cos(a)*r,250+Math.sin(a)*r]; })], body = e(400,395,110,68), claw = p('M505 330 C470 285 480 215 535 210 L530 255 L565 232 C590 280 565 330 505 330 Z'), R = '#ff7a4d';
  add('hermitcrab','hermit crab','My house comes too!',[
    ['Draw a big round shell',shell],
    ['A spiral inside it',spiral],
    ['A body peeking out',hide(body,shell)],
    ['Two eyes on sticks',hide(p('M395 335 L390 270 M440 340 L448 275'),body,shell),c(388,252,19),c(450,257,19),c(392,254,7),c(454,259,7)],
    ['A big claw',claw,hide(tube(p('M480 390 C510 385 520 360 518 330'),13),body,claw)],
    ['Pointy legs and a smile',hide(p('M330 440 L300 500 L270 545 M380 460 L365 510 L345 550 M430 460 L440 510 L430 552 M475 440 L505 495 L510 545'),body),p('M400 405 Q430 425 460 402')],
    ['Sand',p('M20 556 L580 556'),p('M120 580 L150 580 M330 580 L370 580 M500 580 L530 580')]
  ],[[225,125,'#ffd98a'],[225,250,'#ffb86b'],[400,430,R],[378,245,W],[440,250,W],[392,254,INK],[454,259,INK],[525,295,R],[515,365,R]]); }
{ const body = p('M160 310 C230 210 400 210 500 300 C400 400 240 400 160 310 Z'), B = '#4a7fc0';
  add('swordfish','swordfish','En garde!',[
    ['Draw a body like a leaf',body],
    ['A long sharp nose',hide(p('M185 285 L15 312 L185 330'),body)],
    ['A tall fin like a sail',hide(p('M230 260 C230 150 300 95 400 110 C370 160 390 210 420 255'),body)],
    ['A curved tail',hide(p('M480 290 C530 260 560 210 565 160 C510 180 470 230 465 285 M480 310 C530 340 560 390 565 440 C510 420 470 370 465 318'),body)],
    ['An eye and a smile',c(235,292,14),c(231,294,6),p('M190 325 Q210 340 235 332')],
    ['Fins below and a tummy line',hide(p('M290 370 L270 450 L350 375'),body),keep(p('M150 330 Q330 370 510 305'),body)],
    ['Lines on the tall fin, and bubbles',p('M275 190 L285 225 M315 140 L325 218 M358 125 L362 220'),c(90,220,14),c(60,170,10),c(110,130,17)]
  ],[[350,300,B],[60,311,'#9fb6d6'],[255,220,'#7fb0e8'],[300,200,'#7fb0e8'],[340,190,'#7fb0e8'],[380,190,'#7fb0e8'],[530,215,B],[530,390,B],[245,285,W],[231,294,INK],[285,420,B],[320,372,'#e8f4fc'],...bubbles([[90,220],[60,170],[110,130]])]); }
}

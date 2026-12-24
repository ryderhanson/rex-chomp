/* Animals on land and under the sea. lines.js explains how they are written. */
{
const {p,e,c,box,both,star,hide,keep,on,tube,bumpy,Group,add,two} = Lines, INK = '#2b1a2e', W = '#ffffff';
const grin = (x,y,w,d) => p(`M${x-w} ${y} Q${x} ${y+d*2} ${x+w} ${y}`), cat3 = (y,w = 40) => both(p(`M300 ${y} Q${300-w*.45} ${y+22} ${300-w} ${y+6}`)); // a smile; a cat's mouth
Group('Animals');
{ const head = e(300,225,130,105), paw = both(e(252,528,38,21)), body = e(300,420,112,118), G = '#9aa0b8';
  add('cat','cat','Meow!',[
    ['Draw a wide round head',head],
    ['Two pointy ears',hide(both(p('M184 190 L180 78 L268 134')),head)],
    ['Eyes, a little nose and a smile',both(e(248,212,15,22)),p('M284 246 L316 246 L300 264 Z'),cat3(264)],
    ['Whiskers! Three on each side',both(p('M212 246 L118 226 M210 262 L112 262 M212 278 L120 298'))],
    ['Two front paws',paw],
    ['A round body',hide(body,head,paw)],
    ['A tail in the air',hide(tube(p('M385 480 C500 500 520 400 480 330'),19,15),body,paw)]
  ],[[300,150,G],...two(195,125,G),...two(248,212,'#ffe03c'),[300,253,'#ff7f9f'],...two(252,528,W),[300,420,G],[500,420,G]]); }
{ const ear = both(p('M222 128 C150 100 118 230 150 300 C190 316 214 240 222 128 Z')), head = e(300,215,112,115), paw = both(e(248,534,46,24)), body = p('M225 290 C185 400 190 480 205 534 L395 534 C410 480 415 400 375 290 Z'), O = '#d9a066', B = '#8a5530';
  add('dog','dog','Woof woof!',[
    ['Two long floppy ears',ear],
    ['The head goes in between',hide(head,ear)],
    ['Two eyes, a big nose and a smile',both(c(258,195,12)),e(300,244,23,16),p('M300 260 L300 278'),cat3(278,44)],
    ['Two front paws',paw],
    ['Now the body',hide(body,head,ear,paw)],
    ['A collar with a tag',hide(keep(p('M190 350 Q300 392 410 350'),body),ear),c(300,390,18)],
    ['A happy tail',hide(tube(p('M390 480 C450 480 490 440 488 380'),17,12),body)]
  ],[...two(165,240,B),[300,130,O],[258,195,INK],[342,195,INK],[300,244,INK],...two(248,534,W),[300,460,O],[300,345,O],[300,390,'#ffe03c'],[470,440,O]]); }
{ const head = c(300,265,100), ear = both(e(248,110,31,100)), foot = both(e(232,540,58,25)), body = e(300,450,100,108), G = '#f3d9c6';
  add('bunny','bunny','Hop hop hop!',[
    ['Draw a round head',head],
    ['Two long, long ears',hide(ear,head),hide(both(e(248,118,14,68)),head)],
    ['Two eyes and a nose',both(c(260,250,11)),p('M286 276 L314 276 L300 292 Z')],
    ['A smile with two big teeth',both(p('M300 292 Q284 316 258 302')),p('M286 311 L286 334 L314 334 L314 311 M300 294 L300 334')],
    ['Two big feet',foot],
    ['A round body',hide(body,head,foot)],
    ['And a soft tummy',hide(e(300,460,58,68),foot)]
  ],[[300,200,G],...two(224,100,G),...two(248,120,'#ff9fc0'),...two(260,250,INK),[300,283,'#ff7f9f'],[293,322,W],[307,322,W],...two(232,540,G),[222,420,G],[300,450,W]]); }
{ const face = c(300,240,102), mane = bumpy(300,240,142,14,24), paw = both(e(248,542,44,22)), body = p('M225 330 C195 430 195 490 205 542 L395 542 C405 490 405 430 375 330 Z'), Y = '#ffc84a', B = '#b8642a';
  add('lion','lion','Roar! I am the king!',[
    ['Draw a round face',face],
    ['A big curly mane all around',mane],
    ['Two eyes and a nose',both(c(260,222,12)),p('M276 252 Q300 242 324 252 Q318 272 300 278 Q282 272 276 252 Z')],
    ['A smile and whisker dots',cat3(278,46),both(c(236,272,4)),both(c(224,258,4))],
    ['Two front paws',paw],
    ['The body',hide(body,mane,paw)],
    ['A tail with a fluffy end',hide(p('M390 500 C470 520 500 460 484 420'),body),e(480,392,20,30)]
  ],[[300,170,Y],[300,108,B],...two(260,222,INK),[300,262,'#7a3b1c'],...two(248,542,Y),[300,470,Y],[480,392,B]]); }
{ const head = e(300,190,128,106), arm = both(p('M205 290 C130 310 100 410 135 448 C175 466 222 410 232 330 Z')), foot = both(c(208,505,46)), body = e(300,405,135,130);
  add('panda','panda','Yum, bamboo!',[
    ['Draw a wide head',head],
    ['Two round ears',hide(both(c(194,102,38)),head)],
    ['Big patches with eyes inside',both(e(246,184,29,37)),both(c(253,182,11))],
    ['A nose and a smile',e(300,222,17,12),p('M300 234 L300 244'),cat3(244,34)],
    ['Two arms',hide(arm,head)],
    ['Two round feet',foot,both(e(208,510,22,20))],
    ['A big round tummy',hide(body,head,arm,foot)]
  ],[[300,120,W],...two(180,85,INK),...two(246,158,INK),...two(253,182,W),[300,222,INK],...two(150,400,INK),...two(208,472,INK),...two(208,510,'#8f8798'),[300,420,W]]); }
{ const head = c(420,265,92), body = e(260,335,180,122), P = '#ffa9c4', D = '#ff7fa6';
  add('pig','pig','Oink oink!',[
    ['Draw a round head',head],
    ['A big snout with two holes',e(420,290,44,31),e(405,290,6,10),e(435,290,6,10)],
    ['Two eyes and a smile',c(388,238,9),c(452,238,9),p('M396 332 Q420 348 444 332')],
    ['Two ears',hide(p('M345 215 L338 140 L402 176 M495 215 L502 140 L438 176'),head)],
    ['A great big body',hide(body,head)],
    ['Short legs',hide(p('M140 400 L140 510 L196 510 L196 420 M300 420 L300 510 L356 510 L356 400'),body,head)],
    ['A curly tail',hide(p('M90 330 C40 330 30 270 62 268 C92 270 70 322 28 302'),body)]
  ],[[420,200,P],[420,270,D],[405,290,INK],[435,290,INK],[388,238,INK],[452,238,INK],[355,175,D],[485,175,D],[240,330,P],[168,480,P],[328,480,P]]); }
{ const eye = both(c(212,150,50)), head = e(300,250,165,102), foot = both(e(205,535,74,20)), body = e(300,430,112,112), leg = both(e(160,455,50,72)), G = '#7ccf4f', L = '#d6f5a6';
  add('frog','frog','Ribbit!',[
    ['Two big round eyes, up high',eye,both(c(218,152,20))],
    ['A wide head',hide(head,eye)],
    ['A giant smile and two nose dots',grin(300,262,105,36),both(c(284,218,4))],
    ['Two flat feet',foot],
    ['A round body',hide(body,head,foot)],
    ['Strong jumping legs',hide(leg,body,foot,head)],
    ['A tummy',hide(e(300,440,68,68),foot)]
  ],[...two(180,140,W),...two(218,152,INK),[300,190,G],...two(170,535,G),[212,400,G],...two(140,450,G),[300,440,L]]); }
{ const body = e(300,315,150,200), eye = both(c(243,230,55)), B = '#a8754a', D = '#7a4f2e';
  add('owl','owl','Hoo hoo!',[
    ['Draw a big egg',body],
    ['Two huge eyes',eye,both(c(248,232,25))],
    ['A beak',p('M281 278 L319 278 L300 316 Z')],
    ['Two pointy ears',hide(both(p('M178 205 L160 88 L262 128')),body)],
    ['Two wings',hide(both(p('M170 260 C95 330 105 440 205 462')),body)],
    ['Feathers on the tummy',p('M235 360 Q257 388 279 360 M279 360 Q300 388 321 360 M321 360 Q343 388 365 360 M257 410 Q279 438 300 410 M300 410 Q321 438 343 410')],
    ['A branch to sit on',box(70,532,460,28,13),hide(both(e(252,518,30,14)),body)]
  ],[[300,150,B],...two(208,205,W),...two(248,232,INK),[300,290,'#ffb52e'],...two(190,130,D),...two(135,370,D),[120,546,'#8a5530'],...two(238,524,'#ffb52e')]); }
{ const head = e(440,140,76,44), body = e(240,395,135,76), neck = [...p('M292 345 L395 160'),...p('M362 390 L455 175')], Y = '#ffd766', B = '#b8713a';
  add('giraffe','giraffe','Hello down there!',[
    ['A small head, way up high',head],
    ['A body, lower down',body],
    ['A very long neck',hide(neck,head,body)],
    ['Two horns and an ear',hide(p('M412 110 L404 68 M446 104 L448 60'),head),c(401,57,11),c(449,49,11),hide(p('M385 130 L332 110 L376 152'),head)],
    ['Long legs',hide(p('M130 430 L130 560 L176 560 L176 450 M300 450 L300 560 L346 560 L346 425'),body)],
    ['An eye, a nose and a smile',c(438,130,9),c(498,130,4),p('M508 152 Q484 170 456 158')],
    ['A tail and lots of spots',hide(p('M112 370 Q60 390 66 450'),body),e(66,466,10,16),c(200,375,22),c(265,420,20),c(292,368,14),c(170,425,13),c(340,310,15),c(372,248,13),c(400,200,9)]
  ],[[480,110,Y],[230,440,Y],[352,340,Y],[401,57,B],[449,49,B],[360,128,Y],[153,520,Y],[323,520,Y],[438,130,INK],[66,466,B],[200,375,B],[265,420,B],[292,368,B],[170,425,B],[340,310,B],[372,248,B],[400,200,B]]); }
{ const head = c(300,215,112), body = e(300,435,84,108), arm = both(tube(p('M245 390 C160 400 125 450 135 510'),19)), foot = both(e(242,545,50,20)), B = '#9a6238', T = '#f6d0a4';
  add('monkey','monkey','Ooh ooh, ah ah!',[
    ['Draw a round head',head],
    ['Two ears on the sides',hide(both(c(176,215,44)),head),hide(both(c(176,215,21)),head)],
    ['A face shaped like a heart',p('M300 168 C318 132 378 142 376 196 C374 220 390 238 388 264 C382 312 340 320 300 320 C260 320 218 312 212 264 C210 238 226 220 224 196 C222 142 282 132 300 168 Z')],
    ['Eyes, a nose and a big smile',both(c(264,205,11)),both(c(291,242,4)),grin(300,268,48,18)],
    ['Two feet, and a body',foot,hide(body,head,foot)],
    ['Two long arms',hide(arm,body,head)],
    ['A curly tail',hide(p('M350 500 C430 600 560 560 540 440 C530 395 485 405 495 440 C500 460 520 455 518 440'),body,foot,arm)]
  ],[[300,125,B],...two(145,215,B),...two(176,215,T),[300,190,T],...two(264,205,INK),...two(242,545,T),[300,430,B],...two(145,470,B)]); }
{ const nose = e(300,322,20,15), head = p('M160 180 C170 120 430 120 440 180 C440 250 340 325 300 335 C260 325 160 250 160 180 Z'), paw = both(e(250,540,42,21)), body = p('M240 290 C190 390 195 480 208 540 L392 540 C405 480 410 390 360 290 Z'), tail = p('M385 530 C500 545 585 450 540 320 C505 385 425 390 396 455 Z'), O = '#ff8a3c';
  add('fox','fox','Yip yip!',[
    ['A nose, down low, and a pointy head',nose,hide(head,nose)],
    ['Two big ears',hide(both(p('M172 165 L168 48 L272 138')),head),hide(both(p('M190 140 L188 86 L238 132')),head)],
    ['Two eyes and white cheeks',both(c(248,200,12)),keep(both(p('M150 212 C230 222 280 240 300 285')),head)],
    ['Two front paws',paw],
    ['The body',hide(body,head,nose,paw)],
    ['A big fluffy tail',hide(tail,body,paw)],
    ['A white tail tip and a furry chest',keep(p('M470 372 Q520 420 575 415'),tail),p('M258 360 L275 400 L290 375 L300 410 L310 375 L325 400 L342 360')]
  ],[[300,170,O],[300,322,INK],...two(176,100,O),...two(208,122,INK),...two(248,200,INK),...two(225,255,W),...two(250,540,INK),[300,470,O],[450,450,O],[540,370,W]]); }
{ const head = c(300,265,105), ear = both(c(180,150,78)), foot = both(e(248,545,46,18)), body = e(300,450,92,98), G = '#b9b4c4', P = '#ffb3cb';
  add('mouse','mouse','Squeak!',[
    ['Draw a round head',head],
    ['Two enormous ears',hide(ear,head),hide(both(c(180,150,46)),head)],
    ['Two eyes and a pink nose',both(c(262,245,12)),c(300,285,14)],
    ['A smile and whiskers',grin(300,312,30,12),both(p('M230 285 L150 272 M230 300 L152 316'))],
    ['Two feet, and a body',foot,hide(body,head,foot)],
    ['A long thin tail',hide(p('M380 470 C450 480 440 560 500 550 C550 540 540 490 570 480'),body)],
    ['Some cheese!',p('M50 555 L50 485 L180 455 L180 555 Z'),p('M50 485 L180 485'),c(88,520,12),c(140,530,14),c(125,501,8)]
  ],[[300,190,G],...two(130,110,G),...two(180,150,P),...two(262,245,INK),[300,285,'#ff7f9f'],...two(230,545,P),[300,450,G],[70,540,'#ffd23c'],[165,476,'#ffe98a'],[88,520,'#e8a81f'],[140,530,'#e8a81f'],[125,501,'#e8a81f']]); }
{ const way = p('M175 190 C185 330 450 215 455 330 C455 445 160 350 150 455 C145 535 330 540 500 500'), head = e(170,150,76,56), G = '#6cc544';
  add('snake','snake','Sssssss!',[
    ['Draw a flat round head',head],
    ['A long wiggly body',hide(tube(way,33,5),head)],
    ['Two eyes and a smile',c(145,132,10),c(192,132,10),grin(168,160,32,12)],
    ['A tongue that says sss',p('M95 158 L58 172 M58 172 L36 160 M58 172 L42 192')],
    ['Dots all along its back',...[.12,.22,.33,.44,.55].map((t,i) => c(...on(way,t),12-i*1.3))]
  ],[[170,115,G],[...on(way,.17),G],[...on(way,.8),G],[145,132,INK],[192,132,INK],...[.12,.22,.33,.44,.55].map(t => [...on(way,t),'#ffe03c'])]); }
{ const head = c(300,195,92), body = e(300,385,140,128), Y = '#ffe03c', O = '#ff9a2e';
  add('chick','chick','Cheep cheep!',[
    ['Draw a round head',head],
    ['A bigger round body',hide(body,head)],
    ['Two eyes and a beak',both(c(262,180,11)),p('M274 205 L326 205 L300 236 Z')],
    ['Fluffy hair on top',hide(p('M300 110 C290 70 300 55 318 48 M296 110 C270 80 262 70 250 72 M304 110 C330 85 338 78 352 82'),head)],
    ['Two little wings',hide(both(p('M178 325 C110 340 85 400 105 430 C140 440 165 420 172 400')),body)],
    ['Two thin legs with toes',hide(both(p('M255 495 L255 552 M255 552 L222 562 M255 552 L255 572 M255 552 L288 562')),body)]
  ],[[300,150,Y],[300,390,Y],...two(262,180,INK),[300,215,O],...two(120,400,'#ffc61f')]); }
{ const body = e(300,340,165,108), w1 = p('M280 250 C190 200 170 90 230 80 C290 75 310 170 300 245 Z'), w2 = p('M310 245 C310 160 370 80 420 110 C460 150 400 220 340 255 Z');
  add('bee','bee','Buzzzz!',[
    ['Draw a fat oval body',body],
    ['Stripes!',keep(p('M190 200 Q160 340 190 480 M245 200 Q225 340 245 480 M305 200 Q290 340 305 480 M360 200 Q350 340 360 480'),body)],
    ['An eye and a smile',c(412,315,12),p('M392 362 Q418 378 440 352')],
    ['Two wings',hide(w1,body),hide(w2,body,w1)],
    ['Two feelers',hide(p('M395 262 C395 215 420 195 440 205 M425 285 C440 235 465 225 482 238'),body,w2)],
    ['A stinger, and a flower to visit',hide(p('M150 315 L88 340 L150 365'),body),p('M510 560 L510 497'),c(510,470,11),bumpy(510,470,25,6,13)]
  ],[[158,340,INK],[210,340,'#ffd23c'],[268,340,INK],[330,340,'#ffd23c'],[400,400,'#ffd23c'],[412,315,INK],[235,140,'#dff5ff'],[390,160,'#dff5ff'],[120,340,INK],[510,470,'#ffd23c'],[510,452,'#ff6fae']]); }
{ const shell = c(300,350,160), R = '#e8402f';
  add('ladybug','ladybug','Tiny but mighty!',[
    ['Draw a big circle',shell],
    ['A round head on top',hide(e(300,185,82,66),shell)],
    ['A line down the middle',p('M300 190 L300 510')],
    ['Two eyes and two feelers',both(c(268,160,13)),hide(both(p('M272 130 C268 90 245 75 225 88')),e(300,185,82,66))],
    ['Lots of spots',both(c(235,280,26)),both(c(205,370,24)),both(c(255,430,24))],
    ['Six little legs',hide(both(p('M165 290 L105 255 M150 370 L85 375 M180 440 L125 490')),shell)]
  ],[...two(270,350,R),[300,142,'#4a4055'],...two(268,160,W),...two(235,280,INK),...two(205,370,INK),...two(255,430,INK)]); }
{ const shell = c(250,290,135), spiral = [Array.from({length:240},(_,i) => { const a = i/239*Math.PI*5-1, r = 8+i/239*100; return [250+Math.cos(a)*r,290+Math.sin(a)*r]; })], body = p('M45 460 L470 460 C545 455 560 370 548 290 C540 240 462 240 458 295 C454 350 430 385 370 395 L130 405 Q75 420 45 460 Z'), Y = '#ffd99a';
  add('snail','snail','No hurry!',[
    ['Draw a big circle for the shell',shell],
    ['A spiral inside, round and round',spiral],
    ['A long soft body',hide(body,shell)],
    ['Two eyes on tall stalks',hide(p('M484 262 L468 190 M522 262 L540 190'),body),c(465,172,18),c(543,172,18),c(469,172,7),c(547,172,7)],
    ['A smile, and grass to slide on',p('M500 322 Q525 338 545 316'),p('M20 461 L45 461 M470 461 L580 461')]
  ],[[250,170,'#c98ae0'],[250,290,'#ff9fc0'],[450,430,Y],[455,172,W],[533,172,W],[469,172,INK],[547,172,INK]]); }
{ const C = [[440,265,78],[338,345,58],[242,370,54],[152,345,50],[80,290,42]].map(q => c(...q)), G = '#6cc544', L = '#b6e85a';
  add('caterpillar','caterpillar','Munch munch munch!',[
    ['Draw a big round head',C[0]],
    ['Then a ball behind it, and another',hide(C[1],C[0]),hide(C[2],C[1])],
    ['And two more!',hide(C[3],C[2]),hide(C[4],C[3])],
    ['Two eyes and a smile',c(415,248,11),c(468,248,11),grin(442,282,32,14)],
    ['Two feelers',hide(p('M410 195 L388 135 M462 192 L480 130'),C[0]),c(384,124,11),c(484,119,11)],
    ['Little shoes',hide(e(338,412,20,13),C[1]),hide(e(242,434,20,13),C[2]),hide(e(152,404,20,13),C[3])],
    ['A leaf for lunch',p('M500 480 C420 460 380 510 390 560 C460 575 510 540 500 480 Z'),p('M500 480 L410 548')]
  ],[[440,215,L],[338,345,G],[242,370,L],[152,345,G],[70,290,L],[415,248,INK],[468,248,INK],[384,124,'#ff8a3c'],[484,119,'#ff8a3c'],[338,414,'#e8402f'],[242,438,'#e8402f'],[152,407,'#e8402f'],[420,510,'#3fa040'],[470,540,'#3fa040']]); }

Group('Under the sea');
{ const body = e(265,300,175,120), O = '#ff8a2e';
  add('fish','fish','Blub blub!',[
    ['Draw a big oval',body],
    ['A tail at the back',hide(p('M410 300 L545 195 Q505 300 545 405 Z'),body)],
    ['A big eye and a smile',c(165,265,25),c(159,265,11),p('M100 340 Q135 360 165 336')],
    ['Fins on the top and the bottom',hide(p('M200 200 Q270 95 370 215'),body),hide(p('M230 410 Q270 480 320 395'),body)],
    ['Two wide stripes',keep(p('M222 170 Q250 300 222 430 M272 170 Q300 300 272 430 M340 170 Q365 300 340 430 M385 170 Q405 300 385 430'),body)],
    ['Bubbles',c(65,215,17),c(40,160,12),c(75,115,20)]
  ],[[190,350,O],[320,300,O],[415,300,O],[258,300,W],[362,300,W],[510,300,O],[178,250,W],[159,265,INK],[280,155,'#ffc02e'],[270,435,'#ffc02e'],[65,215,'#c9effa'],[40,160,'#c9effa'],[75,115,'#c9effa']]); }
{ const body = p('M55 350 C45 175 320 165 395 290 C418 328 455 322 468 262 L512 272 C522 385 430 480 275 480 C130 480 60 440 55 350 Z'), B = '#4f9be0';
  add('whale','whale','Whoosh! What a splash!',[
    ['Draw a giant body with a tail going up',body],
    ['The tail flips out like two leaves',hide(p('M490 285 C425 265 405 210 425 180 C465 182 488 210 492 238 C498 208 528 180 568 186 C576 235 545 272 490 285 Z'),body)],
    ['An eye and a smile',c(150,325,12),p('M85 372 Q125 398 165 372')],
    ['A line for the white tummy',keep(p('M50 400 C150 440 330 440 520 330'),body)],
    ['A flipper',p('M235 372 C240 340 290 340 300 372 C305 400 275 412 262 408 C245 404 236 390 235 372 Z')],
    ['Water shooting out of the top!',hide(p('M215 230 C215 150 200 100 150 120 C130 130 130 150 138 160 M225 230 C225 150 240 100 290 120 C310 130 310 150 302 160 M220 230 L220 110'),body),c(220,75,12),c(160,80,9),c(282,80,9)]
  ],[[200,260,B],[495,230,B],[150,325,INK],[250,455,'#e6f4ff'],[268,375,'#2f74c0'],[220,75,'#c9effa'],[160,80,'#c9effa'],[282,80,'#c9effa']]); }
{ const body = e(300,350,155,98), claw = both(p('M112 235 C45 225 40 125 105 108 L104 165 L146 124 C182 170 165 230 112 235 Z')), R = '#ff6a4d';
  add('crab','crab','Snip snap!',[
    ['Draw a wide oval',body],
    ['Two eyes on sticks',hide(both(p('M252 280 L248 210')),body),both(c(247,184,27)),both(c(251,186,11))],
    ['A big smile',grin(300,350,62,26)],
    ['Two snapping claws',claw],
    ['Arms to hold them up',hide(both(tube(p('M175 320 C130 310 108 280 112 232'),13)),body,claw)],
    ['Six legs',hide(both(p('M170 390 Q110 385 80 430 M185 415 Q130 425 110 480 M215 430 Q170 455 160 510')),body)],
    ['Spots on the shell',both(c(212,308,12)),c(300,285,13),both(c(190,350,9))]
  ],[[300,415,R],...two(236,172,W),...two(251,186,INK),...two(75,190,R),...two(125,285,R),...two(212,308,'#c93a26'),[300,285,'#c93a26'],...two(190,350,'#c93a26')]); }
{ const dome = p('M135 300 C130 80 470 80 465 300 Q424 335 382 300 Q341 335 300 300 Q259 335 218 300 Q176 335 135 300 Z'), arms = [[178,'#ff9fd0'],[239,'#c9a6f3'],[300,'#ff9fd0'],[361,'#c9a6f3'],[422,'#ff9fd0']], way = x => p(`M${x} 290 C${x-45} 370 ${x+45} 430 ${x} ${x===300 ? 550 : 520}`);
  add('jellyfish','jellyfish','Wibble wobble!',[
    ['Draw a big dome with a wavy bottom',dome],
    ['Two eyes and a smile',both(c(250,225,13)),grin(300,245,30,13)],
    ['Two wiggly arms on the outside',...[0,4].map(i => hide(tube(way(arms[i][0]),12),dome))],
    ['Three more in the middle',...[1,2,3].map(i => hide(tube(way(arms[i][0]),12),dome))],
    ['Spots on its head',c(300,155,14),both(c(240,165,10)),both(c(195,220,9))],
    ['Bubbles all around',c(70,200,17),c(50,140,11),c(535,230,15),c(555,165,20)]
  ],[[300,200,'#c98af0'],...two(250,225,INK),...arms.map(([x,k]) => [...on(way(x),.6),k]),[300,155,'#ffd6ef'],...two(240,165,'#ffd6ef'),...two(195,220,'#ffd6ef'),[70,200,'#c9effa'],[50,140,'#c9effa'],[535,230,'#c9effa'],[555,165,'#c9effa']]); }
{ const s = [Array.from({length:361},(_,i) => { const a = i*Math.PI/180-Math.PI/2, r = 160+72*Math.cos(5*(a+Math.PI/2)); return [300+Math.cos(a)*r,305+Math.sin(a)*r]; })];
  add('starfish','starfish','Star power!',[
    ['Draw a star with soft round arms',s],
    ['Cool sunglasses',both(p('M222 258 L292 258 Q292 312 256 312 Q222 312 222 258 Z')),p('M292 266 L308 266')],
    ['A big smile',grin(300,335,42,18)],
    ['Spots on every arm',c(300,130,14),both(c(140,248,13)),both(c(195,440,13)),c(300,180,9),both(c(185,262,9)),both(c(222,400,9))],
    ['Sand and a shell',p('M20 545 Q150 525 300 545 Q450 565 580 540'),p('M480 535 C450 480 560 480 535 535 Z'),p('M508 535 L508 496 M508 535 L486 502 M508 535 L530 502')]
  ],[[300,230,'#ff9a4a'],...two(256,285,INK),...[[300,130],[300,180]].map(q => [...q,'#ffd6a0']),...two(140,248,'#ffd6a0'),...two(195,440,'#ffd6a0'),...two(185,262,'#ffd6a0'),...two(222,400,'#ffd6a0')]); }
{ const body = c(290,310,135), spikes = [Array.from({length:37},(_,i) => { const a = i*Math.PI/18+.1, r = i%2 ? 172 : 128; return [290+Math.cos(a)*r,310+Math.sin(a)*r]; })], sp = p('M'+spikes[0].map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L')), tail = p('M420 290 L520 230 Q500 310 520 390 L420 330'), Y = '#ffd95a';
  add('puffer','puffer fish','Puff!',[
    ['Draw a round ball',body],
    ['A tail at the back',hide(tail,body)],
    ['Spikes all around. Careful!',hide(sp,body,p('M420 290 L520 230 Q500 310 520 390 L420 330 Z'))],
    ['Two big eyes',c(228,275,28),c(222,275,12),c(312,275,28),c(306,275,12)],
    ['A tiny round mouth',e(265,335,16,20)],
    ['A little fin and some spots',p('M345 320 Q400 320 395 370 Q355 370 345 320 Z'),c(265,205,11),c(320,210,9),c(300,400,11),c(240,395,9)],
    ['Bubbles',c(75,260,16),c(50,205,11),c(90,150,20)]
  ],[[290,235,Y],[475,300,'#ff9a2e'],[245,262,W],[329,262,W],[222,275,INK],[306,275,INK],[265,335,'#c23350'],[375,345,'#ff9a2e'],[265,205,'#e8a81f'],[320,210,'#e8a81f'],[300,400,'#e8a81f'],[240,395,'#e8a81f'],[75,260,'#c9effa'],[50,205,'#c9effa'],[90,150,'#c9effa']]); }
}

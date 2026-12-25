/* More dinosaurs, magic, vehicles, food and other things. lines.js explains how they are written. */
{
const {p,e,c,box,both,pair,star,hide,keep,on,tube,band,bumpy,spiky,grin,cat3,cloud,wheel,legs,Group,add,two} = Lines, INK = '#2b1a2e', W = '#ffffff';
const TIRE = '#4a4550', RIM = '#e6e9ee', GLASS = '#bfeaf8', SKIN = '#ffd9b8', GRAY = '#6b7480', SKY = '#e8f7fd', RED = '#e8402f', GOLD = '#ffd23c', WOOD = '#a8672b';
const rims = (l,k = RIM) => l.flatMap(([x,y,r,h]) => [[x,y,k],[x,y-(r+h)/2,TIRE]]), eyes = (x,y,r) => both(c(300-x,y,r));

Group('Dinosaurs and magic');
{ const head = e(300,215,50,48), body = e(300,345,58,100), wing = p('M268 295 C205 190 110 195 22 240 Q70 285 78 355 Q135 320 190 385 Q225 360 262 385 Z'), T = '#5bb5c8', L = '#a5dbe6';
  add('pterodactyl','pterodactyl','Screech! I can fly!',[
    ['Draw a small round head',hide(head,p('M276 228 L324 228 L300 312 Z'))],
    ['A long pointy beak',p('M276 228 L324 228 L300 312 Z')],
    ['A tall crest and two eyes',hide(p('M282 180 L352 72 L336 190'),head),eyes(20,205,8)],
    ['A body like an egg',hide(body,head,p('M276 228 L324 228 L300 312 Z'))],
    ['Two giant wings',hide(both(wing),body,head)],
    ['Little claws on the wings and feet',both(p('M22 240 L12 222 M22 240 L6 246')),hide(both(p('M280 435 L272 480 M272 480 L258 495 M272 480 L274 500 M272 480 L288 494')),body)],
    ['Clouds to fly through',cloud(110,490,42),cloud(490,500,46),cloud(120,100,36)]
  ],[[300,180,T],[300,260,'#ffb52e'],[325,140,'#ff8a3c'],...two(280,205,INK),[300,400,T],...two(150,270,L),[110,490,SKY],[490,500,SKY],[120,100,SKY]]); }
{ const shell = p('M130 420 C125 220 430 220 435 420 Q285 460 130 420 Z'), head = e(500,395,62,46), way = p('M160 385 C100 385 70 350 60 290'), G = '#b08a4a';
  add('ankylosaurus','ankylosaurus','Bonk! Mind my tail!',[
    ['Draw a round shell',shell],
    ['A head in front',hide(head,shell)],
    ['A tail with a big club',c(60,255,40),hide(tube(way,17,12),shell,c(60,255,40))],
    ['Spikes on the shell',hide(p('M150 340 L125 290 L175 300 L185 235 L228 268 L255 205 L290 260 L330 210 L345 272 L395 245 L392 308 L440 300 L418 350'),shell)],
    ['Short strong legs',hide(legs([165,330],60,400,520),shell)],
    ['Lines across the shell',keep(p('M150 340 Q285 290 420 340 M130 385 Q285 345 440 385'),shell)],
    ['An eye, a smile and two little horns',c(515,380,9),p('M555 405 Q530 425 505 412'),hide(p('M470 365 L462 325 L492 355 M505 352 L515 315 L532 358'),head)]
  ],[[285,290,'#c9a25e'],[285,340,G],[285,410,'#c9a25e'],[500,410,G],[60,255,'#8a6a34'],[...on(way,.6),G],...[[150,305],[200,262],[262,235],[325,240],[378,272],[420,315]].map(q => [...q,'#fff2dc']),[195,490,G],[360,490,G],[515,380,INK],[476,342,'#fff2dc'],[518,335,'#fff2dc']]); }
{ const body = e(265,370,145,78), head = p('M400 195 C420 165 460 170 470 195 L560 215 Q580 235 555 250 L440 255 C405 250 385 220 400 195 Z'), sail = p('M135 345 C130 180 200 110 270 110 C345 115 395 210 395 345 Z'), neck = p('M405 235 C390 270 390 300 385 330 M455 255 C450 320 430 375 375 405'), P = '#4fae8a';
  add('spinosaurus','spinosaurus','I have a sail!',[
    ['A long head, like a crocodile',head],
    ['An oval body',body],
    ['A bendy neck',hide(neck,head,body)],
    ['A giant sail on its back',hide(keep(sail,p('M100 80 L398 80 L398 400 L100 400 Z')),body)],
    ['Lines on the sail',hide(keep(p('M265 330 L265 90 M205 330 L185 120 M325 330 L345 120'),sail),body)],
    ['A tail and two big legs',hide(p('M150 325 C90 330 50 380 20 470 C70 450 110 440 165 425'),body),hide(p('M210 420 L210 545 L280 545 Q280 520 255 518 L255 440 M310 430 L310 545 L380 545 Q380 520 355 518 L355 400'),body)],
    ['An eye, teeth and tiny arms',c(440,198,9),p('M555 235 L470 235 M540 235 L532 248 L522 235 M508 235 L500 248 L490 235'),p('M430 352 L470 375 L462 395 M428 368 L455 385')]
  ],[[430,225,P],[250,390,P],[415,300,P],[160,260,'#ff8a3c'],[230,200,'#ffc02e'],[300,200,'#ff8a3c'],[370,270,'#ffc02e'],[70,420,P],[232,500,P],[332,500,P],[440,198,INK]]); }
{ const body = e(250,375,140,92), head = e(455,215,72,45), crest = p('M430 185 C380 125 320 100 265 118 C290 160 350 195 400 235 Z'), O = '#e0873c';
  add('parasaur','honking dinosaur','Hooonk! Hooonk!',[
    ['Draw an oval head',head],
    ['A long crest, like a trumpet',hide(crest,head)],
    ['A big round body',body],
    ['A strong neck',hide(p('M408 235 C385 270 350 290 320 310 M470 258 C450 330 420 370 378 400'),head,body,crest)],
    ['Two big legs with toes',hide(p('M165 420 L165 545 L240 545 Q240 520 215 518 L215 450 M275 450 L275 545 L350 545 Q350 520 325 518 L325 430'),body)],
    ['A long tail',hide(p('M135 325 C80 335 40 390 12 480 C70 465 110 450 165 440'),body)],
    ['An eye, a smile and stripes',c(460,202,9),p('M524 222 Q500 244 478 234'),keep(p('M180 270 Q165 330 185 370 M235 270 Q222 330 240 360 M290 270 Q280 320 295 350'),body)]
  ],[[440,230,O],[330,150,'#e8402f'],[250,410,O],[405,300,O],[190,500,O],[300,500,O],[65,420,O],[460,202,INK]]); }
{ const head = e(140,140,75,50), way = p('M175 165 C215 260 190 350 190 470'), sea = box(-10,440,640,200,1), G = '#4fa08a';
  add('lakemonster','lake monster','Did you bring a camera?',[
    ['Draw an oval head',head],
    ['A long neck, down into the water',hide(tube(way,30,38),head,sea)],
    ['A big hump',hide(p('M255 445 C260 290 400 290 405 445'),sea)],
    ['A smaller hump, and a tail tip',hide(p('M430 445 C435 360 510 360 515 445'),sea),hide(p('M535 445 C535 400 550 370 580 355 C578 390 575 420 572 445'),sea)],
    ['The water',p('M20 440 L580 440'),p('M60 490 Q90 470 120 490 Q150 510 180 490 M300 500 Q330 480 360 500 Q390 520 420 500 M470 550 Q500 530 530 550 M150 555 Q180 535 210 555')],
    ['Spikes on the humps',hide(p('M280 360 L275 305 L312 328 L330 275 L352 328 L390 308 L382 360 M448 395 L450 350 L472 375 L490 348 L500 398'),p('M255 445 C260 290 400 290 405 445 Z'),p('M430 445 C435 360 510 360 515 445 Z'))],
    ['An eye, a smile and spots',c(125,125,10),p('M75 160 Q100 178 125 165'),c(200,260,10),c(196,320,13),c(190,385,11),c(320,390,16),c(360,360,10)]
  ],[[165,140,G],[215,290,G],[290,410,G],[470,415,G],[560,410,G],...[[290,325],[330,310],[372,328],[458,370],[488,370]].map(q => [...q,'#ff9a5a']),[125,125,INK],[200,260,'#8fd6be'],[196,320,'#8fd6be'],[190,385,'#8fd6be'],[320,390,'#8fd6be'],[360,360,'#8fd6be']]); }
// People: a round head, a face and a body that each one dresses differently
const HEAD = c(300,175,75), FACE = [...eyes(28,172,9),...grin(300,195,24,10)], ARM = both(tube(p('M250 285 C205 305 180 340 170 385'),17)), LEG = both(p('M250 415 L250 545 M284 415 L284 545')), SHIRT = p('M250 235 L232 420 L368 420 L350 235 Z');
{ const dress = p('M262 235 C250 330 205 400 175 460 Q300 505 425 460 C395 400 350 330 338 235 Z'), hair = p('M225 175 C215 70 385 70 375 175 C350 160 335 140 325 120 C300 150 255 165 225 175 Z'), bun = c(300,72,30);
  add('fairy','fairy','Bibbidi bobbidi boo!',[
    ['Draw a round head with a face',HEAD,FACE],
    ['Hair with a bun on top',keep(hair,HEAD),hide(bun,HEAD)],
    ['A long dress',hide(dress,HEAD)],
    ['Two arms, and feet',hide(ARM,dress,HEAD),hide(both(p('M262 470 L262 548 M288 470 L288 548')),dress),both(e(266,556,30,14))],
    ['Two pairs of wings',hide(both(p('M262 280 C200 160 90 130 50 200 C40 270 150 320 250 310 Z')),HEAD,dress,ARM),hide(both(p('M185 400 C120 380 80 420 90 470 C130 500 170 480 195 440')),dress,ARM)],
    ['A wand with a star',star(480,335,38),p('M462 362 L432 400')],
    ['Dots on the dress',c(300,300,9),both(c(265,370,9)),c(300,430,9),both(c(230,440,9))]
  ],[[300,215,SKIN],[300,115,'#ff9a4a'],[300,60,'#ff9a4a'],...two(272,172,INK),[300,350,'#ff8fc6'],...two(178,355,SKIN),...two(275,510,SKIN),...two(258,558,'#a765d8'),...two(110,220,'#dff5ff'),...two(125,440,'#dff5ff'),[480,335,GOLD],[300,300,W],...two(265,370,W),[300,430,W],...two(230,440,W)]); }
{ const hat = p('M195 165 Q300 125 405 165 Q300 195 195 165 Z'), cone = p('M230 160 C255 110 270 60 330 18 C335 70 350 115 370 160 Z'), beard = p('M232 215 C230 300 270 370 300 400 C330 370 370 300 368 215 C340 245 325 232 300 232 C275 232 260 245 232 215 Z'), robe = p('M240 265 L170 550 L430 550 L360 265 Z');
  add('wizard','wizard','Abracadabra!',[
    ['The brim of a hat',hat],
    ['A tall pointy hat',hide(cone,hat)],
    ['A head and a face',hide(c(300,190,75),hat,cone,beard),eyes(28,202,8)],
    ['A long, long beard',beard,p('M280 256 Q300 272 320 256')],
    ['A big robe',hide(robe,beard)],
    ['Two sleeves, and a magic stick',hide(both(p('M232 305 C180 340 150 390 140 430 L190 450 C195 425 205 400 220 385')),robe),p('M468 308 L468 555'),c(468,280,28)],
    ['Stars on the hat and the robe',star(305,105,22),star(240,480,26),star(355,460,26),c(300,520,8)]
  ],[[300,150,'#5b4fc0'],[270,130,'#5b4fc0'],[300,222,SKIN],[250,215,SKIN],[350,215,SKIN],...two(272,202,INK),[300,330,'#eef0f6'],[300,480,'#5b4fc0'],...two(180,400,'#7a6fe0'),[468,280,'#7ee0e8'],[305,105,GOLD],[240,480,GOLD],[355,460,GOLD],[300,520,GOLD]]); }
{ const helm = p('M215 260 L215 175 C215 75 385 75 385 175 L385 260 Q300 285 215 260 Z'), visor = box(200,165,200,52,12), body = p('M235 270 L222 430 L378 430 L365 270 Z'), shield = p('M330 330 Q400 345 470 330 C475 420 450 480 400 510 C350 480 325 420 330 330 Z'), S = '#b9c3d0';
  add('knight','knight','For the kingdom!',[
    ['A round helmet',visor,hide(helm,visor)],
    ['Holes to see through',p('M235 192 L275 192 M325 192 L365 192'),both(p('M270 232 L270 252')),p('M300 235 L300 256')],
    ['A big feather on top',hide(p('M300 105 C290 40 360 10 420 40 C390 50 400 80 370 85 C355 100 330 100 320 108'),helm)],
    ['A shield with a star',shield,star(400,410,40)],
    ['A strong body with a belt',hide(body,helm,shield),hide(p('M225 395 L375 395'),shield)],
    ['An arm with a flag',hide(tube(p('M245 300 C190 315 160 340 140 375'),19),body),hide(p('M128 540 L128 130'),tube(p('M245 300 C190 315 160 340 140 375'),19)),p('M128 130 L30 160 L128 195')],
    ['Two legs and shoes',hide(p('M240 430 L240 535 M286 430 L286 535 M314 430 L314 535 M360 430 L360 535'),shield),e(256,546,38,17),e(344,546,38,17)]
  ],[[300,130,S],[300,205,'#8d99aa'],[300,265,S],[360,60,RED],[345,345,'#2f7fe8'],[400,410,GOLD],[275,340,S],[275,412,WOOD],[175,335,S],[90,160,RED],[262,480,S],[337,480,S],[256,548,'#8d99aa'],[344,548,'#8d99aa']]); }
{ const hair = p('M228 170 C205 60 395 60 372 170 C350 158 338 140 330 118 C300 150 260 162 228 170 Z'), long = both(p('M228 150 C170 190 205 260 160 330 C200 350 235 330 245 250')), top = p('M258 238 C262 280 258 320 250 350 L350 350 C342 320 338 280 342 238 Z'), tail = p('M250 350 C225 420 270 470 330 490 C380 505 400 480 420 450 L455 490 C420 540 340 550 290 530 C210 500 190 420 250 350 Z');
  add('mermaid','mermaid','Come for a swim!',[
    ['Draw a round head with a face',HEAD,FACE],
    ['Hair on top, and long hair down the sides',keep(hair,HEAD),hide(long,HEAD,top)],
    ['A little body',hide(top,HEAD)],
    ['Two arms',hide(both(tube(p('M258 275 C225 300 205 350 215 395'),14)),top,HEAD,both(p('M228 150 C170 190 205 260 160 330 C200 350 235 330 245 250 Z')))],
    ['A long fish tail',hide(p('M250 350 C190 440 230 540 330 540 C400 540 440 500 465 450 L425 425 C405 465 370 480 345 460 C320 430 345 390 350 350'),top,both(tube(p('M258 275 C225 300 205 350 215 395'),14)))],
    ['A fin like two leaves',hide(p('M445 440 C420 390 430 330 470 310 C490 340 485 370 475 392 C500 370 540 360 565 385 C555 425 510 455 445 440 Z'),p('M250 350 C190 440 230 540 330 540 C400 540 440 500 465 450 L425 425 C405 465 370 480 345 460 C320 430 345 390 350 350 Z'))],
    ['Scales, a starfish and bubbles',p('M245 420 Q262 440 280 420 Q297 440 315 420 M250 465 Q268 485 286 465 Q304 485 322 465 M285 510 Q303 525 320 508'),star(355,115,20),c(90,150,18),c(60,100,11),c(110,90,13)]
  ],[[300,215,SKIN],[270,120,'#e8553f'],[363,150,'#e8553f'],...two(195,290,'#e8553f'),...two(272,172,INK),[300,300,'#a765d8'],...two(214,370,SKIN),[260,500,'#3fb8a0'],[460,350,'#7ee0c8'],[355,115,GOLD],[90,150,'#c9effa'],[60,100,'#c9effa'],[110,90,'#c9effa']]); }
{ const hair = p('M228 170 C205 60 395 60 372 170 C360 150 345 135 300 135 C255 135 240 150 228 170 Z'), long = p('M232 145 C175 170 175 260 190 320 C220 325 245 310 252 235'), crown = p('M240 112 L230 40 L268 78 L300 25 L332 78 L370 40 L360 112 Z'), dress = p('M258 238 C262 300 240 340 205 380 C160 430 130 490 120 545 L480 545 C470 490 440 430 395 380 C360 340 338 300 342 238 Z');
  add('princess','princess','Welcome to my castle!',[
    ['Draw a round head with a face',hide(HEAD,crown),FACE],
    ['A crown with three points',crown],
    ['Long hair',hide(keep(p('M228 180 C240 140 280 128 300 128 C320 128 360 140 372 180'),HEAD),crown),hide(both(long),HEAD,crown,dress)],
    ['A big puffy dress',hide(dress,HEAD)],
    ['Two arms',hide(both(tube(p('M258 280 C215 300 185 335 180 375'),14)),dress,HEAD,both(p('M232 145 C175 170 175 260 190 320 C220 325 245 310 252 235 Z')))],
    ['Wavy lines on the dress',keep(p('M100 480 Q150 510 200 480 Q250 510 300 480 Q350 510 400 480 Q450 510 500 480'),dress),keep(p('M200 330 L400 330'),dress)],
    ['Jewels and hearts',c(300,85,10),both(c(258,92,6)),p('M300 440 C255 410 272 375 300 398 C328 375 345 410 300 440 Z')]
  ],[[300,215,SKIN],[300,60,GOLD],[300,118,'#8a5530'],[238,150,'#8a5530'],[362,150,'#8a5530'],...two(200,250,'#8a5530'),...two(272,172,INK),[300,280,'#ff8fc6'],[220,430,'#ff8fc6'],[300,525,'#ffc6e3'],...two(180,355,SKIN),[300,85,RED],...two(258,92,'#2f7fe8'),[300,415,RED]]); }
{ const mask = p('M225 170 C240 140 280 145 300 160 C320 145 360 140 375 170 C365 205 320 205 300 185 C280 205 235 205 225 170 Z'), arm = hide(both(tube(p('M252 285 C200 270 165 230 155 170'),18)),HEAD), cape = both(p('M250 265 C190 330 150 430 130 530 Q200 515 262 465'));
  add('superhero','superhero','Up, up and away!',[
    ['Draw a round head and a smile',HEAD,grin(300,215,24,10)],
    ['A mask with eyes',mask,eyes(32,172,8)],
    ['A strong body',hide(SHIRT,HEAD),p('M234 395 L366 395')],
    ['Two arms, up in the air',hide(arm,SHIRT,HEAD)],
    ['Legs and big boots',hide(LEG,SHIRT),p('M248 490 L286 490 M314 490 L352 490'),both(p('M250 545 L225 545 Q220 570 240 570 L284 570 L284 545'))],
    ['A cape that flaps',hide(cape,SHIRT,both(tube(p('M252 285 C200 270 165 230 155 170'),18)),box(248,420,104,150,2))],
    ['A star on the chest, and hair',star(300,325,46),keep(p('M215 158 Q285 158 300 122 Q325 158 385 158'),HEAD)]
  ],[[300,235,SKIN],[262,190,RED],...two(268,172,W),[250,300,'#2f7fe8'],[300,408,GOLD],...two(168,220,'#2f7fe8'),...two(267,460,'#2f7fe8'),...two(262,530,RED),...two(180,440,RED),[300,325,GOLD],[300,109,'#5a3420'],[300,142,SKIN]]); }
{ const body = bumpy(300,340,158,16,18,1.25), face = p('M225 215 C225 150 375 150 375 215 C385 290 350 315 300 315 C250 315 215 290 225 215 Z');
  add('yeti','yeti','Brrr! Want an ice pop?',[
    ['Draw a face like a big potato',face],
    ['Shaggy fur all around',body],
    ['Two eyes, a nose and a big smile',eyes(34,220,12),e(300,245,14,9),grin(300,265,38,16)],
    ['Two teeth pointing up',both(p('M264 276 L270 252 L283 283'))],
    ['Two little horns',hide(both(p('M215 180 C170 160 150 110 160 75 C190 110 230 120 262 145')),body)],
    ['Furry arms',hide(both(tube(p('M170 330 C100 330 70 270 75 210'),26)),body)],
    ['Fluff on its tummy, and big feet',p('M250 380 L262 400 L275 380 M325 380 L338 400 L350 380 M285 435 L298 455 L312 435'),hide(both(e(225,555,62,24)),body)]
  ],[[300,190,'#8fd0f0'],[300,350,W],...two(266,220,INK),[300,245,INK],...two(272,270,W),...two(185,125,'#ffe0a8'),...two(85,260,W),...two(215,565,'#8fd0f0')]); }
{ const hat = p('M180 135 C190 60 260 50 300 20 C340 50 410 60 420 135 Q300 100 180 135 Z'), hatBand = p('M180 135 Q300 100 420 135 L412 162 Q300 130 188 162 Z'), body = p('M250 240 L228 430 L372 430 L350 240 Z');
  add('pirate','pirate','Arrr! Where is my treasure?',[
    ['A big pirate hat',hat,hatBand],
    ['A head under it',hide(HEAD,hatBand,hat)],
    ['An eye patch, an eye and a smile',e(328,180,19,17),c(272,180,9),hide(keep(p('M240 140 L315 170 M344 170 L380 150'),HEAD),hatBand,e(328,180,19,17)),grin(300,208,24,10)],
    ['A stripy shirt',hide(body,HEAD),keep(p('M200 290 L400 290 M200 325 L400 325 M200 360 L400 360 M200 395 L400 395'),body)],
    ['Two arms, one with a hook',hide(tube(p('M250 285 C205 305 180 340 170 385'),17),body),hide(tube(p('M350 285 C395 305 420 330 428 360'),17),body),hide(p('M430 378 L432 400 C470 395 470 445 435 440'),tube(p('M350 285 C395 305 420 330 428 360'),17))],
    ['Legs and boots',hide(LEG,body),both(p('M244 510 L290 510 L290 560 L215 560 Q215 535 244 535 Z'))],
    ['Crossed bones and a face on the hat',c(300,72,19),eyes(7,70,3)]
  ],[[230,95,INK],[300,125,GOLD],[270,225,SKIN],[302,154,SKIN],[356,157,SKIN],[328,180,INK],[272,180,INK],[300,265,RED],[300,308,W],[300,342,RED],[300,378,W],[300,412,RED],[175,360,W],[420,335,W],...two(267,470,'#2f5fa8'),...two(262,540,INK),[300,83,W]]); }
{ const slit = box(238,145,124,50,24), body = SHIRT;
  add('ninja','ninja','Hi-yah! Shhh...',[
    ['Draw a round head',HEAD],
    ['A window for the eyes',slit,eyes(26,170,9),both(p('M252 152 L288 160'))],
    ['Two ribbons flying at the back',hide(p('M368 150 C420 120 450 150 500 115 L510 145 C460 180 430 150 374 178 M374 178 C420 190 440 220 480 215 L475 245 C430 250 410 215 362 215'),HEAD)],
    ['A body with a belt',hide(body,HEAD),p('M236 370 L364 370 M233 400 L367 400')],
    ['Two arms, ready to go',hide(tube(p('M250 285 C190 300 150 280 130 230'),18),body,HEAD),hide(tube(p('M350 285 C400 310 440 310 470 285'),18),body,HEAD)],
    ['One leg down and one leg kicking',hide(p('M240 410 L240 550 L290 550 L290 415'),body),hide(tube(p('M340 405 C390 430 440 440 500 415'),24),body)],
    ['A shiny throwing star',spiky(90,130,14,44,4),c(90,130,6)]
  ],[[300,115,'#3b3f5c'],[300,185,SKIN],...two(274,170,INK),[440,145,RED],[430,215,RED],[300,320,'#3b3f5c'],[300,385,RED],[300,411,'#3b3f5c'],[150,270,'#3b3f5c'],[430,300,'#3b3f5c'],[265,500,'#3b3f5c'],[430,432,'#3b3f5c'],[97,109,'#c3ccd8']]); }

Group('Things that go');
{ const R = [[150,470,48,20],[440,470,48,20]], wh = R.flatMap(q => wheel(...q)), body = p('M40 470 L40 180 Q42 155 70 155 L460 155 Q485 158 490 200 L495 320 L555 335 Q568 340 568 360 L568 470 Z');
  add('bus','school bus','The wheels go round and round!',[
    ['Two round wheels',wh],
    ['A long bus with a nose in front',hide(body,wh)],
    ['Four square windows',box(65,190,75,75,8),box(160,190,75,75,8),box(255,190,75,75,8),box(425,190,50,85,8)],
    ['A door',p('M352 440 L352 190 L405 190 L405 440 Z M378 190 L378 440')],
    ['A long stripe',hide(p('M40 310 L352 310 M40 340 L352 340 M405 310 L495 310 M405 340 L556 340'),wh)],
    ['A light in front and one on the roof',hide(p('M568 375 L548 375 Q538 392 548 410 L568 410'),wh),p('M120 155 L120 138 L160 138 L160 155')],
    ['Friends in the windows',c(102,240,17),c(197,240,17),c(292,240,17),p('M96 246 Q102 252 108 246 M191 246 Q197 252 203 246 M286 246 Q292 252 298 246')]
  ],[...rims(R),[60,290,'#ffc02e'],[60,400,'#ffc02e'],[450,300,'#ffc02e'],[450,390,'#ffc02e'],...[75,170,265].map(x => [x,205,GLASS]),[450,230,GLASS],[365,320,GLASS],[392,320,GLASS],[200,325,INK],[450,326,INK],[556,392,W],[140,147,RED],...[102,197,292].map((x,i) => [x,234,['#ffd9b8','#c98f64','#f3c79a'][i]])]); }
{ const R = [[165,440,52,22],[435,440,52,22]], wh = R.flatMap(q => wheel(...q)), body = p('M45 450 L45 350 Q60 325 130 320 L470 320 Q550 330 558 380 L558 450 Z');
  add('policecar','police car','Nee-naw, nee-naw!',[
    ['Two wheels',wh],
    ['A long low car',hide(body,wh)],
    ['A roof',hide(p('M150 330 L205 225 Q210 215 225 215 L365 215 Q380 215 390 228 L455 330'),body)],
    ['Two windows',p('M190 308 L228 238 L292 238 L292 308 Z M312 238 L362 238 L412 308 L312 308 Z')],
    ['A flashing light on top',p('M255 215 L255 190 L345 190 L345 215 M300 190 L300 215'),p('M240 170 L218 150 M300 165 L300 138 M360 170 L382 150')],
    ['A star on the door',star(300,382,40)],
    ['A dark stripe and a light',hide(p('M232 320 L232 450 M368 320 L368 450'),wh),e(540,372,10,16)]
  ],[...rims(R),[80,380,INK],[250,350,W],[440,355,INK],[300,226,W],[250,280,GLASS],[340,280,GLASS],[277,202,RED],[322,202,'#2f7fe8'],[300,382,GOLD],[540,372,GOLD]]); }
{ const track = box(70,455,300,80,40), arm1 = p('M285 330 L400 130 L440 152 L335 350 Z'), arm2 = p('M398 122 L445 118 L535 300 L500 318 Z'), Y = '#ffc02e';
  add('digger','digger','Dig dig dig!',[
    ['A long track with three wheels in it',track,c(112,495,22),c(220,495,22),c(328,495,22)],
    ['A flat body on top',hide(box(90,340,270,95,14),arm1),p('M190 435 L190 455 M250 435 L250 455')],
    ['A cab with a window',hide(p('M115 345 L115 200 L250 200 L275 345'),box(90,340,270,95,14)),p('M140 320 L140 225 L232 225 L248 320 Z')],
    ['A long arm going up',arm1],
    ['And another arm going down',hide(arm2,arm1)],
    ['A bucket with teeth',hide(p('M480 305 L555 300 C575 360 540 410 470 400 L450 385 L468 370 L452 355 L472 342 Z'),arm2)],
    ['A pile of dirt',p('M400 535 C420 470 450 480 475 450 C510 440 550 480 580 535 Z'),c(470,505,6),c(510,490,6),c(530,515,6)]
  ],[[165,470,TIRE],[112,495,RIM],[220,495,RIM],[328,495,RIM],[200,390,Y],[220,445,GRAY],[125,270,Y],[190,280,GLASS],[365,240,Y],[470,220,Y],[520,360,GRAY],[490,470,WOOD]]); }
{ const R = [[140,460,55,22],[300,460,55,22],[475,460,55,22]], wh = R.flatMap(q => wheel(...q)), cab = p('M395 420 L395 210 L490 210 Q505 212 512 300 L560 320 L560 420 Z'), bed = p('M40 235 L375 235 L355 395 L85 395 Z');
  add('dumptruck','dump truck','Beep, beep, beep!',[
    ['Three big wheels',wh],
    ['A big bed for the rocks',bed],
    ['The cab in front',hide(cab,wh)],
    ['A bar to join them',hide(p('M90 395 L80 395 L80 425 L395 425 M350 395 L395 395'),wh)],
    ['A window and a light',p('M420 235 L478 235 L488 300 L420 300 Z'),e(545,360,10,16)],
    ['A pile of rocks',p('M65 235 C70 190 115 180 135 200 C145 150 215 145 225 190 C245 160 300 165 305 205 C335 195 355 215 355 235'),p('M135 200 Q150 215 145 235 M225 190 Q215 215 225 235 M305 205 Q290 215 292 235')],
    ['Lines on the bed',p('M130 240 L145 392 M205 240 L212 392 M285 240 L280 392')]
  ],[...rims(R),...[90,170,250,320].map(x => [x,320,'#ff9a2e']),[440,390,'#ff9a2e'],[90,410,GRAY],[220,410,GRAY],[380,410,GRAY],[450,270,GLASS],[545,360,GOLD],[105,215,'#a3aab5'],[185,200,'#8a919e'],[260,205,'#a3aab5'],[325,220,'#8a919e']]); }
{ const R = [[135,430,85,30],[465,430,85,30]], wh = R.flatMap(q => wheel(...q)), tank = p('M230 285 C260 235 360 235 395 285 L365 330 L245 330 Z'), seat = p('M95 285 C130 270 190 285 240 300 L245 330 L180 335 C150 320 110 320 95 285 Z');
  add('motorcycle','motorcycle','Vrooom! Hold on tight!',[
    ['Two big wheels',wh],
    ['A gas tank in the middle',tank],
    ['A long seat',hide(seat,tank)],
    ['The engine',box(235,345,125,95,18),p('M255 370 L340 370 M255 393 L340 393 M255 416 L340 416')],
    ['Bars to the wheels and the handlebar',hide(p('M385 270 L450 405 M405 262 L478 402'),tank,wh),hide(p('M400 280 L370 200 L320 195'),tank),p('M235 400 L163 422')],
    ['A round light in front',hide(c(420,240,26),tank)],
    ['A pipe with smoke, and the road',p('M20 517 L580 517'),cloud(40,330,18)]
  ],[...rims(R),[310,290,RED],[170,305,INK],[245,355,'#a3aab5'],[300,382,'#c3ccd8'],[420,240,GOLD],[40,330,'#e9edf2']]); }
{ const W1 = c(150,420,100), W2 = c(450,420,100);
  add('bicycle','bicycle','Ring ring!',[
    ['Two big circles',W1,W2],
    ['A small circle in the middle of each',c(150,420,14),c(450,420,14)],
    ['A triangle frame',p('M164 417 L290 420 L235 270 L158 408 M235 270 L400 255 L290 420')],
    ['A line to the front wheel, and handlebars',p('M445 407 L395 225 L350 215 M395 225 L430 200')],
    ['A seat',p('M235 270 L222 232'),p('M180 225 C200 210 250 212 270 228 C250 245 200 245 180 225 Z')],
    ['Pedals',c(290,420,22),p('M290 442 L290 470 M270 470 L312 470')],
    ['A basket with a flower',p('M425 235 L520 235 L505 300 L440 300 Z'),p('M429 257 L515 257 M434 279 L510 279'),p('M475 235 L475 205'),c(475,175,9),bumpy(475,175,21,5,10)]
  ],[[150,420,RED],[450,420,RED],[290,420,GRAY],[270,350,'#8fdcf5'],[200,370,W],[225,228,INK],[475,246,'#d99a54'],[475,268,'#d99a54'],[475,290,'#d99a54'],[475,175,GOLD],[475,159,'#ff6fae']]); }
{ const deck = p('M40 250 C70 300 100 305 130 305 L470 305 C500 305 530 300 560 250 L580 262 C555 325 520 335 480 335 L120 335 C80 335 45 325 20 262 Z'), wh = [...wheel(170,390,34,12),...wheel(430,390,34,12)];
  add('skateboard','skateboard','Kickflip!',[
    ['A long board that curves up',deck],
    ['Two wheels',wh],
    ['Little pieces to hold the wheels',both(p('M145 335 L158 360 M195 335 L182 360'))],
    ['A helmet sitting on top',p('M215 285 C205 150 395 150 385 285 Q300 262 215 285 Z')],
    ['Stripes and holes on the helmet',p('M300 185 L300 215 M255 200 L250 230 M345 200 L350 230'),keep(p('M210 255 Q300 230 390 255'),p('M215 285 C205 150 395 150 385 285 Q300 262 215 285 Z'))],
    ['The ground, and lines to show it is fast',p('M20 426 L580 426'),p('M20 200 L110 200 M40 165 L130 165 M10 130 L90 130')],
    ['A lightning bolt',p('M500 60 L455 140 L495 140 L470 210 L545 115 L505 115 L530 60 Z')]
  ],[[300,320,'#39b8c8'],[170,365,'#ff8a1f'],[430,365,'#ff8a1f'],[170,390,W],[430,390,W],[275,215,RED],[300,258,GOLD],[500,100,GOLD]]); }
{ const dome = p('M200 235 C200 90 400 90 400 235 Z'), dish = e(300,265,235,62), beam = p('M210 325 L130 550 L470 550 L390 325 Z');
  add('ufo','UFO','Beep boop! We come in peace!',[
    ['A wide flat oval',dish],
    ['A glass dome on top',hide(dome,dish)],
    ['A little alien inside',hide(c(300,180,34),dish),eyes(12,174,7),grin(300,190,10,4)],
    ['Lights along the middle',both(c(130,265,15)),both(c(212,285,16)),c(300,293,16)],
    ['A beam of light going down',hide(beam,dish)],
    ['A cookie floating up',c(300,440,42),c(285,425,6),c(315,430,6),c(292,455,6),c(318,458,5)],
    ['Stars and the moon',star(80,90,26),star(520,110,30),star(470,40,18)]
  ],[[300,250,'#a765d8'],[230,190,GLASS],[300,157,'#8fe07a'],...two(288,174,INK),...two(130,265,GOLD),...two(212,285,RED),[300,293,GOLD],[190,500,'#fff6b8'],[300,470,'#d99a54'],[285,425,'#5a3420'],[315,430,'#5a3420'],[292,455,'#5a3420'],[80,90,GOLD],[520,110,GOLD],[470,40,GOLD]]); }
{ const R = [[130,465,50,20],[250,465,50,20],[475,465,50,20]], wh = R.flatMap(q => wheel(...q)), cab = p('M400 430 L400 215 L495 215 Q512 218 518 305 L565 322 L565 430 Z'), drum = p('M60 300 L95 210 C180 150 290 150 365 215 L385 330 C310 390 190 400 95 375 Z');
  add('cementmixer','cement mixer','Round and round it goes!',[
    ['Three wheels',wh],
    ['The cab in front',hide(cab,wh)],
    ['A big round drum',hide(drum,cab)],
    ['Swirly stripes on the drum',keep(p('M170 130 C140 220 170 320 230 410 M260 130 C230 220 260 320 320 400'),drum)],
    ['A bar underneath',hide(p('M60 430 L400 430 M60 430 L60 402 L400 402'),wh,drum)],
    ['A window and a light',p('M425 240 L484 240 L494 305 L425 305 Z'),e(550,365,10,16)],
    ['The road',p('M20 516 L580 516')]
  ],[...rims(R),[450,400,'#2f7fe8'],[120,290,W],[210,270,RED],[330,290,W],[75,416,GRAY],[190,416,GRAY],[360,416,GRAY],[455,275,GLASS],[550,365,GOLD]]); }
{ const hull = p('M60 380 L60 320 L150 330 L150 380 L450 380 L470 320 L560 300 C545 420 500 500 420 510 L180 510 C110 500 65 450 60 380 Z'), sail = p('M165 120 Q300 90 435 120 Q470 220 435 320 Q300 290 165 320 Q130 220 165 120 Z');
  add('pirateship','pirate ship','Yo ho ho!',[
    ['A big wooden ship',hull],
    ['A huge sail, puffed up by the wind',sail],
    ['The mast behind it',hide(p('M291 380 L291 40 L309 40 L309 380'),sail,hull)],
    ['A flag at the top',p('M309 45 L385 62 L309 85')],
    ['A silly skull on the sail',p('M255 200 C250 130 350 130 345 200 C345 220 330 225 325 230 L325 250 L275 250 L275 230 C270 225 255 220 255 200 Z'),eyes(20,195,11),p('M290 235 L290 250 M310 235 L310 250')],
    ['Round windows and wood lines',c(200,430,18),c(300,430,18),c(400,430,18),keep(p('M40 470 L560 470'),hull)],
    ['Waves',hide(p('M15 505 Q50 475 85 505 Q120 535 155 505 M445 505 Q480 475 515 505 Q550 535 585 505'),hull),p('M170 550 Q205 525 240 550 Q275 575 310 550 Q345 525 380 550')]
  ],[[250,410,WOOD],[300,490,'#8a5530'],[180,260,W],[300,60,'#8a5530'],[300,345,'#8a5530'],[330,65,INK],[300,165,'#eef0f6'],...two(280,195,INK),...[200,300,400].map(x => [x,430,GOLD])]); }
{ const R = [[150,460,50,20],[440,460,50,20]], wh = R.flatMap(q => wheel(...q)), body = p('M50 460 L50 200 Q52 180 75 180 L380 180 L380 220 L455 220 Q475 224 490 310 L548 330 Q560 335 560 355 L560 460 Z');
  add('ambulance','ambulance','Wee-oo! Help is on the way!',[
    ['Two wheels',wh],
    ['A tall box with a front',hide(body,wh)],
    ['A line for the driver\'s door',hide(p('M365 183 L365 460'),wh)],
    ['A window in front',p('M390 245 L445 245 Q458 250 468 315 L390 315 Z')],
    ['A big plus sign',p('M185 220 L225 220 L225 260 L265 260 L265 300 L225 300 L225 340 L185 340 L185 300 L145 300 L145 260 L185 260 Z')],
    ['A flashing light',p('M180 180 L180 155 Q180 145 210 145 Q240 145 240 155 L240 180'),p('M165 140 L145 122 M210 128 L210 102 M255 140 L275 122')],
    ['A stripe and a light in front',hide(p('M50 365 L365 365 M50 392 L365 392'),wh),hide(e(550,385,10,17),p('M560 300 L600 300 L600 460 L560 460 Z'))]
  ],[...rims(R),[80,220,W],[80,425,W],[420,360,W],[80,378,RED],[430,280,GLASS],[205,280,RED],[210,165,'#2f7fe8'],[548,385,GOLD]]); }
{ const body = p('M150 330 C180 270 300 260 400 275 C440 285 450 330 440 360 C400 400 250 390 60 325 Z'), top = box(215,165,240,30,14), low = box(200,390,260,30,14), R2 = '#e8553f';
  add('biplane','stunt plane','Loop-de-loop!',[
    ['A long body, thin at the back',body],
    ['A wing on top and a wing below',top,hide(low,body)],
    ['Sticks to hold the wings',hide(p('M250 195 L260 280 M420 195 L415 285 M255 370 L245 390 M415 375 L425 390'),body)],
    ['A tail',hide(p('M130 330 L60 240 L110 235 L185 300'),body)],
    ['A propeller',hide(c(460,322,20),body),hide(e(482,265,13,55),c(460,322,20)),hide(e(482,380,13,55),c(460,322,20))],
    ['Two wheels',p('M290 420 L275 450 M340 420 L355 450'),c(268,472,24),c(362,472,24)],
    ['A pilot with a scarf',hide(c(325,240,28),body),c(334,238,4),hide(p('M300 252 C270 240 250 262 225 245 L228 268 C255 280 275 262 302 268'),body,c(325,240,28)),cloud(110,130,38),cloud(520,520,38)]
  ],[[300,330,R2],[330,180,GOLD],[320,405,GOLD],[110,270,GOLD],[467,322,GRAY],[482,250,WOOD],[482,395,WOOD],[268,472,TIRE],[362,472,TIRE],[318,240,SKIN],[260,260,W],[110,130,SKY],[520,520,SKY]]); }
{ const hull = p('M40 350 L470 340 C520 340 560 320 580 300 C565 400 510 460 430 465 L90 465 C60 440 45 400 40 350 Z'), glass = p('M290 343 L330 255 L420 250 L400 341 Z');
  add('speedboat','speedboat','Splash! Zoom zoom!',[
    ['A long pointy boat',hull],
    ['A window for the driver',glass],
    ['The driver',hide(c(230,250,38),glass),c(246,242,6),p('M238 262 Q250 270 260 260'),p('M205 300 L195 344 M255 300 L265 344 M205 300 Q230 285 255 300')],
    ['A motor at the back',hide(p('M70 350 L70 290 Q70 275 95 275 Q120 275 120 290 L120 348'),hull),p('M70 310 L120 310')],
    ['Two stripes',keep(p('M20 395 L600 372 M20 420 L600 397'),hull)],
    ['Splashy water',hide(p('M15 470 Q50 440 85 470 Q120 500 155 470 Q190 440 225 470 Q260 500 295 470 Q330 440 365 470 Q400 500 435 470 Q470 440 505 470 Q540 500 580 470'),hull),p('M100 530 Q130 510 160 530 Q190 550 220 530 M350 540 Q380 520 410 540 Q440 560 470 540')],
    ['The sun and a cloud',c(500,110,44),cloud(120,120,46)]
  ],[[300,370,RED],[300,396,W],[300,440,RED],[350,300,GLASS],[225,265,SKIN],[246,242,INK],[230,320,'#2f7fe8'],[95,292,GRAY],[95,330,'#4a4550'],[500,110,GOLD],[120,120,SKY]]); }
{ const run = p('M60 470 L470 470 C560 470 570 380 510 370 C480 368 475 400 500 405'), seat = p('M85 395 L470 395 L470 360 L85 360 Z'), sack = p('M115 360 C80 260 130 210 190 200 L200 175 L250 175 L255 200 C330 220 350 290 325 360 Z');
  add('sled','sled full of presents','Whee! Ho ho ho!',[
    ['A long runner with a curly front',tube(run,8)],
    ['A flat seat',seat],
    ['Legs to hold it up',p('M130 395 L130 462 M250 395 L250 462 M400 395 L400 462')],
    ['A big sack',sack,p('M192 200 Q225 212 257 200')],
    ['A present next to it',hide(box(345,270,105,90,5),sack),p('M397 270 L397 360'),p('M397 270 C340 215 335 280 397 270 M397 270 C455 215 460 280 397 270')],
    ['Something sticking out of the sack, and stars',star(222,290,38)],
    ['Snowflakes',p('M500 110 L500 170 M474 125 L526 155 M474 155 L526 125 M90 90 L90 140 M68 102 L112 128 M68 128 L112 102'),c(380,130,8),c(300,90,8),c(540,260,8)]
  ],[[200,470,'#c98a4a'],[300,378,RED],[150,320,'#3f9e45'],[225,188,'#3f9e45'],[222,290,GOLD],[370,330,'#2f7fe8'],[425,330,'#2f7fe8'],[372,257,GOLD],[422,257,GOLD],[380,130,'#d6effa'],[300,90,'#d6effa'],[540,260,'#d6effa']]); }

Group('Yummy food');
{ const a = p('M300 190 C250 140 120 150 115 300 C115 430 200 530 255 530 C280 530 285 518 300 518 C315 518 320 530 345 530 C400 530 485 430 485 300 C480 150 350 140 300 190 Z');
  add('apple','apple','Crunch!',[
    ['A round apple with a dip at the top',a],
    ['A stem',p('M300 190 C295 150 300 110 325 80')],
    ['A leaf',p('M312 130 C340 80 410 70 445 100 C420 145 360 155 312 130 Z'),p('M312 130 Q370 115 415 105')],
    ['Two happy eyes',eyes(60,310,14)],
    ['A big smile',grin(300,350,50,22)],
    ['A shiny spot',p('M160 260 Q170 215 210 200')],
    ['A worm saying hi',hide(tube(p('M450 400 C500 410 530 380 525 330'),17),a),c(520,325,4),c(533,325,4)]
  ],[[300,250,RED],[365,105,'#6cc544'],[380,132,'#6cc544'],...two(240,310,INK),[505,390,'#b6e85a']]); }
{ const b = p('M150 90 C130 100 135 120 145 130 C120 300 220 480 440 500 C470 505 490 480 470 460 C330 420 250 280 190 125 C195 100 175 80 150 90 Z');
  add('banana','banana','Go bananas!',[
    ['A long curvy banana',b],
    ['A line along the side',p('M165 135 C160 300 270 450 455 478')],
    ['The dark tip and stem',keep(p('M130 132 L200 118'),b),keep(p('M440 440 L425 510'),b)],
    ['Eyes and a smile',c(212,300,9),c(252,288,9),p('M218 330 Q246 338 260 314')],
    ['Two arms, waving',hide(tube(p('M175 330 C120 330 90 290 85 240'),10),b),hide(tube(p('M320 370 C380 340 400 290 450 280'),10),b)],
    ['Two legs with shoes',hide(p('M250 440 L225 520 M330 480 L320 545'),b),e(212,530,26,13),e(308,556,26,13)]
  ],[[205,220,'#ffe03c'],[170,280,'#ffcf2a'],[160,105,'#7a4a26'],[455,488,'#7a4a26'],[455,468,'#7a4a26'],[212,300,INK],[252,288,INK],[100,300,'#ffe03c'],[395,310,'#ffe03c'],[212,530,RED],[308,556,RED]]); }
{ const s = p('M300 200 C220 150 110 180 115 290 C125 400 230 510 300 545 C370 510 475 400 485 290 C490 180 380 150 300 200 Z'), leaf = p('M300 215 L255 250 L240 195 L175 200 L215 155 L180 110 L245 120 L275 75 L300 125 L325 75 L355 120 L420 110 L385 155 L425 200 L360 195 L345 250 Z');
  add('strawberry','strawberry','Berry nice to meet you!',[
    ['Pointy leaves, like a star',leaf],
    ['A berry shape underneath',hide(s,leaf)],
    ['Two eyes and a smile',eyes(50,310,13),grin(300,340,36,16)],
    ['Seeds all over',...[[165,260],[180,340],[230,265],[225,410],[300,430],[300,490],[260,460]].map(([x,y]) => x===300 ? e(x,y,6,9) : both(e(x,y,6,9))),e(300,285,6,9)],
    ['A little stem',hide(p('M290 105 C285 70 290 45 305 25 L325 35 C312 55 310 80 312 105'),leaf)]
  ],[[300,380,RED],[300,170,'#4fae3c'],...two(250,310,INK),...[[165,260],[180,340],[230,265],[225,410],[260,460]].flatMap(q => two(...q,GOLD)),[300,430,GOLD],[300,490,GOLD],[300,285,GOLD],[303,60,'#4fae3c']]); }
{ const out = p('M50 220 L550 220 C550 380 440 500 300 500 C160 500 50 380 50 220 Z');
  add('watermelon','watermelon','Splat! Spit the seeds!',[
    ['A big half circle',out],
    ['A line inside, near the edge',p('M85 220 C95 370 190 465 300 465 C410 465 505 370 515 220')],
    ['Another line inside',p('M112 220 C122 350 205 438 300 438 C395 438 478 350 488 220')],
    ['Seeds like drops',...[[170,260],[215,330],[250,265],[300,400],[240,395]].map(([x,y]) => { const s = p(`M${x} ${y-13} C${x-14} ${y+4} ${x-8} ${y+12} ${x} ${y+12} C${x+8} ${y+12} ${x+14} ${y+4} ${x} ${y-13} Z`); return x===300 ? s : both(s); })],
    ['Eyes and a smile',eyes(30,310,10),grin(300,335,26,12)],
    ['A splash of juice',p('M350 180 L372 160 M390 185 L420 172 M330 170 L334 145')]
  ],[[70,250,'#3f9e45'],[100,250,'#e2f7c8'],[300,250,'#ff5f6f'],...[[170,263],[215,333],[250,268],[240,398]].flatMap(q => two(...q,INK)),[300,403,INK],...two(270,310,INK)]); }
{ const b = e(300,390,120,160), leaves = both(p('M300 240 C260 200 210 190 165 205 C190 170 220 165 245 170 C220 130 215 100 225 70 C255 90 270 115 280 140 C285 100 290 60 300 30')), L = p('M300 240 C260 200 210 190 165 205 C190 170 220 165 245 170 C220 130 215 100 225 70 C255 90 270 115 280 140 C285 100 290 60 300 30 C310 60 315 100 320 140 C330 115 345 90 375 70 C385 100 380 130 355 170 C380 165 410 170 435 205 C390 190 340 200 300 240 Z');
  add('pineapple','pineapple','Spiky outside, sweet inside!',[
    ['Pointy leaves on top',L],
    ['A big oval underneath',hide(b,L)],
    ['Lines going down one way',hide(keep(p('M150 310 L400 560 M200 250 L460 510 M270 210 L480 420'),b),L)],
    ['Lines going the other way',hide(keep(p('M450 310 L200 560 M400 250 L140 510 M330 210 L120 420'),b),L)],
    ['A big hot sun',c(90,110,42),p('M90 50 L90 30 M35 75 L18 62 M145 75 L162 62 M28 120 L8 124 M152 120 L172 124 M50 158 L36 174 M130 158 L144 174')],
    ['The ground',hide(p('M20 545 L580 545'),b)]
  ],[[300,130,'#3f9e45'],...Array.from({length:24},(_,j) => Array.from({length:18},(_,i) => [198+i*12,262+j*12])).flat().filter(([x,y]) => ((x-300)/106)**2+((y-390)/146)**2<1).map(q => [...q,'#ffc02e']),[90,110,GOLD]]); }
{ const car = p('M215 190 C250 160 350 160 385 190 C400 300 340 480 300 565 C260 480 200 300 215 190 Z');
  add('carrot','carrot','What\'s up, bunny?',[
    ['A long pointy carrot',car],
    ['Leaves like feathers on top',hide(bumpy(300,100,48,8,16,1.3),car),hide(both(p('M250 170 C190 160 170 100 200 60 C240 80 255 110 262 140')),car,bumpy(300,100,48,8,16,1.3))],
    ['Two eyes and a smile',eyes(30,255,11),grin(300,280,26,12)],
    ['Little lines on the sides',p('M222 300 L255 306 M365 335 L335 340 M245 380 L272 385 M340 420 L318 424 M272 465 L292 468')],
    ['Two arms',hide(both(tube(p('M225 290 C170 300 140 270 130 220'),11)),car)],
    ['The ground it grew in',hide(p('M20 500 L580 500'),car),p('M90 540 L130 540 M450 545 L500 545 M190 565 L220 565')]
  ],[[300,220,'#ff8a2e'],[300,100,'#4fae3c'],...two(210,110,'#6cc544'),...two(270,255,INK),...two(155,280,'#ff8a2e')]); }
{ const a = c(200,420,100), b = c(410,400,100);
  add('cherries','cherries','Two is better than one!',[
    ['Two round cherries',a,b],
    ['Two long stems that meet',p('M205 330 C210 220 260 130 340 70 M405 305 C400 210 380 130 340 70')],
    ['A big leaf',p('M340 70 C400 20 500 40 530 100 C470 140 380 130 340 70 Z'),p('M340 70 Q430 75 495 95')],
    ['Eyes on both of them',c(165,410,10),c(230,410,10),c(378,390,10),c(442,390,10)],
    ['Two smiles',grin(198,432,26,12),grin(410,412,26,12)],
    ['Shiny spots',p('M125 390 Q135 355 165 345 M335 370 Q345 338 375 326')]
  ],[[200,480,RED],[410,470,RED],[430,50,'#4fae3c'],[430,105,'#4fae3c'],...[[165,410],[230,410],[378,390],[442,390]].map(q => [...q,INK])]); }
{ const pop = p('M180 420 L180 190 C180 30 420 30 420 190 L420 420 Q420 440 400 440 L200 440 Q180 440 180 420 Z');
  add('popsicle','ice pop','Brrr! So cold!',[
    ['A tall shape, round at the top',pop],
    ['A stick',p('M270 440 L270 545 Q300 580 330 545 L330 440')],
    ['Two lines for three colors',p('M180 200 Q240 225 300 200 Q360 175 420 200 M180 325 Q240 350 300 325 Q360 300 420 325')],
    ['Eyes and a smile',eyes(45,250,13),grin(300,275,32,14)],
    ['A shiny line',p('M215 180 Q215 130 250 105')],
    ['Drips, because it is melting',...[[215,480],[385,480],[395,540]].map(([x,y]) => p(`M${x} ${y-20} C${x-17} ${y+3} ${x-11} ${y+16} ${x} ${y+16} C${x+11} ${y+16} ${x+17} ${y+3} ${x} ${y-20} Z`))]
  ],[[330,130,RED],[300,240,W],[300,390,'#2f7fe8'],[300,500,'#e8c08a'],...two(255,250,INK),[215,484,'#2f7fe8'],[385,484,'#2f7fe8'],[395,544,'#2f7fe8']]); }
{ const dog = tube(p('M85 285 C200 330 400 330 515 285'),42), bun = p('M75 330 C60 460 160 490 300 490 C440 490 540 460 525 330 Q300 400 75 330 Z');
  add('hotdog','hot dog','Not a real dog! Woof?',[
    ['The bun, like a big smile',bun],
    ['A long sausage on top',hide(dog,bun)],
    ['The back of the bun',hide(p('M95 260 C130 190 470 190 505 260'),dog)],
    ['A zigzag of mustard',p('M120 292 L160 325 L195 292 L235 335 L270 298 L305 338 L340 298 L375 332 L410 292 L445 322 L480 288')],
    ['Two eyes on the bun',eyes(45,425,11)],
    ['A smile',grin(300,440,30,12)],
    ['Steam, because it is hot',p('M210 170 C190 145 230 125 210 95 M300 160 C280 135 320 115 300 80 M390 170 C370 145 410 125 390 95')]
  ],[[300,470,'#e8a552'],[300,215,'#f0bd78'],[70,280,'#c8502f'],[300,362,'#c8502f'],[300,285,'#c8502f'],...two(255,425,INK)]); }
{ const shell = p('M60 420 C60 180 540 180 540 420 Q540 440 520 440 L80 440 Q60 440 60 420 Z');
  add('taco','taco','It\'s taco time!',[
    ['A big half circle shell',shell],
    ['Wavy lettuce peeking out',hide(p('M75 360 C40 330 60 290 95 295 C85 250 125 225 160 240 C165 195 220 180 250 205 C270 165 330 165 350 205 C380 180 435 195 440 240 C475 225 515 250 505 295 C540 290 560 330 525 360'),shell)],
    ['Round tomatoes behind',hide(both(c(150,205,36)),p('M75 360 C40 330 60 290 95 295 C85 250 125 225 160 240 C165 195 220 180 250 205 C270 165 330 165 350 205 C380 180 435 195 440 240 C475 225 515 250 505 295 C540 290 560 330 525 360 Z')),hide(c(300,150,38),p('M75 360 C40 330 60 290 95 295 C85 250 125 225 160 240 C165 195 220 180 250 205 C270 165 330 165 350 205 C380 180 435 195 440 240 C475 225 515 250 505 295 C540 290 560 330 525 360 Z'))],
    ['Two eyes and a smile',eyes(60,350,14),grin(300,375,42,18)],
    ['Spots on the shell',c(120,390,8),c(170,320,7),c(300,270,8),c(430,320,7),c(485,385,8),c(230,290,6),c(380,275,6)]
  ],[[300,310,'#ffc85a'],[70,330,'#6cc544'],[300,190,'#6cc544'],[150,185,RED],[450,185,RED],[300,135,RED],...two(240,350,INK),...[[120,390],[170,320],[300,270],[430,320],[485,385]].map(q => [...q,'#e09a30'])]); }
{ const cup = p('M150 290 Q300 340 450 290 L410 550 L190 550 Z');
  add('fries','french fries','Dip me!',[
    ['A paper cup',cup],
    ['Tall fries sticking out',...[[158,150],[208,85],[258,125],[308,60],[358,110],[402,160]].map(([x,y]) => hide(p(`M${x} 330 L${x} ${y} L${x+40} ${y} L${x+40} 330`),cup))],
    ['Two eyes',eyes(45,410,13)],
    ['A smile',grin(300,435,34,14)],
    ['Stripes on the cup',keep(both(p('M190 280 L222 560')),cup)],
    ['A blob of ketchup',p('M470 520 C450 470 510 460 520 490 C560 480 580 530 545 550 L475 550 C450 548 455 525 470 520 Z')]
  ],[...[178,228,278,328,378,422].map((x,i) => [x,230,i%2 ? '#ffc93c' : '#ffd96a']),[300,370,RED],...two(185,420,W),...two(255,410,INK),[510,515,RED]]); }
{ const s = [Array.from({length:260},(_,i) => { const a = i/259*Math.PI*6, r = 6+i/259*130; return [300+Math.cos(a)*r,215+Math.sin(a)*r]; })];
  add('lollipop','lollipop','Lick lick lick!',[
    ['A big circle',c(300,215,160)],
    ['A swirl from the middle to the edge',s],
    ['A long stick',hide(p('M289 370 L289 580 L311 580 L311 370'),c(300,215,160))],
    ['A bow on the stick',hide(both(p('M286 430 C250 385 190 385 195 430 C190 475 250 475 286 430 Z')),box(289,370,22,210,1))],
    ['Sparkles',star(80,90,26),star(520,110,22),star(90,330,20)]
  ],[[300,65,'#ff7fb5'],[300,215,'#8fdcf5'],[300,560,W],[300,400,W],...two(230,430,'#a765d8'),[80,90,GOLD],[520,110,GOLD],[90,330,GOLD]]); }
{ const low = box(110,380,380,140,14), top = box(170,250,260,130,14), drip = p('M170 285 Q200 330 235 300 Q265 340 300 300 Q335 340 365 300 Q400 330 430 285');
  add('cake','birthday cake','Happy birthday! Blow!',[
    ['A wide box for the cake',low],
    ['A smaller box on top',hide(top,low)],
    ['Drippy icing on the top',drip],
    ['Drippy icing on the bottom',p('M110 420 Q145 465 180 430 Q220 470 260 430 Q300 470 340 430 Q380 470 420 430 Q455 465 490 420')],
    ['Three candles',...[215,300,385].map(x => p(`M${x-11} 250 L${x-11} 175 L${x+11} 175 L${x+11} 250`))],
    ['Three little flames',...[215,300,385].map(x => p(`M${x} 115 C${x-22} 145 ${x-15} 168 ${x} 168 C${x+15} 168 ${x+22} 145 ${x} 115 Z`))],
    ['A plate, and dots',p('M70 520 L530 520 Q520 555 480 555 L120 555 Q80 555 70 520 Z'),...[150,225,300,375,450].map(x => c(x,490,8)),both(c(245,355,7)),c(300,358,7)]
  ],[[300,400,W],[200,500,'#ff9fc0'],[300,268,W],[200,350,'#ffc6e3'],[215,215,'#2f7fe8'],[300,215,'#6cc544'],[385,215,RED],...[215,300,385].map(x => [x,145,'#ffb52e']),[300,540,'#8fdcf5'],...[150,225,300,375,450].map(x => [x,490,GOLD]),...two(245,355,GOLD),[300,358,GOLD]]); }
{ const cup = p('M150 270 L200 550 L400 550 L450 270 Z'), pop = p('M150 270 C100 250 110 190 155 190 C145 140 205 115 235 145 C250 95 330 90 350 140 C385 110 450 135 440 190 C490 190 500 250 450 270 Z');
  add('popcorn','popcorn','Pop! Pop! Pop!',[
    ['A tall paper cup',cup],
    ['A fluffy cloud of popcorn on top',hide(pop,cup)],
    ['Curly lines in the popcorn',p('M190 220 Q210 195 235 215 M270 185 Q290 160 320 182 M360 215 Q385 195 405 218 M250 245 Q275 225 300 245 M330 240 Q345 225 365 240')],
    ['Stripes on the cup',keep(both(p('M205 265 L235 555 M262 265 L275 555')),cup)],
    ['Two pieces jumping out',cloud(90,110,28),cloud(500,90,32)],
    ['Eyes and a smile',eyes(14,370,6),grin(300,390,12,6)]
  ],[[300,205,'#fff2c0'],[300,450,RED],...two(250,450,W),...two(200,400,RED),[90,110,'#fff2c0'],[500,90,'#fff2c0'],...two(286,370,INK)]); }
{ const head = c(300,150,95), body = p('M255 225 C200 235 130 225 95 260 C80 300 110 325 150 315 L230 315 C225 380 170 450 165 500 C170 550 225 555 250 520 L300 430 L350 520 C375 555 430 550 435 500 C430 450 375 380 370 315 L450 315 C490 325 520 300 505 260 C470 225 400 235 345 225 Z'), G = '#c98a4a';
  add('gingerbread','gingerbread man','You can\'t catch me!',[
    ['Draw a round head',head],
    ['A body with arms and legs, all in one line',hide(body,head)],
    ['Two eyes and a big smile',eyes(32,135,11),grin(300,165,38,18)],
    ['Three buttons',c(300,280,12),c(300,325,12),c(300,370,12)],
    ['Rosy cheeks',both(c(225,170,12))],
    ['Wavy icing on the arms and legs',keep(both(p('M125 225 Q140 245 125 265 Q110 285 125 305 Q135 320 125 335')),body),keep(both(p('M140 480 Q160 465 180 485 Q200 505 220 490 Q240 475 260 500')),body)]
  ],[[300,85,G],[250,280,G],...two(105,285,G),...two(200,530,G),...two(268,135,INK),[300,280,RED],[300,325,'#6cc544'],[300,370,RED],...two(225,170,'#ff9fb8')]); }

Group('Fun things');
{ const mid = c(300,190,62), pet = bumpy(300,190,100,14,38);
  add('sunflower','sunflower','Hello, sunshine!',[
    ['Draw a circle',mid],
    ['Lots of petals around it',pet],
    ['A happy face',eyes(22,182,8),grin(300,198,24,12)],
    ['A long stem',hide(p('M290 300 L290 560 M310 300 L310 560 M290 560 L310 560'),pet)],
    ['Two big leaves',p('M290 460 C240 380 160 380 130 420 C160 470 230 490 290 460 Z M310 420 C350 350 430 340 465 375 C440 430 370 450 310 420 Z'),p('M290 460 Q220 430 165 422 M310 420 Q375 385 430 380')],
    ['Some grass and a bee',p('M20 560 L580 560'),e(500,130,26,17),p('M493 115 L493 145 M507 115 L507 145'),hide(e(495,103,10,16),e(500,130,26,17))]
  ],[[300,140,'#8a5530'],[300,95,GOLD],...two(278,182,INK),[300,500,'#4fae3c'],[200,410,'#6cc544'],[200,460,'#6cc544'],[390,365,'#6cc544'],[390,425,'#6cc544'],[484,130,GOLD],[516,130,GOLD],[500,130,INK],[495,102,'#dff5ff']]); }
{ const main = box(230,120,140,350,70), a1 = p('M230 350 C150 355 120 320 125 230 C130 200 170 200 172 230 C172 290 185 300 230 300'), a2 = p('M370 310 C440 312 470 280 465 200 C460 170 420 172 420 200 C420 250 410 262 370 262'), pot = p('M180 430 L420 430 L420 465 L400 465 L380 565 L220 565 L200 465 L180 465 Z');
  add('cactus','cactus','Free hugs! Ouch!',[
    ['A flower pot',pot,p('M200 465 L400 465')],
    ['A tall round cactus',hide(main,pot)],
    ['An arm on each side',hide(a1,main),hide(a2,main)],
    ['A face',eyes(28,230,10),grin(300,250,24,11)],
    ['A flower on top',c(300,92,11),hide(bumpy(300,92,24,6,13),main)],
    ['Little prickles',p('M260 160 L250 150 M340 165 L350 155 M260 330 L248 338 M335 340 L348 348 M300 310 L300 325 M280 390 L270 400 M325 395 L335 405 M145 250 L133 246 M150 300 L140 308 M445 220 L457 216 M440 280 L450 288')]
  ],[[300,190,'#4fae5a'],[150,270,'#4fae5a'],[442,240,'#4fae5a'],...two(272,230,INK),[300,448,'#d9743c'],[300,520,'#d9743c'],[300,92,GOLD],[300,74,'#ff6fae']]); }
{ const mid = c(300,300,120), ray = spiky(300,300,150,235,12);
  add('sun','sun','Rise and shine!',[
    ['A big circle',mid],
    ['Pointy rays all around',ray],
    ['Cool sunglasses',both(p('M200 262 L288 262 Q288 322 245 322 Q200 322 200 262 Z')),p('M288 272 L312 272')],
    ['A big smile',grin(300,345,42,18)],
    ['A cloud floating by',cloud(110,510,50)],
    ['A bird, too',p('M440 60 Q465 35 485 62 Q505 35 530 60 M490 110 Q508 92 522 112 Q537 92 555 110')]
  ],[[300,220,GOLD],[300,165,'#ff9a2e'],...two(245,290,INK),[110,510,W]]); }
{ const moon = p('M380 60 C200 40 90 170 110 320 C130 480 290 570 440 500 C320 480 250 390 255 270 C258 180 310 100 380 60 Z');
  add('moon','moon','Shhh... good night!',[
    ['A big banana moon',moon],
    ['A sleepy eye and a smile',p('M165 270 Q185 290 208 270'),p('M200 365 Q225 375 240 350')],
    ['A big star to talk to',star(400,300,46)],
    ['More stars',star(500,130,34),star(520,420,30),star(70,90,26)],
    ['Dots in the sky, and Zzz',c(430,200,7),c(560,260,7),c(60,470,7),p('M330 190 L365 190 L330 230 L365 230 M400 120 L445 120 L400 170 L445 170')],
    ['Craters on the moon',c(200,425,20),c(260,470,14),c(200,170,16)]
  ],[[170,340,'#ffe98a'],[400,300,GOLD],[500,130,GOLD],[520,420,GOLD],[70,90,GOLD],[200,425,'#e8c85a'],[260,470,'#e8c85a'],[200,170,'#e8c85a']]); }
{ const arcs = [250,215,180,145,110,75], a = r => p(`M${300-r} 420 C${300-r} ${420-r*1.333} ${300+r} ${420-r*1.333} ${300+r} 420`), cl = both(cloud(95,430,75)), C2 = both(p('M22 470 C-2 425 22 375 68 388 C85 330 165 330 180 375 C235 370 250 440 205 470 Z'));
  add('rainbow','rainbow','Every color I love!',[
    ['Two fluffy clouds',C2],
    ['A big arch between them',hide(a(arcs[0]),C2)],
    ['Another arch inside, and another',hide(a(arcs[1]),C2),hide(a(arcs[2]),C2)],
    ['Two more arches',hide(a(arcs[3]),C2),hide(a(arcs[4]),C2)],
    ['Sleepy faces on the clouds',both(p('M70 425 Q80 437 92 425 M125 425 Q136 437 148 425')),both(p('M100 442 Q109 450 118 442'))],
    ['A sun and some raindrops',c(300,60,34),...[80,300,520].map(x => p(`M${x} 510 C${x-22} 540 ${x-14} 556 ${x} 556 C${x+14} 556 ${x+22} 540 ${x} 510 Z`))]
  ],[[300,188,RED],[300,222,'#ff9a2e'],[300,257,GOLD],[300,292,'#6cc544'],...two(110,400,W),[300,60,GOLD],...[80,300,520].map(x => [x,540,'#4fb4f2'])]); }
{ const ball = c(300,300,140), ring = e(300,310,270,62), inn = e(300,302,200,34);
  add('planet','planet with a ring','Three, two, one, orbit!',[
    ['A big round planet',hide(ball,p('M30 312 Q60 372 300 372 Q540 372 570 312 L500 304 Q470 336 300 336 Q130 336 100 304 Z'))],
    ['A wide ring around it',hide(ring,p('M172 200 L428 200 L436 300 L164 300 Z'))],
    ['The inside of the ring',hide(inn,p('M172 200 L428 200 L436 300 L164 300 Z'))],
    ['Stripes on the planet',keep(p('M150 225 Q300 265 450 225 M150 268 Q300 308 450 268'),ball)],
    ['A smile and two eyes',eyes(38,215,9),grin(300,212,18,8)],
    ['Stars everywhere',star(90,120,30),star(500,100,26),star(520,480,32),star(110,490,24),c(200,70,8),c(420,520,8)],
    ['A tiny moon',c(410,60,24),c(403,54,5),c(418,68,4)]
  ],[[300,185,'#ffb86b'],[300,268,'#ff8a5a'],[300,318,'#ffb86b'],[300,400,'#ff8a5a'],[60,310,'#c9a6f3'],...two(262,215,INK),[90,120,GOLD],[500,100,GOLD],[520,480,GOLD],[110,490,GOLD],[412,75,'#e6e9ee']]); }
{ const cr = p('M100 430 L70 170 L190 290 L300 110 L410 290 L530 170 L500 430 Z');
  add('crown','crown','Bow to the king!',[
    ['A zigzag crown with three points',cr],
    ['A band at the bottom',p('M100 430 L100 490 Q300 520 500 490 L500 430')],
    ['Balls on the points',hide(both(c(68,152,24)),cr),hide(c(300,88,28),cr)],
    ['A big jewel in the middle',p('M300 300 L345 350 L300 400 L255 350 Z')],
    ['Two more jewels',both(e(175,370,22,28))],
    ['Jewels on the band',both(c(155,463,12)),both(c(228,470,12)),c(300,472,12)],
    ['Sparkles',star(150,70,24),star(460,70,24)]
  ],[[300,240,GOLD],[190,452,'#ffb52e'],...two(65,145,RED),[300,80,RED],[300,350,'#2f7fe8'],...two(175,370,'#3fae5a'),...two(155,463,RED),...two(228,470,'#a765d8'),[300,472,RED],[150,70,GOLD],[460,70,GOLD]]); }
{ const lid = p('M90 270 C90 90 510 90 510 270 Z'), chest = box(90,330,420,200,10), gold = p('M105 330 C110 290 150 280 180 300 C200 270 250 270 270 295 C300 265 340 270 360 298 C390 275 440 275 455 300 C480 290 495 305 495 330');
  add('treasure','treasure chest','We are rich!',[
    ['A box',chest],
    ['A round lid, open at the top',lid],
    ['A pile of gold in between',gold],
    ['The sides of the chest',p('M90 270 L100 330 M510 270 L500 330')],
    ['Bands on the lid and the box',keep(both(p('M160 100 L160 280 M200 100 L200 280')),lid),both(p('M160 330 L160 530 M200 330 L200 530'))],
    ['A lock',box(265,350,70,80,10),c(300,382,10),p('M300 392 L300 412')],
    ['Coins and sparkles',c(60,545,20),c(545,545,20),star(60,90,22),star(545,80,26)]
  ],[[300,200,WOOD],...two(125,240,WOOD),...two(180,200,GOLD),[240,480,WOOD],...two(125,430,WOOD),...two(180,430,GOLD),[300,312,GOLD],[285,410,GOLD],[300,382,INK],[60,545,GOLD],[545,545,GOLD],[60,90,GOLD],[545,80,GOLD]]); }
{ const head = c(300,190,108), snout = e(300,228,50,36), arm = both(e(150,365,58,38)), foot = both(c(200,510,50)), body = e(300,405,125,118), B = '#d99a5a', T = '#f6d9a8';
  add('teddy','teddy bear','I love cuddles!',[
    ['Draw a round head',head],
    ['Two round ears',hide(both(c(208,105,42)),head),hide(both(c(206,103,21)),head)],
    ['A snout, a nose and a smile',snout,e(300,212,15,10),p('M300 222 L300 232'),cat3(232,24)],
    ['Two button eyes',eyes(45,172,12)],
    ['Two feet with soft pads',foot,both(c(200,512,26))],
    ['A round body and two arms',hide(body,head,foot),hide(arm,body,head)],
    ['A bow and a heart',both(p('M294 318 L250 296 L250 340 Z')),p('M300 445 C255 412 270 375 300 398 C330 375 345 412 300 445 Z')]
  ],[[300,110,B],...two(188,85,B),...two(206,103,T),[300,254,T],[300,212,INK],...two(255,172,INK),...two(200,472,B),...two(200,512,T),[220,400,B],...two(130,365,B),...two(265,318,RED),[300,420,RED]]); }
{ const body = p('M300 300 C235 270 180 300 195 350 C200 375 190 385 170 400 C110 440 150 560 300 560 C450 560 490 440 430 400 C410 385 400 375 405 350 C420 300 365 270 300 300 Z'), neck = p('M278 300 L278 110 L322 110 L322 300');
  add('guitar','guitar','Rock and roll!',[
    ['A body like a big number eight',body],
    ['A round hole',c(300,410,42)],
    ['A long neck',hide(neck,body)],
    ['The top, with little knobs',p('M278 110 L262 30 L338 30 L322 110'),both(c(250,50,10)),both(c(255,85,10))],
    ['Lines on the neck',p('M278 150 L322 150 M278 190 L322 190 M278 230 L322 230 M278 265 L322 265')],
    ['A bar at the bottom, and strings',box(250,485,100,20,6),p('M292 452 L292 485 M308 452 L308 485')],
    ['Music notes',c(95,250,18),p('M113 250 L113 160 L150 180'),c(470,190,18),p('M488 190 L488 100 L525 120')]
  ],[[230,400,'#e08a3c'],[300,410,'#5a3420'],...[130,170,210,248,280].map(y => [300,y,'#8a5530']),[300,60,'#5a3420'],...two(250,50,W),[300,495,'#5a3420'],[300,468,'#8a5530'],[95,250,INK],[470,190,INK]]); }
{ const top = e(300,250,190,62), side = p('M110 250 L110 430 C110 515 490 515 490 430 L490 250');
  add('drum','drum','Boom boom, tap tap!',[
    ['A wide oval',top],
    ['The sides and the bottom',side],
    ['Two bands',p('M110 285 C110 370 490 370 490 285 M110 400 C110 485 490 485 490 400')],
    ['Zigzag strings',p('M130 325 L180 440 L240 352 L300 460 L360 352 L420 440 L470 325')],
    ['Two sticks',p('M270 235 L130 60 L145 48 L288 226 Z'),p('M330 235 L470 60 L455 48 L312 226 Z')],
    ['Balls on the ends',hide(both(c(130,46,20)),p('M270 235 L130 60 L145 48 L288 226 Z'),p('M330 235 L470 60 L455 48 L312 226 Z'))],
    ['Boom lines',p('M60 200 L30 185 M70 150 L48 125 M540 200 L570 185 M530 150 L552 125')]
  ],[[200,260,'#fff6e0'],[300,285,'#fff6e0'],[300,331,GOLD],[180,370,RED],[300,400,RED],[420,370,RED],[240,420,RED],[360,420,RED],[120,350,RED],[480,350,RED],[300,480,GOLD],...two(200,140,'#c98a4a'),...two(280,220,'#c98a4a'),...two(125,42,W)]); }
{ const b = c(300,300,210), pen = (x,y,r,a) => { const q = []; for(let i=0;i<5;i++){ const t = a+i*Math.PI*.4; q.push((x+Math.cos(t)*r).toFixed(1)+' '+(y+Math.sin(t)*r).toFixed(1)); } return p('M'+q.join(' L')+' Z'); }, up = -Math.PI/2, mid = pen(300,300,70,up), out = Array.from({length:5},(_,i) => { const t = up+i*Math.PI*.4; return [t,pen(300+Math.cos(t)*212,300+Math.sin(t)*212,66,t+Math.PI)]; });
  add('soccer','soccer ball','Goooooal!',[
    ['A big circle',b],
    ['A shape with five sides in the middle',mid],
    ['Lines from every corner',...out.map(([t]) => p(`M${(300+Math.cos(t)*70).toFixed(1)} ${(300+Math.sin(t)*70).toFixed(1)} L${(300+Math.cos(t)*146).toFixed(1)} ${(300+Math.sin(t)*146).toFixed(1)}`))],
    ['Shapes around the edge',...out.map(([,s]) => keep(s,b))],
    ['Lines to join them up',...out.map(([t]) => { const u = t+Math.PI*.2, a = [300+Math.cos(t)*188+Math.cos(t+Math.PI/2)*60,300+Math.sin(t)*188+Math.sin(t+Math.PI/2)*60], z = [300+Math.cos(t+Math.PI*.4)*188-Math.cos(t+Math.PI*.9)*60,300+Math.sin(t+Math.PI*.4)*188-Math.sin(t+Math.PI*.9)*60]; return p(`M${a.map(v => v.toFixed(1)).join(' ')} L${z.map(v => v.toFixed(1)).join(' ')}`); })],
    ['Grass, and lines to show it is flying',p('M20 575 L580 575 M60 575 L70 555 L80 575 M500 575 L510 555 L520 575'),p('M20 150 L75 165 M10 220 L62 226 M45 85 L98 115')]
  ],[[300,300,INK],...out.map(([t]) => [300+Math.cos(t)*180,300+Math.sin(t)*180].map(Math.round).concat(INK)),[300,420,W],[240,200,W],[360,200,W],[190,340,W],[410,340,W]]); }
{ const cup = p('M170 90 L430 90 C430 260 390 340 300 350 C210 340 170 260 170 90 Z');
  add('trophy','trophy','You are number one!',[
    ['A big cup',cup],
    ['Two curvy handles',hide(both(p('M172 125 C60 110 70 270 205 285')),cup),hide(both(p('M174 155 C105 145 115 245 192 252')),cup)],
    ['A stem',p('M280 349 L272 430 L328 430 L320 349')],
    ['A base',p('M210 430 L390 430 L405 480 L195 480 Z'),box(170,480,260,60,6)],
    ['The number one',p('M280 170 L308 145 L308 270 M280 270 L336 270')],
    ['Sparkles all around',star(80,70,26),star(520,70,26),star(80,400,24),star(520,400,24)]
  ],[[220,200,GOLD],...two(111,190,'#ffb52e'),[300,390,'#ffb52e'],[300,455,GOLD],[300,510,WOOD],[80,70,W],[520,70,W],[80,400,W],[520,400,W]]); }
{ const top = p('M60 310 C70 60 530 60 540 310 Q500 270 460 310 Q420 270 380 310 Q340 270 300 310 Q260 270 220 310 Q180 270 140 310 Q100 270 60 310 Z');
  add('umbrella','umbrella','Drip drop, splish splash!',[
    ['A big round top with a wavy edge',top],
    ['Lines from the top to the edge',p('M300 122 L300 310 M300 122 C225 160 215 250 220 310 M300 122 C375 160 385 250 380 310 M300 122 C180 140 140 230 140 310 M300 122 C420 140 460 230 460 310')],
    ['A point on top',hide(p('M293 125 L293 90 L307 90 L307 125'),top)],
    ['A long handle with a hook',hide(tube(p('M300 300 L300 490 C300 550 215 550 215 490'),9),top)],
    ['Raindrops',...[[80,60],[180,40],[430,40],[530,80],[60,420],[140,480],[420,440],[520,400],[480,520]].map(([x,y]) => p(`M${x} ${y-20} C${x-17} ${y+3} ${x-11} ${y+16} ${x} ${y+16} C${x+11} ${y+16} ${x+17} ${y+3} ${x} ${y-20} Z`))],
    ['A puddle',e(330,570,120,14)]
  ],[[90,240,RED],[190,240,GOLD],[270,240,'#6cc544'],[330,240,'#4fb4f2'],[410,240,'#a765d8'],[510,240,'#ff7fb5'],[300,105,GRAY],[300,420,WOOD],...[[80,60],[180,40],[430,40],[530,80],[60,420],[140,480],[420,440],[520,400],[480,520],[330,570]].map(q => [...q,'#8fdcf5'])]); }
{ const k = p('M330 40 L500 200 L330 400 L160 200 Z');
  add('kite','kite','Whoosh! Higher, higher!',[
    ['A big diamond',k],
    ['A cross inside it',p('M330 40 L330 400 M160 200 L500 200')],
    ['A long wavy string',p('M330 400 C330 470 250 440 220 490 C190 540 130 510 90 570')],
    ['Bows on the string',...[[290,452],[205,512]].map(([x,y]) => [...p(`M${x} ${y} L${x-32} ${y-16} L${x-30} ${y+18} Z`),...p(`M${x} ${y} L${x+32} ${y-16} L${x+30} ${y+18} Z`)])],
    ['Eyes and a smile',c(295,170,11),c(365,170,11),p('M295 225 Q330 262 365 225')],
    ['Clouds and birds',cloud(90,110,42),cloud(510,440,46),p('M60 280 Q80 260 96 282 Q112 260 132 280 M480 70 Q498 52 512 72 Q527 52 545 70')]
  ],[[270,140,RED],[390,140,GOLD],[270,250,'#4fb4f2'],[390,250,'#6cc544'],[295,170,INK],[365,170,INK],[270,453,GOLD],[310,453,GOLD],[185,513,RED],[225,513,RED],[90,110,SKY],[510,440,SKY]]); }
{ const tower = p('M235 190 L365 190 L400 500 L200 500 Z');
  add('lighthouse','lighthouse','This way, little boats!',[
    ['A tall tower, thin at the top',tower],
    ['A balcony and a glass room',box(215,168,170,22,5),p('M250 168 L250 105 L350 105 L350 168')],
    ['A pointy roof',p('M235 105 L300 45 L365 105 Z')],
    ['Wide stripes',keep(p('M150 265 L450 265 M150 345 L450 345 M150 425 L450 425'),tower)],
    ['Beams of light',both(p('M250 118 L40 60 M250 155 L40 215')),both(p('M40 60 L40 215'))],
    ['A door, and a window',p('M275 500 L275 455 Q300 430 325 455 L325 500'),c(300,305,17)],
    ['Rocks and waves',hide(p('M100 540 C100 500 150 480 200 500 L400 500 C450 480 500 500 500 540 Z'),p('M200 495 L400 495 L400 499 L200 499 Z')),p('M20 565 Q60 540 100 565 Q140 590 180 565 Q220 540 260 565 Q300 590 340 565 Q380 540 420 565 Q460 590 500 565 Q540 540 580 565')]
  ],[[300,178,GRAY],[300,135,GOLD],[300,80,RED],[300,225,RED],[250,320,W],[300,385,RED],[230,460,W],[300,480,WOOD],[300,305,GLASS],...two(100,130,'#fff3a0'),[150,520,'#8a919e'],[300,520,'#8a919e']]); }
{ const m = p('M60 540 L215 230 Q300 260 385 230 L540 540 Z');
  add('volcano','volcano','Rumble rumble... boom!',[
    ['A mountain with a dip at the top',m],
    ['Lava dripping down',keep(p('M190 280 Q215 350 245 300 Q270 400 300 320 Q330 420 355 310 Q385 350 410 280'),m)],
    ['Lava shooting up',p('M250 242 C235 190 200 170 195 120 C230 130 245 150 255 175 C260 120 280 80 300 50 C320 80 340 120 345 175 C355 150 370 130 405 120 C400 170 365 190 350 242')],
    ['Flying rocks',c(130,140,18),c(470,140,18),c(170,60,13),c(430,55,13)],
    ['Lines on the mountain',p('M150 470 L175 420 M260 500 L270 450 M360 490 L350 440 M450 470 L430 430')],
    ['Clouds of smoke, and the ground',p('M20 540 L580 540'),cloud(90,250,36),cloud(515,280,36)]
  ],[[300,470,'#8a6a5a'],[300,280,'#ff6a2e'],[300,170,'#ff9a2e'],[130,140,'#5a4a50'],[470,140,'#5a4a50'],[170,60,'#5a4a50'],[430,55,'#5a4a50'],[90,250,'#d9d9e2'],[515,280,'#d9d9e2']]); }
{ const g = p('M180 190 L420 190 C520 190 570 320 560 430 C550 500 480 500 440 430 L410 380 L190 380 L160 430 C120 500 50 500 40 430 C30 320 80 190 180 190 Z');
  add('controller','game controller','Press start!',[
    ['A shape like a smile with two handles',g],
    ['A plus sign on one side',p('M150 240 L180 240 L180 265 L205 265 L205 295 L180 295 L180 320 L150 320 L150 295 L125 295 L125 265 L150 265 Z')],
    ['Four round buttons on the other side',c(435,240,17),c(435,320,17),c(395,280,17),c(475,280,17)],
    ['Two sticks in the middle',both(c(250,335,27)),both(c(250,335,15))],
    ['Little buttons',box(255,235,30,14,6),box(315,235,30,14,6),c(300,275,9)],
    ['A curly cord',hide(p('M300 190 C300 130 230 150 250 100 C270 60 340 110 310 60 L310 20'),g)]
  ],[[300,210,'#6b5fd0'],[165,280,INK],[435,240,GOLD],[435,320,'#6cc544'],[395,280,'#4fb4f2'],[475,280,RED],...two(250,314,'#4a4550'),...two(250,335,'#a3aab5'),[270,242,W],[330,242,W],[300,275,W]]); }
{ const brim = box(195,130,210,36,18), hat = p('M215 135 C230 60 300 20 400 50 C450 65 460 105 455 135 C430 105 400 95 380 100 L388 135 Z'), beard = p('M222 195 C190 260 220 350 300 360 C380 350 410 260 378 195 C360 225 335 215 300 215 C265 215 240 225 222 195 Z'), body = e(300,430,140,115);
  add('santa','Santa','Ho ho ho! Merry Christmas!',[
    ['The fluffy edge of a hat',brim],
    ['A floppy hat with a ball',hide(hat,brim),hide(c(458,155,24),brim,hat)],
    ['A big fluffy beard',hide(beard,c(300,212,15))],
    ['A face with a round nose',hide(both(p('M222 160 Q218 180 224 200')),brim,beard),eyes(32,186,8),hide(c(300,212,15),brim),p('M278 245 Q300 262 322 245')],
    ['A round body',hide(body,beard)],
    ['Two arms with mittens',hide(both(tube(p('M195 370 C140 380 110 420 105 460'),24)),body),hide(both(c(104,492,27)),both(tube(p('M195 370 C140 380 110 420 105 460'),24)))],
    ['A belt, buttons and boots',keep(p('M100 435 L500 435 M100 470 L500 470'),body),box(270,427,60,51,6),c(300,390,9),hide(both(e(235,556,50,20)),body)]
  ],[[300,148,W],[330,90,RED],[462,165,W],[300,310,W],[250,205,SKIN],[350,205,SKIN],[300,190,SKIN],...two(268,186,INK),[300,212,'#ff8f7a'],[220,390,RED],[300,515,RED],[200,452,INK],[400,452,INK],[300,452,GOLD],[300,390,INK],...two(120,420,RED),...two(100,500,'#3f9e45'),...two(225,562,INK)]); }
}

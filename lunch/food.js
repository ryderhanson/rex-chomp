// The food, copied from Rex chomp. Each is drawn in a box about 120 wide around 0,0; bits = the crumbs it leaves.
const P = {}, path = d => P[d] || (P[d] = new Path2D(d));
function shape(c, d, fill, line = 6){ const p = path(d); if(fill){c.fillStyle = fill; c.fill(p);} if(line){c.lineWidth = line; c.strokeStyle = INK; c.stroke(p);} }
function dot(c, x, y, r, fill, line = 0, ry = r){ c.beginPath(); c.ellipse(x,y,r,ry,0,0,7); c.fillStyle = fill; c.fill(); if(line){c.lineWidth = line; c.strokeStyle = INK; c.stroke();} }

const FOOD = {
  drumstick:{bits:['#b5622c','#f7e3c4'], draw(c){
    shape(c,'M12 16L38 42C34 56 48 62 54 52C66 50 62 34 50 36L26 8Z','#fff3da');
    shape(c,'M22 22C-4 44 -50 30 -54 -10C-56 -46 -16 -62 10 -44C36 -26 42 4 22 22Z','#b5622c');
    shape(c,'M-40 -14C-40 -34 -20 -46 -4 -40',0,0); c.lineCap='round'; c.lineWidth=9; c.strokeStyle='#e39a56'; c.stroke(path('M-40 -10C-40 -30 -22 -42 -6 -38'));}},
  steak:{bits:['#d9483f','#ffd9cf'], draw(c){
    shape(c,'M-56 4C-58 -34 -20 -48 10 -42C44 -36 62 -14 54 12C46 40 16 26 -4 40C-28 54 -54 40 -56 4Z','#ffd9cf');
    shape(c,'M-42 4C-42 -22 -16 -34 8 -30C34 -26 46 -10 40 6C32 22 8 14 -10 26C-28 34 -42 26 -42 4Z','#d9483f',0);
    dot(c,-16,-4,11,'#fff3da',5);}},
  fish:{bits:['#4a8fe0','#ffcf4a'], draw(c){
    shape(c,'M24 0L58 -30C52 -8 52 8 58 30Z','#ffcf4a'); shape(c,'M-10 -30C0 -50 18 -48 22 -24Z','#ffcf4a');
    shape(c,'M-58 4C-40 -40 10 -38 36 0C10 38 -40 40 -58 4Z','#4a8fe0');
    c.lineWidth=5; c.strokeStyle='#2e67b4'; c.stroke(path('M-14 -22C-4 -8 -4 10 -14 24M4 -12C10 -4 10 6 4 14'));
    dot(c,-34,-6,9,'#fff',4); dot(c,-36,-6,3.5,INK);}},
  watermelon:{bits:['#f0455a','#3da04c'], draw(c){
    shape(c,'M-58 -22L58 -22C52 24 26 46 0 46C-26 46 -52 24 -58 -22Z','#3da04c'); shape(c,'M-46 -22L46 -22C40 16 20 32 0 32C-20 32 -40 16 -46 -22Z','#f0455a',0);
    c.lineWidth=6;c.strokeStyle=INK;c.lineCap='round';c.stroke(path('M-58 -22L58 -22'));
    for(const [x,y] of [[-24,-6],[0,-4],[24,-6],[-12,12],[12,12]]) dot(c,x,y,4,INK,0,6);}},
  donut:{bits:['#ff7eb6','#e0a35a'], draw(c){
    dot(c,0,4,52,'#e0a35a',6); shape(c,'M-50 0C-50 -66 50 -66 50 0C48 22 36 8 26 22C14 36 4 18 -8 28C-22 38 -28 14 -38 20C-46 22 -50 10 -50 0Z','#ff7eb6',0);
    dot(c,0,0,15,'#8ed3e8',6); c.lineCap='round'; c.lineWidth=6;
    [['#fff',-32,-14,-24,-20],['#ffe14d',-8,-36,2,-34],['#5bc8ff',26,-24,32,-16],['#ffe14d',32,2,28,10],['#fff',-22,8,-16,14]].forEach(([s,a,b,x,y])=>{c.strokeStyle=s;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();});}},
  pizza:{bits:['#ffc93c','#d9402f'], draw(c){
    shape(c,'M-50 -30L50 -30L4 54C2 58 -2 58 -4 54Z','#ffc93c'); shape(c,'M-56 -30C-60 -52 60 -52 56 -30C40 -20 -40 -20 -56 -30Z','#cf8a3e');
    dot(c,-16,-4,11,'#d9402f',4); dot(c,16,2,10,'#d9402f',4); dot(c,-1,28,8,'#d9402f',4);}},
  burger:{bits:['#e09a45','#5fb53b','#7a3b22'], draw(c){
    shape(c,'M-48 22L48 22C50 48 30 48 0 48C-30 48 -50 48 -48 22Z','#e09a45'); shape(c,'M-54 6C-54 -4 54 -4 54 6L54 16C54 28 -54 28 -54 16Z','#7a3b22');
    shape(c,'M-56 -2C-40 -14 40 -14 56 -2C46 12 34 -2 22 8C10 16 0 -2 -14 8C-28 16 -44 8 -56 -2Z','#6cc544',5); shape(c,'M-52 -8C-50 -62 50 -62 52 -8Z','#e09a45');
    for(const [x,y] of [[-22,-28],[0,-38],[22,-28],[4,-20]]) dot(c,x,y,4,'#fff3da',0,3);}},
  banana:{bits:['#ffd93b','#fff3c0'], draw(c){
    shape(c,'M-50 -34C-44 -40 -38 -42 -34 -36C-30 6 6 26 48 14C56 14 58 22 52 28C10 58 -50 34 -50 -34Z','#ffd93b'); c.lineWidth=4; c.strokeStyle='#d6a21a'; c.stroke(path('M-40 -18C-32 18 2 36 38 26')); shape(c,'M-50 -34L-52 -48L-38 -50L-34 -36Z','#8a5a24',5);}},
  icecream:{bits:['#ffb3d1','#e0a35a','#fff'], draw(c){
    shape(c,'M-30 2L30 2L4 56C2 60 -2 60 -4 56Z','#e0a35a'); c.lineWidth=3;c.strokeStyle='#a86b2c';c.stroke(path('M-16 6L6 44M4 6L14 24M16 6L-6 44M-4 6L-14 24'));
    dot(c,-16,-8,24,'#ffb3d1',6); dot(c,16,-8,24,'#fff3da',6); dot(c,0,-32,24,'#8b5638',6); dot(c,2,-58,8,'#e8402f',5);}},
  broccoli:{bits:['#4fae3f','#a6d977'], draw(c){
    shape(c,'M-14 4L14 4L18 48C8 56 -8 56 -18 48Z','#a6d977'); for(const [x,y,r] of [[-30,0,22],[30,0,22],[-16,-26,24],[18,-26,24],[0,-4,24]]) dot(c,x,y,r,'#4fae3f',6);
    dot(c,0,-12,24,'#4fae3f'); dot(c,-18,-30,7,'#7dd05f'); dot(c,14,-32,7,'#7dd05f');}},
  pepper:{bits:['#ff3b1f','#ffb01f'], draw(c){
    shape(c,'M-34 -26C-8 -48 24 -30 26 -4C28 20 44 34 58 38C28 58 -10 44 -24 16C-30 4 -40 -8 -34 -26Z','#ff3b1f'); c.lineCap='round';c.lineWidth=8;c.strokeStyle='#ff9c86';c.stroke(path('M-12 -20C4 -24 12 -10 14 2'));
    shape(c,'M-44 -14C-46 -36 -20 -46 -8 -34C-18 -30 -28 -26 -44 -14Z','#4fae3f',5); c.lineWidth=8;c.strokeStyle=INK;c.stroke(path('M-32 -34C-38 -44 -46 -46 -52 -46'));}},
  boot:{bits:['#7b8a3c'], draw(c){
    shape(c,'M-34 -50L10 -50L12 0C30 4 54 8 54 30L54 40L-34 40Z','#8a6a45'); shape(c,'M-38 34L58 34L58 48L-38 48Z','#4a3630'); shape(c,'M-38 -54L14 -54L14 -38L-38 -38Z','#b08a5c',5);
    c.lineWidth=5;c.strokeStyle='#fff3da';c.stroke(path('M-2 -26L14 -22M-2 -10L14 -6')); c.lineCap='round';c.strokeStyle='#8fc13f';c.lineWidth=6;c.stroke(path('M-22 -64C-30 -70 -14 -76 -22 -84M0 -64C-8 -70 8 -76 0 -84'));}},
};

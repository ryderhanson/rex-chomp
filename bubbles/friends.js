/* The animals inside the bubbles. Copied from Splash, drawn facing right and about 130 wide; joy = just set free. */
const INK = '#2b1a2e';
const P = {}, path = d => P[d] || (P[d] = new Path2D(d));
function shape(c,d,fill,line = 6){ const p = path(d); if(fill){c.fillStyle = fill; c.fill(p);} if(line){c.lineWidth = line; c.strokeStyle = INK; c.stroke(p);} }
function dot(c,x,y,r,fill,line = 0,ry = r){ c.beginPath(); c.ellipse(x,y,r,ry,0,0,7); if(fill){c.fillStyle = fill; c.fill();} if(line){c.lineWidth = line; c.strokeStyle = INK; c.stroke();} }
function eye(c,x,y,joy,r = 7){ if(joy){ c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.arc(x,y+3,r+1,Math.PI*1.1,Math.PI*1.9); c.stroke(); } else { dot(c,x,y,r,INK); dot(c,x+r*.3,y-r*.35,r*.35,'#fff'); } }
const PALS = {
  duck:{pitch:620, draw(c,joy){
    shape(c,'M-64 -30C-50 -14 -30 -12 -6 -12C20 -12 50 -10 62 4C56 48 -52 50 -58 4Z','#ffd93b'); dot(c,34,-34,30,'#ffd93b',6);
    c.save(); c.translate(-14,8); c.rotate(joy?-.8:0); shape(c,'M-26 -8C-10 -18 20 -14 26 0C18 18 -16 18 -26 -8Z','#ffb92e',5); c.restore();
    shape(c,joy?'M56 -48C76 -54 88 -48 86 -42C80 -36 74 -34 68 -34C78 -30 82 -22 74 -18C64 -16 56 -22 54 -28Z':'M58 -42C76 -46 90 -38 88 -30C82 -22 66 -22 58 -26Z','#ff8a1f',5); eye(c,40,-42,joy);}},
  frog:{pitch:230, draw(c,joy){
    if(joy){ shape(c,'M-46 0C-72 -10 -84 -34 -74 -44C-60 -44 -44 -26 -34 -14Z','#5fbf3e'); shape(c,'M46 0C72 -10 84 -34 74 -44C60 -44 44 -26 34 -14Z','#5fbf3e'); }
    dot(c,-26,-44,18,'#5fbf3e',6); dot(c,26,-44,18,'#5fbf3e',6); shape(c,'M-58 0C-58 -54 58 -54 58 0C58 50 -58 50 -58 0Z','#5fbf3e'); dot(c,0,24,32,'#d9f0a0',0,18);
    dot(c,-26,-46,11,'#fff',4); dot(c,26,-46,11,'#fff',4); eye(c,-25,-46,joy,5); eye(c,27,-46,joy,5);
    shape(c,joy?'M-32 -12C-10 -6 10 -6 32 -12C26 22 -26 22 -32 -12Z':'M-32 -10C-14 8 14 8 32 -10',joy?'#d9405a':0,5); dot(c,-42,-8,7,'#ff9aa8'); dot(c,42,-8,7,'#ff9aa8');}},
  hippo:{pitch:150, draw(c,joy){
    shape(c,'M-78 14C-80 -26 -20 -34 0 -20L20 40C-20 54 -74 50 -78 14Z','#9a86c8'); dot(c,-2,-46,11,'#9a86c8',6); dot(c,44,-50,11,'#9a86c8',6); shape(c,'M-14 -10C-14 -58 60 -58 60 -12C60 20 -14 20 -14 -10Z','#a994d6');
    if(joy) shape(c,'M-8 10C-8 44 78 44 78 10Z','#d9405a',6); shape(c,'M-14 0C-10 -26 78 -26 84 0C86 24 60 26 34 26C6 26 -16 22 -14 0Z','#c3b1e6'); shape(c,'M14 24L14 36L26 36L26 26ZM46 26L46 36L58 36L58 24Z','#fff',4);
    dot(c,18,-6,5,INK); dot(c,54,-6,5,INK); eye(c,10,-34,joy); eye(c,40,-34,joy);}},
  turtle:{pitch:420, draw(c,joy){
    dot(c,64,joy?-24:-14,22,'#8bd05a',6); eye(c,70,joy?-30:-20,joy,6); shape(c,joy?'M66 -14C74 -8 80 -12 84 -18':'M68 -6C74 -4 80 -6 83 -11',0,4);
    shape(c,joy?'M20 14C40 0 70 10 76 -4C80 24 54 42 26 34Z':'M20 20C40 18 60 34 58 48C38 54 20 44 14 32Z','#8bd05a'); shape(c,'M-46 22C-62 22 -76 34 -74 46C-58 50 -44 42 -36 32Z','#8bd05a');
    shape(c,'M-58 24C-56 -52 46 -56 52 24Z','#2f9c78'); shape(c,'M-64 18C-64 10 58 10 58 18L56 30C56 36 -62 36 -62 30Z','#f3dc93'); c.lineWidth = 5; c.strokeStyle = '#1e6e56'; c.stroke(path('M-22 -32L-30 8M20 -34L26 8M-22 -14L20 -16'));}},
  penguin:{pitch:520, draw(c,joy){
    for(const s of [-1,1]){ c.save(); c.scale(s,1); c.translate(34,-20); c.rotate(joy?-1.7:.2); shape(c,'M-8 -8C14 -4 20 22 12 38C-2 34 -12 14 -8 -8Z','#33415e',5); c.restore(); }
    shape(c,'M-40 30C-46 -30 -36 -78 0 -78C36 -78 46 -30 40 30Z','#33415e'); shape(c,'M-26 30C-32 0 -30 -26 -24 -44C-20 -62 -4 -58 0 -48C4 -58 20 -62 24 -44C30 -26 32 0 26 30Z','#fff',0);
    eye(c,-12,-44,joy); eye(c,14,-44,joy); shape(c,joy?'M-9 -34L11 -34L1 -14Z':'M-9 -34L11 -34L1 -24Z','#ff9f2e',4);
    c.lineCap = 'round'; c.lineWidth = 36; c.strokeStyle = INK; c.stroke(path('M-46 20C-30 34 30 34 46 20')); c.lineWidth = 25; c.strokeStyle = '#f0455a'; c.stroke(path('M-46 20C-30 34 30 34 46 20')); c.lineCap = 'butt'; c.strokeStyle = '#fff'; c.stroke(path('M-27 27L-15 30M15 30L27 27'));}},
};

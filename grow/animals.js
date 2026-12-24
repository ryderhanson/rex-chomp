// The animals, smallest to biggest. Each is drawn facing right with its feet at 0,0, about 100 tall.
// draw(m): m = how far the mouth is open, 0 to 1. To add one, put it where its size belongs in the list.
const INK = '#2b1a2e';
let c, T = 0, MV = 0, FLAT = null; // canvas, leg swing, how much it's moving, one flat color for silhouettes
const paths = {}, P2 = d => paths[d] || (paths[d] = new Path2D(d));
const col = v => FLAT || v;
// Shapes: L = rounded line through points, E = oval, D = SVG path
const L = (w,...p) => ({w,p}), E = (x,y,rx,ry = rx,a = 0) => ({x,y,rx,ry,a}), D = d => ({d});
function trace(s){ c.beginPath(); if(s.p){ c.moveTo(s.p[0],s.p[1]); if(s.p.length===6) c.quadraticCurveTo(s.p[2],s.p[3],s.p[4],s.p[5]); else c.lineTo(s.p[2],s.p[3]); } else c.ellipse(s.x,s.y,s.rx,s.ry,s.a,0,7); }
// Several shapes joined into one body: outline them all, then color them all
function blob(color,shapes,line = 5){
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col(INK); c.fillStyle = col(color);
  if(line) for(const s of shapes){ c.lineWidth = line*2+(s.w||0); if(s.d) c.stroke(P2(s.d)); else { trace(s); c.stroke(); } }
  for(const s of shapes){ if(s.d) c.fill(P2(s.d)); else { trace(s); if(s.p){ c.lineWidth = s.w; c.strokeStyle = col(color); c.stroke(); } else c.fill(); } }
}
const flat = (color,...s) => blob(color,s,0);
const line = (w,...p) => { if(!FLAT) blob(INK,[L(w,...p)],0); };
function eye(x,y,r = 7){ if(FLAT) return; flat('#fff',E(x,y,r+4)); c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.arc(x,y,r+4,0,7); c.stroke(); flat(INK,E(x+r*.35,y,r*.8)); flat('#fff',E(x+r*.6,y-r*.3,r*.28)); }
function leg(x,y,w,ph,color,foot = 1){ // from the hip down to the ground, swinging as it walks
  const a = Math.sin(T+ph)*.5*MV, h = -y-w/2, fx = x+Math.sin(a)*h, fy = y+Math.cos(a)*h-Math.max(0,Math.cos(T+ph))*9*MV;
  const s = [L(w,x,y,fx,fy)]; if(foot) s.push(E(fx+w*.22,fy+w*.14,w*.62,w*.36)); if(color) blob(color,s); return s;
}
function jaw(x,y,open,draw){ c.save(); c.translate(x,y); c.rotate(open); draw(); c.restore(); }
const teeth = (...xy) => { for(let i=0;i<xy.length;i+=3) blob('#fff',[D(`M${xy[i]-4} ${xy[i+1]}L${xy[i]+4} ${xy[i+1]}L${xy[i]} ${xy[i+1]+xy[i+2]}Z`)],1.5); };
const mouth = (x,y,w,m) => { if(FLAT) return; if(m<.08) line(4,x-w,y,x,y+w*.7,x+w,y); else { blob('#8f2140',[E(x,y+w*.4*m,w*(.7+.3*m),w*(.25+.85*m))],3); flat('#ff7e8f',E(x,y+w*(.4+.45)*m,w*.55,w*.38*m)); } };
const far = Math.PI;

const ANIMALS = [
{name:'Ant', c:'#c8502e', draw(m){
  for(const [i,x] of [-8,2,12].entries()) for(const f of [0,1]){ const a = Math.sin(T*1.3+i*2+f*far)*7*MV; blob('#7d2c1c',[L(3,x,-26,x*2.1-8+a,-34,x*3-10+a,-3)],2.5); }
  blob('#7d2c1c',[L(3,34,-50,42,-72,58,-70)],2.5); blob('#7d2c1c',[L(3,28,-50,30,-76,44,-80)],2.5);
  blob('#c8502e',[E(-38,-36,27,20,-.2),E(2,-30,14,11),E(34,-40,21,19)]); flat('#e88a5e',E(-44,-44,13,6,-.3),E(28,-50,8,4,-.3)); eye(40,-44,7); mouth(42,-29,7,m);
}},
{name:'Mouse', c:'#a9a3b5', draw(m){
  blob('#f49ab0',[L(5,-44,-14,-84,-4,-88,-34+Math.sin(T)*5)],3.5); blob('#8c869a',[E(26,-68,17,19)]);
  leg(-22,-16,11,far,'#8c869a'); leg(22,-16,10,0,'#8c869a');
  blob('#a9a3b5',[D('M-50 -20C-54 -58 -14 -68 10 -58C36 -62 60 -44 76 -26C70 -8 40 -6 10 -6C-20 -4 -48 -2 -50 -20Z'),...leg(-28,-18,13,0),...leg(12,-14,10,far)]);
  flat('#d9d5e2',E(14,-14,34,8)); blob('#a9a3b5',[E(10,-70,20,22)]); flat('#f49ab0',E(10,-69,12,14)); mouth(52,-19,8,m); blob('#ff7e98',[E(75,-27,7,6)],3); eye(44,-40,7);
  line(2,62,-22,78,-14); line(2,60,-18,72,-8);
}},
{name:'Frog', c:'#6cc544', draw(m){
  const h = Math.abs(Math.sin(T*.6))*MV; c.translate(0,-h*20); blob('#4c9a30',[E(-34,-24,28,17,-.5-h*.4),L(9,-48,-14,-26+-h*36,-5+h*10),E(-24-h*40,-4+h*12,17,6)]);
  blob('#6cc544',[D('M-52 -18C-46 -52 -10 -70 28 -68C62 -66 70 -44 62 -26C52 -8 0 -4 -30 -6C-46 -6 -54 -10 -52 -18Z'),E(30,-70,17,16)]);
  flat('#e4f5b0',D('M58 -26C46 -8 6 -6 -14 -8C4 -26 34 -30 58 -26Z')); blob('#4c9a30',[E(-20,-46,7,5),E(-2,-54,6,4)],0);
  blob('#6cc544',[E(-26,-20,27,17,-.4),L(10,-42,-10,-18-h*34,-4+h*10),E(-14-h*38,-4+h*12,18,6),L(10,24,-20,28,-6),E(33,-4,14,6)]); eye(34,-72,8);
  if(m<.08) line(4,24,-34,46,-26,63,-40); else { blob('#8f2140',[D('M26 -36C34 '+(-30+22*m).toFixed(0)+' 58 '+(-28+18*m).toFixed(0)+' 66 -42C54 -34 40 -32 26 -36Z')],3); blob('#ff7e8f',[L(6,52,-31,72,-34,66+40*m,-40)],2.5); }
}},
{name:'Rabbit', c:'#d9b48c', draw(m){
  const h = Math.abs(Math.sin(T*.6))*MV; c.translate(0,-h*16); blob('#c09a70',[E(20,-104,9,30,-.35-h*.4)]); blob('#fff',[E(-54,-34,14)]);
  leg(24,-20,11,0,'#c09a70'); blob('#d9b48c',[E(-14,-36,40,32),E(34,-60,27,24),E(32,-108,10,32,-.1-h*.5),E(-22,-22,24,19),L(12,-26,-8,-2-h*22,-6),L(11,18,-20,24+h*8,-6)]);
  flat('#f7a9b8',E(32,-106,5,23,-.1-h*.5)); flat('#f6e6cf',E(8,-22,18,12),E(48,-52,12,10)); mouth(50,-48,7,m); if(m<.5) blob('#fff',[D('M46 -46H55V-36H46Z')],2); blob('#f0708c',[E(60,-61,5,4)],2.5); eye(38,-67,7);
  line(4,-34,-10,-20,-32,-4,-20);
}},
{name:'Fox', c:'#f58a33', draw(m){
  blob('#f58a33',[D('M-38 -44C-70 -72 -108 -62 -112 -30C-92 -18 -64 -20 -40 -34Z')]); blob('#fff6dc',[D('M-112 -30C-112 -48 -102 -56 -90 -58L-96 -44L-84 -40L-94 -23C-102 -23 -108 -26 -112 -30Z')],0);
  leg(-26,-30,11,far,'#4a2a28'); leg(24,-30,11,0,'#4a2a28'); blob('#c96a1f',[D('M26 -78L30 -108L48 -82Z')]);
  jaw(52,-52,m*.55,() => blob('#fff6dc',[D('M-6 -4L36 2C34 10 8 14 -6 8Z')],4));
  blob('#4a2a28',[...leg(-34,-26,12,0),...leg(16,-26,12,far)]);
  blob('#f58a33',[D('M-46 -44C-44 -66 -10 -64 16 -64C18 -84 34 -92 54 -86C70 -80 76 -66 94 -58C92 -48 66 -44 52 -44C42 -34 30 -22 10 -24C-14 -18 -48 -20 -46 -44Z'),D('M34 -80L46 -112L62 -80Z')]);
  flat('#4a2a28',D('M42 -92L47 -106L54 -92Z')); flat('#fff6dc',D('M93 -57C90 -48 66 -45 52 -45C44 -36 34 -28 22 -26C26 -44 50 -54 93 -57Z')); teeth(76,-49,7*m); blob(INK,[E(92,-59,6,5)],1); eye(58,-70,7);
}},
{name:'Raptor', c:'#9a6be0', draw(m){
  leg(4,-40,14,far,'#7448b8'); jaw(58,-84,m*.6,() => { blob('#9a6be0',[D('M-10 -6L40 0C40 10 10 14 -10 10Z')],4); flat('#d9405a',D('M0 -4L36 0L2 4Z')); });
  blob('#9a6be0',[D('M-124 -66C-90 -56 -60 -66 -30 -70C0 -76 16 -70 26 -88C30 -108 46 -114 62 -110C82 -104 104 -98 106 -88C104 -80 70 -80 58 -78C48 -58 40 -34 8 -30C-20 -26 -40 -40 -60 -48C-86 -54 -110 -58 -124 -66Z'),E(-6,-42,22,20),...leg(-8,-36,15,0)]);
  if(!FLAT){ c.lineWidth = 6; c.strokeStyle = '#5b2f9c'; for(const [x,y,l] of [[-88,-61,9],[-66,-64,13],[-44,-69,17],[-22,-72,18],[0,-73,16]]){ c.beginPath(); c.moveTo(x,y); c.lineTo(x+4,y+l); c.stroke(); } }
  flat('#d9c2ff',D('M54 -76C44 -56 36 -38 14 -33C20 -52 34 -62 54 -76Z')); blob('#ff8a3c',[D('M34 -108C30 -124 20 -128 12 -126C18 -118 20 -104 26 -96Z')],3.5);
  teeth(70,-81,8,82,-83,8,94,-85,7); blob('#9a6be0',[L(8,24,-54,40,-48,38,-34)],4); line(3,38,-32,44,-26); eye(60,-98,7);
}},
{name:'Lion', c:'#f2bb4b', draw(m){
  blob('#f2bb4b',[L(6,-52,-56,-86,-60,-88,-28+Math.sin(T)*6)],4); blob('#9a4f22',[E(-88,-24+Math.sin(T)*6,10,13)],4);
  leg(-32,-32,16,far,'#d39a32'); leg(20,-32,16,0,'#d39a32'); blob('#f2bb4b',[D('M-58 -52C-56 -76 -20 -74 30 -76L40 -34C10 -22 -56 -20 -58 -52Z'),...leg(-42,-30,18,0),...leg(8,-30,17,far)]);
  const mane = []; for(let i=0;i<11;i++) mane.push(E(42+Math.cos(i*.571)*33,-78+Math.sin(i*.571)*33,14)); blob('#a8571f',[...mane,E(42,-78,34)]);
  blob('#f2bb4b',[E(30,-108,10)],4); jaw(56,-66,m*.5,() => blob('#fff6dc',[D('M-14 -4H26C26 12 -8 16 -14 4Z')],4));
  blob('#f2bb4b',[E(48,-80,25,24),D('M50 -84C70 -88 90 -82 90 -72C88 -62 60 -60 48 -64Z')],4); teeth(66,-63,9*m,80,-65,8*m); blob('#7a3a2a',[E(88,-79,7,5)],2); eye(56,-86,7);
}},
{name:'Bear', c:'#8f5a35', draw(m){
  blob('#8f5a35',[E(-62,-62,10)]); leg(-30,-34,23,far,'#6f4226'); leg(26,-34,22,0,'#6f4226'); blob('#6f4226',[E(38,-104,11)]);
  jaw(66,-66,m*.5,() => blob('#d9a878',[D('M-14 -6H26C26 12 -8 14 -14 4Z')],4));
  blob('#8f5a35',[D('M-66 -52C-68 -92 -20 -98 20 -94C30 -110 66 -112 76 -90C80 -80 78 -58 56 -50C40 -22 -62 -14 -66 -52Z'),E(50,-108,12),...leg(-42,-32,26,0),...leg(12,-32,24,far)]);
  flat('#d9a878',E(50,-108,6)); blob('#d9a878',[D('M66 -86C84 -90 100 -82 98 -72C94 -64 72 -62 60 -66C58 -76 60 -84 66 -86Z')],4); teeth(78,-64,8*m,90,-67,7*m); blob(INK,[E(95,-80,7,5.5)],1); eye(60,-90,7);
}},
{name:'Crocodile', c:'#5aa84a', u:.95, r:58, draw(m){
  leg(-28,-20,15,far,'#3f8038'); leg(26,-20,15,0,'#3f8038'); jaw(48,-26,m*.28,() => { blob('#cfe39a',[D('M-8 -4L84 0C88 10 30 16 -8 12Z')],4); });
  c.save(); if(m){ c.translate(46,-36); c.rotate(-m*.38); c.translate(-46,36); }
  blob('#5aa84a',[D('M34 -52C44 -68 62 -66 70 -54C90 -50 110 -52 130 -50C142 -46 140 -34 130 -32L40 -26Z')]); teeth(70,-31,9,84,-32,9,98,-32,9,112,-33,9,126,-34,8); blob('#3f8038',[E(130,-50,6,4)],0); eye(60,-58,7); c.restore();
  blob('#5aa84a',[D('M-132 -14C-110 -34 -80 -52 -40 -52C0 -56 30 -56 48 -50C56 -40 54 -20 40 -14C0 -4 -50 -6 -80 -14C-100 -14 -120 -8 -132 -14Z'),...leg(-40,-18,17,0),...leg(14,-18,16,far)]);
  if(!FLAT) for(let i=0;i<8;i++) blob('#3f8038',[D(`M${-100+i*17} ${-39-Math.sin((i+1)/3.2)*13}l9 -12l9 12z`)],3); flat('#cfe39a',D('M-60 -13C-20 -8 20 -10 40 -15C30 -26 -30 -26 -60 -13Z'));
}},
{name:'Rhino', c:'#9aa3b0', draw(m){
  blob('#9aa3b0',[L(6,-64,-62,-78,-54,-76,-36+Math.sin(T)*4)],4); leg(-34,-34,23,far,'#747d8c'); leg(24,-34,22,0,'#747d8c'); blob('#747d8c',[D('M36 -88L38 -110L52 -90Z')]);
  jaw(70,-46,m*.4,() => blob('#7f8896',[D('M-12 -4H28C28 10 -6 14 -12 4Z')],4));
  blob('#9aa3b0',[D('M-68 -56C-70 -96 -24 -92 6 -94C30 -104 56 -96 74 -76C92 -70 106 -62 104 -50C100 -42 76 -42 62 -42C44 -26 -62 -16 -68 -56Z'),D('M44 -86L52 -112L64 -84Z'),...leg(-46,-32,26,0),...leg(10,-32,24,far)]);
  blob('#fff6dc',[D('M86 -66C100 -76 106 -92 106 -106C118 -90 114 -68 103 -56Z')]); blob('#fff6dc',[D('M68 -80C74 -84 78 -92 78 -98C88 -90 86 -76 82 -71Z')]); if(!FLAT){ c.lineWidth = 4; c.strokeStyle = '#747d8c'; c.stroke(P2('M22 -92C10 -74 14 -52 26 -38M-28 -88C-38 -70 -36 -50 -26 -34')); } eye(62,-68,6);
}},
{name:'Stegosaurus', c:'#e8a13a', u:1.05, draw(m){
  const plates = [[-74,-62,15,-.5],[-50,-78,20,-.35],[-22,-90,25,-.12],[8,-88,23,.12],[34,-72,17,.35]]; for(const [x,y,r,a] of plates){ c.save(); c.translate(x,y); c.rotate(a); c.scale(r/20,r/20); blob('#e2553d',[D('M-15 8L-19 -14L0 -40L19 -14L15 8Z')]); flat('#ff8b6b',D('M-7 0L-9 -12L0 -28L9 -12L7 0Z')); c.restore(); }
  for(const [x,y,a] of [[-108,-46,-.7],[-120,-40,-1.1]]){ c.save(); c.translate(x,y); c.rotate(a); blob('#fff6dc',[D('M-6 4L0 -26L6 4Z')],4); c.restore(); }
  leg(-26,-34,20,far,'#bf7d22'); leg(26,-26,17,0,'#bf7d22'); jaw(78,-34,m*.5,() => blob('#d08f2e',[D('M-10 -6H22C24 6 -4 10 -10 2Z')],4));
  blob('#e8a13a',[D('M-128 -40C-100 -44 -84 -60 -60 -74C-30 -92 14 -88 36 -66C46 -54 56 -58 68 -58C86 -60 104 -50 104 -42C102 -34 80 -32 68 -32C50 -28 40 -20 10 -20C-20 -14 -60 -20 -76 -34C-96 -36 -116 -34 -128 -40Z'),...leg(-38,-32,23,0),...leg(12,-26,19,far)]);
  flat('#f7cd84',D('M-60 -24C-20 -34 30 -34 62 -33C44 -26 36 -21 10 -21C-20 -15 -48 -18 -60 -24Z')); flat('#bf7d22',E(-34,-62,6),E(-14,-70,5),E(8,-60,7),E(-56,-52,4)); eye(80,-48,6);
}},
{name:'Elephant', c:'#8fa9c9', u:1.05, draw(m){
  blob('#8fa9c9',[L(6,-64,-72,-80,-60,-76,-38+Math.sin(T)*4)],4); leg(-32,-40,25,far,'#6c86a8',0); leg(24,-40,24,0,'#6c86a8',0);
  if(m>.08) blob('#8f2140',[E(62,-50,12,8+8*m)],4);
  const a = -m*1.5+Math.sin(T*.5)*.08; c.save(); c.translate(78,-74); c.rotate(a); blob('#8fa9c9',[L(20,-4,-6,18,14,14,38),L(14,14,38,16,58,30,56)]); if(!FLAT){ c.lineWidth = 3; c.strokeStyle = '#6c86a8'; c.stroke(P2('M4 18L18 14M6 30L22 28')); } c.restore();
  blob('#8fa9c9',[D('M-68 -62C-72 -106 -26 -108 14 -104C28 -124 74 -124 86 -96C94 -76 84 -52 62 -50C40 -30 -62 -18 -68 -62Z'),...leg(-46,-36,29,0,0,0),...leg(8,-36,27,far,0,0)]);
  blob('#fff6dc',[D('M66 -58C78 -48 92 -46 102 -54C96 -38 74 -36 60 -48Z')],4); blob('#a9c0dc',[D('M20 -112C-14 -116 -24 -80 -8 -58C6 -48 30 -56 40 -74C46 -92 40 -110 20 -112Z')]); flat('#e8b3c4',D('M16 -100C-4 -102 -10 -80 -2 -68C8 -62 22 -70 28 -80C32 -92 28 -100 16 -100Z')); eye(66,-88,6);
}},
{name:'Triceratops', c:'#3fa7a0', u:1.05, draw(m){
  leg(-30,-34,22,far,'#2a7a78'); leg(22,-32,21,0,'#2a7a78'); jaw(76,-42,m*.45,() => blob('#2f8f8a',[D('M-14 -6H28C28 8 -6 12 -14 2Z')],4));
  blob('#3fa7a0',[D('M-122 -30C-100 -42 -84 -62 -58 -76C-24 -94 20 -88 40 -74L48 -34C10 -16 -50 -16 -72 -34C-90 -34 -110 -26 -122 -30Z'),...leg(-42,-32,25,0),...leg(8,-32,23,far)]);
  blob('#fff6dc',[D('M62 -80C74 -96 92 -106 112 -108C104 -92 90 -76 76 -68Z')],4);
  const f = []; for(let i=0;i<7;i++) f.push(E(38+Math.cos(1.75+i*.5)*36,-78+Math.sin(1.75+i*.5)*40,9)); blob('#ffd23c',f,4); blob('#f0803c',[E(38,-78,34,38,.15)]); flat('#ffb070',E(34,-80,20,26,.15));
  blob('#3fa7a0',[D('M38 -84C56 -96 78 -84 88 -66C104 -62 114 -50 108 -40C98 -34 88 -40 76 -38C54 -34 34 -48 34 -66Z')]); blob('#fff6dc',[D('M50 -84C62 -102 78 -114 98 -120C92 -102 80 -86 68 -74Z')],4); blob('#fff6dc',[D('M90 -64C94 -72 98 -78 106 -82C108 -72 106 -62 102 -56Z')],4);
  flat('#fff6dc',D('M96 -58C112 -54 113 -44 107 -40C102 -38 98 -40 94 -40Z')); eye(68,-64,6);
}},
{name:'Longneck', c:'#5b8de0', u:1.15, r:50, draw(m){
  leg(-26,-34,21,far,'#3d68b0',0); leg(22,-34,20,0,'#3d68b0',0); jaw(80,-134,m*.5,() => blob('#4a79c8',[D('M-10 -6H24C24 6 -4 8 -10 2Z')],4));
  blob('#5b8de0',[D('M-138 -22C-112 -28 -90 -50 -66 -64C-40 -80 0 -80 22 -74C40 -86 44 -120 56 -142C64 -160 84 -160 94 -152C108 -150 112 -142 108 -136C100 -130 86 -132 78 -130C70 -112 68 -70 46 -44C24 -22 -40 -20 -62 -32C-88 -28 -114 -14 -138 -22Z'),...leg(-40,-34,24,0,0,0),...leg(8,-34,22,far,0,0)]);
  flat('#bcd4ff',D('M76 -128C68 -108 66 -70 45 -45C30 -28 -20 -24 -50 -30C-10 -40 26 -44 42 -72C52 -92 56 -122 76 -128Z')); flat('#3d68b0',E(-46,-60,8,6),E(-24,-66,9,7),E(0,-64,8,6),E(-66,-50,5,4),E(-10,-54,5,4)); eye(80,-146,6);
}},
{name:'T. rex', c:'#6cc544', u:1.2, r:50, draw(m){
  leg(0,-42,22,far,'#3f8f2a'); jaw(48,-98,m*.55,() => { blob('#5cb038',[D('M-16 -8L54 -2C60 10 40 18 6 16L-16 10Z')]); flat('#c0304c',D('M-6 -6L50 -2L-4 6Z')); if(!FLAT) for(const x of [18,32,46]) blob('#fff',[D(`M${x-4} -1L${x+4} 0L${x} -9Z`)],1.5); });
  blob('#6cc544',[D('M-128 -58C-100 -52 -74 -62 -46 -72C-20 -84 4 -92 14 -114C20 -140 44 -146 66 -142C92 -138 116 -130 118 -114C118 -102 96 -100 56 -98C50 -78 46 -44 14 -34C-16 -26 -42 -34 -62 -44C-88 -46 -112 -48 -128 -58Z'),E(-12,-48,28,25),...leg(-14,-40,24,0)]);
  flat('#e4f5b0',D('M54 -97C48 -76 44 -48 18 -37C22 -58 32 -82 40 -98Z')); flat('#3f8f2a',D('M-96 -57L-86 -46L-80 -61ZM-70 -64L-58 -48L-52 -71ZM-40 -75L-26 -56L-20 -83ZM-6 -92L4 -74L10 -106Z'));
  teeth(66,-100,10,79,-101,10,92,-102,10,105,-105,9); blob('#6cc544',[L(9,34,-68,52,-62,52,-50)],4); line(3,52,-47,58,-43); flat('#3f8f2a',E(108,-126,4,3)); eye(66,-126,8); line(5,56,-140,66,-140,78,-133);
}},
];
// Draw animal k at x,y. s = scale; o: flip, t (seconds), move 0-1, mouth 0-1, flat (one color), tilt, squash
function animal(g,k,x,y,s,o = {}){
  const A = ANIMALS[k]; c = g; T = (o.t||0)*11; MV = o.move||0; FLAT = o.flat||null; const u = s*(A.u||1);
  g.save(); g.translate(x,y); g.scale(o.flip ? -u : u,u); if(o.tilt){ g.translate(0,-50); g.rotate(o.tilt); g.translate(0,50); }
  const q = o.squash||0; g.scale(1+q,1-q); if(MV) g.translate(0,-Math.abs(Math.sin(T))*4*MV);
  // the realistic pictures have four frames: standing, two steps, and mouth open
  const f = (o.mouth||0)>.35 ? 3 : MV>.15 ? [1,0,2,0][Math.floor(T/Math.PI*2)&3] : 0; if(!Real.draw(g,'grow'+k,f)) A.draw(o.mouth||0); g.restore(); FLAT = null;
}

// The city: streets, buildings made of room-sized blocks that can be knocked out, the things standing around, traffic, and the sky.
import * as THREE from '../adventures/three.js';
import {Sculpt,skin,inked,inkMat,PAINTS,real} from './hero.js?v=4';
import {wall as deepWall,ROOM,asphalt as roadway,paving,grass as lawnPicture,gravel,leaves,softBox,farWall} from './walls.js?v=4';
const TAU = Math.PI*2, clamp = (v,a,b) => Math.max(a,Math.min(b,v));

// ---------- Things to tweak ----------
export const N = 6, PITCH = 46, ROAD = 14;   // blocks per side, meters from street to street, street width
export const CW = 4, CH = 3.6;               // one room: width and height
const GRAVITY = 26, COLLAPSE = .42;          // a building with less than this much left falls down by itself
const FLYERS = 70, CHUNKS = 700, PUFFS = 420;
// Every letter is a block: H houses, S shops, T a tower, P a park, J a park with a jump, C the square in the middle
const MAP = ['HSHTHS','JHTSHH','SHHCSP','HTPHHT','SHSJTH','HHTSHJ'];

export const HALF = N*PITCH/2, street = k => k*PITCH-HALF, nearStreet = x => street(clamp(Math.round((x+HALF)/PITCH),0,N));
let seed = 7; const rand = () => { seed = seed*16807%2147483647; return seed/2147483647; }, rr = (a,b) => a+rand()*(b-a), of = a => a[rand()*a.length|0]; // the city is the same every time
const rnd = (a,b) => a+Math.random()*(b-a);
const canvas = (w,h,f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const tex = (c,color = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if(color) t.colorSpace = THREE.SRGBColorSpace; return t; };
const speckle = (g,x,y,w,h,n,a) => { for(let i=0;i<n;i++){ g.fillStyle = rand()<.5 ? `rgba(0,0,0,${a*rand()})` : `rgba(255,255,255,${a*rand()})`; const s = rr(1,4); g.fillRect(x+rand()*w,y+rand()*h,s,s*rr(.4,1.4)); } };

// ---------- Walls: each style is a sheet of 4 x 4 rooms, the bottom row being the ground floor ----------
const STYLES = ['brick','office','glass','flat','plaster'], TINT = real ? {brick:['#b5654c','#98503e','#c08f6c','#86604f'],office:['#d3ccbd','#b7bbbb','#d9c9ab'],glass:['#a9bcc6','#93aaa6','#b3b7c2'],flat:['#d9c29c','#b5a189','#cbb6a4','#a5ada4'],plaster:['#e4cda8','#d8b397','#c3cbcd','#e2d9c3']} : {brick:['#d98a6a','#c9674f','#e0b184','#b98a78'],office:['#e9e2d2','#cfd8dc','#e6cfa8'],glass:['#bfe3f2','#a9d6cf','#c9c6f0'],flat:['#f2c879','#9fd0c4','#ef9f8a','#c2d98a'],plaster:['#ffd9a0','#f7b7b0','#b8dcf0','#f3ecc8']};
const INK = '#2b1a2e', S = 256;
function wall(kind){
  const lit = canvas(1024,1024,e => { e.fillStyle = '#000'; e.fillRect(0,0,1024,1024); }), e = lit.getContext('2d');
  const day = canvas(1024,1024,g => {
    g.fillStyle = kind==='glass' ? '#dfe9ee' : '#fbf7ef'; g.fillRect(0,0,1024,1024);
    if(real && kind==='brick') for(let y=0;y<1024;y+=10.24) for(let x=-24;x<1024;x+=25.6){ const v = 205+rand()*44|0; g.fillStyle = `rgb(${v},${v-8},${v-14})`; g.fillRect(x+(Math.round(y/10.24)%2)*12.8,y,24,8.8); }
    if(real) speckle(g,0,0,1024,1024,9000,.10);
    const pane = (x,y,w,h,on,frame = '#fff') => { const line = real ? 5 : 8; if(real){ g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x-7,y-4,w+16,h+16); } g.fillStyle = real ? frame : INK; g.fillRect(x-line,y-line,w+line*2,h+line*2);
      const f = g.createLinearGradient(x,y,x+w*.6,y+h); if(real){ const k = rand()*.3; f.addColorStop(0,`rgb(${120+k*90|0},${150+k*80|0},${172+k*60|0})`); f.addColorStop(.45,'#4b6273'); f.addColorStop(1,'#1f2b36'); } else { f.addColorStop(0,'#8fd3f0'); f.addColorStop(1,'#5a9fd0'); } g.fillStyle = f; g.fillRect(x,y,w,h);
      if(!real){ g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x+w*.1,y+h*.55); g.lineTo(x+w*.45,y+h*.08); g.lineTo(x+w*.65,y+h*.08); g.lineTo(x+w*.1,y+h*.85); g.fill(); }
      else if(rand()<.4){ g.fillStyle = `rgba(235,225,205,${.35+rand()*.3})`; g.fillRect(x,y,w,h*rr(.2,.6)); }
      if(on){ const q = e.createLinearGradient(x,y,x,y+h); const c = of(['#ffd27a','#ffe2a0','#ffbf66','#cfe6ff']); q.addColorStop(0,c); q.addColorStop(1,real ? '#b8783a' : c); e.fillStyle = q; e.fillRect(x,y,w,h); if(rand()<.4){ e.fillStyle = 'rgba(60,30,10,.6)'; e.fillRect(x+w*rr(.1,.6),y+h*.45,w*.22,h*.55); } } };
    const bar = (x,y,w,h,c) => { if(!real){ g.fillStyle = INK; g.fillRect(x-5,y-5,w+10,h+10); } g.fillStyle = c; g.fillRect(x,y,w,h); if(real){ g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x,y+h,w,7); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x,y,w,3); } };
    for(let r=0;r<4;r++) for(let c=0;c<4;c++){ const x = c*S, y = r*S, on = () => rand()<.42;
      if(r===3){ // ground floor: shop windows, awnings and doors
        const col = of(['#e5533d','#2f9e6e','#2f7fd0','#e0a020','#8a55c0']); g.fillStyle = real ? '#8d8478' : '#d8ccc0'; g.fillRect(x,y+S-26,S,26);
        if(c%2){ pane(x+24,y+92,96,140,true); g.fillStyle = real ? '#4a3527' : col; g.fillRect(x+150,y+86,78,170); pane(x+164,y+102,50,70,true); } else pane(x+22,y+92,S-44,130,true);
        for(let i=0;i<8;i++){ g.fillStyle = i%2 ? '#fff6e6' : col; g.beginPath(); g.moveTo(x+8+i*30,y+42); g.lineTo(x+38+i*30,y+42); g.lineTo(x+38+i*30,y+80); g.arc(x+23+i*30,y+80,15,0,Math.PI); g.fill(); } if(!real){ g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x+8,y+42,240,38); }
        continue; }
      if(kind==='brick'){ for(const k of [26,146]){ pane(x+k,y+62,84,128,on()); g.fillStyle = real ? '#fff' : INK; g.fillRect(x+k,y+122,84,7); g.fillRect(x+k+39,y+62,6,128); bar(x+k-12,y+200,108,14,'#efe6d6'); } }
      if(kind==='office'){ for(let i=0;i<3;i++) pane(x+6+i*84,y+66,74,116,on(),'#777'); bar(x,y+214,S,18,'#d8d2c4'); }
      if(kind==='glass'){ for(let i=0;i<2;i++) for(let j=0;j<2;j++) pane(x+6+i*128,y+6+j*128,116,116,on(),'#8fa3ad'); }
      if(kind==='flat'){ pane(x+30,y+48,76,96,on()); pane(x+136,y+48,92,170,on()); bar(x+118,y+188,130,48,real ? '#e8e4dc' : '#fff'); g.fillStyle = real ? 'rgba(0,0,0,.35)' : INK; for(let i=0;i<8;i++) g.fillRect(x+126+i*16,y+194,5,38); }
      if(kind==='plaster'){ pane(x+80,y+60,96,140,on()); for(const k of [34,184]) bar(x+k,y+58,38,146,'#5f9a86'); bar(x+64,y+210,128,14,'#fff'); if(rand()<.6){ g.fillStyle = '#5a8f3c'; for(let i=0;i<9;i++){ g.beginPath(); g.arc(x+72+i*14,y+202-rand()*8,11,0,TAU); g.fill(); } g.fillStyle = '#f0506a'; for(let i=0;i<6;i++){ g.beginPath(); g.arc(x+76+i*21,y+196-rand()*9,6,0,TAU); g.fill(); } } }
      g.fillStyle = real ? 'rgba(0,0,0,.10)' : 'rgba(43,26,46,.55)'; g.fillRect(x,y+S-(real ? 5 : 6),S,real ? 5 : 6);
    } });
  return [tex(day),tex(lit)];
}

export const hole = {value:new THREE.Vector4(0,0,0,0)}; // where to see through walls: middle on the screen, how wide, and how far away
const openUp = s => { s.uniforms.uHole = hole; s.fragmentShader = 'uniform vec4 uHole;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n float away = 1./gl_FragCoord.w; if(away<uHole.w){ float hd = length(gl_FragCoord.xy-uHole.xy)/uHole.z; if(fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))>min(hd*2.6-1.5,(away/uHole.w-.42)*5.)) discard; }'); };
export const glow = {value:0}; // how brightly the rooms shine, 0 by day
function seeThrough(m,rooms){
  m.onBeforeCompile = s => { s.uniforms.uHole = hole;
    if(rooms===true){ s.vertexShader = 'attribute vec2 aOff;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv = vMapUv*.25+aOff;\n#ifdef USE_EMISSIVEMAP\n vEmissiveMapUv = vEmissiveMapUv*.25+aOff;\n#endif'); }
    if(rooms==='deep'){ s.uniforms.uGlow = glow;
      s.vertexShader = 'attribute vec2 aOff; attribute float aSeed; varying vec2 vAt; varying vec3 vLook; varying vec2 vId;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vAt = uv; vId = vec2(aSeed+floor(dot(normal,vec3(3.,0.,5.))+.5)*2.,step(aOff.y,.01)); vMapUv = vMapUv*.25+aOff; vNormalMapUv = vMapUv; vRoughnessMapUv = vMapUv; vMetalnessMapUv = vMapUv;')
        .replace('#include <project_vertex>','#include <project_vertex>\n { mat3 im = mat3(instanceMatrix); vec3 nw = normalize(im*normal), tw = normalize(im*vec3(normal.z,0.,-normal.x)), dw = (instanceMatrix*vec4(transformed,1.)).xyz-cameraPosition; vLook = vec3(dot(dw,tw),dot(dw,cross(nw,tw)),-dot(dw,nw)); }');
      s.fragmentShader = 'uniform float uGlow; varying vec2 vAt; varying vec3 vLook; varying vec2 vId;\n'+ROOM+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float pane = step(.5,texture2D(roughnessMap,vRoughnessMapUv).r), lit = 0.; vec3 inner = vec3(0.); if(pane>.5){ inner = insideOf(fract(vAt),normalize(vLook),floor(vId.x*64.+.5)/64.,vId.y,lit); diffuseColor.rgb = vColor.rgb*.34; }')
        .replace('#include <emissivemap_fragment>','totalEmissiveRadiance = inner*(lit*(uGlow*1.25+(1.-uGlow)*.38)+(1.-lit)*mix(.17,.012,uGlow));'); }
    openUp(s); };
  m.customProgramCacheKey = () => rooms==='deep' ? 'deep' : rooms ? 'room' : 'thing'; return m;
}
const surface = o => { if(real) return new THREE.MeshStandardMaterial({roughness:.85,...o}); const {roughness,metalness,...rest} = o; const m = skin(); m.vertexColors = !!o.vertexColors; m.setValues(rest); return m; };

function roomShape(){ const P = [], Nn = [], U = [], I = [], w = CW/2, h = CH/2, face = (a,b,c,d,n,u) => { const o = P.length/3; P.push(...a,...b,...c,...d); for(let i=0;i<4;i++) Nn.push(...n); U.push(u,0,u+1,0,u+1,1,u,1); I.push(o,o+1,o+2,o,o+2,o+3); };
  face([-w,-h,w],[w,-h,w],[w,h,w],[-w,h,w],[0,0,1],0); face([w,-h,w],[w,-h,-w],[w,h,-w],[w,h,w],[1,0,0],1); face([w,-h,-w],[-w,-h,-w],[-w,h,-w],[w,h,-w],[0,0,-1],2); face([-w,-h,-w],[-w,-h,w],[-w,h,w],[-w,h,-w],[-1,0,0],3);
  face([-w,h,w],[w,h,w],[w,h,-w],[-w,h,-w],[0,1,0],0); face([-w,-h,-w],[w,-h,-w],[w,-h,w],[-w,-h,w],[0,-1,0],0);
  const sides = 24; let walls = 36; if(real){ const tail = I.splice(24), q = w+.13, y0 = -h, y1 = -h+.3, rim = (a,b,n,u) => { const o = P.length/3; for(const p of [[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]]){ P.push(...p); Nn.push(...n); } U.push(u+.1,.012,u+.9,.012,u+.9,.05,u+.1,.05); I.push(o,o+1,o+2,o,o+2,o+3); const k = P.length/3, i = c => [c[0]*w/q,c[1]*w/q]; for(const p of [[a[0],y1,a[1]],[b[0],y1,b[1]],[i(b)[0],y1,i(b)[1]],[i(a)[0],y1,i(a)[1]]]){ P.push(...p); Nn.push(0,1,0); } U.push(u+.1,.03,u+.9,.03,u+.9,.05,u+.1,.05); I.push(k,k+1,k+2,k,k+2,k+3); };
    rim([-q,q],[q,q],[0,0,1],0); rim([q,q],[q,-q],[1,0,0],1); rim([q,-q],[-q,-q],[0,0,-1],2); rim([-q,-q],[-q,q],[-1,0,0],3); walls = I.length; I.push(...tail); } // a stone ledge around every floor
  const G = new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3)); G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); G.setIndex(I); G.addGroup(0,real ? walls : sides,0); G.addGroup(real ? walls : sides,12,1); return G; }

// ---------- Things that stand around. They can all be knocked over; light ones even by the car ----------
const ball = (r,d = 1) => new THREE.IcosahedronGeometry(r,d), cyl = (a,b,h,n = 10) => new THREE.CylinderGeometry(a,b,h,n);
function lumpy(r,d,k,soft){ const g = ball(r,d), p = g.attributes.position; for(let i=0;i<p.count;i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1+k*Math.sin(x*3.1+y*2.3)*Math.sin(z*2.9-y*1.7); p.setXYZ(i,x*s,y*s,z*s); } if(soft) for(let i=0;i<p.count;i++){ const l = Math.hypot(p.getX(i),p.getY(i),p.getZ(i)); g.attributes.normal.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l); } else g.computeVertexNormals(); return g; }
const THINGS = {
  tree(s){ s.move(0,1.3,0).add(cyl(.2,.32,2.6,8),'#8a5a35'); const l = real ? ['#4f7a34','#5d8a3c','#456e2e'] : ['#5fc04a','#74d056','#4fae42']; [[0,3.9,0,1.7],[.9,3.2,.4,1.15],[-.8,3.3,-.5,1.2],[.1,3.1,-1,1.1],[-.3,3.1,.95,1.05]].forEach(([x,y,z,r],i) => s.move(x,y,z).add(lumpy(r,i ? 1 : 2,.09,true),l[i%3])); },
  pine(s){ s.move(0,.6,0).add(cyl(.18,.26,1.2,8),'#7a5030'); for(let i=0;i<4;i++) s.move(0,1.7+i*1.05,0,0,i,0).add(cyl(.05,1.6-i*.33,1.5,9),(real ? ['#33582f','#3d6636'] : ['#2f9a5a','#3bb068'])[i%2]); },
  parapet(s){ s.move(0,.32,-.17).box(4.2,.64,.34,'paint',.05); s.move(0,.68,-.17).box(4.36,.14,.52,'#c9c2b4',.03); },
  signal(s){ s.move(0,.2,0).add(cyl(.2,.26,.4,8),'#33383b'); s.move(0,2.9,0).add(cyl(.08,.12,5.4,8),'#42484c'); s.move(0,5.4,1.9).box(.12,.12,3.9,'#42484c',.03); for(const z of [1.7,3.5]){ s.move(0,5.05,z).box(.36,1.0,.34,'#1d2022',.05); ['#ff4a3a','#e8b030','#3fd46a'].forEach((c,i) => { for(const q of [-1,1]) s.move(q*.2,5.36-i*.31,z,0,0,Math.PI/2).add(cyl(.1,.1,.04,10),c); }); } s.move(0,2.6,.2).box(.3,.5,.2,'#1d2022',.04); },
  lamp(s){ s.move(0,.2,0).add(cyl(.18,.24,.4,8),'#3b4350'); s.move(0,2.7,0).add(cyl(.07,.1,5.2,8),'#4d5766'); s.move(0,5.25,.7,.12).box(.12,.12,1.6,'#4d5766',.03); s.move(0,5.35,1.4).box(.4,.16,.75,'#3b4350',.05); },
  cone(s){ s.move(0,.05,0).box(.7,.1,.7,'#e8602c',.03); s.move(0,.5,0).add(cyl(.07,.27,.85,12),'#ff7a2c'); s.move(0,.55,0).add(cyl(.145,.205,.2,12),'#fff'); },
  bin(s){ s.move(0,.55,0).add(cyl(.38,.32,1.1,12),'#3f9a6a'); s.move(0,1.13,0).add(cyl(.42,.42,.12,12),'#2f7550'); },
  hydrant(s){ s.move(0,.4,0).add(cyl(.17,.2,.8,10),'#e0382e'); s.move(0,.84,0).add(ball(.19,1),'#e0382e'); s.move(0,.55,0,0,0,Math.PI/2).add(cyl(.09,.09,.56,8),'#ffd23c'); s.move(0,.05,0).add(cyl(.27,.27,.1,10),'#b52a22'); },
  bench(s){ for(const z of [-.18,.02,.22]) s.move(0,.5,z).box(1.9,.07,.16,'#b9793f',.02); for(const y of [.75,.95]) s.move(0,y,-.32,-.15).box(1.9,.15,.06,'#b9793f',.02); for(const x of [-.75,.75]) s.move(x,.25,0).box(.1,.5,.55,'#4d5766',.02); },
  box(s){ s.move(0,.5,0).box(1,1,1,'#d9a866',.05); s.move(0,1.0,0).box(.2,.03,1.02,'#f0d9a8',.01); s.move(0,.5,.5).box(.2,.98,.03,'#f0d9a8',.01); },
  tank(s){ for(const a of [[1,1],[1,-1],[-1,1],[-1,-1]]) s.move(a[0]*.8,.7,a[1]*.8).box(.14,1.4,.14,'#5c4a3c',.02); s.move(0,2.5,0).add(cyl(1.3,1.3,2.2,14),real ? '#8d6a4c' : '#c98d5a'); for(const y of [1.8,2.6,3.3]) s.move(0,y,0).add(cyl(1.33,1.33,.08,14),'#5c4a3c'); s.move(0,4.05,0).add(cyl(.05,1.5,.95,14),'#6b7480'); },
  cooler(s){ s.move(0,.6,0).box(2,1.2,1.5,'#c9d0d4',.06); s.move(0,1.22,0).add(cyl(.5,.5,.08,14),'#4d5766'); s.move(0,.6,.76).box(1.5,.7,.04,'#7d8890',.02); },
  mast(s){ s.move(0,3,0).add(cyl(.06,.14,6,6),'#e0483a'); for(const y of [2,3.4,4.6]) s.move(0,y,0,0,y,0).box(1.3-y*.18,.07,.07,'#f2f2f2',.02); s.move(0,6.1,0).add(ball(.18,1),'#ff3b30'); },
  sign(s){ for(const x of [-1.1,1.1]) s.move(x,.8,0).box(.13,1.6,.13,'#4d5766',.02); s.move(0,2.4,0).box(3.6,1.9,.24,'#ffd23c',.06); s.move(0,2.4,.13).box(3.2,1.5,.06,'#e5325a',.02); s.move(0,2.4,.19,0,0,Math.PI/4).box(.75,.75,.05,'#fff6dc',.02); s.move(-1,2.4,.19).add(ball(.3,1),'#ffd23c'); s.move(1,2.4,.19).add(ball(.3,1),'#ffd23c'); },
  car(s){ s.slab([[-2.1,.35],[2.1,.35],[2.15,.75],[1.1,1.0],[-2.0,1.05],[-2.2,.8]],1.9,'paint',.09); s.slab([[-1.65,1.0],[1.15,.95],[.5,1.6],[-1.3,1.62]],1.65,real ? '#141d28' : '#4a7fb5',.12); s.move(0,1.64,-.4).box(1.35,.07,1.55,'paint',.03); for(const x of [-.93,.93]) for(const z of [-1.3,1.35]){ s.move(x,.4,z,0,0,Math.PI/2).add(cyl(.4,.4,.26,14),'#24222a'); s.move(x*1.12,.4,z,0,0,Math.PI/2).add(cyl(.2,.2,.1,10),'#c8ced4'); } for(const x of [-.65,.65]){ s.move(x,.72,2.1).box(.36,.16,.1,'#fff3c0',.03); s.move(x,.78,-2.12).box(.4,.14,.1,'#ff4438',.03); } },
  van(s){ s.slab([[-2.6,.4],[2.4,.4],[2.45,1.1],[1.95,1.35],[1.35,2.35],[-2.6,2.4]],2.1,'paint',.1); s.move(0,1.75,1.78,-.55).box(1.8,.85,.06,real ? '#141d28' : '#4a7fb5',.03); for(const x of [-1.06,1.06]) s.move(x,1.75,.75).box(.05,.6,.9,real ? '#141d28' : '#4a7fb5',.02); for(const x of [-1,1]) for(const z of [-1.6,1.5]){ s.move(x,.45,z,0,0,Math.PI/2).add(cyl(.45,.45,.28,14),'#24222a'); s.move(x*1.12,.45,z,0,0,Math.PI/2).add(cyl(.22,.22,.1,10),'#c8ced4'); } for(const x of [-.75,.75]){ s.move(x,.8,2.42).box(.36,.2,.1,'#fff3c0',.03); s.move(x,.9,-2.6).box(.25,.4,.08,'#ff4438',.03); } }
};
const LIGHT = {cone:1,bin:1,box:1}, WIDE = {signal:.3,parapet:.4,tree:.45,pine:.4,lamp:.25,hydrant:.3,bench:.8,car:1.5,van:1.7}; // which ones the car can knock over, and how much room the others take

export function buildCity(scene){
  const o3 = new THREE.Object3D(), color = new THREE.Color(), hidden = new THREE.Matrix4().makeScale(0,0,0);
  // ---------- Streets ----------
  const PX = 1024/PITCH, asphalt = canvas(real ? 4 : 1024,1024,g => { g.fillStyle = real ? '#5b5e63' : '#6d6a80'; g.fillRect(0,0,1024,1024); if(real) speckle(g,0,0,1024,1024,26000,.1); const m = (x,z,w,d,c) => { g.fillStyle = c; for(const i of [0,1024]) for(const j of [0,1024]) for(const [a,b,p,q] of [[x,z,w,d],[z,x,d,w]]) g.fillRect((a-p/2)*PX+i,(b-q/2)*PX+j,p*PX,q*PX); };
    const paint = real ? 'rgba(236,232,220,.85)' : '#fff6dc'; for(let z=11;z<PITCH-10;z+=4) m(0,z+.6,.28,2.1,real ? 'rgba(240,196,84,.9)' : '#ffd23c'); for(const z of [8.6,PITCH-8.6]) for(let x=-5.6;x<6;x+=1.6) m(x,z,.8,2.2,paint); if(real) for(let i=0;i<9;i++){ g.strokeStyle = 'rgba(30,30,34,.5)'; g.lineWidth = 2.5; g.beginPath(); let x = rand()*1024, y = rand()*1024; g.moveTo(x,y); for(let k=0;k<7;k++) g.lineTo(x += rr(-34,34),y += rr(-34,34)); g.stroke(); } });
  const flat = (w,h,m,y) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2),m); o.position.y = y; o.receiveShadow = true; scene.add(o); return o; };
  { const size = N*PITCH+ROAD, t = tex(asphalt); t.repeat.set(size/PITCH,size/PITCH); t.offset.set(-ROAD/2/PITCH,-ROAD/2/PITCH); if(real){ const r = roadway(PITCH); for(const k in r){ r[k].repeat.copy(t.repeat); r[k].offset.copy(t.offset); } flat(size,size,surface({...r,roughness:1}),0); } else flat(size,size,surface({map:t,roughness:.92}),0); }
  const lawnTex = real ? lawnPicture() : tex(canvas(512,512,g => { g.fillStyle = real ? '#7d9a52' : '#8ad66a'; g.fillRect(0,0,512,512); for(let i=0;i<(real ? 5200 : 260);i++){ g.strokeStyle = real ? `hsla(${rr(70,105)},${rr(25,45)}%,${rr(24,52)}%,.5)` : 'rgba(60,150,60,.35)'; g.lineWidth = real ? 1.6 : 4; const x = rand()*512, y = rand()*512; g.beginPath(); g.moveTo(x,y); g.lineTo(x+rr(-5,5),y-rr(5,real ? 14 : 20)); g.stroke(); } })), lawn = r => { const t = lawnTex.clone(); t.repeat.set(r,r); return surface({map:t,roughness:1}); };
  flat(1500,1500,lawn(real ? 150 : 110),-.12);
  const slabs = surface(real ? {...paving(),roughness:.93} : {map:tex(canvas(512,512,g => { g.fillStyle = real ? '#b3aea4' : '#e2d5cf'; g.fillRect(0,0,512,512); if(real) speckle(g,0,0,512,512,7000,.13); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ g.strokeStyle = real ? 'rgba(60,56,50,.45)' : '#b9a6ad'; g.lineWidth = real ? 3 : 4; g.strokeRect(i*128,j*128,128,128); if(real && rand()<.3){ g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(i*128,j*128,128,128); } } })),roughness:.95}); slabs.map.repeat.set(4,4); slabs.normalMap?.repeat.set(4,4);
  const curb = PITCH-ROAD, pave = new THREE.InstancedMesh(new THREE.BoxGeometry(curb,.36,curb),slabs,N*N), grass = lawn(4); pave.receiveShadow = true; pave.frustumCulled = false; scene.add(pave);

  // ---------- Things ----------
  seed = 7; const kinds = {}, plans = {}, things = []; for(const k in THINGS) plans[k] = [];
  const put = (k,x,y,z,r = 0,extra = {}) => { const t = {k,i:plans[k].length,x,y,z,r,hx:x,hy:y,hz:z,hr:r,s:1,state:'still',...extra}; plans[k].push(t); things.push(t); return t; };

  // ---------- Buildings ----------
  let farMat = null; const buildings = [], rooms = Object.fromEntries(STYLES.map(s => [s,[]])), ramps = [], batteries = [];
  function building(x,z,nx,nz,floors,style){ // x, z: the middle
    const b = {x,z,nx,nz,floors,style,tint:of(TINT[style]),x0:x-nx*CW/2,x1:x+nx*CW/2,z0:z-nz*CW/2,z1:z+nz*CW/2,top:floors*CH,cols:[],roof:[],down:false,wrecked:false}; const off = rand()*4|0;
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const col = []; for(let f=0;f<floors;f++){ const c = {b,col,x:x+(i-(nx-1)/2)*CW,z:z+(j-(nz-1)/2)*CW,f,y:(f+.5)*CH+.18,state:'still',vy:0,i:rooms[style].length,u:((i+j+off+f*3)%4)/4,v:f ? (1+(f+off)%3)/4 : 0}; c.hx = c.x; c.hz = c.z; c.hy = c.y; col.push(c); rooms[style].push(c); } b.cols.push(col); }
    b.total = b.left = nx*nz*floors; buildings.push(b);
    if(real) for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) for(const [on,ox,oz,r] of [[i===0,-1,0,-Math.PI/2],[i===nx-1,1,0,Math.PI/2],[j===0,0,-1,Math.PI],[j===nz-1,0,1,0]]) if(on){ const c = b.cols[i*nz+j]; put('parapet',c[0].x+ox*CW/2,b.top+.18,c[0].z+oz*CW/2,r,{col:c,tint:b.tint}); }
    const roof = (k,dx,dz) => { const col = b.cols[clamp(Math.floor((dx/CW)+nx/2),0,nx-1)*nz+clamp(Math.floor((dz/CW)+nz/2),0,nz-1)]; put(k,x+dx,floors*CH+.18,z+dz,(rand()*4|0)*Math.PI/2,{col}); };
    if(floors>8) roof('mast',0,0); else if(rand()<.35) roof('tank',rr(-1,1)*2,rr(-1,1)*2); else if(rand()<.35) roof('sign',0,nz*CW/2-1.5); roof('cooler',-nx*CW/2+2,-nz*CW/2+2);
    return b;
  }
  for(let i=0;i<N;i++) for(let j=0;j<N;j++){ const k = MAP[j][i], x = street(i)+PITCH/2, z = street(j)+PITCH/2, e = curb/2-1;
    const park = k==='P'||k==='J'; o3.position.set(x,0,z); o3.rotation.set(0,0,0); o3.scale.set(1,1,1); o3.updateMatrix(); pave.setMatrixAt(i*N+j,o3.matrix);
    if(k==='H') for(const a of [-1,1]) for(const c of [-1,1]) building(x+a*7,z+c*7,3,3,2+(rand()*rand()*7|0),of(STYLES));
    if(k==='S'){ building(x,z-8,6,2,1+(rand()*3|0),of(['brick','plaster','flat'])); building(x-7,z+7,3,3,2+(rand()*4|0),of(STYLES)); building(x+7,z+7,3,3,2+(rand()*4|0),of(STYLES)); }
    if(k==='T'){ building(x,z,4,4,9+(rand()*5|0),of(['glass','office','glass'])); for(const a of [-1,1]) for(const c of [-1,1]) put('tree',x+a*11.5,.18,z+c*11.5,rand()*6); }
    if(park){ const m = new THREE.Mesh(new THREE.BoxGeometry(curb-5,.2,curb-5),grass); m.position.set(x,.2,z); m.receiveShadow = true; scene.add(m); for(let n=0;n<11;n++){ const a = n/11*TAU, r = rr(11,12.5), side = j%2 ? Math.cos(a) : Math.sin(a), kind = of(['tree','tree','pine']); if(k==='J' && Math.abs(side)<.5) continue; put(kind,x+Math.cos(a)*r,.28,z+Math.sin(a)*r,rand()*6,{s:rr(.8,1.25)}); } if(k==='P') for(const a of [-1,1]) put('bench',x+a*6,.28,z-7,0);
      if(k==='P') for(let n=0;n<6;n++) put('box',x+(n<3 ? n-1 : n<5 ? n-3.5 : 0)*1.05,.28+(n<3 ? 0 : n<5 ? 1 : 2),z+2,0); }
    if(k==='J' || k==='C'){ const r = {x,z,w:7,l:13,h:4.2,r:j%2 ? 0 : Math.PI/2}; ramps.push(r); }
    for(const a of [-1,1]){ put('lamp',x+a*e,.18,z-6,a*Math.PI/2); put('lamp',x+6,.18,z+a*e,a>0 ? 0 : Math.PI); if(!park && k!=='C' && rand()<.8) put('tree',x+a*e,.18,z+rr(1,8),rand()*6,{s:.75}); }
    if(real) for(const a of [-1,1]) put('signal',x+a*(curb/2-.7),.18,z+a*(curb/2-.7),a>0 ? 0 : Math.PI);
    put(of(['hydrant','bin']),x-e,.18,z+11,-Math.PI/2); put('bin',x+e,.18,z-12);
    if(rand()<.7){ const s = rand()<.5 ? -1 : 1; for(let n=0;n<4;n++) put('cone',x+s*(curb/2+1.6),0,z-4+n*2.6,0); }
  }
  for(let n=0;n<150;n++){ const a = rand()*TAU, r = rr(1.12,1.5)*HALF, x = Math.cos(a)*r*1.1, z = Math.sin(a)*r*1.1; if(Math.max(Math.abs(x),Math.abs(z))<HALF+13) continue; put(of(['tree','pine']),x,-.1,z,rand()*6,{s:rr(1,1.8)}); }

  if(real){ // soft shade where buildings meet the ground, and more city on the horizon
    const m = new THREE.MeshBasicMaterial({map:softBox(),transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}), all = new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),m,buildings.length); all.frustumCulled = false; buildings.forEach((b,i) => { o3.rotation.set(0,0,0); o3.position.set(b.x,.21,b.z); o3.scale.set(b.nx*CW*1.6+1.5,1,b.nz*CW*1.6+1.5); o3.updateMatrix(); all.setMatrixAt(i,o3.matrix); }); scene.add(all);
    const [map,lit] = farWall(), box = new THREE.BoxGeometry(1,1,1).translate(0,.5,0), far = new THREE.InstancedMesh(box,farMat = new THREE.MeshStandardMaterial({map,emissiveMap:lit,emissive:'#fff',emissiveIntensity:0,roughness:.8}),110); far.frustumCulled = false; for(let i=0;i<110;i++){ const a = i/110*TAU+rr(-.02,.02), d = rr(232,318), w = rr(14,26); o3.position.set(Math.cos(a)*d,-1,Math.sin(a)*d); o3.rotation.set(0,rr(-.2,.2),0); o3.scale.set(w,rr(12,30)+(rand()<.25 ? rr(15,45) : 0),w*rr(.8,1.2)); o3.updateMatrix(); far.setMatrixAt(i,o3.matrix); far.setColorAt(i,color.set(of(['#d9cfc0','#b9a596','#c9ced0','#a98a78','#e3dccb']))); } scene.add(far);
  }
  // ramps: wooden wedges to jump from
  { const m = surface({map:tex(canvas(256,256,g => { for(let i=0;i<8;i++){ g.fillStyle = real ? `hsl(30,${rr(28,38)}%,${rr(38,50)}%)` : i%2 ? '#ffb347' : '#ffd23c'; g.fillRect(0,i*32,256,32); g.fillStyle = 'rgba(40,20,10,.5)'; g.fillRect(0,i*32,256,3); } if(real) speckle(g,0,0,256,256,2400,.14); g.fillStyle = real ? 'rgba(250,245,235,.85)' : '#e5325a'; g.beginPath(); g.moveTo(128,50); g.lineTo(200,130); g.lineTo(160,130); g.lineTo(160,206); g.lineTo(96,206); g.lineTo(96,130); g.lineTo(56,130); g.fill(); }))}); 
    for(const r of ramps){ const w = r.w/2, l = r.l/2, g = new THREE.BufferGeometry(), P = [], U = [], q = (a,b,c,d) => { for(const p of [a,b,c,a,c,d]) P.push(...p); U.push(0,0,1,0,1,1,0,0,1,1,0,1); }; q([w,0,-l],[-w,0,-l],[-w,r.h,l],[w,r.h,l]); q([-w,0,l],[w,0,l],[w,r.h,l],[-w,r.h,l]); for(const s of [-1,1]){ const t = [[s*w,0,-l],[s*w,r.h,l],[s*w,0,l]]; if(s<0) t.reverse(); for(const p of t) P.push(...p); U.push(0,0,1,1,1,0); }
      g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.computeVertexNormals(); m.side = THREE.DoubleSide; const o = new THREE.Mesh(g,m); o.position.set(r.x,.18,r.z); o.rotation.y = r.r; o.castShadow = o.receiveShadow = true; scene.add(o); } }
  function ground(x,z){ let h = 0; const ax = Math.abs(((x+HALF)%PITCH+PITCH)%PITCH-PITCH/2), az = Math.abs(((z+HALF)%PITCH+PITCH)%PITCH-PITCH/2); if(ax<curb/2 && az<curb/2 && Math.max(Math.abs(x),Math.abs(z))<HALF) h = .18; for(const r of ramps){ const dx = x-r.x, dz = z-r.z, c = Math.cos(r.r), s = Math.sin(r.r), u = dx*c-dz*s, v = dx*s+dz*c; if(Math.abs(u)<r.w/2 && Math.abs(v)<r.l/2) h = Math.max(h,.18+(v/r.l+.5)*r.h); } return h; }

  // ---------- Rooms on the screen ----------
  const sheets = [], roofTex = tex(canvas(256,256,g => { g.fillStyle = real ? '#a8a29a' : '#efe6e0'; g.fillRect(0,0,256,256); if(real) speckle(g,0,0,256,256,4000,.2); else { g.strokeStyle = 'rgba(43,26,46,.3)'; g.lineWidth = 6; g.strokeRect(0,0,256,256); } })), roofMat = seeThrough(surface({map:real ? gravel() : roofTex,roughness:1}),false); roofMat.customProgramCacheKey = () => 'roof';
  for(const s of STYLES){ const list = rooms[s], g = roomShape(), off = new Float32Array(list.length*2), [map,lit] = real ? [] : wall(s), deep = real ? deepWall(s) : null, m = real ? seeThrough(new THREE.MeshStandardMaterial({map:deep.map,normalMap:deep.normalMap,normalScale:new THREE.Vector2(1,1),roughnessMap:deep.shine,metalnessMap:deep.shine,roughness:1,metalness:1}),'deep') : seeThrough(surface({map,emissiveMap:lit,emissive:'#fff',emissiveIntensity:0,roughness:s==='glass' ? .22 : .85,metalness:s==='glass' ? .35 : 0}),true);
    list.forEach((c,i) => { off[i*2] = c.u; off[i*2+1] = c.v; }); g.setAttribute('aOff',new THREE.InstancedBufferAttribute(off,2)); g.setAttribute('aSeed',new THREE.InstancedBufferAttribute(Float32Array.from(list,(c,i) => (i*89%6211)/64),1)); const mesh = new THREE.InstancedMesh(g,[m,roofMat],list.length); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
    list.forEach((c,i) => { c.mesh = mesh; mesh.setColorAt(i,color.set(c.b.tint)); }); sheets.push({mesh,m,list}); }
  const showRoom = (c,s = 1) => { o3.position.set(c.x,c.y,c.z); if(c.q) o3.quaternion.copy(c.q); else o3.quaternion.identity(); o3.scale.set(s,s,s); o3.updateMatrix(); c.mesh.setMatrixAt(c.i,o3.matrix); c.mesh.instanceMatrix.needsUpdate = true; }, hideRoom = c => { c.mesh.setMatrixAt(c.i,hidden); c.mesh.instanceMatrix.needsUpdate = true; };
  for(const s of sheets) for(const c of s.list) showRoom(c);

  // ---------- Things on the screen ----------
  const thingMat = seeThrough(skin({roughness:.7,metalness:.05}),false);
  const thingInk = seeThrough(inkMat.clone(),false); thingInk.customProgramCacheKey = () => 'thingink';
  const traffic = []; for(let n=0;n<15;n++) traffic.push(put(n%4===3 ? 'van' : 'car',0,0,0,0,{drive:true}));
  function leafy(g,pine){ // swaps the round crowns for a few hundred clumps of leaves on flat cards
    const P = [], Nn = [], C = [], U = [], trunk = new Sculpt(); trunk.move(0,pine ? 2.6 : 1.7,0).add(cyl(pine ? .06 : .13,pine ? .24 : .3,pine ? 5.2 : 3.4,9),pine ? '#54402f' : '#5b4837'); if(!pine) for(let i=0;i<5;i++){ const a = i*1.257; trunk.move(Math.cos(a)*.6,2.9,Math.sin(a)*.6,Math.sin(a)*.6,0,-Math.cos(a)*.6).add(cyl(.05,.1,1.9,6),'#5b4837'); }
    P.push(...trunk.P); Nn.push(...trunk.N); C.push(...trunk.C); for(let i=0;i<trunk.P.length/3;i++) U.push(.03,.03);
    const n = pine ? 88 : 104, u = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Quaternion(), k = new THREE.Color(); for(let i=0;i<n;i++){ const y = 1-2*(i+.5)/n, r = Math.sqrt(1-y*y), t = i*2.39996; let size; if(pine){ const h = (i+.5)/n; const R = 1.75*(1-h)+.12; u.set(Math.cos(t),.35,Math.sin(t)).normalize(); c.set(Math.cos(t)*R*(i%3 ? .82 : .4),.9+h*4.6,Math.sin(t)*R*(i%3 ? .82 : .4)); size = 1.3*(1-h*.6); } else { u.set(r*Math.cos(t),y,r*Math.sin(t)); const f = (i%4 ? .86 : .5)*(1+.16*Math.sin(t*3+y*5)); c.set(u.x*1.95*f,3.75+u.y*1.6*f,u.z*1.95*f); size = rr(1.5,2.0); }
      q.setFromUnitVectors(a.set(0,0,1),b.set(u.x+rr(-.6,.6),u.y+rr(-.6,.6),u.z+rr(-.6,.6)).normalize()); const w = size/2; a.set(w,0,0).applyQuaternion(q); b.set(0,w,0).applyQuaternion(q); const tone = (.62+.38*Math.max(0,u.y*.5+.5))*rr(.8,1.1); k.set(pine ? '#58794a' : of(['#86a84e','#97b558','#7b9c4a'])).multiplyScalar(tone); for(const [x,z,s,v] of [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,-1,0,0],[1,1,1,1],[-1,1,0,1]]){ P.push(c.x+a.x*x+b.x*z,c.y+a.y*x+b.y*z,c.z+a.z*x+b.z*z); Nn.push(u.x,u.y,u.z); C.push(k.r,k.g,k.b); U.push(s,v); } }
    for(const [name,arr,size] of [['position',P,3],['normal',Nn,3],['color',C,3],['uv',U,2]]) g.setAttribute(name,new THREE.Float32BufferAttribute(arr,size)); return Object.assign(seeThrough(new THREE.MeshStandardMaterial({map:leaves(pine),vertexColors:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.9}),false),{customProgramCacheKey:() => 'leaf'}); }
  for(const k in THINGS){ const list = plans[k]; if(!list.length) continue; const s = new Sculpt(); THINGS[k](s); const g = s.geometry(), painted = k==='car'||k==='van'||k==='parapet'; if(painted)g.setAttribute('aPaint',new THREE.Float32BufferAttribute(g.userData.mask,1)); // only the paint takes the color of each car
    let m = thingMat; if(real && (k==='tree'||k==='pine')) m = leafy(g,k==='pine'); if(painted){ m = skin(k==='parapet' ? {roughness:.9,metalness:0} : {roughness:.28,metalness:.45}); m.onBeforeCompile = h => { h.vertexShader = 'attribute float aPaint;\n'+h.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb = mix(color.rgb,vColor.rgb,aPaint);'); openUp(h); }; m.customProgramCacheKey = () => 'paint'; }
    const mesh = new THREE.InstancedMesh(g,m,list.length); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = real; scene.add(mesh); const line = real ? null : new THREE.InstancedMesh(inked(g,k==='tree'||k==='pine' ? .06 : .04),thingInk,list.length); if(line){ line.frustumCulled = false; line.instanceMatrix = mesh.instanceMatrix; scene.add(line); }
    if(painted) list.forEach((t,i) => mesh.setColorAt(i,color.set(t.tint ? t.tint : real ? of(['#b8bec4','#8e1f1f','#1f3f6e','#e8e6e0','#3a3d42','#c08a2a']) : of([...PAINTS,'#fff6dc'])))); kinds[k] = mesh; }
  const show = t => { o3.position.set(t.x,t.y,t.z); if(t.q) o3.quaternion.copy(t.q); else o3.rotation.set(0,t.r,0); o3.scale.setScalar(t.s*(t.grow??1)); o3.updateMatrix(); kinds[t.k].setMatrixAt(t.i,o3.matrix); kinds[t.k].instanceMatrix.needsUpdate = true; };
  // lamps shine at night: a bulb and a pool of light for each
  const lampList = plans.lamp, bulbMat = new THREE.MeshBasicMaterial({color:'#fff0c0'}), bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.08,.6),bulbMat,lampList.length), glowTex = tex(canvas(128,128,g => { const q = g.createRadialGradient(64,64,2,64,64,63); q.addColorStop(0,'rgba(255,255,255,1)'); q.addColorStop(.4,'rgba(255,255,255,.4)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0,0,128,128); }));
  const poolMat = new THREE.MeshBasicMaterial({map:glowTex,color:'#ffb95e',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}), pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(13,13).rotateX(-Math.PI/2),poolMat,lampList.length); for(const m of [bulbs,pools]){ m.frustumCulled = false; scene.add(m); }
  function shine(t){ if(t.state!=='still'){ bulbs.setMatrixAt(t.i,hidden); pools.setMatrixAt(t.i,hidden); } else { const x = t.x+Math.sin(t.r)*1.4, z = t.z+Math.cos(t.r)*1.4; o3.rotation.set(0,t.r,0); o3.scale.setScalar(1); o3.position.set(x,t.y+5.25,z); o3.updateMatrix(); bulbs.setMatrixAt(t.i,o3.matrix); o3.position.y = .26; o3.updateMatrix(); pools.setMatrixAt(t.i,o3.matrix); } bulbs.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true; }
  things.forEach(show); lampList.forEach(shine);

  // ---------- Rubble and dust ----------
  const chunkMesh = new THREE.InstancedMesh(lumpy(.62,0,.25),surface({roughness:.95}),CHUNKS), chunks = Array.from({length:CHUNKS},() => ({on:false})); chunkMesh.frustumCulled = false; chunkMesh.castShadow = true; chunkMesh.receiveShadow = true; scene.add(chunkMesh); for(let i=0;i<CHUNKS;i++){ chunkMesh.setMatrixAt(i,hidden); chunkMesh.setColorAt(i,color.set('#fff')); }
  let nextChunk = 0; function chunk(x,y,z,vx,vy,vz,size,c){ const i = nextChunk++%CHUNKS; Object.assign(chunks[i],{on:true,rest:false,x,y,z,vx,vy,vz,s:size,a:rnd(0,6),b:rnd(0,6),w:rnd(-7,7),sx:rnd(.7,1.5),sy:rnd(.5,1)}); chunkMesh.setColorAt(i,color.set(c).multiplyScalar(rnd(.6,1))); chunkMesh.instanceColor.needsUpdate = true; }
  const puffs = Array.from({length:PUFFS},() => ({t:0})), pg = new THREE.BufferGeometry(); for(const [k,n] of [['position',3],['tint',4],['size',1]]) pg.setAttribute(k,new THREE.BufferAttribute(new Float32Array(PUFFS*n),n).setUsage(THREE.DynamicDrawUsage));
  const puffMat = new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800},dim:{value:1}},vertexShader:'attribute vec4 tint; attribute float size; uniform float h; varying vec4 c; void main(){ c = tint; vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; gl_PointSize = min(300.,size*h/-p.z); }',
    fragmentShader:`uniform float dim; varying vec4 c; void main(){ vec2 p = gl_PointCoord*2.-1.; float d = length(p), hot = step(1.,c.a); ${real ? 'float a = smoothstep(1.,.1,d)*min(1.,mix(c.a,c.a-1.,hot))*.75; vec3 k = c.rgb*(1.12-.35*(p.y*.5+.5));' : 'if(d>1.) discard; float a = min(1.,mix(c.a,c.a-1.,hot)*1.6); vec3 k = c.rgb*(p.y-p.x*.5>.5 ? .9 : 1.);'} gl_FragColor = vec4(k*mix(dim,1.,hot),a);
      #include <colorspace_fragment>
    }`}), dust = new THREE.Points(pg,puffMat); dust.frustumCulled = false; dust.renderOrder = 5; scene.add(dust);
  let nextPuff = 0; function puff(x,y,z,vx,vy,vz,size,c,life = 1,hot = false){ color.set(c); Object.assign(puffs[nextPuff++%PUFFS],{x,y,z,vx,vy,vz,s:size,r:color.r,g:color.g,b:color.b,t:life,life,hot}); }
  const cloud = (x,y,z,n,size,c,power = 5) => { for(let i=0;i<n;i++) puff(x+rnd(-1,1)*size*.6,y+rnd(-.5,.6)*size*.5,z+rnd(-1,1)*size*.6,rnd(-power,power),rnd(0,power*.7),rnd(-power,power),rnd(.6,1.2)*size,c,rnd(.7,1.5)); };
  const sparks = (x,y,z,n,c,power = 9) => { for(let i=0;i<n;i++) puff(x,y,z,rnd(-power,power),rnd(-power*.3,power),rnd(-power,power),rnd(.25,.6),c,rnd(.3,.7),true); };

  // ---------- Wrecking ----------
  const scrap = (x,y,z,n,size) => { for(let i=0;i<n;i++) chunk(x+rnd(-1,1)*size,y+rnd(-1,1)*size,z+rnd(-1,1)*size,rnd(-10,10)*size**.5,rnd(4,14)*size**.5,rnd(-10,10)*size**.5,rnd(.5,1.1)*size,['#8b93a0','#3a3d48','#c08a2a','#59647a'][i%4]); }; // what is left of a villain
  const moving = new Set(), flying = new Set(), dustColor = real ? '#b7aa98' : '#fff1d8', events = {crunch(){},thud(){},down(){}}, qa = new THREE.Quaternion(), axis = new THREE.Vector3();
  function spin(o,dt){ axis.set(o.wx,o.wy,o.wz); const l = axis.length(); if(l>.01){ qa.setFromAxisAngle(axis.divideScalar(l),l*dt); o.q.premultiply(qa); } }
  function crumble(c,vx,vz,n = 5){ for(let i=0;i<n;i++) chunk(c.x+rnd(-1.4,1.4),Math.max(.5,c.y+rnd(-1,1)),c.z+rnd(-1.4,1.4),vx*.4+rnd(-5,5),rnd(1,8),vz*.4+rnd(-5,5),rnd(.55,1.45),c.b.tint); cloud(c.x,Math.max(1,c.y),c.z,2,3.4,dustColor,3.5); }
  function knock(c,vx,vy,vz){ // one room leaves its building
    if(c.state==='gone' || c.state==='fly') return; const b = c.b, col = c.col, at = col.indexOf(c); if(at<0) return; col.splice(at,1); moving.delete(c); b.left--;
    if(flying.size<FLYERS && Math.random()<.6){ c.state = 'fly'; c.q = new THREE.Quaternion(); c.vx = vx+rnd(-3,3); c.vy = vy+rnd(0,4); c.vz = vz+rnd(-3,3); c.wx = rnd(-3,3); c.wy = rnd(-2,2); c.wz = rnd(-3,3); flying.add(c); cloud(c.x,c.y,c.z,1,3,dustColor,3); } else { c.state = 'gone'; hideRoom(c); crumble(c,vx,vz); }
    for(let i=at;i<col.length;i++) if(col[i].state!=='drop'){ col[i].state = 'drop'; col[i].from = col[i].y; col[i].vy = 0; moving.add(col[i]); }
    for(const t of b.roofs) if(t.col===col && t.state==='still'){ if(!col.length) kick(t,vx*.6,5,vz*.6); else t.ride = true; }
    events.crunch(c);
    if(!b.wrecked && b.left<b.total*COLLAPSE){ b.wrecked = true; b.fall = .01; events.down(b); }
  }
  for(const b of buildings) b.roofs = things.filter(t => t.col && b.cols.includes(t.col));
  function kick(t,vx,vy,vz){ if(t.state==='fly' || t.state==='gone') return; t.state = 'fly'; t.q = new THREE.Quaternion().setFromAxisAngle(axis.set(0,1,0),t.r); t.vx = vx+rnd(-2,2); t.vy = vy; t.vz = vz+rnd(-2,2); t.wx = rnd(-6,6); t.wy = rnd(-3,3); t.wz = rnd(-6,6); t.rest = 0; flying.add(t); if(t.k==='lamp') shine(t); if(t.k==='hydrant') fountains.push({x:t.x,z:t.z,t:9}); }
  let fountains = [];
  // everything within r of a point gets hit; most is the largest number of rooms, high the tallest one can reach
  function smash(x,y,z,r,power,dx = 0,dz = 0,most = 99){ let n = 0;
    for(const b of buildings){ if(!b.left || x+r<b.x0 || x-r>b.x1 || z+r<b.z0 || z-r>b.z1) continue;
      for(const col of b.cols){ if(!col.length) continue; const ex = Math.max(0,Math.abs(col[0].x-x)-CW/2), ez = Math.max(0,Math.abs(col[0].z-z)-CW/2); if(ex*ex+ez*ez>r*r) continue;
        for(const c of [...col]){ if(n>=most) break; const ey = Math.max(0,Math.abs(c.y-y)-CH/2); if(ex*ex+ez*ez+ey*ey<r*r){ let ox = c.x-x, oz = c.z-z; const l = Math.hypot(ox,oz)||1; knock(c,(ox/l*.5+dx)*power,power*rnd(.25,.6),(oz/l*.5+dz)*power); n++; } } } }
    for(const t of things){ if(t.state==='fly' || t.state==='gone' || t.y>y+r) continue; const ox = t.x-x, oz = t.z-z, l = Math.hypot(ox,oz); if(l<r+(WIDE[t.k]||.3)){ kick(t,(ox/(l||1)*.6+dx)*power*1.2,power*rnd(.5,1),(oz/(l||1)*.6+dz)*power*1.2); n++; } }
    return n; }
  const firstHit = (x,y,z,dx,dy,dz,far) => { for(let d=2;d<far;d+=1.6){ const px = x+dx*d, py = y+dy*d, pz = z+dz*d; if(py<.3) return d; for(const b of buildings){ if(!b.left || px<b.x0 || px>b.x1 || pz<b.z0 || pz>b.z1) continue; for(const col of b.cols) for(const c of col) if(Math.abs(c.x-px)<=CW/2 && Math.abs(c.z-pz)<=CW/2 && Math.abs(c.y-py)<=CH/2) return d; } } return far; };

  function physics(dt){
    for(const b of buildings) if(b.fall>0){ b.fall += dt; let n = Math.ceil(b.total*dt*1.1); for(const col of b.cols){ if(n<=0) break; if(col.length && Math.random()<.6){ const c = col[0]; knock(c,(c.x-b.x)*rnd(.3,1),rnd(0,3),(c.z-b.z)*rnd(.3,1)); n--; } } if(Math.random()<dt*22) cloud(rnd(b.x0,b.x1),rnd(1,5),rnd(b.z0,b.z1),2,5,dustColor,6); if(!b.left){ b.fall = 0; } }
    for(const c of [...moving]){ if(c.state!=='drop'){ moving.delete(c); continue; } const at = c.col.indexOf(c), to = (at+.5)*CH+.18, below = c.col[at-1]; c.vy -= GRAVITY*dt; c.y += c.vy*dt; if(below && c.y<below.y+CH && c.y>to){ c.y = below.y+CH; c.vy = Math.max(c.vy,below.vy); }
      if(c.y<=to){ const hard = c.vy; c.y = to; c.vy = 0; c.state = 'still'; moving.delete(c); if(at===0){ events.thud(c); cloud(c.x,.6,c.z,2,2.6,dustColor,5); if(hard<-11 && Math.random()<.5){ knock(c,rnd(-4,4),1,rnd(-4,4)); continue; } } } showRoom(c); }
    for(const t of things) if(t.ride){ const top = t.col[t.col.length-1]; if(!top){ t.ride = false; kick(t,rnd(-3,3),4,rnd(-3,3)); continue; } t.y = top.y+CH/2; if(top.state==='still') t.ride = false; show(t); }
    for(const o of [...flying]){ o.vy -= GRAVITY*dt; o.x += o.vx*dt; o.y += o.vy*dt; o.z += o.vz*dt; spin(o,dt);
      if(o.mesh){ if(o.y<1.4){ flying.delete(o); o.state = 'gone'; hideRoom(o); crumble(o,o.vx,o.vz,6); events.thud(o); } else showRoom(o); }
      else { const low = o.k==='tree'||o.k==='pine' ? .6 : o.k==='lamp'||o.k==='mast' ? .15 : .35; if(o.y<low && o.vy<0){ o.y = low; if(o.vy<-5) events.thud(o); o.vy *= -.38; o.vx *= .62; o.vz *= .62; o.wx *= .6; o.wy *= .6; o.wz *= .6; if(Math.abs(o.vy)<1.2 && ++o.rest>2){ o.state = 'lying'; flying.delete(o); } } show(o); } }
    let any = false; for(let i=0;i<CHUNKS;i++){ const c = chunks[i]; if(!c.on || c.rest) continue; any = true; c.vy -= GRAVITY*dt; c.x += c.vx*dt; c.y += c.vy*dt; c.z += c.vz*dt; c.a += c.w*dt; c.b += c.w*.7*dt; const low = c.s*.3; if(c.y<low){ c.y = low; if(c.vy>-2.4) c.rest = true; c.vy *= -.32; c.vx *= .6; c.vz *= .6; c.w *= .5; }
      o3.position.set(c.x,c.y,c.z); o3.rotation.set(c.a,c.b,0); o3.scale.set(c.s*c.sx,c.s*c.sy,c.s); o3.updateMatrix(); chunkMesh.setMatrixAt(i,o3.matrix); } if(any) chunkMesh.instanceMatrix.needsUpdate = true;
    fountains = fountains.filter(f => (f.t -= dt)>0); for(const f of fountains) for(let i=0;i<2;i++) puff(f.x,.6,f.z,rnd(-1.3,1.3),rnd(9,13),rnd(-1.3,1.3),rnd(.25,.5),real ? '#dcebf2' : '#9fe3ff',.95);
    const A = pg.attributes; puffs.forEach((p,i) => { if(p.t>0){ p.t -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt; const water = p.vy>6 || p.fall; if(water){ p.fall = 1; p.vy -= 20*dt; } else { p.vx *= 1-dt*1.6; p.vy *= 1-dt*1.4; p.vz *= 1-dt*1.6; } if(p.t<=0) p.fall = 0; const k = Math.max(0,p.t/p.life); A.position.setXYZ(i,p.x,p.y,p.z); A.tint.setXYZW(i,p.r,p.g,p.b,p.t>0 ? (p.hot ? 1+k : Math.min(.99,k*1.1)) : 0); A.size.setX(i,p.t>0 ? p.s*(p.hot ? k : 1.5-k*.6) : 0); } else A.size.setX(i,0); }); for(const k in A) A[k].needsUpdate = true;
  }

  // ---------- Morning: everything is put back ----------
  let mending = null;
  function mend(x,z){ mending = {t:0,list:[]}; flying.clear(); moving.clear(); fountains = [];
    for(const b of buildings){ b.wrecked = false; b.fall = 0; b.left = b.total; const d = Math.hypot(b.x-x,b.z-z)*.008; b.cols.forEach(col => { col.length = 0; }); }
    for(const s of sheets) for(const c of s.list){ const moved = c.state!=='still' || Math.abs(c.y-c.hy)>.01 || Math.abs(c.x-c.hx)>.01; c.col.push(c); c.state = 'still'; c.q = null; c.x = c.hx; c.y = c.hy; c.z = c.hz; c.vy = 0; if(moved){ hideRoom(c); mending.list.push({c,at:Math.min(1.2,Math.hypot(c.x-x,c.z-z)*.009)+c.f*.13+Math.random()*.1}); } } for(const b of buildings) for(const col of b.cols) col.sort((a,c) => a.f-c.f);
    for(const t of things){ if(t.state!=='still' || t.y!==t.hy){ if(!t.drive){ home(t); t.grow = 0; mending.list.push({t,at:1.2+Math.random()*1.2}); show(t); } } t.ride = false; } }
  function home(t){ t.state = 'still'; t.q = null; t.x = t.hx; t.y = t.hy; t.z = t.hz; t.r = t.hr; if(t.k==='lamp') shine(t); }
  function mendStep(dt){ if(!mending) return; mending.t += dt; const back = u => 1+2.7*(u-1)**3+1.7*(u-1)**2; mending.list = mending.list.filter(m => { const u = clamp((mending.t-m.at)/.35,0,1); if(u<=0) return true; const s = u<1 ? back(u) : 1; if(m.c) showRoom(m.c,Math.max(.01,s)); else { m.t.grow = Math.max(.01,s); show(m.t); } return u<1; });
    for(let i=0;i<CHUNKS;i++) if(chunks[i].on && Math.random()<dt*2.5){ chunks[i].on = false; chunkMesh.setMatrixAt(i,hidden); chunkMesh.instanceMatrix.needsUpdate = true; } if(!mending.list.length && mending.t>3){ mending = null; for(let i=0;i<CHUNKS;i++){ chunks[i].on = false; chunkMesh.setMatrixAt(i,hidden); } chunkMesh.instanceMatrix.needsUpdate = true; } }
  const tidy = () => { for(const t of things) if(LIGHT[t.k] && t.state!=='still'){ flying.delete(t); home(t); show(t); } }; // cones and boxes go back

  // ---------- Traffic ----------
  const DIR = [[0,1],[1,0],[0,-1],[-1,0]], TURN = 9, LANE = 3.3, inside = (i,j) => i>=0 && j>=0 && i<=N && j<=N;
  const nextDir = (i,j,d) => of2([d,d,(d+1)%4,(d+3)%4].filter(q => inside(i+DIR[q][0],j+DIR[q][1]))) ?? (d+2)%4, of2 = a => a[Math.random()*a.length|0];
  const lane = (i,j,d,s) => { const [dx,dz] = DIR[d]; return [street(i)+dx*s-dz*LANE,street(j)+dz*s+dx*LANE]; }; // keeps right
  function startTraffic(){ const taken = new Set(); traffic.forEach(t => { let i,j,d,k; do{ i = Math.random()*(N+1)|0; j = Math.random()*(N+1)|0; d = Math.random()*4|0; k = i+','+j+','+d; } while(!inside(i+DIR[d][0],j+DIR[d][1]) || taken.has(k)); taken.add(k); flying.delete(t); Object.assign(t,{state:'still',q:null,i0:i,j0:j,d,p:rnd(TURN,PITCH-TURN-4),n:nextDir(i+DIR[d][0],j+DIR[d][1],d),v:0,wait:0,side:0,y:0,grow:1}); place(t); }); }
  function place(t){ const [i,j] = [t.i0,t.j0], end = PITCH-TURN; let x,z,r;
    if(t.p<=end){ [x,z] = lane(i,j,t.d,t.p); r = Math.atan2(DIR[t.d][0],DIR[t.d][1]); x -= DIR[t.d][1]*t.side; z += DIR[t.d][0]*t.side; }
    else { const u = (t.p-end)/(2*TURN), ni = i+DIR[t.d][0], nj = j+DIR[t.d][1], a = lane(i,j,t.d,end), c = lane(ni,nj,t.n,TURN), back = t.n===(t.d+2)%4, m = back ? [(a[0]+c[0])/2+DIR[t.d][0]*9,(a[1]+c[1])/2+DIR[t.d][1]*9] : t.n===t.d ? [(a[0]+c[0])/2,(a[1]+c[1])/2] : DIR[t.d][0] ? [c[0],a[1]] : [a[0],c[1]]; const w = 1-u; x = w*w*a[0]+2*w*u*m[0]+u*u*c[0]; z = w*w*a[1]+2*w*u*m[1]+u*u*c[1]; r = Math.atan2(w*(m[0]-a[0])+u*(c[0]-m[0]),w*(m[1]-a[1])+u*(c[1]-m[1])); }
    t.x = x; t.z = z; t.r = r; show(t); }
  function drive(dt,hero,night){ for(const t of traffic){ if(t.state!=='still') continue;
      if(night){ if(t.p>14 && t.p<30){ t.v = Math.max(0,t.v-12*dt); t.side = Math.min(2.3,t.side+dt*2); } } else t.side = Math.max(0,t.side-dt*2);
      if(!night || t.p<=14 || t.p>=30){ const fx = Math.sin(t.r), fz = Math.cos(t.r); let stop = false; if(t.wait<5) for(const o of [...traffic,hero]){ if(o===t || o.state==='fly') continue; const dx = o.x-t.x, dz = o.z-t.z, f = dx*fx+dz*fz, s = Math.abs(dx*fz-dz*fx); if(f>0 && f<9 && s<2.3){ stop = true; if(o===hero && t.wait>1.2 && !t.honked){ t.honked = true; events.honk?.(t); } break; } } if(stop) t.wait += dt; else if(t.wait>0){ t.wait = t.wait>=5 ? t.wait+dt : 0; t.honked = false; if(t.wait>7) t.wait = 0; } t.v += ((stop ? 0 : 9)-t.v)*Math.min(1,dt*(stop ? 7 : 1.6)); }
      if(t.v<.05 && !(t.side>0 && t.side<2.3)) continue; t.p += t.v*dt; if(t.p>PITCH+TURN){ t.i0 += DIR[t.d][0]; t.j0 += DIR[t.d][1]; t.d = t.n; t.p -= PITCH; t.n = nextDir(t.i0+DIR[t.d][0],t.j0+DIR[t.d][1],t.d); } place(t); } }
  startTraffic();

  // the car against walls and things; returns how hard it bumped
  function bump(h,r){ let hit = 0; const out = (dx,dz,d) => { h.x += dx*d; h.z += dz*d; const q = -(Math.sin(h.a)*dx+Math.cos(h.a)*dz)*Math.sign(h.v||1); if(q>hit){ hit = q; h.nx = dx; h.nz = dz; } };
    for(const b of buildings){ if(!b.left) continue; const nx = clamp(h.x,b.x0,b.x1), nz = clamp(h.z,b.z0,b.z1), dx = h.x-nx, dz = h.z-nz, d = Math.hypot(dx,dz); if(d>=r) continue; if(d>0) out(dx/d,dz/d,r-d); else { const e = [[h.x-b.x0,-1,0],[b.x1-h.x,1,0],[h.z-b.z0,0,-1],[b.z1-h.z,0,1]].sort((p,q) => p[0]-q[0])[0]; out(e[1],e[2],e[0]+r); } }
    for(const t of things){ if(t.state!=='still' || Math.abs(t.y-h.y)>1.6 || t.grow<1) continue; const dx = h.x-t.x, dz = h.z-t.z, R = r*.8+(WIDE[t.k]||.4); if(dx*dx+dz*dz>R*R) continue; if(LIGHT[t.k]){ kick(t,Math.sin(h.a)*h.v*rnd(.7,1.1),rnd(5,9),Math.cos(h.a)*h.v*rnd(.7,1.1)); events.pop?.(t); continue; } const d = Math.hypot(dx,dz)||1; out(dx/d,dz/d,R-d); if(t.drive){ t.v = 0; t.wait = Math.min(t.wait,1); } }
    for(const r2 of ramps){ const dx = h.x-r2.x, dz = h.z-r2.z, c = Math.cos(r2.r), s = Math.sin(r2.r), u = dx*c-dz*s, v = dx*s+dz*c; if(Math.abs(u)<r2.w/2+r*.7 && Math.abs(v)<r2.l/2+r*.7){ const top = .18+(clamp(v/r2.l+.5,0,1))*r2.h; if(h.y<top-1.1){ const su = r2.w/2+r*.7-Math.abs(u), sv = r2.l/2+r*.7-v; if(sv<su) out(s,c,sv); else out(Math.sign(u)*c,-Math.sign(u)*s,su); } } }
    return hit; }

  // ---------- Hills and sky ----------
  { const g = new THREE.BufferGeometry(), P = [], C = [], I = [], n = 96; const far = real ? ['#6f8a5a','#7f9a9a'] : ['#6cc56a','#7fd0b8']; for(let r=0;r<2;r++){ const c = new THREE.Color(far[r]), o = P.length/3; for(let i=0;i<=n;i++){ const a = i%n/n*TAU, d = r ? 560 : 330, h = (r ? 62 : 24)+Math.sin(a*5+r)*(r ? 24 : 9)+Math.sin(a*11+r*2)*(r ? 12 : 5)+Math.sin(a*23)*(real ? 5 : 1.5)*(1+r); P.push(Math.cos(a)*d,-3,Math.sin(a)*d,Math.cos(a)*(d+60),h,Math.sin(a)*(d+60)); C.push(c.r*.8,c.g*.8,c.b*.8,c.r,c.g,c.b); if(i) I.push(o+i*2-2,o+i*2-1,o+i*2,o+i*2,o+i*2-1,o+i*2+1); } } g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); scene.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}))).name = 'hills'; }
  const hills = scene.children[scene.children.length-1].material;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color()},low:{value:new THREE.Color()},sun:{value:new THREE.Vector3(0,1,0)},moon:{value:new THREE.Vector3(0,1,0)},night:{value:0},time:{value:0}},vertexShader:'varying vec3 d; void main(){ d = position/900.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform vec3 top,low,sun,moon; uniform float night,time; varying vec3 d;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); } float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec3 n = normalize(d); float h = max(0.,n.y); vec3 c = mix(low,top,pow(h,.55)); float s = dot(n,sun);
      c += vec3(1.,.55,.25)*pow(max(0.,s),${real ? '24.)*.45' : '10.)*.18'}*(1.-night); c = mix(c,vec3(1.,.93,.68),smoothstep(.9975,.9982,s));
      vec2 u = n.xz/(h+.12); float q = noise(u*1.3+time*.006)*.55+noise(u*2.9-time*.004)*.28+noise(u*6.1)*.17; float k = ${real ? 'smoothstep(.5,.85,q)' : 'smoothstep(.6,.63,q)'}*smoothstep(.02,.2,h); c = mix(c,mix(mix(vec3(1.),low,.25),vec3(.13,.16,.3),night),k*${real ? '.8' : '.9'});
      vec2 g = n.xz/(h+.35)*46.; vec2 id = floor(g); float st = step(.965,hash(id))*smoothstep(.32,.05,length(fract(g)-.5)); c += st*night*(1.-k)*smoothstep(.03,.25,h);
      float m = dot(n,moon); vec3 mc = vec3(1.,.97,.86)*(.86+.14*noise(n.xy*46.)); c = mix(c,mc,smoothstep(.9968,.9973,m)*night); c += vec3(.35,.42,.6)*pow(max(0.,m),90.)*night*.6; gl_FragColor = vec4(c,1.);
      #include <colorspace_fragment>
    }`})); sky.frustumCulled = false; scene.add(sky);
  const sun = new THREE.DirectionalLight('#fff',3), dome = new THREE.HemisphereLight('#fff','#888',2); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .25; scene.add(sun,sun.target,dome); scene.fog = new THREE.Fog('#fff',130,520);
  const KEY = real ? {top:['#3f78b8','#4a4a80','#070d24'],low:['#c4dbe8','#f59a5a','#24345c'],sun:['#fff1d8','#ff9a55','#93aef0'],power:[4.3,3.2,1.35],sky:['#cfe2f5','#d8a9a0','#40558f'],soil:['#8f8570','#6b5348','#1c2032'],fill:[.75,.85,1.0]} : {top:['#4cb8ee','#7a5cc0','#1b1d5a'],low:['#d6f3f5','#ffb27a','#4a55b0'],sun:['#fff6e0','#ffb070','#b8c4ff'],power:[2.6,2.3,1.35],sky:['#ffffff','#ffd9d0','#8c94ea'],soil:['#c9b8a8','#a07a80','#3f3c7a'],fill:[1.9,1.7,1.5]};
  const c1 = new THREE.Color(), key = (k,n,out) => { const a = KEY[k], i = n<.5 ? 0 : 1, u = n<.5 ? n*2 : n*2-1; return typeof a[0]==='number' ? a[i]+(a[i+1]-a[i])*u : out.set(a[i]).lerp(c1.set(a[i+1]),u); };
  let size = 0; function light(n,x,z,wide,time){ // n: 0 day, .5 sunset, 1 night
    const u = sky.material.uniforms, el = THREE.MathUtils.lerp(.95,-.18,Math.min(1,n*1.6)), dir = u.sun.value.set(Math.cos(el)*.8,Math.sin(el),Math.cos(el)*.6).normalize(); u.moon.value.set(-.45,.42,-.62).normalize(); key('top',n,u.top.value); key('low',n,u.low.value); u.night.value = clamp(n*2-1,0,1); u.time.value = time; sky.position.set(x,0,z);
    const by = n<.55 ? dir : u.moon.value, fade = Math.min(1,Math.abs(n-.55)*6+.05); sun.position.set(x+by.x*130,Math.max(.22,by.y)*130,z+by.z*130); sun.target.position.set(x,0,z); key('sun',n,sun.color); sun.intensity = key('power',n)*fade; key('sky',n,dome.color); key('soil',n,dome.groundColor); dome.intensity = key('fill',n); scene.fog.color.copy(u.low.value); hills.color.copy(dome.color).lerp(c1.set('#fff'),1-Math.min(1,n)).multiplyScalar(1-n*.45);
    if(size!==wide){ size = wide; const c = sun.shadow.camera; c.left = c.bottom = -wide; c.right = c.top = wide; c.near = 10; c.far = 320; c.updateProjectionMatrix(); }
    const shineAt = clamp((n-.4)*2.5,0,1); glow.value = shineAt; if(farMat) farMat.emissiveIntensity = shineAt*.9; for(const s of sheets) if(!real) s.m.emissiveIntensity = shineAt*.95; poolMat.opacity = shineAt*.55; bulbMat.color.set('#c9c4b4').lerp(c1.set('#fff0c0'),shineAt); puffMat.uniforms.dim.value = 1-u.night.value*.45; scene.environmentIntensity = 1-n*.75; }

  return {buildings,things,traffic,ramps,ground,smash,kick,physics,mend,mendStep,tidy,drive,startTraffic,bump,light,firstHit,puff,cloud,sparks,scrap,events,sun,puffMat,isMending:() => !!mending,glowTex};
}

// The animals: loads the sculpted models, gives them fur, scales or wet skin, and moves their bones.
// The models are made by make/animals.py.
import * as THREE from './three.js';

const LOOK = { // pelt: which pattern to paint; fur: hair length in meters
  tiger:{pelt:1,fur:.02,rough:.85}, monkey:{pelt:2,fur:.03,rough:.8}, frog:{pelt:3,fur:0,rough:.28}, dino:{pelt:4,fur:0,rough:.62}, elephant:{pelt:5,fur:0,rough:.95}, macaw:{pelt:6,fur:0,rough:.7},
};
const PELT = `
float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float band(float x,float w){ float s = abs(fract(x)-.5)*2.; return smoothstep(1.-w-.14,1.-w+.06,s); }
vec2 cells(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9.; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 g = vec3(x,y,z), o = g+vec3(h3(i+g),h3(i+g+7.3),h3(i+g+3.7))*.8-f; float d = dot(o,o); if(d<a){ b = a; a = d; } else if(d<b) b = d; } return vec2(sqrt(a),sqrt(b)); }
vec3 pelt(vec3 c,vec3 p,inout float gloss){
  #if PELT_KIND == 1
    float n = n3(p*7.), m = n3(p*17.+5.), s = 0.;
    float torso = smoothstep(.42,.58,p.y)*smoothstep(-.72,-.6,p.z)*(1.-smoothstep(.66,.78,p.z));
    float up = smoothstep(.46,.98,p.y);
    s = max(s,torso*band(p.z*8.2+(n-.5)*.75+(m-.5)*.25-p.y*.9,(.12+.2*up)*(.35+m*1.1)));
    float legs = (1.-smoothstep(.46,.6,p.y))*smoothstep(.12,.2,p.y); s = max(s,legs*band(p.y*10.+(n-.5)*.7+p.z*1.5,.2*(.3+m))*smoothstep(-.1,.4,abs(p.x)*6.-.4));
    float tail = 1.-smoothstep(-.74,-.68,p.z); if(p.y>.24) s = max(s,tail*band((p.z*.8-p.y*.9)*7.+(n-.5)*.4,.32)); s = max(s,1.-smoothstep(-1.34,-1.28,p.z));
    float hd = smoothstep(.74,.80,p.z)*(1.-smoothstep(1.0,1.04,p.z));
    float brow = hd*smoothstep(1.03,1.06,p.y)*(1.-smoothstep(.055,.085,abs(p.x))); s = max(s,brow*band(p.y*21.+abs(p.x)*9.+(n-.5)*.6+p.z*8.,.3));
    float cheek = hd*smoothstep(.075,.10,abs(p.x))*(1.-smoothstep(1.02,1.05,p.y))*(1.-smoothstep(.96,1.0,p.z)); s = max(s,cheek*band((p.z*.8+p.y*.35)*17.+(n-.5)*.7,.3));
    if(p.z>1.015){ float l = abs(p.y-(.912+abs(p.x)*.25)); s = max(s,1.-smoothstep(.002,.006,l)); s = max(s,(1.-smoothstep(.001,.004,abs(p.x)))*step(.91,p.y)*step(p.y,.955)); vec2 w = fract(p.yz*60.)-.5; s = max(s,.7*(1.-smoothstep(.1,.25,length(w)))*step(.03,abs(p.x))*step(.925,p.y)*step(p.y,.955)); }
    c = mix(c,vec3(.02,.013,.01),clamp(s,0.,1.)*.96); c *= .82+.36*n3(p*vec3(260.,150.,90.));
  #elif PELT_KIND == 2
    c *= .65+.7*n3(p*vec3(230.,120.,90.)); c *= .85+.3*n3(p*14.);
    if(p.z>.43&&p.y>.6){ float l = abs(p.y-(.693+p.x*p.x*2.)); c *= mix(.2,1.,smoothstep(.002,.006,l)+step(.045,abs(p.x))); c *= mix(.25,1.,smoothstep(.004,.008,length(vec2(abs(p.x)-.009,p.y-.733))+step(p.z,.48))); }
  #elif PELT_KIND == 3
    float n = n3(p*16.); c *= .82+.36*n; c = mix(c,vec3(.75,.85,.35),smoothstep(.80,.84,n3(p*26.+4.))*.35*step(.12,c.g-c.r)); gloss *= .8+.5*n3(p*60.);
    if(p.z>.12&&p.y>.26){ float l = abs(p.y-(.318+max(0.,abs(p.x)-.05)*.16)); c *= mix(.16,1.,smoothstep(.002,.006,l)); c *= mix(.2,1.,smoothstep(.004,.008,length(vec2(abs(p.x)-.028,p.y-.372))+step(p.z,.28))); }
  #elif PELT_KIND == 4
    vec2 v = cells(p*105.); float e = smoothstep(.02,.22,v.y-v.x); c *= .66+.42*e; gloss = mix(.95,gloss,e); float b = band(p.z*3.1+(n3(p*6.)-.5)*1.1,.3)*smoothstep(.62,.9,p.y+.1); c = mix(c,c*vec3(.34,.30,.26),b*.85); c *= .75+.5*n3(p*11.)*(.7+.6*n3(p*40.));
    if(p.z>.70&&p.y>1.05){ float l = abs(p.y-(1.143+(abs(p.x)-.03)*.12)); c = mix(vec3(.035,.012,.01),c,smoothstep(.004,.011,l)); c *= mix(.15,1.,smoothstep(.006,.012,length(vec2(p.z-.965,p.y-1.205)))); }
  #elif PELT_KIND == 5
    float w = n3(p*vec3(9.,34.,9.)+n3(p*7.)*3.), k = n3(p*vec3(26.,60.,26.)); c *= .62+.4*smoothstep(.25,.6,w)+.28*k; c *= .8+.4*n3(p*2.6);
  #elif PELT_KIND == 6
    c *= .7+.6*n3(p*vec3(160.,60.,160.));
  #endif
  return c;
}`;
function skin(kind,scale,shell){
  const L = LOOK[kind], m = new THREE.MeshStandardMaterial({vertexColors:true,roughness:L.rough});
  m.defines = {...m.defines,PELT_KIND:L.pelt}; if(shell) m.defines.FUR = 1;
  m.onBeforeCompile = s => {
    s.uniforms.uScale = {value:1/scale}; s.uniforms.uFur = {value:L.fur};
    s.vertexShader = s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vBind; uniform float uScale;\n#ifdef FUR\nattribute float shell; varying float vShell, vLen; uniform float uFur;
float furLength(vec3 p){
#if PELT_KIND == 1
return mix(1.,.16,smoothstep(.86,.97,p.z))*mix(.4,1.,smoothstep(.05,.3,p.y))*mix(1.,1.5,smoothstep(.62,.72,p.z)*(1.-smoothstep(.84,.90,p.z)));
#else
return (p.z>.3&&p.y>.62?1.-smoothstep(.40,.435,p.z)*.95:1.)*smoothstep(.04,.12,p.y);
#endif
}\n#endif`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\nvBind = position*uScale;\n#ifdef FUR\nvShell = shell; vLen = furLength(vBind); transformed += (normal*shell+vec3(0.,-.4,-.7)*shell*shell)*uFur*vLen;\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vBind;\n#ifdef FUR\nvarying float vShell, vLen;\n#endif\n${PELT}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor = roughness; diffuseColor.rgb = pelt(diffuseColor.rgb,vBind,roughnessFactor)*mix(.45,1.,vColor.a);\n#ifdef FUR\nfloat hair = h3(floor(vBind*210.)); if(hair<vShell*.92+.06||vLen<.08) discard; diffuseColor.rgb *= .7+.55*vShell;\n#endif');
  };
  m.customProgramCacheKey = () => kind+(shell?'fur':'');
  return m;
}

const cache = {};
export async function loadAnimal(name,url){
  const buf = await (await fetch(url)).arrayBuffer(), jl = new DataView(buf).getUint32(0,true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,jl)));
  let o = 4+jl; const n = meta.nv, pad = x => (x+3)&~3, take = (T,c,b) => { const a = new T(buf,o,c); o += pad(b); return a; };
  const P = take(Int16Array,n*3,n*6), N = take(Int8Array,n*3,n*3), C = take(Uint8Array,n*4,n*4), J = take(Uint8Array,n*4,n*4), W = take(Uint8Array,n*4,n*4), I = take(Uint16Array,meta.ni,meta.ni*2);
  const pos = new Float32Array(n*3), col = new Float32Array(n*4); for(let i=0;i<n*3;i++) pos[i] = P[i]*meta.q; for(let i=0;i<n*4;i++) col[i] = C[i]/255;
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3,true)); g.setAttribute('color',new THREE.BufferAttribute(col,4)); g.setAttribute('skinIndex',new THREE.BufferAttribute(J,4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true)); g.setIndex(new THREE.BufferAttribute(I,1));
  const scale = {tiger:1,monkey:1.25,frog:1.5,dino:1.12,elephant:1.05,macaw:1.35}[name], a = cache[name] = {meta,geo:g,mat:skin(name,scale)};
  if(LOOK[name].fur){ // fur: the same skin again in thin layers, each with fewer hairs
    const K = 7, f = new THREE.BufferGeometry(); for(const k of ['position','normal','color','skinIndex','skinWeight']){ const s = g.attributes[k], out = new s.array.constructor(s.array.length*K); for(let i=0;i<K;i++) out.set(s.array,i*s.array.length); f.setAttribute(k,new THREE.BufferAttribute(out,s.itemSize,s.normalized)); }
    const sh = new Float32Array(n*K), ix = new Uint32Array(I.length*K); for(let k=0;k<K;k++){ sh.fill((k+1)/K,k*n,(k+1)*n); for(let i=0;i<I.length;i++) ix[k*I.length+i] = I[i]+k*n; }
    f.setAttribute('shell',new THREE.BufferAttribute(sh,1)); f.setIndex(new THREE.BufferAttribute(ix,1)); a.fur = f; a.furMat = skin(name,scale,true); }
  a.eyeMats = new Map(); return a;
}
function eyeMat(a,e){
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), x = 64, y = 64; g.fillStyle = e.pupil==='slit'?e.iris:'#1a120c'; g.fillRect(0,0,256,128);
  const r = 34, gr = g.createRadialGradient(x,y,4,x,y,r); gr.addColorStop(0,'#fff3a0'); gr.addColorStop(.35,e.iris); gr.addColorStop(.85,e.iris); gr.addColorStop(1,'#120a06'); g.fillStyle = gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.globalAlpha = .25; g.strokeStyle = '#000'; for(let i=0;i<40;i++){ g.beginPath(); g.moveTo(x+Math.cos(i*.157)*10,y+Math.sin(i*.157)*10); g.lineTo(x+Math.cos(i*.157)*r,y+Math.sin(i*.157)*r); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#050304'; g.beginPath(); e.pupil==='slit' ? g.ellipse(x,y,6,27,0,0,7) : g.arc(x,y,14,0,7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x+9,y-13,5,0,7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshPhongMaterial({map:t,specular:0x999999,shininess:120});
}
export function makeAnimal(name){
  const a = cache[name], group = new THREE.Group(), list = [], bones = {};
  a.meta.bones.forEach(([n,p,x,y,z]) => { const b = new THREE.Bone(); b.name = n; const q = p<0?[0,0,0]:a.meta.bones[p].slice(2); b.position.set(x-q[0],y-q[1],z-q[2]); b.userData.rest = b.position.clone(); if(p>=0) list[p].add(b); list.push(b); bones[n] = b; });
  group.add(list[0]); group.updateMatrixWorld(true); const skel = new THREE.Skeleton(list);
  for(const [g,m] of [[a.geo,a.mat],[a.fur,a.furMat]]) if(g){ const s = new THREE.SkinnedMesh(g,m); s.frustumCulled = false; s.receiveShadow = true; s.castShadow = false; s.bind(skel,new THREE.Matrix4()); group.add(s); if(m===a.furMat) group.userData.fur = s; }
  const sg = a.eyeGeo ||= new THREE.SphereGeometry(1,20,14);
  for(const e of a.meta.eyes){ const m = a.eyeMats.get(e.pupil) || a.eyeMats.set(e.pupil,eyeMat(a,e)).get(e.pupil), s = new THREE.Mesh(sg,m), h = bones.head||list[0], q = a.meta.bones.find(b => b[0]===h.name); s.scale.setScalar(e.r); s.position.set(e.c[0]-q[2],e.c[1]-q[3],e.c[2]-q[4]); s.rotation.y = e.yaw; h.add(s); }
  if(name==='dino'){ // teeth, on the head and the jaw
    const tg = a.toothGeo ||= new THREE.ConeGeometry(.007,.03,6), tm = a.toothMat ||= new THREE.MeshStandardMaterial({color:'#e9dfc4',roughness:.4}), hb = a.meta.bones.find(b => b[0]==='head'), jb = a.meta.bones.find(b => b[0]==='jaw');
    for(const s of [-1,1]) for(let i=0;i<6;i++){ const z = .80+i*.032, x = s*(.079-i*.0045); for(const [b,h,y,f] of [[bones.head,hb,1.136,Math.PI],[bones.jaw,jb,1.147,0]]){ const t = new THREE.Mesh(tg,tm); t.position.set((x*(f?1:.72))*1.12-h[2],y*1.12-h[3],(z+(f?0:.014))*1.12-h[4]); t.rotation.x = f; t.scale.setScalar(f?1:.75); b.add(t); } } }
  return {name,group,bones,root:list[0]};
}

// ---------- Moving ----------
// m: {ph: stride phase, run: 0 to 1, air: 0 to 1, joy: 0 to 1, t: seconds, turn: -1 to 1, trip: 0 to 1}
const S = Math.sin, C = Math.cos, up = x => Math.max(0,x);
const rx = (b,v) => { b.rotation.x = v; };
export function pose(an,m){
  const b = an.bones, k = an.name, r = m.run, idle = 1-Math.min(1,r*3), breathe = S(m.t*2.4)*.02*idle; let bob = 0, pitch = 0;
  const joyHop = m.joy*Math.abs(S(m.t*8))*.28*(1-r);
  if(k==='tiger'||k==='monkey'){
    const g = Math.min(1,up(r-.35)*2.2), off = (trot,gal) => trot*(1-g)+gal*g, A = Math.min(1,r*1.5)*(1-m.air);
    const F = {L:off(0,0),R:off(Math.PI,.75)}, H = {L:off(Math.PI,3.5),R:off(0,4.1)};
    for(const s of 'LR'){
      let p = m.ph+F[s], u = S(p), l = up(C(p)); rx(b['fa'+s],-(.08+u*.72)*A-m.air*1.15); rx(b['fb'+s],-l*-1.35*A+m.air*.55); rx(b['fc'+s],l*.7*A+(u<0?-u*.5*A:0)+m.air*.5);
      p = m.ph+H[s]; u = S(p); l = up(C(p)); rx(b['ha'+s],-(u*.72)*A+m.air*.95); rx(b['hb'+s],l*.95*A-m.air*.35); rx(b['hc'+s],-l*.8*A-up(-u)*-.35*A+m.air*.5); rx(b['hd'+s],l*.4*A+m.air*.5); }
    const w = S(m.ph+1.2)*g*A; rx(b.spine,w*.20); rx(b.chest,w*.14+breathe); rx(b.neck,-w*.26-idle*.05+m.joy*-.25-r*.05); rx(b.head,-w*.05+idle*(S(m.t*.7)*.05)+m.joy*-.15+r*.1); b.head.rotation.y = idle*S(m.t*.53)*.35+m.turn*-.25; b.spine.rotation.y = m.turn*-.12; b.neck.rotation.y = m.turn*-.15;
    bob = Math.abs(S(m.ph+.4))*.07*A*(.4+g); pitch = -w*.07-m.air*.1; rx(b.jaw,m.joy*.42+up(S(m.t*5))*.04*A);
    const sg = k==='monkey'?.6:1; b.tail1.rotation.set(-.5*r*sg+S(m.ph)*.1*A,S(m.t*1.1)*.18*idle,0); b.tail2.rotation.set(-.35*r*sg,S(m.t*1.1-.6)*.3,0); b.tail3.rotation.set(-.25*r*sg+S(m.ph-1)*.15*A,S(m.t*1.1-1.2)*.35,0); b.tail4.rotation.set(S(m.t*1.7)*.15,S(m.t*1.1-1.8)*.45,0);
  } else if(k==='frog'){
    const c = (m.ph*.5/Math.PI)%1, fly = Math.max(m.air,r>.05?up(S(c*Math.PI*2))*Math.min(1,r*2):0), e = fly*.95;
    for(const s of 'LR'){ rx(b['ha'+s],2.15*e); rx(b['hb'+s],-1.95*e); rx(b['hc'+s],2.2*e); rx(b['hd'+s],.3*e); rx(b['fa'+s],1.0*e); rx(b['fb'+s],-.9*e); rx(b['fc'+s],.5*e); }
    bob = r>.05?up(S(c*Math.PI*2))*.42*Math.min(1,r*1.6)*(1-m.air):0; pitch = r>.05?-C(c*Math.PI*2)*.28*Math.min(1,r*2)*(1-m.air):0; rx(b.jaw,m.joy*.32+idle*(S(m.t*9)*.025)); rx(b.head,-.05*idle-m.joy*.2); b.head.rotation.y = m.turn*-.2; b.chest.scale.setScalar(1+breathe*1.5);
  } else if(k==='dino'){
    const A = Math.min(1,r*1.6)*(1-m.air);
    for(const [s,o] of [['L',0],['R',Math.PI]]){ const p = m.ph*.8+o, u = S(p), l = up(C(p)); rx(b['ha'+s],-(u*.85+.05)*A-(s==='L'?.75:-.35)*m.air); rx(b['hb'+s],l*1.05*A+.35*m.air); rx(b['hc'+s],-l*.9*A+up(-u)*.35*A); rx(b['hd'+s],(l*.9+up(-u)*.35)*A+.5*m.air); rx(b['fa'+s],S(p)*.25*A+m.joy*-.6); rx(b['fb'+s],m.joy*S(m.t*14)*.4); }
    const w = C(m.ph*1.6); bob = -.03*A+w*.045*A; pitch = .05*A; b.hips.rotation.y = S(m.ph*.8)*.08*A; rx(b.spine,breathe); rx(b.chest,-.02*A); rx(b.neck,w*.07*A+r*.22-m.joy*.35+idle*S(m.t*.9)*.05); rx(b.head,-w*.06*A-r*.12-m.joy*.05); b.neck.rotation.y = idle*S(m.t*.6)*.35-m.turn*.25; b.head.rotation.z = idle*S(m.t*.37)*.12; rx(b.jaw,m.joy*.55+A*.10+idle*up(S(m.t*.8))*.10);
    for(let i=1;i<5;i++) b['tail'+i].rotation.set(S(m.ph*1.6-i*.7)*.05*A-(i===1?.05*r:0),S(m.ph*.8-i*.7)*.13*A+S(m.t*1.2-i*.6)*.09*idle+m.turn*.12,0);
  } else if(k==='elephant'){
    const sp = m.joy; rx(b.head,S(m.t*.6)*.04-sp*.25); b.head.rotation.y = S(m.t*.4)*.1; for(let i=1;i<5;i++) b['trunk'+i].rotation.set(-sp*[.8,.6,.55,.5][i-1]+S(m.t*.9-i*.5)*.07,0,S(m.t*.7-i*.6)*.09); b.earL.rotation.y = up(S(m.t*1.3))*-.35; b.earR.rotation.y = -b.earL.rotation.y; b.tail1.rotation.z = S(m.t*2)*.25; return;
  } else return;
  const R = an.root; R.position.y = R.userData.rest.y+bob+joyHop-(m.trip||0)*.05; R.rotation.x = pitch+(m.trip||0)*.35; R.rotation.z = -m.turn*.14*r+S(m.t*30)*.12*(m.trip||0);
}

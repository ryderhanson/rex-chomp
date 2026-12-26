// What the little man does with his hands: takes bricks out of what was built, carries them above his head, and puts them down somewhere else.
import {THREE,Build,plastic} from './scene.js?v=4';
import {LAYER,SIZES,pile} from './sculpt.js?v=4';

// ---------- Things to tweak ----------
export const FULL = 6;           // this many bricks at once
const REACH = 2.7, HIGH = 4;     // how far in front of him (in studs) and how many layers above his feet he can grab
const LOOSE = 40;                // this many separate little heaps on the plate at most

export const MINE = {id:'mine',name:'Your own build',word:true,act:'hop',yell:'You built this!'}; // bricks put down on their own

// change(o,all): give build o these bricks; begin(brick,x,z): a new heap; both are the game's business
export function makeHands(scene,world,man,half,{change,begin}){
  const hold = []; let stack = null, mark = null, ghost = null, sign = '', from = null, to = null, pop = 0, t = 0;
  const glow = new THREE.MeshBasicMaterial({color:0xfff04a,transparent:true,opacity:.7,depthWrite:false}), faint = plastic.clone(); faint.transparent = true; faint.opacity = .55; faint.depthWrite = false;
  const see = (b,mat) => { const m = new Build(pile([{...b,y:0}])); for(const x of [...m.meshes,m.studs]) if(x){ x.material = mat; if(mat===glow) x.instanceColor = null; x.castShadow = x.receiveShadow = false; x.renderOrder = 2; } scene.add(m.group); return m; };
  const feet = () => Math.max(0,Math.floor(man.y/LAYER+.05)), quiet = o => !o.act;

  function reach(){ // the brick he would take: the nearest one in front, from as high as he can reach downwards, or else the floor in front, or under him
    const L = feet(), sx = Math.sin(man.a), sz = Math.cos(man.a), look = (d,j,side=0) => { if(j<0) return null; const h = man.brick(man.x+sx*d+sz*side,j,man.z+sz*d-sx*side); return h && quiet(h.o) ? h : null; };
    for(const [hi,lo] of [[L+HIGH,L],[L-1,L-2]]) for(let d=.9;d<=REACH;d+=.45) for(const side of [0,.6,-.6]) for(let j=hi;j>=lo;j--){ const h = look(d,j,side); if(h) return h; }
    return look(0,L-1);
  }
  function spot(b){ // where the brick would go: right in front of him, long side across, on top of whatever is there
    const [w,l] = SIZES[b.size], sx = Math.sin(man.a), sz = Math.cos(man.a), alongX = Math.abs(sx)>Math.abs(sz), nx = alongX ? w : l, nz = alongX ? l : w, E = .72;
    const edge = (p,s,n) => s>0 ? Math.ceil(p+E) : Math.floor(p-E)-n, mid = (p,n) => Math.max(-half,Math.min(half-n,Math.round(p-n/2))), x = alongX ? edge(man.x,sx,nx) : mid(man.x,nx), z = alongX ? mid(man.z,nz) : edge(man.z,sz,nz); if(x<-half || z<-half || x+nx>half || z+nz>half) return null;
    for(const o of world) if(!o.leaving && (!man.firm(o) || o.act) && Math.abs(x+nx/2-o.x)<(nx+o.build.w)/2 && Math.abs(z+nz/2-o.z)<(nz+o.build.d)/2) return null; // something there is still moving
    const free = j => { for(let a=0;a<nx;a++) for(let c=0;c<nz;c++) if(man.brick(x+a+.5,j,z+c+.5)) return false; return true; }, L = feet(); let j = L;
    if(free(j)){ while(j>0 && free(j-1)) j--; if(j<L-2) j = L-1; } // a deep drop: make a bridge instead
    else { while(j<=L+HIGH && !free(j)) j++; if(j>L+HIGH) return null; }
    return {x,z,nx,nz,j,turn:alongX ? 1 : 0};
  }
  function touching(s){ // the build that a brick there belongs to: the one under it, or else beside or above it
    const at = (x,j,z) => j<0 ? null : man.brick(x+.5,j,z+.5)?.o; for(const j of [s.j-1,s.j+1]) for(let a=0;a<s.nx;a++) for(let c=0;c<s.nz;c++){ const o = at(s.x+a,j,s.z+c); if(o) return o; }
    for(let a=0;a<s.nx;a++) for(const z of [s.z-1,s.z+s.nz]){ const o = at(s.x+a,s.j,z); if(o) return o; } for(let c=0;c<s.nz;c++) for(const x of [s.x-1,s.x+s.nx]){ const o = at(x,s.j,s.z+c); if(o) return o; } return null;
  }
  const heaps = () => world.filter(o => !o.leaving && o.wish.thing===MINE).length;

  function take(){ // the answer: 'took', 'full' or 'none'
    from = man.out && !man.ride ? reach() : null; if(!from) return 'none'; if(hold.length>=FULL) return 'full';
    const {o,i} = from, m = o.build.made, all = m.all || [...m.list,...m.inside()], b = m.list[i]; hold.push({size:b.size,c:b.c}); change(o,all.filter(q => q!==b)); carry(); return 'took';
  }
  function put(){
    const b = hold[hold.length-1], s = b && man.out && !man.ride ? spot(b) : null; if(!s) return b ? 'blocked' : 'none'; const o = touching(s); if(!o && heaps()>=LOOSE) return 'blocked'; hold.pop();
    const brick = {x:s.x+s.nx/2,y:s.j,z:s.z+s.nz/2,size:b.size,turn:s.turn,c:b.c};
    if(o){ const m = o.build, all = m.made.all || [...m.made.list,...m.made.inside()]; change(o,[...all,{...brick,x:brick.x-o.x+m.cx,z:brick.z-o.z+m.cz}]); } else begin(brick); carry(); return 'put';
  }
  function carry(){ // the heap above his head
    stack?.dispose(); stack = null; man.load = hold.length; sign = ''; pop = 1; if(!hold.length) return;
    stack = new Build(pile(hold.map((b,i) => { const [w,l] = SIZES[b.size]; return {...b,x:l%2/2,z:w%2/2,y:i,turn:0}; }))); for(const b of [...stack.meshes,stack.studs]) if(b) b.castShadow = false; stack.group.position.y = 4.35; man.figure.add(stack.group);
  }
  function step(dt){ // the glowing brick, and the see-through one that shows where it would land
    t += dt; pop = Math.max(0,pop-dt*5); if(stack) stack.group.scale.set(.66+pop*.1,.66-pop*.13,.66+pop*.1); const on = man.out && !man.ride; from = on && hold.length<FULL ? reach() : null; const b = hold[hold.length-1]; to = on && b ? spot(b) : null; if(to && heaps()>=LOOSE && !touching(to)) to = null;
    const now = (from ? [world.indexOf(from.o),from.o.x,from.o.z,from.i,from.o.build.made.list.length] : ['-']).join()+'/'+(to ? [to.x,to.z,to.j,to.turn,b.size,b.c] : ['-']).join();
    if(now!==sign){ sign = now; mark?.dispose(); ghost?.dispose(); mark = ghost = null;
      if(from){ const o = from.o, q = o.build.made.list[from.i]; glow.color.setHex('rkmpR'.includes(q.c) ? 0xfff04a : 0xff2fa0); mark = see(q,glow); mark.group.position.set(q.x-o.build.cx+o.x,q.y*LAYER-.04,q.z-o.build.cz+o.z); mark.group.scale.set(1.05,1.08,1.05); }
      if(to){ ghost = see({x:0,z:0,...b,...(([w,l]) => ({x:l%2/2,z:w%2/2}))(SIZES[b.size]),turn:0},faint); ghost.group.rotation.y = to.turn ? Math.PI/2 : 0; ghost.group.position.set(to.x+to.nx/2,to.j*LAYER,to.z+to.nz/2); } }
    glow.opacity = .62+Math.sin(t*6)*.18; return pop>0;
  }
  return {hold,take,put,step,carry,can:() => ({take:!!from,put:!!to})};
}

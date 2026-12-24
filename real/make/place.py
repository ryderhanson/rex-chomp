"""Scenery: skies with far land, ground seen at a slant, ground seen from above, and single things like trees and rocks."""
from critter import *
from choir import bx
from food import sm, nz, torus
JOBS = {}
R_ = np.random.default_rng
# ---------- Noise land ----------
def fbm(x, y, seed=0, oct=6, ridge=False):
    r = R_(seed); out = np.zeros_like(x, float); amp = 1.; 
    for o in range(oct):
        g = r.uniform(0, math.tau, (64, 64)); f = 2.**o; X, Y = x*f+r.uniform(0, 50), y*f+r.uniform(0, 50); i, j = np.floor(X).astype(int), np.floor(Y).astype(int); u, v = X-i, Y-j; su, sv = u*u*u*(u*(u*6-15)+10), v*v*v*(v*(v*6-15)+10)
        d = lambda a, b: np.cos(g[(i+a) % 64, (j+b) % 64])*(u-a)+np.sin(g[(i+a) % 64, (j+b) % 64])*(v-b)
        n = (d(0, 0)*(1-su)+d(1, 0)*su)*(1-sv)+(d(0, 1)*(1-su)+d(1, 1)*su)*sv; out += amp*((1-abs(n)*2.4) if ridge else n*1.6); amp *= .5
    return out
def grid(x0, x1, y0, y1, nx, ny, H, mat, warp=1.):
    """A sheet of land; rows get further apart with distance."""
    xs = np.linspace(0, 1, nx); ys = y0+(y1-y0)*np.linspace(0, 1, ny)**warp; X, Y = np.meshgrid(xs, ys); X = x0+(x1-x0)*X; Z = H(X, Y); V = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange((nx-1)*(ny-1)); a = i//(nx-1)*nx+i % (nx-1); return mesh(V, np.stack([a, a+1, a+nx+1, a+nx], 1), mat)
def slope(m): return m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Normal']}).outputs[2]
def land(low, high, rockc, sc=1., steep=(.62, .8), bump=.6, d=.3, rough=.95, snow=None):
    """Grass (or sand, or snow) on the flat parts, bare rock on the steep ones."""
    m = Mat('land'); n = m.noise(.35*sc, 12, .65); n2 = m.noise(3*sc, 10, .7); g = m.ramp(m.math('ADD', m.math('MULTIPLY', n, .6), m.math('MULTIPLY', n2, .4)), [(.35, low), (.65, high)]).outputs[0]; rk = m.mul(tuple(lin(rockc)), m.ramp(m.noise(1.3*sc, 12, .7), [(.3, .4), (.7, 1.5)]).outputs[0]); f = m.ramp(m.math('ADD', slope(m), m.math('MULTIPLY', m.math('SUBTRACT', n2, .5), .25)), [(steep[0], 0.), (steep[1], 1.)]).outputs[0]
    c = m.mul(rk, g, f, 'MIX')
    if snow is not None: z = m.n('SeparateXYZ', {0: m.co()}).outputs[2]; q = m.math('MULTIPLY', m.ramp(m.math('ADD', slope(m), m.math('MULTIPLY', m.math('SUBTRACT', n2, .5), .3)), [(.45, 0.), (.6, 1.)]).outputs[0], m.ramp(m.math('ADD', m.math('MULTIPLY', m.math('SUBTRACT', z, snow), .15), m.math('MULTIPLY', n2, .5)), [(.2, 0.), (.4, 1.)]).outputs[0]); c = m.mul(c, (.85, .9, .98), q, 'MIX')
    m.bsdf(col=c, rough=rough, normal=m.bump(m.math('ADD', n2, m.math('MULTIPLY', m.noise(14*sc, 6), .3)), bump, d), spec=.2); return m
def sky(kind='day', sunel=32, sunaz=130, strength=1., top=None, bot=None, clouds=.5, cc=(1, 1, 1), stars=0, haze=None):
    """Painted into the world: a soft gradient, feathery clouds and, at night, stars."""
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; M = Mat.__new__(Mat); M.m = w; M.t = w.node_tree; M.t.nodes.clear(); M.out = M.t.nodes.new('ShaderNodeOutputWorld'); co = M.co('Generated'); z = M.n('SeparateXYZ', {0: co}); el = z.outputs[2]
    c = M.ramp(M.math('MULTIPLY', M.math('ADD', el, .02), 1.6), [(0, haze or bot), (.10, bot), (.75, top)]).outputs[0]
    if stars: st = M.ramp(M.vor(150, 'F1', co), [(0, 1.), (.055, 0.)]).outputs[0]; tw = M.ramp(M.noise(40, 2, .5, co), [(.45, 0.), (.7, 1.)]).outputs[0]; neb = M.ramp(M.noise(2.2, 10, .62, co), [(.45, 0.), (.8, 1.)]).outputs[0]; c = M.mul(c, M.mul((stars*3.,)*3, M.mul(st, tw)), 1., 'ADD'); c = M.mul(c, M.mul(tuple(lin(cc) if isinstance(cc, str) else cc), neb), .35, 'ADD')
    if clouds: # clouds lie on a flat ceiling, so they shrink towards the horizon
        e = M.math('ADD', M.math('MAXIMUM', el, .0), .10); p = M.n('CombineXYZ', {0: M.math('DIVIDE', z.outputs[0], e), 1: M.math('DIVIDE', z.outputs[1], e), 2: 0.}).outputs[0]; n = M.noise(.62, 12, .58, p); n2 = M.noise(.62, 12, .58, M.n('VectorMath', {0: p, 1: (.12, -.10, 0)}, operation='ADD').outputs[0]); th = .66-.25*clouds; a = M.ramp(n, [(th, 0.), (th+.13, 1.)]).outputs[0]; sh = M.ramp(M.math('ADD', .5, M.math('MULTIPLY', M.math('SUBTRACT', n, n2), 5.)), [(.2, .60), (.7, 1.25)]).outputs[0]; cl = M.mul(tuple(lin(cc) if isinstance(cc, str) else cc), sh); c = M.mul(c, cl, M.math('MULTIPLY', a, M.ramp(el, [(.0, .25), (.12, 1.)]).outputs[0]), 'MIX')
    b = M.n('Background', {0: c, 1: strength}); M.t.links.new(b.outputs[0], M.out.inputs[0])
def sunlight(el, az, e, col, ang=.02): L = bpy.data.lights.new('s', 'SUN'); L.energy = e; L.color = lin(col) if isinstance(col, str) else col; L.angle = ang; o = link(bpy.data.objects.new('s', L)); a, b = math.radians(az), math.radians(el); d = Vector((math.sin(a)*math.cos(b), math.cos(a)*math.cos(b), math.sin(b))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return d
def eyecam(z=1.7, pitch=4, fov=62): c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); c.angle = math.radians(fov); c.clip_end = 5000; o.location = (0, 0, z); o.rotation_euler = (math.radians(90+pitch), 0, 0); bpy.context.scene.camera = o; return o
def haze(col, near, far, amt=.8): # distance fades towards the sky color, done after rendering from the depth pass
    s = bpy.context.scene; s.view_layers[0].use_pass_mist = True; return (col, near, far, amt)
def copies(src, spots):
    for o in src: o.hide_render = True
    for (x, y, z, k, a) in spots:
        T = Matrix.Translation((x, y, z))@Matrix.Rotation(a, 4, 'Z')@Matrix.Scale(k, 4)
        for o in src: q = o.copy(); link(q); q.hide_render = False; q.matrix_world = T@o.matrix_basis
def group(fn): b = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in b]
def joined(fn): # many small meshes become one, which is much faster to copy
    obs = [o for o in group(fn)]; dg = bpy.context.evaluated_depsgraph_get(); by = {}
    for o in obs:
        if o.type != 'MESH': continue
        e = o.evaluated_get(dg); me = e.to_mesh(); v = np.zeros(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', v); M = np.array(o.matrix_basis); v = v.reshape(-1, 3)@M[:3, :3].T+M[:3, 3]; me.calc_loop_triangles(); t = np.zeros(len(me.loop_triangles)*3, np.int32); me.loop_triangles.foreach_get('vertices', t); by.setdefault(o.data.materials[0].name, []).append((v, t.reshape(-1, 3), o.data.materials[0])); e.to_mesh_clear()
    for o in obs: bpy.data.objects.remove(o)
    out = []
    for q in by.values():
        n = 0; F = []
        for v, t, _ in q: F.append(t+n); n += len(v)
        out.append(mesh(np.concatenate([v for v, _, _ in q]), np.concatenate(F), q[0][2]))
    return out
# ---------- Plants and things (about 1 unit = 1 metre, standing on z = 0) ----------
def leafy(col, col2): m = Mat('fol'); oi = m.n('ObjectInfo').outputs['Random']; g = m.n('NewGeometry').outputs['Random Per Island']; c = m.ramp(m.math('ADD', m.math('MULTIPLY', g, .8), m.math('MULTIPLY', oi, .2)), [(0, col), (1, col2)]).outputs[0]; m.bsdf(col=c, rough=.5, sss=.3, sscale=.05, rad=(.6, 1, .2), spec=.3); return m
def cards(P, N, size, mat, seed=0, up=.3): # a cloud of small leaves
    r = R_(seed); n = len(P); d = N+r.normal(size=(n, 3))*.7+A([0, 0, up]); d /= np.linalg.norm(d, axis=1)[:, None]; s = np.cross(d, r.normal(size=(n, 3))); s /= np.linalg.norm(s, axis=1)[:, None]; k = size*r.uniform(.6, 1.3, n)[:, None]; nn = np.cross(d, s); V = np.stack([P, P+d*k*.5+s*k*.32+nn*k*.08, P+d*k*1.05-nn*k*.1, P+d*k*.5-s*k*.32+nn*k*.08], 1).reshape(-1, 3); a = np.arange(n)*4; return mesh(V, np.stack([a, a+1, a+2, a+3], 1), mat, smooth=False)
def blobcloud(C, n, seed=0):
    r = R_(seed); P = []; N = []
    for (c, q) in C: d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; k = r.uniform(.72, 1.03, n)[:, None]; P.append(A(c)+d*k*A(q)); N.append(d)
    return np.concatenate(P), np.concatenate(N)
def tree(seed=1, h=4., col=('#1f4a14', '#5f9430'), trunk='#5a4028', leaf=.2, n=1500):
    r = R_(seed); b = bark(trunk); top = h*.45; tube([(0, 0, -.1), (r.uniform(-.1, .1), 0, top*.5), (r.uniform(-.15, .15), 0, top), (0, 0, h*.8)], [.2*h/4, .13*h/4, .1*h/4, .03], b, 12); C = []
    for i in range(9): a = i*2.4+r.uniform(-.3, .3); q = r.uniform(.25, .95); c = (math.cos(a)*q*h*.26, math.sin(a)*q*h*.26, h*(.56+.30*(1-q)+r.uniform(-.05, .08))); C.append((c, (h*.17, h*.17, h*.13))); tube([(0, 0, top*r.uniform(.6, 1.)), (c[0]*.6, c[1]*.6, c[2]*.85), c], [.06*h/4, .04*h/4, .012], b, 8)
    P, N = blobcloud(C+[((0, 0, h*.86), (h*.17, h*.17, h*.13))], n, seed); cards(P, N, leaf, leafy(*col), seed)
def palm(seed=1, h=4., col=('#2c5a16', '#6a9a30')):
    r = R_(seed); lean = r.uniform(.3, .9)*(1 if seed % 2 else -1); pts = [(0, 0, -.1), (lean*.25, 0, h*.35), (lean*.7, 0, h*.7), (lean*1.0, 0, h)]; b = Mat('pt'); w = b.n('TexWave', {'Vector': b.co(), 'Scale': 2.2, 'Distortion': 2., 'Detail': 3}, bands_direction='Z').outputs[1]; b.bsdf(col=b.mul(b.ramp(b.noise(6, 6), [(.3, '#6a5034'), (.7, '#a88a62')]).outputs[0], b.ramp(w, [(0, .5), (.5, 1.1)]).outputs[0]), rough=.9, normal=b.bump(w, .7, .06)); tube(pts, [.2, .13, .11, .1], b, 14); m = leafy(*col); T = Vector(pts[-1]); V = []; F = []
    for i in range(19):
        a = i*2.399; el = .95-.085*i*1.05; L = h*.44*r.uniform(.85, 1.1); hd = Vector((math.cos(a), math.sin(a), 0)); sd = Vector((-math.sin(a), math.cos(a), 0)); p = T.copy(); pr = p.copy(); e = el; K = 26
        for j in range(K):
            e -= .085; q = p+(hd*math.cos(e)+Vector((0, 0, 1))*math.sin(e))*L/K; f = (q-p).normalized(); t = j/K; ln = L*.36*math.sin(math.pi*min(1, .12+t*.86))**.7
            for s in (-1, 1): d = (sd*s*.95+f*.75+Vector((0, 0, -.42))).normalized(); wv = f*.028*h/3; k = len(V); V += [tuple(p-wv), tuple(p+wv), tuple(p+d*ln*.6+wv*.6), tuple(p+d*ln+Vector((0, 0, -ln*.22)))]; F.append((k, k+1, k+2, k+3))
            p = q
    mesh(V, np.array(F), m, smooth=False); nut = plain('#4a3018', .7, .5, 9); [ball(tuple(T+Vector((math.cos(a)*.16, math.sin(a)*.16, -.17))), .115, nut, seg=16) for a in (4.2, 5.2, 0.)]
def pine(seed=1, h=4., snow=1., col=('#12301a', '#2f5a34')):
    r = R_(seed); tube([(0, 0, -.1), (0, 0, h*.95)], [.13*h/4, .015], bark('#4a3424'), 10); P = []; N = []; S = []
    for i in range(46):
        t = i/45; z = h*(.12+.86*t); L = h*.27*(1-t)**.85+.05; 
        for a in r.uniform(0, math.tau, int(8-3*t)): m = int(60*(1-t)+12); q = r.uniform(.05, 1., m)**.7; w = r.normal(size=m)*.13*L*(1.15-q); d = A([math.cos(a), math.sin(a), 0]); s = A([-math.sin(a), math.cos(a), 0]); p = d*(q*L)[:, None]+s*w[:, None]+A([0, 0, 1])*(z-.34*L*q**1.4+r.normal(size=m)*.015)[:, None]; P.append(p); N.append(np.tile(d*.8+A([0, 0, -.15]), (m, 1)))
    P = np.concatenate(P); N = np.concatenate(N); cards(P, N, .15*h/4, leafy(*col), seed, 0)
    if snow: k = r.random(len(P)) < .62*snow; cards(P[k]+A([0, 0, .035*h/4]), N[k]*.6, .17*h/4, plain((.86, .91, .97), .6, sss=.3, sscale=.05), seed+1, .1)
def bush(seed=1, col=('#24521a', '#64983a'), r_=.55, fl=None): 
    C = [((math.cos(a)*.4*r_*q, math.sin(a)*.4*r_*q, .5*r_*(1.3-q*.5)), (.6*r_, .6*r_, .55*r_)) for a, q in ((0, 1), (2.1, 1), (4.2, 1), (0, 0), (1, 1.2), (3.3, 1.2))]; P, N = blobcloud(C, 800, seed); P[:, 2] = np.maximum(P[:, 2], .01); cards(P, N, .13, leafy(*col), seed)
    if fl: k = R_(seed).choice(len(P), 60); cards(P[k]*1.04, N[k], .13, plain(fl, .5, sss=.3, sscale=.03), seed)
def fern(seed=1, col=('#1f5216', '#5a9a34'), L=1.):
    r = R_(seed); V = []; F = []
    for i in range(15):
        a = i*2.399+r.uniform(-.2, .2); e = r.uniform(.75, 1.35); p = Vector((0, 0, .03)); hd = Vector((math.cos(a), math.sin(a), 0)); sd = Vector((-math.sin(a), math.cos(a), 0)); K = 24; l = L*r.uniform(.75, 1.1)
        for j in range(K):
            e -= .085; f = hd*math.cos(e)+Vector((0, 0, 1))*math.sin(e); t = j/K; ln = l*.27*math.sin(math.pi*min(1, .1+t*.88))**.8
            for s in (-1, 1): d = (sd*s+f*.35+Vector((0, 0, -.1))).normalized(); w = f*l*.019; k = len(V); V += [tuple(p-w), tuple(p+w), tuple(p+d*ln*.7+w*.5), tuple(p+d*ln)]; F.append((k, k+1, k+2, k+3))
            p = p+f*l/K
    mesh(V, np.array(F), leafy(*col), smooth=False)
def grass(n=1, seed=1, h=.3, r_=.16, col=('#3a6a1c', '#8ab440'), blades=70, w=.012):
    r = R_(seed); V = []; F = []
    for i in range(blades):
        a, q = r.uniform(0, math.tau), r_*math.sqrt(r.random()); p = A([math.cos(a)*q, math.sin(a)*q, -.01]); d = A([math.cos(a), math.sin(a), 0])*r.uniform(.1, .7); s = A([-math.sin(a+1), math.cos(a+1), 0])*w; H = h*r.uniform(.5, 1.1); k = len(V)
        for t in (0, .4, .75): V += [tuple(p+d*H*t*t+A([0, 0, H*t])-s*(1-t*.6)), tuple(p+d*H*t*t+A([0, 0, H*t])+s*(1-t*.6))]
        V.append(tuple(p+d*H+A([0, 0, H*.95]))); F += [(k, k+1, k+3, k+2), (k+2, k+3, k+5, k+4), (k+4, k+5, k+6)]
    mesh(V, F, leafy(*col), smooth=False)
def boulder(seed=1, r_=.5, col='#8a8178', moss=None, sq=.7, snow=False):
    r = R_(seed); P = [ell((0, 0, r_*sq*.6), (r_, r_*.85, r_*sq))]; off = r.uniform(0, 9, 3); 
    def rough(G): n = G/r_*1.3+off; q = abs(np.sin(n[:, 0]*2.1+np.sin(n[:, 1]*1.7)))+abs(np.sin(n[:, 1]*2.3+np.sin(n[:, 2]*2.1+1)))+abs(np.sin(n[:, 2]*2.6+np.sin(n[:, 0]*1.3+2))); return r_*(.13*q-.17+.03*np.sin(n@A([5., 7, 6])))
    V, F = sculpt(P, 70, rough); V[:, 2] = np.maximum(V[:, 2], 0); mesh(V, F, rock(col, 1/r_*.7, moss or ('#e8eef6' if snow else None)))
def daisy(col='#f8f6f0', mid='#f0b81c', h=.42, n=13, L=.13, w=.03):
    g = leafmat('#4a8a2a'); tube([(0, 0, 0), (.02, 0, h*.5), (0, -.02, h)], [.011, .010, .010], g, 6); m = leafmat(col, .55, veins=False); T = Vector((0, -.02, h)); [leafmesh(T, (math.cos(a), math.sin(a)*.75-.35, .15+math.sin(a)*.55), L, w, m, .12, (0, -.6, 1), .1, 7) for a in np.linspace(0, math.tau, n, endpoint=False)]; ball(tuple(T+Vector((0, -.02, .015))), .042, plain(mid, .8, .9, 70), seg=20); [leafmesh((0, 0, .03), (s, -.2, .6), .22, .045, g, .3, seg=7) for s in (-1, 1)]
def toad(cap_='#c8281c', h=.55, dots=True):
    st = plain('#e8dcc0', .7, .4, 14, sss=.3, sscale=.05); tube([(0, 0, 0), (0, 0, .06), (0, 0, h*.8)], [.11, .09, .065], st, 24); u, v = np.meshgrid(np.linspace(0, math.tau, 73), np.linspace(0, 1, 25)); a = np.minimum(v, .88)/.88*1.65; R = .32*np.sin(a); Z = h*.72+.24*np.cos(a); V = np.stack([R*np.cos(u), R*np.sin(u), Z], -1).reshape(-1, 3); m = Mat('tc'); sp = m.ramp(m.vor(9, rnd=.85), [(.24, 1.), (.30, 0.)]).outputs[0] if dots else 0.; m.bsdf(col=m.mul(m.mul(tuple(lin(cap_)), m.ramp(m.noise(7), [(.3, .7), (.7, 1.15)]).outputs[0]), (.85, .8, .68), sp, 'MIX'), rough=.25, coat=.7, normal=m.bump(m.math('ADD', sp, 0.), .5, .02)); mesh(V, np.array([(j*73+i, j*73+i+1, (j+1)*73+i+1, (j+1)*73+i) for j in range(24) for i in range(72)]), m).modifiers.new('s', 'SOLIDIFY').thickness = .02
    n = 60; V = []; [V.extend([(math.cos(q)*r, math.sin(q)*r, z) for r, z in ((.06, h*.74), (.3, h*.70), (.3, h*.72))]) for q in np.linspace(0, math.tau, n, endpoint=False)]; mesh(V, [(i*3, i*3+1, i*3+2) for i in range(n)], plain('#e0cfa8', .8), smooth=False); torus(.075, .02, st, h*.55)
def cactus(): 
    def c(pts, r):
        P = [Vector(p) for p in pts]; o = tube(pts, [r*.92]+[r]*(len(pts)-2)+[r*.85], cm, 48); me = o.data; nv = len(me.vertices)//48
        for i in range(nv):
            cc = sum((me.vertices[i*48+j].co for j in range(48)), Vector())/48
            for j in range(48): v = me.vertices[i*48+j]; v.co = cc+(v.co-cc)*(1-.17*(.5-.5*math.cos(j/48*math.tau*12)))
        ball(pts[-1], (r*.84, r*.84, r*.7), cm, seg=36); rr = R_(3); sp = plain('#f0e6c8', .5)
        for i in range(nv):
            cc = sum((me.vertices[i*48+j].co for j in range(48)), Vector())/48
            for j in range(0, 48, 4):
                if i % 1 == 0: v = me.vertices[i*48+j].co; d = (v-cc).normalized(); [spike(tuple(v), tuple(v+(d+Vector(rr.normal(size=3)*.5)).normalized()*.07), .004, sp, 0, 4) for _ in range(2)]
    cm = plain('#4a7a3a', .5, .3, 18, sss=.1, sscale=.03); c([(0, 0, 0), (0, 0, .5), (0, 0, 1.), (0, 0, 1.45)], .2); c([(.1, 0, .6), (.38, 0, .62), (.46, 0, .8), (.46, 0, 1.15)], .105); c([(-.1, 0, .42), (-.36, 0, .45), (-.44, 0, .62), (-.44, 0, .92)], .1)
def coral(col='#e8607a', seed=1, h=1., kind='branch'):
    m = Mat('co'); n = m.noise(28, 5, .7); m.bsdf(col=m.mul(tuple(lin(col)), m.ramp(n, [(.3, .6), (.7, 1.35)]).outputs[0]), rough=.55, sss=.3, sscale=.05, normal=m.bump(m.vor(34), .7, .02)); r = R_(seed)
    if kind == 'branch':
        def go(p, d, L, w, k):
            q = p+d*L; tube([tuple(p), tuple(p+d*L*.5+Vector(r.normal(size=3)*.03)), tuple(q)], [w, w*.9, w*.78], m, 9)
            if k == 0: ball(tuple(q), w*.85, m, seg=12); return
            for i in range(2+(r.random() < .45)): a = Vector((r.normal()*.75, r.normal()*.45, .75+r.random()*.4)); go(q, (d*.5+a*.62).normalized(), L*.76, w*.76, k-1)
        [go(Vector((s*.05, 0, -.03)), Vector((s*.35, 0, 1)).normalized(), h*.26, h*.062, 4) for s in (-1, 0, 1)]
    if kind == 'fan':
        def go(p, a, L, w, k):
            q = p+Vector((math.sin(a), 0, math.cos(a)))*L; tube([tuple(p), tuple(q)], [w, w*.75], m, 6)
            if k: [go(q, a+s+r.uniform(-.12, .12), L*.86, w*.72, k-1) for s in (-.36, .3)]
        go(Vector((0, 0, -.03)), 0, h*.19, h*.045, 7)
    if kind == 'tube': [tube([(x, y, -.05), (x*1.2, y, H*.5), (x*1.45, y, H)], [.07*h, .085*h, .10*h], m, 20) and ball((x*1.45, y, H+.001), (.075*h, .075*h, .01), plain('#1a0c10', .9)) for x, y, H in ((0, 0, h*.9), (-.17*h, .05, h*.62), (.17*h, .03, h*.72), (.08*h, -.14*h, h*.45), (-.1*h, -.13*h, h*.36), (.29*h, .0, h*.42))]
    if kind == 'brain': sm([ell((0, 0, h*.22), (h*.42, h*.38, h*.36))], m, 110, lambda G: .012*h*np.sin(G[:, 0]*34/h+3*np.sin(G[:, 2]*15/h)+2*np.sin(G[:, 1]*17/h)))
def kelp(h=2., col=('#2a5a1c', '#7a9a30'), seed=1):
    r = R_(seed); m = leafmat(col[1], .3, veins=False)
    for i in range(6):
        x = r.uniform(-.3, .3); ph = r.uniform(0, 6); H = h*r.uniform(.6, 1.05); V = []; F = []; n = 34
        for j in range(n+1): t = j/n; z = t*H; cx = x+math.sin(t*6+ph)*.12*t*h; w = .07*h*.6*math.sin(math.pi*min(1, .12+t*.86)); tw = math.sin(t*9+ph)*.8; V += [(cx-w*math.cos(tw), math.sin(tw)*w, z), (cx+w*math.cos(tw), -math.sin(tw)*w, z)]
        mesh(V, [(j*2, j*2+1, j*2+3, j*2+2) for j in range(n)], m).modifiers.new('s', 'SOLIDIFY').thickness = .006
def shell_(): 
    m = Mat('sh'); g = m.n('SeparateXYZ', {0: m.co()}); a = m.math('ARCTAN2', g.outputs[0], m.math('ADD', g.outputs[2], .02)); w = m.math('SINE', m.math('MULTIPLY', a, 26.)); m.bsdf(col=m.mul(m.ramp(m.noise(4), [(.3, '#e09a90'), (.7, '#f4d8c4')]).outputs[0], m.ramp(w, [(-.0, .7), (1, 1.1)]).outputs[0]), rough=.25, coat=.6, normal=m.bump(w, .5, .02)); V = [(0, 0, 0)]; F = []; n = 72; K = 14
    for j in range(1, K+1):
        for i in range(n+1): q = -1.25+2.5*i/n; r = j/K*(.3+.012*math.cos(q*26)); V.append((math.sin(q)*r, -.12*math.sin(j/K*math.pi*.62)*math.cos(q*.8)-.006*math.cos(q*26), math.cos(q)*r))
    F = [(0, i+1, i+2) for i in range(n)]+[(1+(j-1)*(n+1)+i, 1+j*(n+1)+i, 1+j*(n+1)+i+1, 1+(j-1)*(n+1)+i+1) for j in range(1, K) for i in range(n)]; o = mesh(V, F, m); o.modifiers.new('s', 'SOLIDIFY').thickness = .012; o.rotation_euler = (math.radians(-28), 0, .2)
def snowman():
    s = Mat('sn'); n = s.noise(12, 8, .7); s.bsdf(col=(.86, .90, .96), rough=.6, sss=.5, sscale=.08, rad=(.6, .8, 1), normal=s.bump(n, .6, .03)); sm([ell((0, 0, .34), (.42, .40, .36), k=.03), ell((0, 0, .84), (.31, .30, .28), k=.04), ell((0, 0, 1.24), .22, k=.03)], s, 110, nz(11, .005)); c = rock('#1a1818', 6); [ball(p, .028, c, seg=12) for p in ((-.08, -.2, 1.3), (.08, -.2, 1.3), (0, -.29, .95), (0, -.30, .82), *[(x, -.21+abs(x)*.12, 1.14+x*x*2.2) for x in (-.1, -.05, 0, .05, .1)])]; tube([(0, -.18, 1.23), (.02, -.44, 1.21)], [.045, .006], plain('#e0701c', .5, .4, 30), 12)
    k = plain('#b8202c', .95, .9, 40, sheen=.5); torus(.24, .055, k, 1.05); tube([(.14, -.24, 1.03), (.17, -.33, .86), (.16, -.35, .68)], [.06, .065, .06], k, 12); h = plain('#201c22', .7, .3, 40, sheen=.4); tube([(0, 0, 1.40), (0, 0, 1.43)], [.31, .31], h, 40); tube([(0, 0, 1.42), (0, 0, 1.72)], [.2, .21], h, 40); tube([(0, 0, 1.44), (0, 0, 1.50)], [.208, .208], k, 40); b = bark('#4a3424'); [tube([(s*.26, 0, .92), (s*.6, -.05, 1.12), (s*.78, -.06, 1.3)], [.02, .015, .008], b, 7) and tube([(s*.6, -.05, 1.12), (s*.78, -.08, 1.1)], [.012, .006], b, 6) for s in (-1, 1)]
def icerock(col='#a8dcf0', seed=1): r = R_(seed); m = ice(col); [crystal((r.uniform(-.25, .25), r.uniform(-.12, .12), -.05), r.uniform(.45, 1.15), r.uniform(.08, .15), m, (r.uniform(-.45, .45), r.uniform(-.2, .2)), 6, r.uniform(0, 1)) for _ in range(8)]
def cone(h=1.4, r_=1.2, glow=1., snow=False, col='#3a3034'):
    m = Mat('vo'); n = m.noise(3, 12, .7); g = m.n('SeparateXYZ', {0: m.co()}); an = m.math('ARCTAN2', g.outputs[1], g.outputs[0]); fl = m.n('TexNoise', {'Vector': m.n('CombineXYZ', {0: m.math('MULTIPLY', an, 2.6), 1: m.math('MULTIPLY', g.outputs[2], .5/h), 2: 0.}).outputs[0], 'Scale': 2.2, 'Detail': 6, 'Roughness': .6}).outputs[0]; zz = m.math('DIVIDE', g.outputs[2], h); la = m.math('MULTIPLY', m.ramp(m.math('ABSOLUTE', m.math('SUBTRACT', fl, .5)), [(.0, 1.), (.035, .0)]).outputs[0], m.ramp(zz, [(.25, 0.), (.6, 1.)]).outputs[0]); c = m.mul(tuple(lin(col)), m.ramp(n, [(.3, .45), (.7, 1.6)]).outputs[0])
    if snow: c = m.mul(c, (.85, .9, .97), m.ramp(m.math('ADD', zz, m.math('MULTIPLY', m.math('SUBTRACT', fl, .5), 1.2)), [(.5, 0.), (.6, 1.)]).outputs[0], 'MIX')
    m.bsdf(col=c, rough=.95, normal=m.bump(m.math('ADD', n, fl), 1., .12*h), emit=(1, .2, .02), glow=m.math('MULTIPLY', la, 2.4*glow)); N = 120; K = 40; V = []
    for j in range(K+1):
        t = j/K; r = r_*(.16+.84*(1-t)**1.9)
        for i in range(N): a = i/N*math.tau; w = 1+(.07*math.sin(a*7+t*2)+.05*math.sin(a*17+1))*(1-t*.5); V.append((r*w*math.cos(a), r*w*math.sin(a), h*(t+.03*math.sin(a*5)*t)))
    F = [(j*N+i, j*N+(i+1) % N, (j+1)*N+(i+1) % N, (j+1)*N+i) for j in range(K) for i in range(N)]; mesh(V, np.array(F), m)
    if glow: ball((0, 0, h*.97), (r_*.15, r_*.15, h*.03), plain('#ff7a1a', .5, glow=3., emit=(1, .25, .03)))
def candycane(h=1.2):
    m = Mat('cc'); g = m.n('SeparateXYZ', {0: m.co()}); m.bsdf(col=m.ramp(m.math('FRACT', m.math('ADD', m.math('MULTIPLY', m.math('ARCTAN2', g.outputs[1], g.outputs[0]), 1/math.tau), m.math('MULTIPLY', m.math('ADD', g.outputs[2], g.outputs[0]), 4.))), [(.0, '#c81828'), (.5, '#f4f0ec')], 'CONSTANT').outputs[0], rough=.12, coat=1., crough=.03, sss=.2, sscale=.04); pts = [(0, 0, 0), (0, 0, h*.35), (0, 0, h*.7)]+[(h*.17-h*.17*math.cos(a), 0, h*.7+h*.17*math.sin(a)*1.1) for a in np.linspace(.35, 3.3, 8)]; tube(pts, [h*.062]*len(pts), m, 24); ball(pts[-1], h*.062, m, seg=20)
def lolly(col='#e0284a', h=1.35, R=.36):
    tube([(0, 0, 0), (0, 0, h*.6)], [.03, .03], shiny('#f4f0ea', .4), 14); m = Mat('lo'); g = m.n('SeparateXYZ', {0: m.co()}); r = m.math('SQRT', m.math('ADD', m.math('POWER', g.outputs[0], 2.), m.math('POWER', g.outputs[2], 2.))); a = m.math('MULTIPLY', m.math('ARCTAN2', g.outputs[2], g.outputs[0]), 1/math.tau); m.bsdf(col=m.ramp(m.math('FRACT', m.math('ADD', m.math('MULTIPLY', r, 7.5), a)), [(0, col), (.5, '#f8f2ee')], 'CONSTANT').outputs[0], rough=.08, coat=1., crough=.02, sss=.3, sscale=.05); ball((0, 0, h*.6+R*.9), (R, .085, R), m, seg=72)
def gumdrop(col='#4a6ae0'):
    m = Mat('gu'); m.bsdf(col=col, rough=.35, trans=.25, sss=.6, sscale=.15, normal=m.bump(m.vor(60), .8, .02), coat=.2); sm([ell((0, 0, .3), (.4, .4, .42), k=.05), dict(ell((0, 0, -.5), (2, 2, .5), k=.03), mode='cut')], m, 90); r = R_(2); s = plain('#ffffff', .15, trans=.6)
    for i in range(420): a, b = r.uniform(0, math.tau), r.uniform(.05, 1.5); p = (.405*math.cos(a)*math.cos(b), .405*math.sin(a)*math.cos(b), .3+.425*math.sin(b)); o = bx(p, (.009, .009, .009), s, .001); o.rotation_euler = r.uniform(0, 6, 3)
def rocket():
    w = metal((.86, .87, .9), .22); rd = shiny('#c8261c', .2); prof = [(.0, .24), (.18, .30), (.5, .33), (.9, .30), (1.2, .2), (1.42, .05), (1.46, .005)]; tube([(0, 0, z+.18) for z, _ in prof], [r for _, r in prof], w, 48); tube([(0, 0, 1.36), (0, 0, 1.52), (0, 0, 1.66)], [.215, .12, .005], rd, 40); tube([(0, 0, .3), (0, 0, .38)], [.292, .305], rd, 48); tube([(0, 0, .02), (0, 0, .2)], [.2, .14], metal((.2, .2, .22), .4), 32); torus(.13, .032, metal((.7, .55, .25), .2), 0).matrix_world = Matrix.Translation((0, -.31, .92))@Matrix.Rotation(1.571, 4, 'X'); ball((0, -.285, .92), (.13, .06, .13), shiny('#1a4a78', .03)); 
    for a in (0, 2.094, 4.189): d = Vector((math.cos(a+.52), math.sin(a+.52), 0)); V = [d*.27+Vector((0, 0, .62)), d*.56+Vector((0, 0, .2)), d*.58+Vector((0, 0, 0)), d*.22+Vector((0, 0, .22))]; o = mesh([tuple(v) for v in V], [(0, 1, 2, 3)], rd, smooth=False); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .05; q = o.modifiers.new('b', 'BEVEL'); q.width = .015; q.segments = 3
def lilypad(flower=False): 
    n = 80; V = [(0, 0, .03)]+[(.42*math.cos(a), .42*math.sin(a), .03+.012*math.sin(a*6)) for a in np.linspace(.25, math.tau-.25, n)]; mesh(V, [(0, i+1, i+2) for i in range(n-1)], leafmat('#3f8a34', .25)).modifiers.new('s', 'SOLIDIFY').thickness = .02
    if flower: m = leafmat('#f0b0cc', .4, veins=False); [leafmesh((-.08, .02, .06), (math.cos(a), math.sin(a), .7+l*.9), .24-l*.03, .065, m, -.15, seg=9) for l in range(3) for a in np.linspace(l*.3, math.tau+l*.3, 9)[:-1]]; ball((-.08, .02, .13), .045, plain('#f0c020', .8, .8, 60), seg=16)
def reeds(seed=1): r = R_(seed); m = leafy('#4a7a2a', '#8aa848'); grass(1, seed, 1.1, .2, ('#3f6a24', '#8aa448'), 34, .016); [tube([(x, 0, 0), (x*1.2, 0, h)], [.012, .01], leafmat('#6a8a3a'), 6) and tube([(x*1.2, 0, h), (x*1.22, 0, h+.03), (x*1.25, 0, h+.24), (x*1.25, 0, h+.27)], [.02, .045, .045, .015], plain('#5a3418', .95, .8, 60), 14) for x, h in ((-.12, 1.0), (.1, .8), (.02, 1.15))]
def shoot_thing(name, fn, box, ppu, unit, **k): JOBS[name] = lambda: shoot(name, lambda f: fn(), [dict()], box, ppu, 0, k.pop('tilt', 9), k.pop('samples', 40), unit=unit, **k)
T = shoot_thing # unit = how many game units one metre is in this picture
T('t_tree', lambda: tree(3, 4.), (-1.7, 1.7, -.3, 4.5), 85, 38); T('t_tree2', lambda: tree(8, 4., ('#2a5a18', '#7aa83c')), (-1.7, 1.7, -.3, 4.5), 85, 38); T('t_palm', lambda: palm(1), (-2.2, 3., -.3, 5.6), 80, 34); T('t_palm2', lambda: palm(2, 3.6), (-3., 2.2, -.3, 5.2), 80, 34)
T('t_pine', lambda: pine(1), (-1.4, 1.4, -.3, 4.3), 85, 36); T('t_pine2', lambda: pine(5, 3.6, .75), (-1.4, 1.4, -.3, 4.), 85, 36); T('t_bush', lambda: bush(1), (-.9, .9, -.2, 1.1), 170, 58); T('t_bush2', lambda: bush(4, ('#2f6a20', '#7ab040'), .5, '#e86a9a'), (-.9, .9, -.2, 1.1), 170, 58); T('t_fern', lambda: fern(1), (-1.2, 1.2, -.4, 1.1), 150, 60)
T('t_rock', lambda: boulder(1, .5, '#a08a68'), (-.7, .7, -.2, .8), 200, 60); T('t_rock2', lambda: boulder(5, .5, '#8a8680', '#4a6a24'), (-.7, .7, -.2, .8), 200, 60); T('t_rocksnow', lambda: boulder(3, .5, '#7a8290', snow=True), (-.7, .7, -.2, .8), 200, 60); T('t_rockdark', lambda: boulder(7, .5, '#3a3234'), (-.7, .7, -.2, .8), 200, 62); T('t_rockmoon', lambda: boulder(9, .5, '#8c88a0'), (-.7, .7, -.2, .8), 200, 60)
for i, c in enumerate(('#e86a98', '#f8f6f0', '#f4c41c', '#9a7ae0')): T(f't_flower{i}', lambda c=c: daisy(c, '#f0b81c' if c != '#f4c41c' else '#8a4a14'), (-.3, .3, -.1, .7), 260, 70)
T('t_grass', lambda: grass(1, 1, .42, .16, blades=60, w=.014), (-.5, .5, -.12, .55), 200, 62); T('t_drygrass', lambda: grass(1, 2, .42, .14, ('#8a6a2c', '#d8bc70'), 60, .013), (-.5, .5, -.12, .55), 200, 62); T('t_toad', lambda: toad(), (-.4, .4, -.15, .85), 220, 68); T('t_toad2', lambda: toad('#7a4ab0'), (-.4, .4, -.15, .85), 220, 68); T('t_cactus', cactus, (-.75, .75, -.2, 1.75), 180, 54)
for i, (c, k) in enumerate((('#e8506e', 'branch'), ('#f08a3c', 'fan'), ('#9a5ac8', 'tube'), ('#d8a848', 'brain'), ('#48b8a8', 'branch'))): T(f't_coral{i}', lambda c=c, k=k, i=i: coral(c, i+1, 1., k), (-1., 1., -.2, 1.5), 180, 90)
T('t_kelp', lambda: kelp(), (-.9, .9, -.15, 2.3), 130, 60); T('t_shell', shell_, (-.4, .4, -.2, .5), 230, 60); T('t_snowman', snowman, (-.9, .9, -.2, 1.85), 180, 56); T('t_crystal', lambda: icerock(), (-.9, .9, -.2, 1.4), 170, 55); T('t_gem', lambda: icerock('#4fd8e0', 4), (-.9, .9, -.2, 1.4), 170, 100); T('t_cone', lambda: cone(1.4, 1.1, 1.), (-1.4, 1.4, -.35, 1.6), 150, 52)
T('t_cane', candycane, (-.3, .7, -.1, 1.25), 190, 80); [T(f't_lolly{i}', lambda c=c: lolly(c), (-.5, .5, -.1, 1.7), 170, 90) for i, c in enumerate(('#e0284a', '#2f8ad8', '#e88a1c', '#48a83c'))]; [T(f't_gum{i}', lambda c=c: gumdrop(c), (-.55, .55, -.2, .8), 200, 100) for i, c in enumerate(('#e02848', '#4a5ae0', '#38a848'))]; T('t_rocket', rocket, (-.75, .75, -.2, 1.95), 170, 70)
T('t_lily', lambda: lilypad(), (-.5, .5, -.3, .3), 200, 70, tilt=38); T('t_lily2', lambda: lilypad(True), (-.5, .5, -.3, .5), 200, 70, tilt=38); T('t_reeds', reeds, (-.7, .7, -.15, 1.6), 160, 40)

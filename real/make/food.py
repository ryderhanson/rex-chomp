"""The food in Rex chomp, seen from a little above."""
from critter import *
JOBS = {}
def sm(P, mat, res=130, rough=None): V, F = sculpt(flat(P), res, rough); d, c, _, w = field(flat(P), V, True); return mesh(V, F, mat, col=c, extra={'wet': w})
def nz(k, a): return lambda G: a*(np.sin(G[:, 0]*k+1.3*np.sin(G[:, 2]*k*.7))+np.sin(G[:, 1]*k*1.1+2)+np.sin(G[:, 2]*k*.9+np.sin(G[:, 0]*k*.6)))
def crust(c1, c2, c3, scale=5, rough=.35, coat=.5, bump=.5):
    m = Mat('cr'); n = m.noise(scale, 10, .65); m.bsdf(col=m.ramp(n, [(.28, c1), (.5, c2), (.72, c3)]).outputs[0], rough=rough, coat=coat, crough=.2, normal=m.bump(m.noise(scale*4, 8, .7), bump, .025), sss=.12, sscale=.05, rad=(1, .4, .2)); return m
def drumstick(f):
    sm([ell((-.14, 0, .1), (.44, .36, .38), k=.1), ell((.12, 0, -.12), (.26, .24, .26), k=.2)], crust('#3f1606', '#94430f', '#c87a28', 4), rough=nz(9, .008)); bone = plain('#eadfc4', .4, .3, 20, sss=.2, sscale=.05); sm([cap((.2, 0, -.18), (.46, 0, -.42), .075, .06), ell((.5, .02, -.36), .085, k=.04), ell((.42, .02, -.47), .085, k=.04)], bone)
def steak(f):
    m = Mat('stk'); n = m.noise(5, 8, .7); mb = m.ramp(m.noise(4.2, 5, .6, m.n('Mapping', {0: m.co(), 'Scale': (1, 1, 2.2)}).outputs[0]), [(.54, 0.), (.60, 1.)]).outputs[0]; m.bsdf(col=m.mul(m.ramp(n, [(.3, '#7a0f14'), (.7, '#c0343a')]).outputs[0], tuple(lin('#f0d0c0')), mb, 'MIX'), rough=.3, coat=.7, crough=.12, sss=.3, sscale=.05, normal=m.bump(n, .4, .02))
    fat = plain('#f0dcc4', .35, .3, 12, coat=.5, sss=.4, sscale=.08); B = [ell((-.16, 0, .08), (.42, .13, .36), k=.1), ell((.22, 0, .1), (.36, .13, .3), k=.15), ell((-.26, 0, -.18), (.28, .13, .22), k=.12)]; sm(B, fat); A2 = [ell((-.14, -.05, .07), (.36, .12, .29), k=.1), ell((.2, -.05, .09), (.29, .12, .23), k=.15), ell((-.25, -.05, -.16), (.21, .12, .16), k=.12)]; sm(A2, m); ball((-.2, -.16, .02), (.12, .05, .11), plain('#efe3ca', .4, .3)); ball((-.2, -.2, .02), (.065, .03, .06), plain('#a8584a', .6, .6))
def fish(f):
    P = [ell((-.08, 0, 0), (.5, .17, .24), '#4a7898'), ell((-.1, -.02, -.1), (.42, .14, .14), '#d4dcdc', k=.08), cap((.3, 0, 0), (.48, 0, 0), .09, .05, '#4a7898', k=.08)]; q = Critter(P, 'scale', 0, 0, [], [], [], res=150, coat=2., sscale=1.1); q.build({}); m = membrane('#5a7a88', .85); [leafmesh((.44, 0, 0), (1, 0, s*k), .28, .06, m, 0, (0, -1, 0), .05) for s in (-1, 1) for k in (.35, .8, 1.3)]; [leafmesh((-.12+i*.08, 0, .19), (.6, 0, 1), .2-i*.02, .05, m, 0, (0, -1, 0)) for i in range(4)]; leafmesh((-.18, -.15, -.04), (1, -.3, -.4), .2, .05, m, 0, (0, -1, 0)); eyeball((-.4, -.105, .05), .055, '#c8a030', (-.2, -1, 0), pupil=.6)
def watermelon(f):
    n = 60; R = .58; V = []; 
    for y in (-.16, .16):
        for r in (0, .80, .87, .90, 1.):
            for i in range(n+1): a = -math.pi*i/n; V.append((R*r*math.cos(a), y, R*r*math.sin(a)*.98+.22))
    m = Mat('wm'); g = m.co(); d = m.n('VectorMath', {0: m.n('Mapping', {0: g, 'Location': (0, 0, -.22), 'Scale': (1, 0, 1.02)}).outputs[0]}, operation='LENGTH').outputs[1]; n2 = m.noise(12, 6); c = m.ramp(m.math('DIVIDE', d, R), [(0, '#d81f30'), (.74, '#e8384a'), (.82, '#f0b0a0'), (.88, '#dce8c0'), (.93, '#5a9a3a'), (1, '#1f5a24')]).outputs[0]; m.bsdf(col=m.mul(c, m.ramp(n2, [(.3, .8), (.7, 1.15)]).outputs[0]), rough=.25, coat=.7, crough=.1, sss=.3, sscale=.06, normal=m.bump(m.noise(30, 5), .25, .015))
    F = []; W = n+1
    for s in (0, 1):
        for j in range(4):
            for i in range(n): a = s*5*W+j*W+i; F.append((a, a+1, a+W+1, a+W) if s else (a, a+W, a+W+1, a+1))
    for i in range(n): a = 4*W+i; b = 9*W+i; F.append((a, b, b+1, a+1))
    for j in range(4): a, b = j*W, 5*W+j*W; F += [(a, a+W, b+W, b), (a+n, b+n, b+W+n, a+W+n)]
    o = mesh(V, F, m, smooth=False); o.rotation_euler = (math.radians(8), 0, math.radians(-16)); s = shiny('#1a0c08', .2)
    for x, z in ((-.26, .08), (-.08, .1), (.12, .09), (.3, .07), (-.16, -.08), (.03, -.1), (.2, -.09), (-.02, -.24)): q = ball((x, -.165, z), (.022, .012, .036), s, seg=16); q.location = o.rotation_euler.to_matrix()@Vector((x, -.165, z))
def torus(R, r, mat, z=0, sq=1., n=72, k=28, amp=0):
    V = [((R+(r+amp*math.sin(a*9+math.sin(a*4)))*math.cos(b))*math.cos(a), (R+r*math.cos(b))*math.sin(a), z+r*sq*math.sin(b)) for a in np.linspace(0, math.tau, n, endpoint=False) for b in np.linspace(0, math.tau, k, endpoint=False)]; return mesh(V, np.array([(i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+(j+1) % k, i*k+(j+1) % k) for i in range(n) for j in range(k)]), mat)
def tip(objs, rx=62, rz=0):
    from mathutils import Matrix as M; R = M.Rotation(math.radians(rz), 4, 'Y')@M.Rotation(math.radians(rx), 4, 'X')
    for o in objs: o.matrix_world = R@o.matrix_basis
def allm(): return [o for o in bpy.data.objects if o.type == 'MESH']
def donut(f):
    torus(.33, .2, crust('#a8602a', '#d0904a', '#e0b070', 4, .6, .1, .2)); g = Mat('gl'); g.bsdf(col='#e8609a', rough=.12, coat=1., crough=.04, sss=.3, sscale=.05, normal=g.bump(g.noise(3), .1, .03)); r = np.random.default_rng(1); n, k = 120, 16
    V = [((.33+.208*math.cos(b))*math.cos(a), (.33+.208*math.cos(b))*math.sin(a), .012+.208*math.sin(b)) for a in np.linspace(0, math.tau, n, endpoint=False) for b in np.linspace(-.15-.35*math.sin(a*7)*math.sin(a*3+1), math.pi+.15+.3*math.sin(a*5), k)]; o = mesh(V, np.array([(i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1) for i in range(n) for j in range(k-1)]), g); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .03
    for i in range(80): a, b = r.uniform(0, math.tau), r.uniform(.5, 2.6); p = Vector(((.33+.235*math.cos(b))*math.cos(a), (.33+.235*math.cos(b))*math.sin(a), .235*math.sin(b))); d = Vector(r.normal(size=3)); d.z *= .3; d = d.normalized()*.03; tube([tuple(p-d), tuple(p), tuple(p+d)], [.011]*3, shiny(['#f8f4ee', '#ffd820', '#38a8e8', '#5ac040', '#f06030'][i % 5], .3), 8)
    tip(allm(), 58)
def pizza(f):
    V = []; F = []; n = 24
    c = Mat('ch'); nn = c.noise(5, 8, .65); c.bsdf(col=c.ramp(nn, [(.3, '#f8d060'), (.55, '#f0a830'), (.68, '#c86a1c'), (.8, '#8a3a10')]).outputs[0], rough=.25, coat=.6, crough=.12, sss=.3, sscale=.06, normal=c.bump(c.noise(6, 6), .7, .05)); P = [(0, 0)]+[(1.0*math.sin(t), 1.0*math.cos(t)) for t in np.linspace(-.5, .5, n)]
    def wedge(z0, z1, k, mat): N = len(P); vs = [(x*k, y*k, z) for z in (z0, z1) for x, y in P]; o = mesh(vs, [tuple(range(N, 2*N))[::-1], tuple(range(N))]+[(i, (i+1) % N, N+(i+1) % N, N+i) for i in range(N)], mat, smooth=False); return o
    br = crust('#8a4a1c', '#cf8f45', '#e6bb78', 4, .7, .05, .5); wedge(0, .06, .99, br); wedge(.05, .10, .95, c); tube([(1.0*math.sin(t), 1.0*math.cos(t), .08) for t in np.linspace(-.52, .52, 14)], [.08]+[.11]*12+[.08], br, 18)
    pp = Mat('pp'); pp.bsdf(col=pp.ramp(pp.noise(14, 6), [(.35, '#7a1408'), (.6, '#c03a1c'), (.75, '#e08a60')]).outputs[0], rough=.28, coat=.7, normal=pp.bump(pp.noise(12), .5, .02)); [tube([(x, y, .09), (x, y, .125)], [r, r*.96], pp, 32) for x, y, r in ((-.16, .74, .13), (.2, .66, .13), (.0, .44, .115))]; [leafmesh((x, y, .13), (a, b, .2), .13, .045, leafmat('#2f6a1c'), .2) for x, y, a, b in ((.03, .6, 1, .2), (-.05, .85, .3, -1), (.2, .85, -1, .3))]
    for o in allm(): o.location.y -= .58; o.location = Vector(o.location)
    tip(allm(), 66, 0)
def burger(f):
    bun = crust('#8a4212', '#c8812e', '#dfa65a', 2.2, .3, .6, .12); sm([ell((0, 0, -.3), (.52, .5, .16)), ], bun); sm([ell((0, 0, .1), (.55, .53, .40)), dict(ell((0, 0, -.22), (.9, .9, .31), '#e8cfa0', k=.04), mode='cut')], bun); sm([ell((0, 0, -.14), (.56, .54, .11))], crust('#1f0c06', '#4a2212', '#6a3418', 9, .5, .4, 1.), rough=nz(22, .008))
    ch = shiny('#f0a01c', .3, sss=.3, sscale=.05); V = [(x, y, -.03-max(0, abs(x)+abs(y)-.62)*.9) for x in np.linspace(-.5, .5, 21) for y in np.linspace(-.5, .5, 21)]; o = mesh(V, np.array([(i*21+j, i*21+j+1, (i+1)*21+j+1, (i+1)*21+j) for i in range(20) for j in range(20)]), ch); o.modifiers.new('s', 'SOLIDIFY').thickness = .025; o.rotation_euler.z = .5
    lf = leafmat('#6cb02c', .3); n = 160; V = [(r*math.cos(a), r*math.sin(a), .03+.05*t*math.sin(a*17+math.sin(a*5)*2)-.03*t) for t in (0, .4, .75, 1.) for r in (.3+t*.33,) for a in np.linspace(0, math.tau, n, endpoint=False)]; mesh(V, np.array([(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(3) for i in range(n)]), lf).modifiers.new('s', 'SOLIDIFY').thickness = .01
    tm = shiny('#c82a1c', .15, sss=.3, sscale=.05); [tube([(x, y, .055), (x, y, .1)], [.27, .27], tm, 40) for x, y in ((-.24, -.22), (.25, -.2), (0, .2))]; r = np.random.default_rng(3); se = plain('#f2e2b8', .4)
    for i in range(70): a, b = r.uniform(0, math.tau), r.uniform(.25, 1.45); p = A([.55*math.cos(a)*math.cos(b), .53*math.sin(a)*math.cos(b), .1+.4*math.sin(b)]); q = ball(tuple(p), (.026, .017, .011), se, seg=12); q.rotation_euler = Vector((p[0]/.3, p[1]/.28, (p[2]-.1)/.16)).to_track_quat('Z', 'Y').to_euler()
def banana(f):
    m = Mat('ba'); n = m.noise(2.5, 6); sp = m.ramp(m.noise(16, 4, .6, m.n('Mapping', {0: m.co(), 'Scale': (1, 1, 1)}).outputs[0]), [(.64, 0.), (.70, 1.)]).outputs[0]; g = m.n('SeparateXYZ', {0: m.co('Generated')}); e = m.ramp(g.outputs[2], [(.0, 0.), (.85, 0.), (1, 1.)]).outputs[0]; c = m.mul(m.ramp(n, [(.3, '#e8b414'), (.7, '#f8d434')]).outputs[0], tuple(lin('#6a4210')), sp, 'MIX'); m.bsdf(col=m.mul(c, tuple(lin('#7a8a20')), e, 'MIX'), rough=.4, coat=.25, normal=m.bump(n, .2, .02), sss=.15, sscale=.04)
    pts = [(-.44, 0, .40), (-.42, 0, .14), (-.25, 0, -.12), (.02, 0, -.25), (.3, 0, -.22), (.5, 0, -.10)]; tube(pts, [.05, .13, .165, .17, .13, .04], m, 5+1); tube([(-.45, 0, .38), (-.46, 0, .54)], [.05, .042], bark('#6a5a20'), 8); ball((.52, 0, -.09), .038, plain('#2a1a0c', .8))
    for o in allm(): s = o.modifiers.new('b', 'SUBSURF'); s.levels = s.render_levels = 2
def icecream(f):
    w = Mat('wf'); g = w.n('SeparateXYZ', {0: w.co('Object')}); an = w.math('ARCTAN2', g.outputs[1], g.outputs[0]); a = w.math('MULTIPLY', an, 5.); h = w.math('MULTIPLY', g.outputs[2], 24.); s1 = w.math('ABSOLUTE', w.math('SINE', w.math('ADD', a, h))); s2 = w.math('ABSOLUTE', w.math('SINE', w.math('SUBTRACT', a, h))); hh = w.math('MINIMUM', s1, s2); r = w.ramp(hh, [(.0, 1.), (.25, 0.)]).outputs[0]; w.bsdf(col=w.mul(w.ramp(w.noise(6), [(.3, '#b06a24'), (.7, '#e0a455')]).outputs[0], w.ramp(hh, [(0, 1.25), (.3, .7)]).outputs[0]), rough=.6, normal=w.bump(r, .8, .03)); tube([(0, 0, .02), (0, 0, -.62)], [.31, .015], w, 64); tube([(0, 0, .0), (0, 0, .05)], [.325, .325], w, 64)
    def sc(c, col, r): m = Mat('ic'); n = m.noise(9, 10, .7); m.bsdf(col=m.mul(tuple(lin(col)), m.ramp(n, [(.3, .8), (.7, 1.12)]).outputs[0]), rough=.4, sss=.5, sscale=.08, coat=.3, normal=m.bump(n, .8, .04)); sm([ell(c, r), ell((c[0], c[1], c[2]-r*.55), (r*1.1, r*1.1, r*.42), k=.03)], m, rough=nz(16, .007))
    sc((-.17, 0, .2), '#e87aa0', .24); sc((.17, 0, .2), '#f4e6c0', .24); sc((0, -.03, .48), '#5a301c', .25); ball((.0, -.05, .77), .08, shiny('#b80c1c', .08, sss=.3, sscale=.05)); tube([(.0, -.05, .83), (.03, -.05, .92), (.1, -.05, .98)], [.008]*3, plain('#4a6a20'), 6)
def broccoli(f):
    r = np.random.default_rng(6); st = plain('#a8c070', .45, .3, 14, sss=.3, sscale=.06); C = [(-.27, 0, .06, .2), (.27, 0, .06, .2), (-.14, -.02, .3, .22), (.16, .0, .3, .22), (0, -.12, .12, .22), (0, .1, .4, .2)]; sm([cap((0, 0, -.45), (0, 0, -.1), .15, .13), *[cap((0, 0, -.18), (x, y, z), .1, .08, k=.06) for x, y, z, _ in C]], st)
    P = []; V = []; m = Mat('br'); n = m.noise(40, 6, .7); m.bsdf(col=m.mul(m.ramp(m.noise(8, 5), [(.3, '#1f5414'), (.7, '#4f9430')]).outputs[0], m.ramp(n, [(.3, .5), (.7, 1.5)]).outputs[0]), rough=.75, normal=m.bump(n, 1., .03)); b = [np.random.default_rng(i).normal(size=(80, 3)) for i in range(6)]
    import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); me = bpy.data.meshes.new('i'); bm.to_mesh(me); me.materials.append(m.m); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    for (x, y, z, R), q in zip(C, b):
        q = q/np.linalg.norm(q, axis=1)[:, None]
        for d in q:
            if d[2] < -.45: continue
            o = link(bpy.data.objects.new('b', me)); o.location = A([x, y, z])+d*R*.88; o.scale = [r.uniform(.05, .075)]*3; o.rotation_euler = r.uniform(0, 6, 3)
        ball((x, y, z), R*.92, m, seg=24)
def pepper(f):
    m = Mat('pe'); n = m.noise(3, 4); m.bsdf(col=m.ramp(n, [(.3, '#b80a08'), (.7, '#e0240c')]).outputs[0], rough=.1, coat=1., crough=.03, sss=.15, sscale=.05, normal=m.bump(m.noise(2.5, 3), .2, .06)); sm(path([(-.24, 0, .2), (-.05, 0, .08), (.1, 0, -.12), (.3, 0, -.28), (.55, 0, -.38)], [.18, .19, .15, .1, .02], k=.1), m); g = plain('#3f7a24', .4, .3, 14, coat=.4); sm([ell((-.31, 0, .28), (.15, .15, .1), rot=(0, -45, 0)), *path([(-.34, 0, .32), (-.42, 0, .44), (-.52, 0, .47)], [.05, .035, .045], k=.05)], g)
def boot(f):
    l = Mat('le'); n = l.noise(5, 10, .7); l.bsdf(col=l.mul(l.ramp(n, [(.3, '#3a2010'), (.7, '#8a5a34')]).outputs[0], l.ramp(l.noise(2.5, 5), [(.35, .6), (.7, 1.2)]).outputs[0]), rough=.5, coat=.2, normal=l.bump(l.math('ADD', n, l.math('MULTIPLY', l.vor(28, 'DISTANCE_TO_EDGE'), .7)), .6, .03)); sm([cap((-.14, 0, .46), (-.14, 0, -.12), .23, .22, k=.1), cap((-.1, 0, -.22), (.32, 0, -.27), .2, .19, k=.15), dict(ell((-.14, 0, .72), (.19, .19, .36), k=.02), mode='cut')], l, 150, nz(7, .006))
    so = plain('#1f1814', .8, .5, 30); sm([cap((-.16, 0, -.42), (.36, 0, -.43), .2, .2, k=.02), dict(ell((0, 0, -.76), (2, 2, .3), k=.01), mode='cut'), dict(ell((0, 0, -.06), (2, 2, .32), k=.01), mode='cut')], so); torus(.23, .035, l, .48)
    for o in allm()[-1:]: o.location.x = -.14
    la = plain('#d8c8a0', .8, .5, 60); [tube([(.07-i*.012+.1*i*.12, -.13, .28-i*.12), (.12+i*.02, 0, .29-i*.12), (.07, .13, .28-i*.12)], [.018]*3, la, 8) for i in range(4)]; [tube([(x, -.02, .62), (x+.03, -.02, .74), (x-.02, -.02, .86)], [.01, .012, .004], plain('#7a9a30', .5, alpha=.55), 8) for x in (-.24, -.08)]
FOODS = dict(drumstick=drumstick, steak=steak, fish=fish, watermelon=watermelon, donut=donut, pizza=pizza, burger=burger, banana=banana, icecream=icecream, broccoli=broccoli, pepper=pepper, boot=boot)
for k in FOODS: JOBS['food_'+k] = lambda k=k: shoot('food_'+k, FOODS[k], [dict()], (-.95, .95, -.95, 1.05), 240, 0, 12, 48)

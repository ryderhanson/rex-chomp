"""Small things: sparkles, hearts, leaves, evolution finery, sky friends, slingshot, popcorn."""
from place import *
from choir import N_
from folk import crown
JOBS = {}
def S(name, fn, box, ppu, unit, frames=None, turn=0, tilt=0, spp=40, **k): JOBS[name] = lambda: shoot(name, (lambda f: fn(f)) if fn.__code__.co_argcount else (lambda f: fn()), frames or [dict()], box, ppu, turn, tilt, spp, unit=unit, **k)
def puffy(pts, d, mat, bev=.05): # a flat outline made thick and round
    c = A(pts).mean(0); n = len(pts); V = [(x, -d, z) for x, z in pts]+[(x, d, z) for x, z in pts]+[(c[0], -d*2.1, c[1])]; F = [(i, (i+1) % n, 2*n) for i in range(n)]+[(i, n+i, n+(i+1) % n, (i+1) % n) for i in range(n)]+[tuple(range(n, 2*n))]; o = mesh(V, F, mat, smooth=False); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; return o
star5 = lambda r=1., q=.48: [(math.sin(i*math.pi/5)*(r if i % 2 == 0 else r*q), math.cos(i*math.pi/5)*(r if i % 2 == 0 else r*q)) for i in range(10)]
def bstar(): puffy(star5(.95), .12, shiny('#ffb810', .2, sss=.2, sscale=.05))
def heart(): 
    P = [ell((-.32, 0, .28), (.42, .28, .42), rot=(0, 30, 0), k=.05), ell((.32, 0, .28), (.42, .28, .42), rot=(0, -30, 0), k=.05), cap((-.28, 0, .1), (0, 0, -.68), .38, .06, k=.08), cap((.28, 0, .1), (0, 0, -.68), .38, .06, k=.08)]; sm(P, shiny('#d8142c', .08, sss=.2, sscale=.05), 110)
def feather():
    m = leafmat('#f4f0ea', .7, veins=False); r = R_(1); tube([(-.95, 0, -.4), (-.2, 0, -.02), (.9, 0, .42)], [.022, .018, .005], plain('#d8c8a8', .5), 8)
    for i in range(46):
        t = i/45; p = Vector((-.6+1.45*t, 0, -.22+.6*t)); L = .40*math.sin(math.pi*min(1, .1+t*.88))**.6
        for s in (-1, 1): leafmesh(tuple(p), (.75, r.normal()*.05, s*.9+.35), L*r.uniform(.9, 1.08), .035, m, 0, (0, -1, 0), .05, 5)
S('i_star', bstar, (-1, 1, -1, 1.05), 60, 12.5); S('i_heart', heart, (-1, 1, -.95, .9), 60, 15); S('i_feather', feather, (-1.05, 1.05, -.6, .85), 60, 15)
S('i_leaf', lambda: leafmesh((-1, 0, 0), (1, 0, .0), 2., .52, leafmat('#5a9a30'), .05, (0, -1, .0), .2), (-1.05, 1.05, -.6, .6), 55, 13); S('i_petal', lambda: leafmesh((-.9, 0, 0), (1, 0, 0), 1.8, .5, leafmat('#e87aa0', .4, veins=False), .1, (0, -1, 0), .25), (-1, 1, -.6, .6), 45, 10)
S('i_flower', lambda: [leafmesh((0, 0, 0), (math.cos(a), -.35, math.sin(a)), .95, .33, leafmat('#e8709c', .45), .15, (0, -1, 0), .2) for a in np.linspace(0, math.tau, 6, endpoint=False)]+[ball((0, -.08, 0), .24, plain('#f0b818', .8, .9, 14))], (-1, 1, -1, 1), 60, 14); S('i_flower2', lambda: [leafmesh((0, 0, 0), (math.cos(a), -.35, math.sin(a)), .95, .22, leafmat('#f6f4ee', .5, veins=False), .15, (0, -1, 0), .2) for a in np.linspace(0, math.tau, 11, endpoint=False)]+[ball((0, -.08, 0), .24, plain('#f0b818', .8, .9, 14))], (-1, 1, -1, 1), 60, 14)
S('i_flame', flame((0, 0, -.8), 1.8, .62, 6), (-.9, .9, -1.1, 1.3), 60, 13); S('i_snow', lambda: sm([ell((0, 0, 0), .85)], plain((.86, .9, .96), .6, .7, 7, sss=.5, sscale=.2), 60, nz(6, .02)), (-1, 1, -1, 1), 50, 13); S('i_rock', lambda: boulder(4, .95, '#8a7c70', sq=.8), (-1.1, 1.1, -.1, 1.7), 60, 12); S('i_shard', lambda: crystal((0, 0, -1), 2., .42, ice('#a8e0f4'), (.1, 0)), (-.7, .8, -1.1, 1.2), 55, 14)
def corn(): r = R_(5); m = plain('#f4ecd4', .7, .5, 9, sss=.5, sscale=.1); sm([ell(tuple(r.normal(size=3)*.36), r.uniform(.28, .46), k=.03) for _ in range(9)], m, 80, nz(9, .012)); ball((.1, -.5, -.3), (.2, .16, .14), plain('#b8701c', .4))
S('i_corn', corn, (-1.1, 1.1, -1.1, 1.1), 50, 14)
# evolution finery, measured in pals units / 100
S('e_spike', lambda: horn((0, 0, 0), (1., 0, .04), .24, '#cdbb98', .0, '#5a4630')({}), (-.3, 1.1, -.35, .35), 110, 30, spp=40); S('e_claw', lambda: spike((0, 0, .35), (0, -.35, -.5), .3, tooth(), .0), (-.4, .4, -.6, .6), 60, 16)
S('e_star', lambda: puffy(star5(.95), .12, shiny('#ffb810', .2, sss=.2, sscale=.05)) and ball((0, -.22, 0), .22, shiny('#d8183a', .05)), (-1, 1, -1, 1.05), 100, 13)
def fw():
    m = Mat('fw'); e = m.vor(3.2, 'DISTANCE_TO_EDGE'); v = m.ramp(e, [(0, 1.), (.03, .9), (.05, 0.)]).outputs[0]; lw = m.n('LayerWeight', {0: .4}).outputs[1]; m.bsdf(col=m.mul(m.ramp(m.noise(1.8), [(.3, '#a8e8f8'), (.5, '#e8d0ff'), (.7, '#ffd8f0')]).outputs[0], (1, 1, 1), v, 'MIX'), rough=.1, alpha=m.math('ADD', .42, m.math('MULTIPLY', v, .5)), coat=1., emit=(.6, .8, 1), glow=.12); leafmesh((0, 0, 0), (1, 0, .62), 1.25, .36, m, 0, (0, -1, 0), .04); leafmesh((0, 0, -.05), (1, 0, -.22), .9, .26, m, 0, (0, -1, 0), .04)
S('e_wing', fw, (-.1, 1.5, -.8, 1.3), 140, 48)
def cape():
    m = Mat('cp'); n = m.noise(30, 3); m.bsdf(col=m.mul(tuple(lin('#b0141f')), m.ramp(m.noise(3), [(.3, .75), (.7, 1.15)]).outputs[0]), rough=.8, sheen=1., normal=m.bump(n, .15, .01)); n = 90; V = []; K = 30
    for j in range(K+1):
        t = j/K
        for i in range(n+1): u = i/n*2-1; w = .62+.38*t; V.append((u*w, .10*math.cos(u*22+t*1.5)*(.2+t)-.0, 1.5*(1-t)))
    mesh(V, [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(K) for i in range(n)], m).modifiers.new('s', 'SOLIDIFY').thickness = .02; q = [(-.62+1.24*i/20, -.06, 1.5) for i in range(21)]; o = sm(path(q, [.09]*21), plain('#f0ece4', .9), 90); v = np.zeros(len(o.data.vertices)*3, np.float32); o.data.vertices.foreach_get('co', v); f = np.array([p.vertices[:] for p in o.data.polygons]); v = v.reshape(-1, 3); hair(v, f, np.full(len(v), .07), np.tile(A([.85, .82, .76]), (len(v), 1)), 16000, wild=.5)
S('e_cape', cape, (-1.15, 1.15, -.12, 1.72), 130, 100)
# ---------- Friends in the sky ----------
class Friend(Critter): pass
def fr(kind, night):
    def mat():
        m = Mat('f'); n = m.noise(2.5 if kind != 'space' else 1.4, 10, .65)
        if kind == 'sun': g = m.math('ADD', m.math('MULTIPLY', n, .7), m.math('MULTIPLY', m.vor(7), .5)); m.bsdf(col=m.ramp(g, [(.3, '#e87808'), (.6, '#ffc028')]).outputs[0], rough=.7, emit=m.ramp(g, [(.35, '#ff7a08'), (.65, '#ffd040')]).outputs[0], glow=.75, normal=m.bump(g, .5, .05))
        if kind == 'moon': cr = m.ramp(m.vor(3.4), [(0, .55), (.16, .8), (.22, 1.15), (.3, 1.)]).outputs[0]; m.bsdf(col=m.mul(m.ramp(n, [(.35, '#8a8478'), (.65, '#ece4cc')]).outputs[0], cr), rough=.9, emit='#e8dcb8', glow=.12, normal=m.bump(m.math('ADD', n, cr), .6, .06))
        if kind == 'sea': m.bsdf(col='#e878b0' if not night else '#8a68e0', rough=.08, trans=.3, sss=.7, sscale=.25, coat=1., crough=.02, emit='#ff8ac8' if not night else '#8a78ff', glow=.12 if not night else .35, normal=m.bump(n, .1, .05))
        if kind == 'snow': m.bsdf(col=(.86, .91, .97) if not night else (.62, .74, .92), rough=.5, sss=.6, sscale=.15, rad=(.5, .8, 1), coat=.3, normal=m.bump(m.noise(8, 8, .7), .5, .04))
        if kind == 'space': b = m.noise(1., 8, .6, m.n('Mapping', {0: m.co(), 'Scale': (.7, .7, 5.), 'Rotation': (0, .3, 0)}).outputs[0]); m.bsdf(col=m.ramp(b, [(.3, '#a8501c'), (.5, '#e8a050'), (.7, '#f8dca0')] if not night else [(.3, '#1f6a7a'), (.5, '#5ab8b0'), (.7, '#c8f0e0')]).outputs[0], rough=.6, sss=.1)
        if kind == 'candy': g = m.n('SeparateXYZ', {0: m.co()}); st = m.math('SINE', m.math('ADD', m.math('MULTIPLY', g.outputs[0], 11.), m.math('MULTIPLY', g.outputs[2], 5.))); m.bsdf(col=m.ramp(st, [(.35, '#d8204a' if not night else '#7a4ae0'), (.6, '#fbeef0')]).outputs[0], rough=.06, coat=1., crough=.02, sss=.3, sscale=.05)
        return m
    parts = []
    if kind == 'sun': parts.append(lambda f: [flame((math.cos(a)*.0, .15, 0), .01, .01, 1)({}) for a in ()])
    if kind == 'sea': parts.append(lambda f: [tube([(x, y, -.4), (x*1.05+.05*math.sin(i), y, -.75), (x*.9-.06*math.sin(i*2), y, -1.05), (x+.05, y, -1.35-.12*math.sin(i*3))], [.06, .05, .035, .01], plain('#f8b0d8' if not night else '#a898f0', .15, sss=.6, sscale=.1, coat=1., alpha=.8), 10) for i, (x, y) in enumerate((math.sin(q)*.42, math.cos(q)*.3) for q in np.linspace(0, math.tau, 13)[:-1])])
    if kind == 'snow': parts.append(lambda f: [(tube([(0, .1, 0), tuple(d*1.05)], [.05, .035], ice('#c4e8f8'), 6), [tube([tuple(d*q), tuple(d*(q+.2)+e*s*.2)], [.03, .015], ice('#c4e8f8'), 6) for q in (.68, .84) for s in (-1, 1)]) for d, e in ((Vector((math.cos(a), .1, math.sin(a))), Vector((-math.sin(a), 0, math.cos(a)))) for a in np.arange(6)*math.pi/3+.52)])
    if kind == 'space':
        def ring(f): rg = Mat('rg'); g = rg.n('VectorMath', {0: rg.co()}, operation='LENGTH').outputs[1]; b = rg.noise(1., 5, .7, rg.n('CombineXYZ', {0: rg.math('MULTIPLY', g, 9.)}).outputs[0]); rg.bsdf(col=rg.ramp(b, [(.3, '#a88a58'), (.7, '#f4e4bc')]).outputs[0], rough=.6, alpha=rg.ramp(b, [(.35, .4), (.55, .95)]).outputs[0]); n = 160; V = [(math.cos(a)*r, math.sin(a)*r, 0) for r in (.76, 1.18) for a in np.linspace(0, math.tau, n, endpoint=False)]; o = mesh(V, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], rg); o.rotation_euler = (math.radians(17), math.radians(16), 0)
        parts.append(ring)
    if kind == 'candy': parts.append(lambda f: [leafmesh((s*.52, 0, 0), (s, .1*q, q*.42), .62, .15, Mat_wrap(night), .1, (0, -1, 0), .5) for s in (-1, 1) for q in (-1.3, -.65, 0, .65, 1.3)])
    k = .1 if kind == 'space' else 0
    return Critter([ell((0, 0, 0), .6 if kind != 'sea' else (.62, .56, .56), '#888888'), *([both(cap((.0, 0, 0), (.0, 0, .0), .1, .1))] if 0 else [])], 'skin', 0, 0, [(-.2, .1+k, .125), (.2, .1+k, .125)], [dict(z=-.12+k*1.3, w=.2, h=.15)], parts, '#3a2010', {'sun': '#e89018', 'moon': '#a8a088', 'sea': '#d868a0' if not night else '#7858d0', 'snow': '#c0d4e8', 'space': '#c87838' if not night else '#4a9a98', 'candy': '#d84a68' if not night else '#8a60d8'}[kind], mat=mat, res=110)
def Mat_wrap(n): m = Mat('wr'); m.bsdf(col='#ffe08a' if not n else '#f0c0f0', rough=.12, alpha=.62, coat=1., crough=.03, sheen=.3); return m
for k in ('sun', 'moon', 'sea', 'snow', 'space', 'candy'):
    for n in ((0,) if k in ('sun', 'moon') else (0, 1)): S(f's_{k}{n}', lambda f, k=k, n=n: fr(k, n).build(f), (-1.3, 1.3, -1.6 if k == 'sea' else -1.15, 1.15), 170, 100, [dict(), dict(m=1.), dict(shut=1)], spp=36, hdr='studio.exr')
JOBS = {k: v for k, v in JOBS.items()}
# ---------- Dino fling's things, in metres x 100 ----------
def slingf(back):
    def go():
        b = bark('#7a5230'); r = lambda *p: path(list(p[0]), list(p[1]), k=.03)
        P = r([(.0, 0, 1.25), (.3, 0, 1.65), (.5, 0, 2.1), (.53, 0, 2.8)], [.17, .15, .135, .12]) if back else r([(0, 0, -.1), (.02, 0, .6), (0, 0, 1.3)], [.23, .19, .18])+r([(0, 0, 1.2), (-.3, 0, 1.65), (-.5, 0, 2.1), (-.52, 0, 2.8)], [.17, .15, .135, .12]); sm(P, b, 170, nz(11, .008)); x = .53 if back else -.52; tube([(x, 0, 2.55), (x, 0, 2.68)], [.15, .15], plain('#a8281c', .8, .5, 40), 24)
    return go
S('x_slingb', slingf(1), (-.9, .9, -.2, 3.1), 110, 100); S('x_slingf', slingf(0), (-.9, .9, -.2, 3.1), 110, 100)
S('x_boulder', lambda: sm([ell((0, 0, 0), .985)], rock('#8a8078', .9), 130, nz(4, .012)), (-1.05, 1.05, -1.05, 1.05), 110, 100)
def jel(): m = Mat('je'); m.bsdf(col='#f03a9a', rough=.06, trans=.55, sss=.5, sscale=.4, coat=1., crough=.02, ior=1.35, normal=m.bump(m.noise(1.5, 3), .15, .06)); bx((0, 0, 0), (1., .5, 1.), m, .28)
S('x_jelly', jel, (-1.05, 1.05, -1.05, 1.05), 110, 100, hdr='studio.exr')
def popbox():
    m = Mat('px'); g = m.n('SeparateXYZ', {0: m.co()}).outputs[0]; m.bsdf(col=m.ramp(m.math('FRACT', m.math('MULTIPLY', m.math('ADD', g, 1.), 2.5)), [(0, '#c81c20'), (.5, '#f2ece0')], 'CONSTANT').outputs[0], rough=.55, normal=m.bump(m.noise(20), .1, .01)); bx((0, 0, -.12), (.96, .4, .86), m, .05); r = R_(2); c = plain('#f4ead0', .7, .5, 9, sss=.5, sscale=.1)
    for i in range(24): x = -.86+1.72*r.random(); z = .74+r.random()*.2; sm([ell((x+r.normal()*.06, -.15+r.normal()*.12, z+r.normal()*.05), r.uniform(.08, .13), k=.02) for _ in range(6)], c, 34)
S('x_pop', popbox, (-1.05, 1.05, -1.05, 1.15), 110, 100)
S('x_mush', lambda: toad('#d02a24', 1.0), (-.42, .42, -.02, 1.02), 300, 100, tilt=6)
S('x_balloon', lambda: (sm([ell((0, 0, 0), (.62, .62, .74), k=.05), cap((0, 0, -.5), (0, 0, -.76), .22, .05, k=.2)], shiny('#d8202f', .08, sss=.3, sscale=.1), 90), tube([(0, 0, -.76), (0, 0, -.84)], [.03, .09], shiny('#a81824', .2), 16), tube([(0, 0, -.84), (.02, 0, -1.2), (0, 0, -1.6)], [.012]*3, plain('#f0f0f0', .6), 6)), (-.75, .75, -1.65, .85), 130, 100, hdr='studio.exr')

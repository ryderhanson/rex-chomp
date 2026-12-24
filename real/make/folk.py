"""Splash's animals, Dino fling's dinos and grumps, Rex and all the food."""
from critter import *
from choir import N_, feet, frog as choir_frog, COL, bx
from pals import natural
JOBS = {}
class Free:  # a thing made only of parts
    def __init__(s, fn): s.fn = fn
    def build(s, f): s.fn(f)
# ---------- Splash ----------
def duck(f):
    j = f.get('m', 0); a = N_('#f5c92c', .95); P = [ell((0, .05, .1), (.42, .6, .36), a), cap((0, .45, .2), (0, .74, .42), .2, .05, a, k=.1), ell((0, -.4, .5), (.3, .32, .3), a, k=.12)]
    def x(f):
        k = shiny('#e07a18', .35); o = j*.12; tube([(0, -.62, .47), (0, -.82, .46+o*.5), (0, -.97, .47+o*1.1)], [.12, .11, .06], k, 24); tube([(0, -.62, .4), (0, -.78, .38-o*.6), (0, -.92, .37-o*1.2)], [.1, .09, .04], shiny('#b85a14', .4), 20)
        for s in (-1, 1): [leafmesh((s*.36, -.1, .2), (s*(.15+j*.9), 1-j*.4, -.25+i*.16+j*.7), .5-i*.04, .1, leafmat('#e0ae22', .7), .05, (s, 0, .2)) for i in range(5)]
    return Critter(P, 'feather', .05, 56000, [(-.2, .58, .09, 0, -.57), (.2, .58, .09, 0, -.57)], [], [x], '#2a1408', '#b88a18', pupil=.8)
def sfrog(f): return choir_frog(COL['frog'][0], f)
def hippo(f):
    a, b = N_('#8a7f96'), N_('#c89aa0'); m = f.get('m', 0); P = [ell((0, .25, .1), (.55, .75, .45), a), ell((0, -.35, .42), (.42, .42, .36), a, k=.15), ell((0, -.78, .32+m*.08), (.4, .3, .24), a*.8+b*.25, k=.1), both(ell((.24, -.95, .42+m*.08), (.13, .11, .1), a*.7+b*.3, k=.08)), both(ell((.3, -.18, .8), (.1, .05, .11), b, k=.04)), both(ell((.2, -.42, .7), (.13, .14, .1), a, k=.08))]
    if m: P += [ell((0, -.7, -.06), (.36, .32, .13), a*.7+b*.4, k=.05)]
    P += [dict(ell((s*.22, -1.06, .5+m*.08), (.04, .07, .035), '#2a1418', k=.02), mode='cut') for s in (-1, 1)]
    x = [lambda f: [spike((s*.2, -.88, .02), (s*.2, -.93, .24), .05, tooth()) for s in (-1, 1)]] if m else []
    return Critter(P, 'skin', 0, 0, [(-.24, .72, .085, 0, -.5), (.24, .72, .085, 0, -.5)], [dict(y=-1.02, z=.17, w=.32, h=.13, deep=.4)] if m else [dict(z=.22, w=.32, h=.1, smile=.2)], x, '#4a2810', tuple(a*.7), coat=.8, res=170)
def turtle(f):
    a = N_('#7aa84a'); m = f.get('m', 0); P = [ell((0, .1, .12), (.6, .68, .4), '#2a2412', k=.02), ell((0, .1, .02), (.66, .74, .12), '#b89a58', k=.03), ell((0, .08, -.06), (.55, .62, .16), '#e0cc88', k=.03), cap((0, -.5, .06), (0, -.82, .26+m*.08), .15, .14, a, k=.06), ell((0, -.92, .32+m*.08), (.2, .25, .19), a, k=.06)]
    for s in (-1, 1): P += path([(s*.5, -.35, 0), (s*.8, -.5, .02+m*.25), (s*1.12, -.25, -.06+m*.5)], [.13, .12, .04], a, k=.04)+path([(s*.45, .6, 0), (s*.68, .85, -.04)], [.11, .06], a, k=.04)
    def mat():
        q = Mat('ts'); col = q.n('Attribute', attribute_name='Col').outputs['Color']; g = q.co(); e = q.vor(3.6, 'DISTANCE_TO_EDGE', g, rnd=.75); cc = q.vor(3.6, 'F1', g, rnd=.75); top = q.ramp(q.n('SeparateXYZ', {0: g}).outputs[2], [(.10, 0.), (.14, 1.)]).outputs[0]; sh = q.mul(q.ramp(cc, [(0, '#c08a30'), (.18, '#7a5218'), (.35, '#2f240c')]).outputs[0], q.ramp(e, [(0, .15), (.05, 1.)]).outputs[0]); isb = q.ramp(col, [(.05, 1.), (.09, 0.)]).outputs[0]
        q.bsdf(col=q.mul(q.mul(col, q.ramp(q.vor(16, 'DISTANCE_TO_EDGE'), [(0, .5), (.12, 1.1)]).outputs[0]), sh, q.math('MULTIPLY', isb, 1.), 'MIX'), rough=.3, coat=.9, crough=.08, normal=q.bump(q.ramp(e, [(0, 0.), (.08, 1.)]).outputs[0], .5, .03)); return q
    return Critter(P, 'skin', 0, 0, [(-.15, .4+m*.08, .065, 0, -1.02), (.15, .4+m*.08, .065, 0, -1.02)], [dict(z=.25+m*.08, w=.12, h=.09, smile=.3, y=-1.13 if m else None)], [], '#2a1a08', tuple(a*.7), mat=mat, res=180)
def penguin(f):
    m = f.get('m', 0); a, w = lin('#20283c'), lin('#e8eaf0')*.9; P = [ell((0, .02, .3), (.4, .36, .52), a), ell((0, -.02, .72), (.31, .3, .28), a, k=.12), ell((0, -.16, .28), (.31, .24, .42), w, k=.05), both(ell((.12, -.24, .72), (.13, .1, .15), w, k=.05))]
    for s in (-1, 1): P.append(cap((s*.36, 0, .5), (s*(.52+m*.3), -.02, .12+m*.75), .1, .05, a, k=.05))
    def x(f):
        k = shiny('#e0902c', .35); tube([(0, -.26, .68), (0, -.38, .67+m*.02), (0, -.46, .62+m*.02)], [.07, .045, .008], k, 16); m and tube([(0, -.26, .62), (0, -.36, .55), (0, -.41, .52)], [.055, .035, .008], shiny('#b86a1c', .4), 14)
        r = Mat('ring'); g = r.n('SeparateXYZ', {0: r.co()}); an = r.math('FRACT', r.math('MULTIPLY', r.math('ARCTAN2', g.outputs[1], g.outputs[0]), 4/math.pi)); r.bsdf(col=r.ramp(an, [(.48, '#d8202c'), (.52, '#f4f2ee')]).outputs[0], rough=.2, coat=1., crough=.05, normal=r.bump(r.noise(4), .15, .03)); Q = [(.5*math.cos(t), .46*math.sin(t), .02) for t in np.linspace(0, math.tau, 40)]; tube(Q, [.17]*40, r, 24)
    return Critter(P, 'feather', .035, 56000, [(-.12, .76, .06, .2), (.12, .76, .06, .2)], [], [x], '#3a1c0c', '#20242c', pupil=.75)
def whale(f):
    a = lin('#34506c')*1.1; w = lin('#d4dce0')*.8; P = [ell((0, -.6, 0), (.88, 1.35, .86), a), ell((0, -.75, -.22), (.8, 1.2, .66), w, k=.12), cap((0, .3, .05), (0, 2.0, .35), .66, .16, a, k=.3)]
    for s in (-1, 1): P += path([(s*.05, 2.0, .36), (s*.45, 2.25, .5), (s*.82, 2.3, .7)], [.15, .12, .04], a, k=.08)+path([(s*.7, -.5, -.35), (s*1.05, -.2, -.75), (s*1.15, .15, -1.05)], [.18, .15, .05], a, k=.08)
    P.append(cap((0, .9, .55), (0, 1.15, .78), .12, .03, a, k=.08))
    def mat():
        q = Mat('wh'); col = q.n('Attribute', attribute_name='Col').outputs['Color']; g = q.n('SeparateXYZ', {0: q.co()}); gr = q.math('SINE', q.math('MULTIPLY', g.outputs[0], 34.)); low = q.math('MULTIPLY', q.ramp(q.math('ADD', g.outputs[2], .75), [(.42, 1.), (.62, 0.)]).outputs[0], q.ramp(q.math('MULTIPLY', q.math('ADD', g.outputs[1], 2.), .33), [(.5, 1.), (.7, 0.)]).outputs[0]); sp = q.ramp(q.vor(11), [(.10, 1.6), (.14, 1.)]).outputs[0]
        q.bsdf(col=q.mul(q.mul(col, q.ramp(q.noise(3, 8, .7), [(.3, .7), (.7, 1.3)]).outputs[0]), sp), rough=.25, coat=.9, crough=.1, normal=q.bump(q.math('ADD', q.math('MULTIPLY', q.math('MULTIPLY', gr, low), .5), q.math('MULTIPLY', q.noise(18), .3)), .6, .05)); return q
    return Critter(P, 'skin', 0, 0, [(-.8, .05, .11, 0, -1.02), (.8, .05, .11, 0, -1.02)], [dict(z=-.14, w=.62, h=.1, smile=.35, line=.022)], [], '#2a3a4a', tuple(a*.7), mat=mat, res=190)
def bball(f):
    m = Mat('bb'); g = m.n('SeparateXYZ', {0: m.co()}); an = m.math('FRACT', m.math('MULTIPLY', m.math('ARCTAN2', g.outputs[2], g.outputs[0]), 1/math.tau)); c = m.ramp(an, [(0, '#e02838'), (1/6, '#f4f2ee'), (2/6, '#f8c418'), (3/6, '#f4f2ee'), (4/6, '#1f94d8'), (5/6, '#f4f2ee')], 'CONSTANT').outputs[0]; m.bsdf(col=c, rough=.15, coat=1., crough=.03, normal=m.bump(m.noise(5, 3), .12, .02)); ball((0, 0, 0), .34, m, seg=64); ball((0, -.335, 0), (.06, .02, .06), shiny('#f8f8f8', .2))
def fishy(c):
    def go(f):
        a = lin(c)*.85; P = [ell((0, 0, 0), (.3, .11, .19), a), ell((.03, -.02, -.07), (.24, .09, .11), a*.4+.45, k=.08)]
        def x(f): m = membrane(tuple(a), .75); [leafmesh((-.24, 0, 0), (-1, 0, s*q), .26, .06, m, 0, (0, -1, 0), .05) for s in (-1, 1) for q in (.25, .75)]; [leafmesh((.08-i*.07, 0, .14), (-.5, 0, 1), .16-i*.02, .045, m, 0, (0, -1, 0)) for i in range(4)]; leafmesh((.05, -.1, -.03), (-1, -.4, -.4), .14, .04, m, 0, (0, -1, 0))
        Critter(P, 'scale', 0, 0, [], [], [x], res=110, coat=1.5, sscale=1.3).build(f); eyeball((.17, -.075, .05), .045, '#d8a020', (.2, -1, 0), pupil=.55)
    return go
for n, fn, t in (('duck', duck, -58), ('frog', sfrog, -18), ('hippo', hippo, -52), ('turtle', turtle, -52), ('penguin', penguin, -22)):
    u = 72 if n == 'frog' else 70 if n in ('hippo', 'turtle') else 88
    JOBS['splash_'+n] = lambda n=n, fn=fn, t=t, u=u: shoot('splash_'+n, lambda f: fn(f).build(f), [dict(), dict(m=1.)], (-1.35, 1.35, -.6, 1.45), 190, t, 6, 30, unit=u)
JOBS['splash_whale'] = lambda: shoot('splash_whale', lambda f: whale(f).build(f), [dict()], (-2.7, 2.4, -1.4, 1.5), 200, -68, 4, 40, unit=98)
JOBS['splash_ball'] = lambda: shoot('splash_ball', bball, [dict()], (-.4, .4, -.4, .4), 280, 0, 0, 40)
for i, c in enumerate(('#ffc21c', '#f0607e', '#ff8a30', '#9cd860')): JOBS[f'splash_fish{i}'] = lambda i=i, c=c: shoot(f'splash_fish{i}', fishy(c), [dict()], (-.6, .45, -.35, .4), 250, 0, 0, 40)

# ---------- Dino fling ----------
DN = dict(R=('#5fa83a', '#3a6a24'), D=('#e8862a', '#a8481a'), T=('#3a98cc', '#1f5a8a'), B=('#d8709c', '#8a3a64'))
def dino(k):
    a, dk = N_(DN[k][0], .92), N_(DN[k][1])
    def go(f):
        P = [ell((0, 0, 0), (.47, .46, .47), a), ell((0, -.16, -.2), (.33, .34, .26), '#e0cfa0', k=.08), ell((0, -.36, .02), (.27, .2, .17), a, k=.1), *path([(0, .35, -.15), (0, .7, -.12), (0, .95, .1)], [.24, .15, .03], a, k=.1), both(cap((.24, 0, -.35), (.25, -.08, -.5), .13, .11, dk, k=.05)), both(cap((.36, -.22, -.1), (.36, -.44, -.14), .06, .045, a*.8, k=.04)), both(ell((.2, -.3, .22), (.15, .15, .13), a, k=.05))]
        if k == 'B': P += [ell((0, .12, .34), (.55, .09, .42), a*.9, rot=(-14, 0, 0), k=.06)]
        def x(f):
            pm = Mat('pl'); z = pm.n('SeparateXYZ', {0: pm.co('Generated')}).outputs[2]; pm.bsdf(col=pm.ramp(z, [(0, tuple(dk)), (1, tuple(dk*.4+lin('#e0b060')*.4))]).outputs[0], rough=.5, normal=pm.bump(pm.noise(14), .5, .03))
            if k in ('R', 'T'):
                for i in range(6): q = 1.75-i*.42; o = (0, math.cos(q)*-.44, math.sin(q)*.45); L = .26 if k == 'R' else .34; leafmesh(o, (0, -math.cos(q), math.sin(q)), L*(1-abs(i-2)*.1), .1 if k == 'R' else .16, pm, 0, (1, 0, 0), .02).modifiers['s'].thickness = .05
            if k == 'D': [leafmesh((0, .02+i*.08, .42-i*.05), (0, 1, .75-i*.32), .62-i*.07, .1, pm, .15, (0, -.3, 1), .1).modifiers['s'].thickness for i in range(4)]
            if k == 'B':
                [horn((s*.2, -.2, .36), (s*.26, -.52, .72), .07)(f) for s in (-1, 1)]; horn((0, -.5, .1), (0, -.68, .3), .06, bend=0)(f)
                [spike((math.cos(q)*.52, .17, .36+math.sin(q)*.4), (math.cos(q)*.66, .2, .38+math.sin(q)*.53), .06, tooth()) for q in np.linspace(.0, math.pi, 9)]
        return Critter(P, 'scale', 0, 0, [(-.19, .2, .135), (.19, .2, .135)], [dict(z=-.04, w=.21, h=.17, smile=.4, teeth=[(t, 1, .06) for t in (-.6, -.2, .2, .6)] if k in 'RD' else None)], [x], '#c88a18', tuple(a*.6), res=165, slit=k in 'RD', cover=.1, sscale=1.1).build(f)
    return go
for k in DN: JOBS['fling_'+k] = lambda k=k: shoot('fling_'+k, dino(k), [dict(), dict(m=1.)], (-1.1, .85, -.72, 1.0), 230, -38, 6, 32)
GC = ['#a060d8', '#2aa890', '#f0707c', '#84cc44', '#f58230', '#46b4dc', '#f5a52c', '#5a6ae0']
def grump(c, king):
    a = N_(c, .92)
    def go(f):
        P = [ell((0, 0, 0), (.44, .42, .44), a), both(ell((.2, -.12, -.42), (.13, .18, .07), a*.6, k=.04, fur=.4))]; mood = f.get('mood'); h = []
        if not king: h = [horn((s*.2, -.05, .38), (s*.36, -.08, .66), .08, '#e8d8b0', .03) for s in (-1, 1)]
        def x(f):
            if king:
                g = metal((1., .72, .22), .14); n = 72; V = []; 
                for j, (r, z) in enumerate(((.33, .34), (.35, .46), (.40, .62))):
                    for i in range(n): q = i/n*math.tau; V.append((r*math.cos(q), r*math.sin(q), z+(0 if j < 2 else .15*abs(((i/n*8) % 1)*2-1))))
                o = mesh(V, np.array([(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(2) for i in range(n)]), g); o.modifiers.new('s', 'SOLIDIFY').thickness = .035; [ball((.355*math.cos(q), .355*math.sin(q), .44), .04, shiny(cc, .05, trans=.3)) for q, cc in zip(np.linspace(0, math.tau, 9)[:-1]+.39, ['#d81830', '#1f5ad8']*4)]; [ball((.41*math.cos(q), .41*math.sin(q), .79), .035, g) for q in np.linspace(0, math.tau, 9)[:-1]]
            if not mood:
                for s in (-1, 1): V, F = sculpt([cap((s*.05, -.48, .14), (s*.31, -.42, .30), .05, .035)], 40); hair(V, F, np.full(len(V), .055), np.tile(a*.22, (len(V), 1)), 4000, droop=.6)
        m = 1. if mood == 'happy' else .55 if mood else 0
        return Critter(P, 'fur', .13, 46000, [(-.16, .05, .13 if mood != 'scared' else .15), (.16, .05, .13 if mood != 'scared' else .15)], [dict(z=-.17, w=.17 if mood != 'scared' else .09, h=.16, smile=-.6 if not mood else .4, line=.016, teeth=[(-.6, 0, .09), (.6, 0, .09)] if mood == 'happy' else None)], h+[x], '#d8a818', tuple(a*.45), dict(wild=.4, clump=.6), res=130, cover=.34 if not mood else .02, pupil=.5).build(dict(f, m=m, shut=mood == 'happy'))
    return go
for i, c in enumerate(GC):
    for K in ('', 'king'): JOBS[f'fling_grump{K}{i}'] = lambda i=i, c=c, K=K: shoot(f'fling_grump{K}{i}', grump(c, K), [dict(), dict(mood='scared'), dict(mood='happy')], (-.8, .8, -.65, 1.0), 260 if K else 200, -14, 6, 24)

# ---------- Rex: side view, jaw hinge at (0, 0), nose to the right ----------
RX = [('#6f8a3a', '#38481e', '#d8c48a'), ('#3f8a88', '#1c4650', '#dcc894'), ('#c87434', '#6a3018', '#e8cfa0'), ('#83609c', '#40285c', '#e0c4c8')]
def rexmat(dark):
    m = Mat('rex'); at = m.n('Attribute', attribute_name='Col').outputs['Color']; wet = m.n('Attribute', attribute_name='wet').outputs['Fac']; wp = m.n('VectorMath', {0: m.co(), 1: m.n('VectorMath', {0: m.n('TexNoise', {'Vector': m.co(), 'Scale': 3.}).outputs[1], 3: .18}, operation='SCALE').outputs[0]}, operation='ADD').outputs[0]
    e = m.vor(9, 'DISTANCE_TO_EDGE', wp); e2 = m.vor(24, 'DISTANCE_TO_EDGE'); h1 = m.ramp(e, [(0, 0.), (.12, .85), (.5, 1.)]).outputs[0]; h2 = m.ramp(e2, [(0, 0.), (.2, 1.)]).outputs[0]; n = m.noise(1.6, 8, .65); st = m.ramp(m.noise(2.2, 3, .5, m.n('Mapping', {0: m.co(), 'Scale': (1.6, 1, .35), 'Rotation': (0, .5, 0)}).outputs[0]), [(.50, 1.), (.60, 0.)]).outputs[0]
    top = m.ramp(m.math('ADD', m.n('SeparateXYZ', {0: m.co()}).outputs[2], 0.), [(.25, 0.), (.8, 1.)]).outputs[0]
    c = m.mul(at, tuple(lin(dark)), m.math('MULTIPLY', m.math('MULTIPLY', m.math('SUBTRACT', 1., st), top), .85), 'MIX'); c = m.mul(c, m.ramp(n, [(.3, .65), (.7, 1.3)]).outputs[0]); c = m.mul(c, m.ramp(m.math('MULTIPLY', h1, h2), [(0, .32), (.5, 1.)]).outputs[0], .8)
    hh = m.math('ADD', m.math('MULTIPLY', h1, 1.), m.math('ADD', m.math('MULTIPLY', h2, .35), m.math('MULTIPLY', m.noise(4, 8, .7), 1.3))); m.bsdf(col=c, rough=.5, normal=m.bump(hh, .75, .045), coat=m.math('MAXIMUM', m.math('MULTIPLY', wet, .9), .12), crough=.2, spec=.45); return m
def rteeth(xs, z, up, L, y=-.52):
    for i, x in enumerate(xs):
        ln = L[i % len(L)]; yy = y*(1-.35*max(0, (x-2.6)/1.2)**2)
        for s in (1, -.9): spike((x, yy*s, z(x)+(.06 if up else -.06)), (x-.07, yy*s*.98, z(x)-ln*(1 if up else -1)), .085+ln*.05, tooth(), .0, 14)
def rexhead(i, part):
    a, dk, be = [natural(c, .95) for c in RX[i]]
    def go(f):
        if part == 'up':
            P = [ell((-.55, 0, 1.0), (1.15, .95, 1.0), a), ell((.6, 0, 1.15), (1.0, .78, .72), a, k=.3), ell((1.9, 0, .85), (1.25, .62, .62), a, k=.35), ell((3.05, 0, .72), (.72, .52, .60), a, k=.3), ell((-1.1, 0, .2), (.75, .75, .8), a, k=.3), both(ell((-.15, .62, .45), (.75, .28, .5), a, k=.2)), both(cap((.0, .6, 1.72), (1.05, .5, 1.62), .17, .1, a*.85, k=.12)), both(cap((1.2, .3, 1.45), (3.0, .22, 1.22), .12, .1, a*.8, k=.14)), both(ell((3.42, .28, 1.05), (.18, .16, .15), a, k=.08)),
                 cap((.6, .52, .12), (3.3, .34, .16), .13, .12, a*.9+be*.1, k=.1), cap((.6, -.52, .12), (3.3, -.34, .16), .13, .12, a*.9+be*.1, k=.1)]
            P += [dict(cap((.45, 0, -.32), (3.5, 0, -.28), .33, .36, '#5a1820', k=.05), mode='cut', lip=.0), dict(ell((3.55, s*.36, 1.08), (.10, .12, .06), '#1a0c0c', k=.03), mode='cut') if 0 else dict(ell((3.52, -.36, 1.10), (.11, .12, .06), '#1a0c0c', k=.03), mode='cut', lip=.01), dict(ell((1.55, -.72, 1.02), (.42, .14, .2), a*.7, k=.12), mode='cut', lip=-.05), dict(ell((-.75, -1.0, .95), (.09, .2, .15), '#201010', k=.05), mode='cut')]
            P += [ell((.42, -.62, 1.42), (.36, .24, .30), a, k=.12)]
            V, F = sculpt(P, 230); d, c, _, w = field(P, V, True); mesh(V, F, rexmat(RX[i][1]), col=c, extra={'wet': w}); rteeth(np.arange(1.0, 3.65, .29), lambda x: .10, True, [.36, .5, .42, .56, .38], -.44)
            e = (.46, -.78, 1.42); lm = rexmat(RX[i][1]); eyeball(e, .22, '#e89a10', (.32, -1, 0), slit=True, irisr=.98, sclera='#c8a060'); lid(e, .22, tuple(a*.7), lm, 1. if f.get('shut') else .2, (.32, -1, 0), 8, .16)
        if part == 'jaw':
            P = [ell((-.45, 0, -.42), (.6, .72, .5), a), cap((-.2, 0, -.55), (3.0, 0, -.62), .5, .36, a, k=.2), ell((3.05, 0, -.6), (.42, .44, .34), a, k=.15), cap((.0, 0, -.85), (2.7, 0, -.86), .28, .2, be, k=.2), both(cap((.4, .5, -.28), (3.1, .36, -.30), .12, .11, a*.9, k=.08)), dict(cap((.5, 0, -.06), (3.2, 0, -.10), .30, .26, '#5a1820', k=.05), mode='cut')]
            V, F = sculpt(P, 210); d, c, _, w = field(P, V, True); mesh(V, F, rexmat(RX[i][1]), col=c, extra={'wet': w}); rteeth(np.arange(1.25, 3.5, .30), lambda x: -.24, False, [.3, .38, .32, .42], -.43)
            tp = [cap((.3, 0, -.2), (1.6, 0, -.02), .24, .26, '#b04a58'), cap((1.6, 0, -.02), (2.7, 0, -.06), .26, .17, '#c0566a', k=.05)]; V, F = sculpt(tp, 110); mesh(V, F, skin('skin', .6, 1.), col=field(tp, V, True)[1], extra={'wet': np.ones(len(V))})
        if part == 'arm':
            P = [*path([(-.3, 0, .05), (.25, 0, .02), (.62, 0, -.08)], [.26, .17, .12], a, k=.08), *path([(.6, 0, -.06), (.85, 0, .02)], [.08, .06], a, k=.04), *path([(.6, 0, -.1), (.84, 0, -.16)], [.08, .06], a, k=.04)]; V, F = sculpt(P, 120); d, c, _, w = field(P, V, True); mesh(V, F, rexmat(RX[i][1]), col=c, extra={'wet': w}); [spike((.86, 0, z), (1.08, 0, z-.09), .05, tooth(), .02) for z in (.02, -.16)]
        if part == 'neck': # a straight piece, bent into shape by the game; back on top, belly below
            P = [cap((-6, 0, 0), (6, 0, 0), 1., 1., a), dict(ell((0, -.3, -1.0), (9, 1.2, .62), be, k=.35), mode='paint')]; u, v = np.meshgrid(np.linspace(-4.2, 4.2, 240), np.linspace(0, math.tau, 97)); V = np.stack([u, np.cos(v), np.sin(v)], -1).reshape(-1, 3); F = np.array([(j*240+i, j*240+i+1, (j+1)*240+i+1, (j+1)*240+i) for j in range(96) for i in range(239)]); d, c, _, w = field(P, V, True); mesh(V, F, rexmat(RX[i][1]), col=c, extra={'wet': w*0})
            pm = plain(tuple(dk*.8), .6, .5, 12); [spike((x, -.1, .95), (x-.18, -.1, 1.17), .13, pm, 0, 10) for x in np.arange(-4.1, 4.2, .32)]
    return go
for i in range(4):
    for p, b, fr in (('up', (-2., 4.1, -.75, 2.3), [dict(), dict(shut=1)]), ('jaw', (-1.3, 3.8, -1.4, .55), [dict()]), ('arm', (-.6, 1.2, -.45, .45), [dict()]), ('neck', (-3., 3., -1.05, 1.2), [dict()])):
        JOBS[f'rex_{p}{i}'] = lambda i=i, p=p, b=b, fr=fr: shoot(f'rex_{p}{i}', rexhead(i, p), fr, b, 170, 0, 0, 40, keydir=(-.25, -.9, 1.1))
# the crown the winner wears
JOBS['rex_crown'] = lambda: shoot('rex_crown', lambda f: crown(), [dict()], (-1., 1., -.3, 1.4), 170, 0, 8, 40)
def crown(R=.7, H=.75):
    g = metal((1., .72, .22), .14); n = 100; V = []
    for j, (r, z) in enumerate(((R, 0), (R*1.03, H*.3), (R*1.12, H*.75))):
        for i in range(n): q = i/n*math.tau; V.append((r*math.cos(q), r*math.sin(q), z+(0 if j < 2 else H*.5*abs(((i/n*10) % 1)*2-1))))
    o = mesh(V, np.array([(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(2) for i in range(n)]), g); o.modifiers.new('s', 'SOLIDIFY').thickness = .05*R
    for i in range(10): q = (i+.25)*math.tau/10; ball((R*1.03*math.cos(q), R*1.03*math.sin(q), H*.18), .085*R, shiny('#d81830' if i % 2 else '#1f5ad8', .05), seg=24); q = i*math.tau/10; ball((R*1.12*math.cos(q), R*1.12*math.sin(q), H*1.27), .07*R, g, seg=20)

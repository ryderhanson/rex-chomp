"""Runaway lunch: the giant cake (whole, then with more and more bites out of it) and the little shoe the food runs in."""
from bits import *
JOBS = {}
def turned(prof, mat, n=96): # a shape turned around the middle, from (radius, height) points
    V = [(r*math.cos(a), r*math.sin(a), z) for r, z in prof for a in np.linspace(0, math.tau, n, endpoint=False)]; k = len(prof)
    return mesh(V, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]+[tuple(range(n))[::-1], tuple(range((k-1)*n, k*n))], mat)
def tier(R, z, h, mat, e=.07): return turned([(R-.02, z)]+[(R, z+h*t) for t in (.02, .3, .6, .85)]+[(R-e+e*math.cos(a), z+h-e+e*math.sin(a)+.0) for a in np.linspace(.1, math.pi/2, 7)]+[(R*.5, z+h), (.02, z+h)], mat)
BITES = [[], [((-1., -.35, .3), .42), ((1.02, -.3, .42), .4), ((.42, -.55, 1.08), .3)], # (middle, radius) of each bite
         [((-.95, -.3, .3), .52), ((-.62, -.62, .55), .42), ((1., -.25, .42), .55), ((.62, -.8, .2), .36), ((.4, -.4, 1.1), .42), ((-.35, -.4, 1.2), .36), ((.1, 0, 1.3), .34)],
         [((-.95, -.2, .4), .74), ((-.5, -.6, .7), .52), ((1., -.1, .5), .72), ((.6, -.7, .3), .5), ((.3, -.2, 1.12), .62), ((-.35, -.1, 1.15), .58), ((0, .3, 1.2), .6), ((.05, -.95, .5), .34)]]
def cake(f):
    B = [(A(c), r) for c, r in BITES[f['b']]]; gone = lambda p, m=.0: any(np.linalg.norm(A(p)-c) < r+m for c, r in B)
    g = Mat('sp'); s = g.n('SeparateXYZ', {0: g.co('Object')}); n = g.noise(14, 8, .7); lay = g.ramp(g.math('FRACT', g.math('MULTIPLY', s.outputs[2], 4.2)), [(0, 0.), (.70, 0.), (.76, 1.), (.94, 1.), (1, 0.)]).outputs[0]
    g.bsdf(col=g.mul(g.ramp(n, [(.3, '#c98a34'), (.7, '#f2cf7c')]).outputs[0], tuple(lin('#d8344e')), lay, 'MIX'), rough=.8, sss=.2, sscale=.05, normal=g.bump(n, 1., .04))
    pink, cream = [plain(c, .35, .15, 5, coat=.4, sss=.4, sscale=.08) for c in ('#f08cb4', '#fbf1dc')]; tiers = [tier(1., 0, .72, pink), tier(.62, .7, .56, cream)]
    for i, (c, r) in enumerate(B): # the boolean gives the cut the cutter's material, so every bite shows sponge
        k = sm([ell(tuple(c), r, k=.02)]+[ell(tuple(c+A((math.cos(a)*r*.75, math.sin(a)*r*.75*(-1 if j % 2 else 1), math.sin(a*2)*r*.6))), r*.42, k=.02) for j, a in enumerate(np.linspace(0, math.tau, 7, endpoint=False))], g, 60); k.hide_render = True
        for t in tiers: m = t.modifiers.new('b', 'BOOLEAN'); m.object = k; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.material_mode = 'TRANSFER'
    red = shiny('#d4142a', .12, sss=.3, sscale=.05); r = np.random.default_rng(2)
    def ring(R, z, n, q, mat):
        for i in range(n):
            a = i/n*math.tau; p = (R*math.cos(a), R*math.sin(a), z)
            if not gone(p, .04): sm([ell((p[0], p[1], z), (q, q, q*.75), k=.03), ell((p[0], p[1], z+q*.6), (q*.55, q*.55, q*.7), k=.05)], mat, 26)
    ring(.93, .74, 26, .10, cream); ring(1.0, .06, 28, .10, cream); ring(.55, 1.28, 17, .09, pink); ring(.66, .76, 20, .075, pink)
    for i in range(7):
        a = i/7*math.tau+.2; p = (.32*math.cos(a), .32*math.sin(a), 1.36)
        if not gone(p, .05): sm([ell(p, (.11, .11, .1), k=.03), ell((p[0], p[1], p[2]+.1), (.05, .05, .08), k=.08)], red, 40, nz(40, .003))
    for i in range(90):
        a, z = r.uniform(math.pi, math.tau), r.uniform(.2, .62); p = A((1.005*math.cos(a), 1.005*math.sin(a), z)); d = A((-math.sin(a), math.cos(a), r.normal())); d = d/np.linalg.norm(d)*.035
        if not gone(p, .03): tube([tuple(p-d), tuple(p), tuple(p+d)], [.014]*3, shiny(['#fff6ea', '#ffd820', '#38a8e8', '#5ac040', '#a050d8'][i % 5], .3), 8)
    if not gone((0, 0, 1.4), .05): tube([(0, 0, 1.24), (0, 0, 1.8)], [.045, .045], shiny('#38a8e8', .3), 20); flame((0, 0, 1.78), .34, .10, 4)(f)
    turned([(1.24, -.05), (1.28, -.02), (1.24, 0), (.02, 0)], plain('#f4f2ee', .15, coat=1.))
def shoe():
    red, white = plain('#d42a22', .5, .25, 40, sss=.05), plain('#f2f0ea', .45, .1); cut = lambda z, s: dict(ell((0, 0, z), (4, 4, abs(s)), k=.01), mode='cut')
    sm([ell((.28, 0, .28), (.42, .27, .24), k=.05), ell((-.25, 0, .36), (.34, .25, .32), k=.15), cap((-.25, 0, .4), (-.24, 0, .72), .24, .25, k=.1), dict(ell((-.24, 0, .98), (.19, .19, .34), k=.02), mode='cut')], red, 110)
    sm([ell((.5, 0, .22), (.25, .27, .19), k=.05)], white, 70); sm([cap((-.3, 0, .1), (.42, 0, .1), .28, .29, k=.02), cut(-.1, .16), cut(.36, .19)], white, 110)
    [tube([(.02+i*.1, -.2, .5-i*.06), (.05+i*.1, 0, .59-i*.065), (.02+i*.1, .2, .5-i*.06)], [.028]*3, white, 8) for i in range(3)]
JOBS['lunch_cake'] = lambda: shoot('lunch_cake', cake, [dict(b=i) for i in range(4)], (-1.35, 1.35, -.62, 2.25), 210, 0, 20, 40)
JOBS['lunch_shoe'] = lambda: shoot('lunch_shoe', lambda f: shoe(), [dict()], (-.8, .9, -.2, 1.1), 70, 0, 10, 40, unit=22)

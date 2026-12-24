"""Eat and grow's 15 animals, seen from the side and facing +x, the same size and feet position as grow/animals.js.
Four frames each: standing, two steps, and mouth open."""
from critter import *
from pals import natural
JOBS = {}
def N(c, k=.9): return natural(c, k*.76) # toy colors toned down
def pr(*ps): # the same blob on the other side of the body (y)
    out = []
    for p in flat(ps):
        q = dict(p)
        for n in ('c', 'a', 'b'):
            if n in q: q[n] = q[n]*A([1, -1, 1])
        if q.get('R') is not None: M = np.diag([1., -1, 1]); q['R'] = M@q['R']@M
        out += [p, q]
    return out
def leg(x, y, z, r, r2, c, w, foot=None, bend=.05, toe=1.35, k=.08, fur=.6): # hip to ground; w = -1, 0 or 1, how far it swings
    a = w*.42; fx = x+math.sin(a)*z; up = .07*z if w > 0 else 0; fc = c if foot is None else foot
    return path([(x, y, z), ((x+fx)/2+bend, y, z*.5+up), (fx, y, r2+up)], [r, (r+r2)*.42, r2*.9], c, k=k, fur=fur)+[ell((fx+r2*.4, y, r2*.62+up), (r2*toe, r2*1.12, r2*.66), fc, k=.05, fur=fur*.5)]
def legs(f, back, front, c, **k): # back and front = (x, y, z, r, r2)
    w = f.get('w', 0); out = []
    for (x, y, z, r, r2), s in ((back, -1), (front, 1)): out += leg(x, -y, z, r, r2, c, w*s, **k)+leg(x, y, z, r, r2, c, -w*s, **k)
    return out
def jaw(f, x, z, L, r0, r1, c, rest=0., wide=.5, fur=.4): # lower jaw, swinging open around x, z
    a = rest+f.get('m', 0)*wide; e = (x+math.cos(a)*L, 0, z-math.sin(a)*L); return [cap((x, 0, z), e, r0, r1, c, k=.025, fur=fur)], a
def gape(f, x, z, L, w, a, top=0.): # the red inside of an open mouth, and a tongue
    if not f.get('m'): return
    b = (a+top)/2; q = plain('#7a1c26', .35, .2, 30, coat=.6); ball((x+math.cos(b)*L*.45, 0, z-math.sin(b)*L*.45), (L*.5, w*.8, L*math.sin(max(.05, a-top))*.36), q, rot=(0, math.degrees(b), 0)); d = a*.8
    tube([(x+L*.1, 0, z-math.sin(d)*L*.1), (x+math.cos(d)*L*.5, 0, z-math.sin(d)*L*.5+w*.15), (x+math.cos(d)*L*.85, 0, z-math.sin(d)*L*.82+w*.2)], [w*.5, w*.55, w*.3], plain('#d9606a', .3, .25, 50, sss=.3, sscale=.05, coat=.7))
def fangs(pts, L, r, up=1): # pts = (x, y, z); up 1 = hanging from the top jaw
    for x, y, z in pts:
        for s in (-1, 1): spike((x, s*y, z+.02*up), (x+.01, s*y*1.02, z-L*up), r, tooth())
def stripes(c, n, wx, wz=.0, lo=.45, hi=.58, sc=26): # scaly skin with darker bands across the back
    def go():
        m = Mat('st'); at = m.n('Attribute', attribute_name='Col').outputs['Color']; g = m.n('SeparateXYZ', {0: m.co()}); s = m.math('SINE', m.math('ADD', m.math('MULTIPLY', g.outputs[0], n), m.math('MULTIPLY', m.noise(3), 3.))); b = m.math('MULTIPLY', m.ramp(s, [(lo, 0.), (hi, 1.)]).outputs[0], m.ramp(g.outputs[2], [(wx, 0.), (wz, 1.)]).outputs[0]); col = m.mul(at, tuple(lin(c)), m.math('MULTIPLY', b, .8), 'MIX')
        e = m.vor(sc, 'DISTANCE_TO_EDGE'); col = m.mul(m.mul(col, m.ramp(m.noise(8, 6), [(.3, .7), (.7, 1.2)]).outputs[0]), m.ramp(e, [(0, .45), (.12, 1.)]).outputs[0], .8); h = m.math('ADD', m.ramp(e, [(0, 0.), (.16, .8), (.5, 1.)]).outputs[0], m.math('MULTIPLY', m.noise(5, 6), 1.6)); m.bsdf(col=col, rough=.48, normal=m.bump(h, .55, .018), coat=.12, sss=.06, sscale=.05, rad=(1, .4, .25)); return m
    return go
def hide(sc=10, st=.9): # thick wrinkled skin
    def go():
        m = Mat('hd'); at = m.n('Attribute', attribute_name='Col').outputs['Color']; n = m.noise(sc, 10, .7); e = m.vor(sc*2.4, 'DISTANCE_TO_EDGE', m.n('Mapping', {0: m.co(), 'Scale': (1, 1, 2.2)}).outputs[0]); h = m.math('ADD', n, m.math('MULTIPLY', m.ramp(e, [(0, 0.), (.1, 1.)]).outputs[0], .35)); m.bsdf(col=m.mul(m.mul(at, m.ramp(n, [(.3, .6), (.7, 1.25)]).outputs[0]), m.ramp(e, [(0, .7), (.08, 1.)]).outputs[0]), rough=.65, normal=m.bump(h, st, .03), coat=.08); return m
    return go
eyeat = lambda x, z, r, s=.35: (x, z, r, s)
def claws(f, xs, y, r, c='#2a2018'): pass

def ant(f):
    c, d = N('#a83a1c', 1.), N('#7a2412', 1.); w = f.get('w', 0); m = f.get('m', 0)
    P = [ell((-.40, 0, .36), (.28, .2, .2), d, rot=(0, -10, 0), k=.02), ell((-.12, 0, .29), (.05, .05, .06), c, k=.03), ell((.02, 0, .31), (.15, .1, .12), c, k=.03), ell((.17, 0, .34), (.05, .045, .05), c, k=.04), ell((.36, 0, .40), (.21, .18, .19), c, k=.03)]
    def x(f):
        q = plain(tuple(d*.8), .25, .15, 40, coat=.7)
        for i, X in enumerate((-.06, .02, .1)):
            for s in (-1, 1): a = w*(.08 if (i+(s > 0)) % 2 else -.08); fx = X+(i-1)*.26+a; tube([(X, s*.07, .28), (X+(i-1)*.1+a*.4, s*.24, .44), (fx, s*.33, .16), (fx+.05, s*.38, .0)], [.03, .027, .02, .012], q, 12); 
        for s in (-1, 1): tube([(.46, s*.07, .54), (.54, s*.12, .78), (.74, s*.15, .72+m*.06)], [.02, .017, .017], q, 12); tube([(.5, s*.09, .3), (.62, s*(.1+m*.09), .27), (.68, s*(.02+m*.07), .25)], [.045, .035, .01], plain('#3a1008', .25, coat=.8), 14)
    return Critter(P, 'shell', 0, 0, [eyeat(.41, .45, .066)], [], [x], '#120806', tuple(c*.7), coat=1.2, res=150, pupil=.9, cover=0)
def mouse(f):
    c, p = N('#8d8480'), '#d99a96'; m = f.get('m', 0); w = f.get('w', 0); J, a = jaw(f, .50, .22, .16, .06, .03, c*1.3, .1, .6)
    P = [ell((-.12, 0, .32), (.4, .27, .28), c), ell((.18, 0, .3), (.3, .22, .23), c, k=.12), cap((.4, 0, .32), (.70, 0, .27), .17, .055, c, k=.1), ell((0, 0, .15), (.38, .2, .12), c*1.7, k=.08), J, ell((.76, 0, .275), (.035, .035, .03), p, k=.02, fur=0), pr(ell((.24, -.16, .55), (.15, .035, .17), c, rot=(12, 0, 18), k=.03, fur=.25)), pr(dict(ell((.25, -.2, .55), (.11, .04, .13), p, rot=(12, 0, 18), k=.03, fur=.05), mode='paint')), pr(leg(-.26, -.14, .16, .1, .035, p, -w, fur=.1)[-1:], leg(.24, -.1, .14, .06, .028, p, w, fur=.1)[-2:])]
    def x(f): gape(f, .52, .23, .16, .06, a); tube([(-.45, 0, .2), (-.75, -.05, .07), (-.95, -.05, .16), (-1.0, -.05, .36)], [.045, .032, .02, .008], plain(p, .5, .3, 60, sss=.2), 14); [tube([(.68, s*.04, .27), (.74+i*.02, s*.18, .25+i*.05), (.76+i*.02, s*.3, .22+i*.09)], [.003, .002, .001], plain('#e8e4e0', .4), 5) for s in (-1, 1) for i in range(3)]
    return Critter(P, 'fur', .06, 70000, [eyeat(.48, .39, .058)], [], [x], '#140a06', tuple(c*.6), pupil=.9, cover=.1)
def frog(f):
    c, l = N('#5fa52e', 1.), N('#dfe6a8'); m = f.get('m', 0); w = f.get('w', 0); h = .12 if w else 0; J, a = jaw(f, .22, .32+h, .42, .13, .10, l, .08, .5)
    P = [cap((-.32, 0, .24+h*.6), (.18, 0, .42+h), .22, .26, c, k=.1), ell((.34, 0, .47+h), (.32, .28, .17), c, k=.08), J, ell((.0, 0, .22+h), (.36, .22, .17), l, k=.08), pr(ell((.32, -.16, .62+h), (.12, .1, .11), c, k=.05))]
    if w > 0: P += pr(path([(-.3, -.2, .25+h), (-.55, -.26, .2), (-.8, -.26, .2), (-1.0, -.26, .06)], [.13, .09, .06, .04], c, k=.05))+pr(path([(.2, -.18, .28+h), (.4, -.24, .2), (.52, -.26, .16)], [.08, .06, .04], c, k=.05))
    else: P += pr(cap((-.42, -.24, .16+h*.3), (-.12, -.3, .30+h*.3), .13, .11, c, k=.04), cap((-.12, -.3, .28+h*.3), (-.4, -.32, .06), .07, .05, c, k=.03), cap((-.4, -.32, .04), (-.04, -.36, .03), .05, .035, c, k=.03))+pr(path([(.18, -.18, .3+h), (.22, -.27, .14+h*.3), (.24, -.26, .04)], [.08, .06, .045], c, k=.04), cap((.24, -.26, .035), (.38, -.3, .025), .04, .03, c, k=.03))
    def mat():
        q = Mat('fr'); at = q.n('Attribute', attribute_name='Col').outputs['Color']; sp = q.ramp(q.vor(5.5), [(.16, 1.), (.22, 0.)]).outputs[0]; up = q.ramp(q.n('SeparateXYZ', {0: q.co()}).outputs[2], [(.36, 0.), (.44, 1.)]).outputs[0]; q.bsdf(col=q.mul(q.mul(at, tuple(lin('#2a4a14')), q.math('MULTIPLY', sp, up), 'MIX'), q.ramp(q.noise(9, 6), [(.3, .75), (.7, 1.15)]).outputs[0]), rough=.25, coat=1., crough=.08, sss=.2, sscale=.06, normal=q.bump(q.noise(40), .25, .01)); return q
    def x(f):
        gape(f, .24, .36+h, .40, .2, a)
        if m: tube([(.45, 0, .22+h), (.75, 0, .36+h), (1.02, -.02, .42+h)], [.05, .04, .065], plain('#e0707c', .25, .2, 40, sss=.3, sscale=.05, coat=1.), 14)
    return Critter(P, 'skin', 0, 0, [(.345, .665+h, .088, 0, -.225)], [], [x], '#c89018', tuple(c*.7), mat=mat, res=170, slit=False, pupil=.5, cover=.08)
def rabbit(f):
    c, l = N('#a07c58'), N('#efe4d2'); m = f.get('m', 0); w = f.get('w', 0); h = .1 if w > 0 else 0; J, a = jaw(f, .42, .50+h, .16, .07, .05, l, .15, .7)
    P = [ell((-.14, 0, .36+h), (.4, .27, .31), c), ell((.14, 0, .36+h), (.24, .22, .26), c, k=.12), ell((-.52, 0, .34+h), .12, l*1.1, k=.04, fur=1.5), ell((.33, 0, .62+h), (.24, .18, .2), c, k=.08), ell((.5, 0, .56+h), (.12, .11, .10), c*1.15, k=.06, fur=.5), J, ell((.1, 0, .2+h), (.3, .18, .13), l, k=.08), dict(ell((.62, 0, .6+h), (.03, .035, .025), '#c87a78', k=.02, fur=0))]
    P += [q for s, dx in ((-1, -.03), (1, .13)) for q in ([ell((.25+dx-(.08 if w else 0), s*.09, 1.02+h), (.075, .045, .27), c, rot=(0, -10-(22 if w else 0), 0), k=.04, fur=.35), dict(ell((.27+dx-(.08 if w else 0), s*.09-.04, 1.02+h), (.045, .03, .22), '#d9a09a', rot=(0, -10-(22 if w else 0), 0), k=.03, fur=.1), mode='paint')])]
    P += pr(ell((-.24, -.2, .26+h), (.24, .1, .21), c, k=.05), cap((-.3-h*2.5, -.22, .055), (-.02-h*3, -.24, .05), .06, .05, c*1.2, k=.03, fur=.5), path([(.22, -.12, .28+h), (.26+h*1.5, -.13, .12+h*.6), (.3+h*2.5, -.13, .04+h*.5)], [.08, .05, .04], c, k=.04, fur=.5))
    def x(f): gape(f, .44, .51+h, .15, .06, a); m and [spike((.57, s*.018, .53+h), (.575, s*.018, .45+h), .02, tooth()) for s in (-1, 1)]; [tube([(.55, s*.08, .55+h), (.62, s*.24, .53+h+i*.05), (.62, s*.36, .5+h+i*.08)], [.003, .002, .001], plain('#f4f0ea', .4), 5) for s in (-1, 1) for i in range(3)]
    return Critter(P, 'fur', .07, 80000, [eyeat(.41, .68+h, .062)], [], [x], '#2a1408', tuple(c*.7), pupil=.85, cover=.12)
def canine(f): # fox
    c, l, d = N('#d2691e', 1.), N('#f2e8d8'), N('#2a1c18'); J, a = jaw(f, .58, .54, .30, .065, .03, l, .1, .55); w = f.get('w', 0)
    P = [ell((-.22, 0, .50), (.3, .18, .165), c), ell((.14, 0, .51), (.26, .19, .19), c, k=.12), cap((.24, 0, .56), (.46, 0, .72), .17, .16, c, k=.1), ell((.5, 0, .72), (.18, .16, .15), c, k=.06), cap((.6, 0, .64), (.88, 0, .57), .10, .045, c, k=.07, fur=.45), J, ell((.28, 0, .47), (.15, .13, .17), l, k=.08), dict(ell((.62, -.14, .59), (.16, .08, .07), l, k=.05, fur=.5), mode='paint')]
    P += path([(-.46, 0, .48), (-.72, 0, .42), (-.95, 0, .36)], [.09, .17, .14], c, k=.06, fur=2.)+[ell((-1.06, 0, .33), (.13, .1, .1), l, k=.05, fur=2.)]+pr(cap((.42, -.09, .84), (.40, -.12, 1.05), .085, .02, c, k=.04, fur=.35), dict(ell((.45, -.15, .92), (.045, .06, .1), d, k=.03, fur=.4), mode='paint'))
    for (X, y, z, r), s in (((-.32, .1, .4, .13), -1), ((.2, .1, .4, .11), 1)):
        for q in (-1, 1): g = leg(X, q*y, z, r, .045, c, w*s*-q); g[1]['col'] = d; g[2]['col'] = d; P += g
    def x(f): gape(f, .6, .56, .28, .06, a); f.get('m') and fangs([(.84, .035, .55), (.74, .05, .56)], .07, .014)
    return Critter(P, 'fur', .085, 95000, [eyeat(.62, .75, .05)], [], [nose(.93, .59, (.035, .035, .03), [], y=0), x], '#c07818', tuple(d), pupil=.6, cover=.2)
def raptor(f):
    c, l = N('#7d5aa8', 1.), N('#d8c8b0'); J, a = jaw(f, .56, .86, .42, .07, .04, c*.9, .06, .6); w = f.get('w', 0)
    P = path([(-1.22, 0, .68), (-.7, 0, .60), (-.3, 0, .60)], [.02, .08, .17], c, k=.12)+[ell((-.08, 0, .56), (.32, .18, .22), c, k=.12), ell((.12, 0, .56), (.2, .16, .2), c, k=.12), ell((.1, 0, .46), (.24, .13, .15), l, k=.08)]+path([(.2, 0, .62), (.32, 0, .82), (.46, 0, .97)], [.15, .11, .11], c, k=.1)+[ell((.55, 0, .98), (.17, .11, .12), c, k=.06), cap((.62, 0, .96), (.98, 0, .90), .095, .055, c, k=.06), J, pr(ell((.6, -.08, 1.06), (.09, .03, .03), c*.6, k=.03))]
    for s in (-1, 1): q = w*s; a2 = q*.45; fx = -.02-math.sin(a2)*.35; P += path([(-.08, s*.15, .52), (.04-math.sin(a2)*.1, s*.17, .32), (-.1-math.sin(a2)*.3, s*.17, .18), (fx, s*.17, .05)], [.17, .1, .05, .045], c, k=.05)+[cap((fx, s*.17, .04), (fx+.18, s*.2, .03), .045, .025, c*.8, k=.03), cap((fx, s*.17, .04), (fx+.17, s*.12, .03), .04, .025, c*.8, k=.03)]; P += path([(.2, s*.14, .56), (.32, s*.18, .42), (.44, s*.18, .48)], [.065, .04, .03], c, k=.04)
    def x(f):
        gape(f, .58, .88, .38, .07, a); fangs([(.70+i*.05, .06-i*.004, .885-i*.004) for i in range(6)], .06, .013); pl = leafmat('#c8602a', .6, veins=False)
        for i in range(7): leafmesh((.50-i*.045, 0, 1.08-i*.03), (-1, 0, 1.1-i*.18), .24-i*.012, .035, pl, .2, (0, 1, 0), .1)
        for s in (-1, 1): [spike((.44, s*(.17+j*.02), .48), (.52, s*(.17+j*.03), .42), .014, plain('#2a2018', .3)) for j in range(3)]; b = -w*s; fx = -.02+math.sin(b*.45)*.35; spike((fx+.08, s*.13, .05), (fx+.18, s*.12, .13), .022, plain('#2a2018', .25))
    return Critter(P, 'scale', 0, 0, [eyeat(.60, 1.0, .046, .2)], [], [x], '#e8b020', tuple(c*.5), mat=stripes('#2f1c4a', 26, .56, .66), res=210, slit=True, cover=.22)
def lion(f):
    c, mn, l = N('#c89a55'), N('#6b3a1a'), N('#eadcc0'); J, a = jaw(f, .66, .64, .22, .09, .07, l, .1, .5, .3)
    P = [ell((-.32, 0, .61), (.3, .2, .20), c), ell((-.02, 0, .59), (.3, .18, .18), c, k=.12), ell((.18, 0, .62), (.22, .2, .22), c, k=.12), ell((.36, 0, .80), (.23, .27, .33), mn, k=.04, fur=3.4), ell((.24, 0, .62), (.2, .19, .24), mn*.8, k=.06, fur=3.4), ell((.58, 0, .83), (.19, .19, .2), c, k=.02, fur=.25), cap((.66, 0, .77), (.85, 0, .75), .115, .09, c*1.1, k=.05, fur=.3), J, pr(ell((.42, -.19, 1.06), (.06, .04, .07), c, k=.03, fur=.5))]
    P += path([(-.58, 0, .6), (-.82, 0, .52), (-.9, 0, .3)], [.05, .032, .028], c, k=.04, fur=.3)+[ell((-.9, 0, .2), (.06, .06, .1), mn*.7, k=.04, fur=2.6)]+legs(f, (-.4, .12, .46, .16, .07), (.18, .12, .46, .13, .07), c, fur=.3)
    def x(f): gape(f, .68, .67, .22, .09, a); f.get('m') and fangs([(.85, .05, .68)], .11, .022); f.get('m') and fangs([(.80, .045, .55)], .07, .018, -1)
    return Critter(P, 'fur', .05, 110000, [eyeat(.72, .89, .052, .2)], [], [nose(.95, .81, (.035, .05, .035), [], '#4a2420', 0), x], '#c88a20', tuple(c*.5), pupil=.45, cover=.25, hairkw=dict(droop=.75))
def bear(f):
    c, l = N('#5e3a22'), N('#a87c54'); J, a = jaw(f, .74, .65, .22, .09, .065, c*1.3, .1, .5, .3)
    P = [ell((-.3, 0, .66), (.38, .28, .28), c), ell((.14, 0, .69), (.3, .28, .29), c, k=.14), cap((.3, 0, .74), (.52, 0, .84), .24, .2, c, k=.12), ell((.6, 0, .85), (.2, .2, .2), c, k=.06), cap((.74, 0, .76), (.92, 0, .74), .115, .085, l, k=.05, fur=.35), J, pr(ell((.5, -.16, 1.06), (.08, .05, .08), c, k=.03, fur=.7)), ell((-.66, 0, .66), .07, c, k=.05)]+legs(f, (-.4, .15, .5, .2, .12), (.2, .15, .5, .19, .115), c, fur=.8)
    def x(f): gape(f, .76, .68, .2, .09, a); f.get('m') and fangs([(.91, .05, .68)], .09, .02); f.get('m') and fangs([(.86, .045, .55)], .06, .016, -1)
    return Critter(P, 'fur', .1, 120000, [eyeat(.735, .90, .056, -.1)], [], [nose(1.0, .79, (.04, .055, .04), [], y=0), x], '#3a1a0a', tuple(c*.5), pupil=.75, cover=.15)
def croc(f):
    c, l = N('#5c7a3a'), N('#cfc896'); m = f.get('m', 0); b = m*.42; J, a = jaw(f, .5, .19, .84, .10, .055, l, 0, .1); X = lambda d, z: (.5+math.cos(b)*d-math.sin(b)*z, 0, .30+math.sin(b)*d+math.cos(b)*z)
    P = path([(-1.3, 0, .1), (-.95, 0, .16), (-.55, 0, .26)], [.02, .09, .17], c, k=.1)+[ell((-.25, 0, .28), (.42, .27, .19), c, k=.12), ell((.12, 0, .3), (.36, .25, .18), c, k=.12), ell((-.05, 0, .17), (.55, .2, .1), l, k=.06), ell((.46, 0, .3), (.2, .19, .15), c, k=.1), cap(X(.1, .03), X(.5, .0), .14, .085, c, k=.05), cap(X(.5, .0), X(.84, -.01), .085, .06, c, k=.04), J, ell(X(.84, .05), (.05, .06, .04), c*.7, k=.03), pr(ell(tuple(A(X(.1, .14))+A([0, -.09, 0])), (.08, .055, .07), c, k=.03))]
    P += legs(f, (-.4, .27, .22, .1, .05), (.2, .25, .22, .09, .05), c, toe=1.7)
    def x(f):
        gape(f, .52, .26, .7, .09, a, -b); q = plain(tuple(c*.55), .6, .4, 30)
        for i in range(17): t = i/16; xx = -1.15+t*1.5; zz = np.interp(xx, [-1.3, -.95, -.55, -.25, .12, .4], [.12, .25, .42, .47, .48, .44]); [spike((xx, s*.07*min(1, t*4+.2), zz-.02), (xx-.05, s*.08*min(1, t*4+.2), zz+.055), .04, q, 0, 8) for s in (-1, 1)]
        for i in range(11): d = .25+i*.056; p = X(d, -.075); y = np.interp(d, [.2, .5, .85], [.12, .08, .055]); [spike((p[0], s*y, p[2]), (p[0]+math.sin(b)*.07, s*y*1.1, p[2]-.07), .014, tooth()) for s in (-1, 1)]; i % 2 or [spike((.5+d, s*y, .235), (.5+d+.02, s*y*1.12, .305), .013, tooth()) for s in (-1, 1)]
    e = X(.12, .16); return Critter(P, 'scale', 0, 0, [(e[0], e[2], .05, 0, -.125)], [], [x], '#c8a820', tuple(c*.6), mat=stripes('#2c3a18', 11, .28, .4, sc=17), res=230, slit=True, cover=.25)
def rhino(f):
    c = N('#8a8780'); J, a = jaw(f, .74, .44, .2, .1, .075, c, .05, .45)
    P = [ell((-.3, 0, .64), (.4, .3, .28), c), ell((.1, 0, .66), (.34, .28, .28), c, k=.14), ell((.3, 0, .72), (.2, .22, .22), c, k=.14), cap((.4, 0, .68), (.62, 0, .62), .23, .18, c, k=.1), cap((.62, 0, .6), (.94, 0, .53), .16, .115, c, k=.08), J, pr(cap((.44, -.13, .88), (.40, -.18, 1.04), .055, .035, c*.8, k=.03)), path([(-.66, 0, .7), (-.76, 0, .55), (-.76, 0, .36)], [.05, .025, .035], c, k=.05)]+legs(f, (-.42, .17, .5, .2, .12), (.22, .16, .5, .17, .115), c, toe=1.15)
    return Critter(P, 'skin', 0, 0, [eyeat(.62, .70, .036)], [], [horn((.93, 0, .6), (1.04, 0, 1.08), .1, '#b8a888', -.03, '#4a3c2c'), horn((.76, 0, .7), (.80, 0, .95), .08, '#b8a888', 0, '#4a3c2c'), lambda f: gape(f, .76, .47, .19, .1, a)], '#2a160a', tuple(c*.6), mat=hide(9), res=190, pupil=.7)
def plate(o, h, w, mat, lean=0.): # a bony back plate, facing the viewer
    x, y, z = o; pts = [(-.5, 0), (-.72, .38), (-.3, .8), (0, 1), (.3, .8), (.72, .38), (.5, 0)]; cs, sn = math.cos(lean), math.sin(lean); V = []
    for d in (-.028, .028): V += [(x+(px*w*cs+pz*h*sn), y+d, z+(pz*h*cs-px*w*sn)) for px, pz in pts]
    V += [(x+.5*h*sn, y-.055, z+.45*h*cs), (x+.5*h*sn, y+.055, z+.45*h*cs)]; n = 7; F = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[((i+1) % n, i, 14) for i in range(n)]+[(n+i, n+(i+1) % n, 15) for i in range(n)]; ob = mesh(V, F, mat, smooth=False); b = ob.modifiers.new('b', 'BEVEL'); b.width = .02; b.segments = 3
def boneplate(col, tip):
    m = Mat('pl'); z = m.n('SeparateXYZ', {0: m.co('Generated')}).outputs[2]; n = m.noise(14, 8); m.bsdf(col=m.mul(m.ramp(z, [(0, col), (1, tip)]).outputs[0], m.ramp(n, [(.3, .6), (.7, 1.25)]).outputs[0]), rough=.55, normal=m.bump(n, .7, .03), coat=.1); return m
def stego(f):
    c, l = N('#b87a34'), N('#e0c088'); J, a = jaw(f, .80, .38, .2, .06, .045, c*.9, .08, .5)
    P = path([(-1.28, 0, .42), (-.95, 0, .44), (-.6, 0, .54)], [.03, .09, .2], c, k=.12)+[ell((-.3, 0, .6), (.38, .28, .3), c, k=.14), ell((.1, 0, .52), (.34, .25, .26), c, k=.16), ell((-.08, 0, .36), (.42, .2, .15), l, k=.1), cap((.36, 0, .48), (.62, 0, .5), .16, .11, c, k=.1), cap((.7, 0, .5), (.96, 0, .43), .105, .06, c, k=.06), J]+legs(f, (-.38, .16, .48, .2, .1), (.2, .15, .38, .14, .085), c, toe=1.15)
    def x(f):
        gape(f, .82, .4, .18, .06, a); m = boneplate('#a8402a', '#e88a4a')
        for i, (X, z, h, q) in enumerate([(-.94, .5, .16, -.5), (-.76, .56, .24, -.42), (-.58, .68, .32, -.32), (-.36, .82, .40, -.15), (-.12, .84, .42, .05), (.1, .74, .34, .2), (.28, .64, .24, .3), (.44, .58, .16, .35), (.57, .57, .11, .35)]): plate((X, .05*(-1)**i, z), h, h*.62, m, q)
        [spike((X, s*.04, .46), (X-.16, s*.16, .72), .04, tooth()) for X in (-1.1, -1.22) for s in (-1, 1)]
    return Critter(P, 'scale', 0, 0, [eyeat(.78, .53, .036, .3)], [], [x], '#a86a18', tuple(c*.6), mat=stripes('#5a3010', 14, .5, .7), res=210)
def elephant(f):
    c = N('#8b8d92'); m = f.get('m', 0); J, a = jaw(f, .6, .52, .18, .09, .05, c, .25, .35)
    P = [ell((-.28, 0, .74), (.42, .31, .30), c), ell((.1, 0, .76), (.34, .29, .29), c, k=.14), ell((.52, 0, .86), (.28, .24, .28), c, k=.1), ell((.5, 0, 1.0), (.18, .17, .16), c, k=.08), J, path([(-.66, 0, .8), (-.8, 0, .6), (-.77, 0, .38)], [.05, .025, .03], c, k=.05)]+legs(f, (-.42, .17, .6, .19, .14), (.2, .17, .6, .17, .135), c, toe=1.05)
    T = [(.70, 0, .84), (.86, 0, .64), (.92, 0, .40), (.96, 0, .22), (1.08, 0, .2)] if not m else [(.70, 0, .84), (.92, 0, .74), (1.10, 0, .82), (1.2, 0, 1.0), (1.14, 0, 1.14)]; P += path(T, [.16, .115, .085, .065, .055], c, k=.05)
    P += pr(ell((.27, -.33, .84), (.23, .035, .29), c*1.12, rot=(-10, 0, 16), k=.012), ell((.23, -.35, .62), (.13, .03, .14), c*1.12, rot=(-8, 0, 16), k=.03))
    def x(f): gape(f, .62, .56, .16, .08, a); [tube([(.68, s*.14, .64), (.86, s*.19, .50), (1.06, s*.2, .56)], [.05, .042, .01], tooth(), 20) for s in (-1, 1)]
    return Critter(P, 'skin', 0, 0, [eyeat(.66, .90, .036)], [], [x], '#5a3414', tuple(c*.6), mat=hide(10, .8), res=200, pupil=.6)
def trike(f):
    c, l, fr = N('#3f7f78', 1.), N('#cfd0a8'), N('#b8602c', 1.); J, a = jaw(f, .74, .42, .3, .08, .05, c*.9, .05, .45)
    P = path([(-1.22, 0, .3), (-.85, 0, .4), (-.5, 0, .55)], [.03, .1, .22], c, k=.14)+[ell((-.25, 0, .6), (.4, .3, .32), c, k=.14), ell((.14, 0, .6), (.32, .28, .3), c, k=.16), ell((-.05, 0, .38), (.42, .22, .14), l, k=.1), ell((.36, 0, .84), (.15, .36, .42), fr, rot=(0, -24, 0), k=.04), dict(ell((.32, -.24, .92), (.2, .2, .26), fr*1.5, k=.08), mode='paint'), ell((.62, 0, .62), (.27, .2, .22), c, k=.05), cap((.76, 0, .56), (1.0, 0, .48), .13, .07, c, k=.06), J]+legs(f, (-.38, .17, .48, .2, .11), (.2, .17, .44, .17, .105), c, toe=1.15)
    def x(f):
        gape(f, .76, .45, .26, .08, a); [horn((.66, s*.12, .76), (1.0, s*.17, 1.18), .062, '#e4d8bc', -.02, '#8a7454')(f) for s in (-1, 1)]; horn((.95, 0, .56), (1.06, 0, .8), .06, '#e4d8bc', 0, '#8a7454')(f); spike((.96, 0, .5), (1.12, 0, .37), .075, plain('#c8b890', .35, .2, 30), .03)
        for i in range(13): q = math.radians(-35+i*250/12); y, z = math.cos(q)*.36, .84+math.sin(q)*.40; X = .36-(z-.84)*.44; spike((X, y, z), (X-.02+math.sin(q)*-.02, y*1.2, .84+(z-.84)*1.2), .05, plain('#e0d0a0', .4))
    return Critter(P, 'scale', 0, 0, [eyeat(.68, .68, .04)], [], [x], '#a86a18', tuple(c*.6), mat=stripes('#1a3a3a', 13, .55, .75, sc=20), res=210)
def longneck(f):
    c, l = N('#5a7ba6', 1.), N('#c8ccc4'); J, a = jaw(f, .82, 1.36, .24, .055, .045, c*.9, .06, .5)
    P = path([(-1.42, 0, .2), (-1.05, 0, .3), (-.7, 0, .46)], [.02, .07, .17], c, k=.12)+[ell((-.28, 0, .54), (.42, .29, .29), c, k=.14), ell((.1, 0, .56), (.32, .26, .27), c, k=.16), ell((-.08, 0, .36), (.42, .2, .13), l, k=.1)]+path([(.22, 0, .64), (.46, 0, .88), (.58, 0, 1.16), (.72, 0, 1.44)], [.2, .13, .095, .09], c, k=.1)+[ell((.8, 0, 1.47), (.12, .095, .1), c, k=.05), cap((.86, 0, 1.44), (1.04, 0, 1.40), .075, .055, c, k=.05), J]+legs(f, (-.42, .17, .46, .17, .11), (.2, .16, .46, .15, .105), c, toe=1.08)
    return Critter(P, 'scale', 0, 0, [eyeat(.86, 1.5, .036, .3)], [], [lambda f: gape(f, .84, 1.38, .22, .055, a)], '#7a4a18', tuple(c*.6), mat=stripes('#2a3f60', 12, .5, .72, sc=20), res=240)
def trex(f):
    c, l = N('#5f8a3c', 1.), N('#d6cfa0'); w = f.get('w', 0); J, a = jaw(f, .46, 1.02, .56, .11, .065, c*.95, .08, .55)
    P = path([(-1.28, 0, .60), (-.85, 0, .56), (-.42, 0, .60)], [.025, .1, .21], c, k=.14)+[ell((-.14, 0, .60), (.34, .23, .28), c, k=.14), ell((.12, 0, .68), (.26, .21, .29), c, k=.14), ell((.16, 0, .54), (.24, .15, .2), l, k=.1), cap((.18, 0, .82), (.38, 0, 1.12), .22, .18, c, k=.12), ell((.52, 0, 1.22), (.24, .18, .2), c, k=.08), cap((.6, 0, 1.18), (1.04, 0, 1.13), .165, .11, c, k=.07), J, pr(ell((.66, -.12, 1.34), (.12, .045, .04), c*.6, k=.03))]
    for s in (-1, 1): q = -w*s*.42; fx = .0+math.sin(q)*.5; P += path([(-.1, s*.18, .58), (.06+math.sin(q)*.12, s*.2, .36), (-.08+math.sin(q)*.4, s*.2, .2), (fx, s*.2, .08)], [.24, .15, .08, .075], c, k=.06)+[cap((fx, s*.2, .055), (fx+.24, s*(.2+j*.09), .04), .06, .04, c*.85, k=.03) for j in (-1, 0, 1)]; P += path([(.32, s*.18, .66), (.44, s*.22, .54), (.54, s*.22, .56)], [.055, .04, .032], c, k=.03)
    def x(f):
        gape(f, .5, 1.06, .52, .12, a); fangs([(.68+i*.052, .125-i*.006, 1.04+i*.002) for i in range(9)], .085, .02); k = plain('#2a2018', .3)
        if f.get('m'): fangs([(.5+math.cos(a)*d-.0, .085-d*.03, 1.02-math.sin(a)*d+.05) for d in (.26, .34, .42, .5)], .07, .018, -1)
        for s in (-1, 1): q = -w*s*.42; fx = math.sin(q)*.5; [spike((fx+.25, s*(.2+j*.09), .05), (fx+.34, s*(.2+j*.1), .02), .026, k) for j in (-1, 0, 1)]; [spike((.54, s*(.22+j*.02), .56), (.6, s*(.22+j*.03), .49), .014, k) for j in (-1, 1)]
    return Critter(P, 'scale', 0, 0, [eyeat(.66, 1.27, .05, .25)], [], [x], '#e0a018', tuple(c*.5), mat=stripes('#26401a', 14, .6, .78, sc=18), res=230, slit=True, cover=.3)
ALL = dict(ant=ant, mouse=mouse, frog=frog, rabbit=rabbit, fox=canine, raptor=raptor, lion=lion, bear=bear, croc=croc, rhino=rhino, stego=stego, elephant=elephant, trike=trike, longneck=longneck, trex=trex)
FR = [dict(), dict(w=1), dict(w=-1), dict(m=1.)]
fast = os.environ.get('FAST') # one quick frame, to look at
for i, (n, fn) in enumerate(ALL.items()): JOBS[f'grow{i}'] = lambda i=i, fn=fn: shoot(f'grow{i}', lambda f: fn(f).build(f), FR[int(fast)-1:int(fast)] if fast else FR, (-1.75, 1.6, -.35, 1.9), 90 if fast else 150, 24, 8, 12 if fast else 28)
# ---------- Scenery and fruit, each about 100 game units tall like the cartoon ones ----------
from place import tree, palm, pine, bush, boulder, grass, daisy, toad, cone, fern, shiny as _s
from food import sm, nz
def pebbles():
    for i, (x, y, r) in enumerate(((-.3, 0, .34), (.34, -.1, .24), (.1, .25, .2))): o = set(bpy.data.objects); boulder(i+2, r, ('#8a8178', '#a89c88', '#6e675e')[i], sq=.6); [setattr(b, 'location', (x, y, 0)) for b in bpy.data.objects if b not in o]
def berry(n): # 0 strawberry, 1 blueberry, 2 orange, 3 grapes
    if n == 0:
        m = Mat('sb'); v = m.vor(9, rnd=.5); m.bsdf(col=m.mul('#c81424' and tuple(lin('#c81424')), (.9, .65, .2), m.ramp(v, [(.10, 1.), (.15, 0.)]).outputs[0], 'MIX'), rough=.22, coat=1., crough=.06, sss=.2, sscale=.05, normal=m.bump(m.ramp(v, [(.08, .4), (.13, 0.), (.3, 1.)]).outputs[0], .6, .03)); sm([ell((0, 0, .5), (.40, .38, .3), k=.1), cap((0, 0, .42), (0, 0, .13), .33, .12, k=.12)], m, 110)
        g = leafmat('#4a8a2a'); [leafmesh((0, 0, .77), (math.cos(a), math.sin(a), .12), .36, .1, g, .35) for a in np.linspace(0, math.tau, 8)[:-1]]; tube([(0, 0, .76), (.02, 0, .88), (.08, 0, .98)], [.03, .025, .025], g, 10)
    if n == 1:
        m = Mat('bb'); q = m.noise(5, 8, .65); m.bsdf(col=m.ramp(q, [(.3, '#1c2a6a'), (.7, '#5a72b8')]).outputs[0], rough=.5, sheen=.4, normal=m.bump(q, .1, .01)); sm([ell((0, 0, .42), (.42, .42, .39)), dict(ell((.05, -.12, .84), (.15, .15, .10), k=.05), mode='cut')], m, 110); [leafmesh((.05+math.cos(a)*.12, -.12+math.sin(a)*.12, .77), (math.cos(a), math.sin(a), 1.), .13, .06, leafmat('#3a4a80', veins=False), .2) for a in np.linspace(0, math.tau, 7)[:-1]]
    if n == 2:
        m = Mat('or'); m.bsdf(col=m.mul(tuple(lin('#f07a0c')), m.ramp(m.noise(4), [(.3, .85), (.7, 1.15)]).outputs[0]), rough=.35, coat=.4, sss=.15, sscale=.04, normal=m.bump(m.vor(34), .5, .012)); sm([ell((0, 0, .42), (.44, .44, .41)), dict(ell((0, 0, .87), (.08, .08, .06), k=.08), mode='cut')], m, 110); g = leafmat('#3a7a24'); tube([(0, 0, .8), (.02, 0, .92)], [.025, .03], g, 8); leafmesh((.01, 0, .88), (1, -.3, .3), .42, .12, g, .3)
    if n == 3:
        r = np.random.default_rng(3); m = Mat('gr'); m.bsdf(col=m.ramp(m.noise(5), [(.3, '#4a1a5a'), (.7, '#8a3a92')]).outputs[0], rough=.25, coat=.6, crough=.1, sss=.3, sscale=.06, trans=.15); [ball((x+r.normal()*.02, y, z), .165, m, seg=32) for z, R, k in ((.72, .25, 6), (.52, .27, 7), (.32, .15, 4), (.15, .0, 1)) for x, y in [(math.cos(a)*R, math.sin(a)*R) for a in np.linspace(0, math.tau, k, endpoint=False)+z]]; ball((0, 0, .55), .2, m); tube([(0, 0, .8), (.02, 0, .95), (.1, 0, 1.02)], [.025, .022, .025], bark(), 8)
def T(name, fn, box, unit, px=250, tilt=9): JOBS[name] = lambda: shoot(name, lambda f: fn(), [dict()], box, px*unit/100, 0, tilt, 40, unit=unit) # unit = game units in 1 of the thing's own units; px = pixels per 100 game units
T('growt0', pebbles, (-.8, .8, -.3, .6), 62, 130); T('growt1', lambda: grass(1, 1, .42, .2, blades=70, w=.014), (-.6, .6, -.12, .6), 200, 170); T('growt2', lambda: fern(1), (-1.3, 1.3, -.4, 1.2), 95, 170); T('growt3', lambda: daisy('#f8f6f0', '#f0b81c'), (-.32, .32, -.1, .75), 170); T('growt4', lambda: toad(), (-.42, .42, -.15, .9), 170); T('growt5', lambda: bush(4, ('#2f6a20', '#7ab040'), .5, '#e86a9a'), (-1., 1., -.2, 1.2), 95)
T('growt6', lambda: boulder(5, .5, '#8a8680', '#4a6a24'), (-.7, .7, -.2, .8), 105); T('growt7', lambda: palm(1), (-2.3, 3.2, -.3, 5.8), 22); T('growt8', lambda: tree(3, 4.), (-1.8, 1.8, -.3, 4.6), 27); T('growt9', lambda: pine(5, 4., 0), (-1.5, 1.5, -.3, 4.4), 27); T('growt10', lambda: cone(1.3, 1.1, 0, True, '#5a5450'), (-1.3, 1.3, -.4, 1.6), 78); T('growt11', lambda: cone(1.4, 1.1), (-1.3, 1.3, -.4, 1.7), 78)
for i in range(4): T(f'growf{i}', lambda i=i: berry(i), (-.6, .6, -.15, 1.1), 46, 330)

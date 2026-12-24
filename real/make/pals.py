"""The Wild pals creatures, built from the same list the game uses (kinds.json)."""
from critter import *
HERE = os.path.dirname(os.path.abspath(__file__)); KINDS = json.load(open(HERE+'/kinds.json'))
# what each one is made of: material, fur length, eye color
LOOK = dict(Sprig=('fur', .05, '#3a5a18'), Bunbun=('fur', .075, '#4a2418'), Buzzle=('fur', .075, '#1a1210'), Shroomp=('skin', 0, '#5a3418'), Hootle=('feather', .06, '#e09018'), Glimmo=('fur', .045, '#2a5a9a'), Bloop=('skin', 0, '#1f4a78'), Snapsy=('skin', 0, '#20140e'), Shellby=('scale', 0, '#6a4a12'),
 Prickle=('skin', 0, '#2f3a10'), Rolly=('scale', 0, '#3a2212'), Dunebug=('shell', 0, '#3a1a50'), Flurry=('fur', .11, '#2f5a8a'), Pengo=('feather', .04, '#3a2212'), Icicub=('fur', .08, '#2f6a9a'), Cinder=('rock', 0, '#ff8a1a'), Magmutt=('fur', .07, '#c8600a'), Flarewing=('scale', 0, '#e8a010'),
 Mooshi=('fur', .055, '#3a2214'), Flutter=('fur', .08, '#5a2a8a'), Foxfire=('fur', .085, '#b8620a'), Stumpy=('bark', 0, '#4a6a1a'), Lavalump=('rock', 0, '#ff9a1a'), Pyrrup=('feather', .055, '#a8300a'), Froggle=('skin', 0, '#c89a10'), Jellybop=('jelly', 0, '#8a2a6a'), Fennie=('fur', .07, '#4a2a10'), Scorpo=('shell', 0, '#2a1008'), Yetiny=('fur', .16, '#2f6aa0'), Snowl=('feather', .065, '#e8b010'))
def natural(c, k=.80):  # toy colors made a little earthier
    c = lin(c); g = c@A([.3, .6, .1]); return (c*k+g*(1-k))*.88
def pal(i, alt=None):
    K = dict(KINDS[i]); c = natural(alt or K['c']); c2 = natural(K['c2']); w, h = K['w']/100, K['h']/100; kind, fl, iris = LOOK[K['n']]; dk = c*.45; furry = kind in ('fur', 'feather'); ear, top, tail, ext = K.get('ear'), K.get('top'), K.get('tail'), K.get('ext'); parts = []; big = K.get('big'); B = 2*h
    d = w*.88; P = [ell((0, 0, h), (w, d, h*.98), c), ell((0, -d*.32, h*.62), (w*.68, d*.72, h*.62) if not K.get('belly') else (w*.74, d*.75, h*.86), c2, k=.1)]
    if kind not in ('shell', 'rock', 'bark') and not K.get('beak') and not K.get('stalk'): P.append(ell((0, -d*.80, h*1.0), (w*.36, w*.24, h*.24), c2 if not ext == 'stripes' else c, k=.09, fur=.5))
    P += both(ell((w*.46, -d*.55, .055), (.15, .2, .085), dk if not K.get('beak') else '#c87818', k=.05, fur=.45 if furry else 1)); P += both(cap((w*.8, -d*.25, h*.95), (w*.86, -d*.72, h*.58), .09, .06, c*.8, k=.07, fur=.7))
    ez = h*(.86 if top == 'cap' else 1.28); ex = w*(.46 if big else .43); er = w*(.30 if big else .235); eyes = [(-ex, ez, er), (ex, ez, er)]
    if ear == 'long': P += both(path([(w*.38, .05, B*.92), (w*.46, .04, B+.2), (w*.56, .08, B+.46)], [.1, .115, .05], c, k=.05), dict(ell((w*.47, -.06, B+.2), (.055, .05, .2), '#d98a90', k=.03, fur=.2), mode='paint'))
    if ear == 'round': P += both(ell((w*.74, .03, B*.92), (.155, .07, .155), c, k=.05), dict(ell((w*.74, -.05, B*.92), (.085, .06, .085), c2*.8, k=.04, fur=.4), mode='paint'))
    if ear == 'point': P += both(cap((w*.55, .02, B*.88), (w*.86, .04, B+.24), .15, .025, c, k=.06), dict(ell((w*.68, -.1, B*.99), (.055, .09, .13), '#e8c0a0', k=.04, fur=.5), mode='paint'))
    if ear == 'tuft': P += both(cap((w*.5, -.05, B*.9), (w*.86, -.02, B+.14), .1, .02, dk, k=.07, fur=1.5))
    if ear == 'fin':
        def fins(f, m=None):
            m = membrane(tuple(c), .8)
            for s in (-1, 1):
                for j in range(5): a = math.radians(55-j*26); leafmesh((s*w*.86, 0, h*1.12), (s*math.cos(a), .1, math.sin(a)), .26, .06, m, 0, (0, -1, 0), .05)
        parts.append(fins)
    if ear == 'ant':
        def ants(f):
            for s in (-1, 1): tube([(s*w*.28, -.03, B*.93), (s*w*.42, -.1, B+.2), (s*w*.74, -.12, B+.27)], [.017, .014, .012], plain('#1c1416', .4), 10); ball((s*w*.76, -.12, B+.28), .055, plain('#fff08a', .4, glow=1.4, emit=(1, .85, .3)) if tail == 'glow' else plain(tuple(c*.6), .4, .3, 40))
        parts.append(ants)
    if top == 'horns': parts += [horn((s*w*.42, 0, B*.92), (s*w*.62, -.02, B+.24), .075, bend=.0) for s in (-1, 1)]
    if top == 'horn': parts.append(horn((0, -.08, B*.95), (.03, -.2, B+.36), .11, '#3a2a44' if kind == 'shell' else '#d8c49a', .03, '#14101a'))
    if top == 'leaf':
        def lf(f): m = leafmat('#4a9a30'); tube([(0, 0, B*.95), (0, 0, B+.13)], [.022, .016], leafmat('#6a8a3a'), 10); leafmesh((0, 0, B+.11), (1, -.25, .55), .42, .13, m, .25); leafmesh((0, 0, B+.11), (-1, -.3, .7), .33, .11, m, .25)
        parts.append(lf)
    if top == 'flower':
        def fl_(f):
            m = leafmat('#e0508a', .5, veins=False)
            for lay in range(2):
                for j in range(7): a = j/7*math.tau+lay*.4; leafmesh((.05, -.06, B*.98), (math.cos(a), math.sin(a)*.8-.3, .75+lay*.5), .19-lay*.04, .055, m, .3)
            ball((.05, -.08, B+.03), .05, plain('#f0c020', .8, .8, 60))
        parts.append(fl_)
    if top == 'pom': P.append(ell((0, 0, B+.06), (.15, .15, .14), '#ffffff', k=.03, fur=1.2))
    if top == 'flame': parts.append(flame((0, 0, B*.93), .5, .2))
    if top == 'ice': gm = (lambda: ice()) if not K.get('icec') else (lambda: plain('#ff7a1a', .3, glow=1.3, emit=(1, .2, .02))); parts.append(lambda f: [crystal((x, 0, B*.9), L, .06, gm(), (x*1.3, -.15), twist=x*5) for x, L in ((-.16, .26), (0, .38), (.16, .28), (.07, .2))])
    if top == 'cap':
        cc = natural(K.get('capc') or '#c8301c', .95); jel = kind == 'jelly'
        def cp(f):
            u, v = np.meshgrid(np.linspace(0, math.tau, 73), np.linspace(0, 1, 25)); R = (w+.17)*np.sin(np.minimum(v, .86)/.86*1.571)*(1-.10*np.clip((v-.86)/.14, 0, 1)); Z = h*1.36+(B*1.36-h*1.36)*np.cos(np.minimum(v, .86)/.86*1.571)-.05*np.clip((v-.86)/.14, 0, 1); V = np.stack([R*np.cos(u), R*np.sin(u)*.94, Z], -1).reshape(-1, 3); F = np.array([(j*73+i, j*73+i+1, (j+1)*73+i+1, (j+1)*73+i) for j in range(24) for i in range(72)])
            m = Mat('cap'); 
            if jel: m.bsdf(col=tuple(cc), rough=.1, trans=.55, sss=.5, sscale=.15, coat=1., crough=.03, normal=m.bump(m.noise(3), .1, .03))
            else: sp = m.ramp(m.vor(4.2, rnd=.8), [(.20, 1.), (.25, 0.)]).outputs[0]; m.bsdf(col=m.mul(m.mul(tuple(cc), m.ramp(m.noise(5, 6), [(.3, .7), (.7, 1.15)]).outputs[0]), (.85, .8, .68), sp, 'MIX'), rough=.3, coat=.5, normal=m.bump(m.math('ADD', sp, m.math('MULTIPLY', m.noise(30), .2)), .5, .02))
            o = mesh(V, F, m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .03
            if not jel: [mesh([(a*.2, b*.2, h*1.40), (a*(w+.14), b*(w+.13), h*1.33), (a*(w+.12), b*(w+.12), h*1.5), (a*.2, b*.2, h*1.6)], [(0, 1, 2, 3)], plain('#e8d8b8', .8)) for a, b in [(math.cos(q*math.tau/60), math.sin(q*math.tau/60)) for q in range(60)]]
        parts.append(cp)
        if jel: parts.append(lambda f: [tube([(math.cos(a)*w*.9, math.sin(a)*w*.8, h*1.3), (math.cos(a)*w*1.15, math.sin(a)*w, h*.7), (math.cos(a+.3)*w*1.02, math.sin(a+.3)*w, .12)], [.03, .022, .008], plain('#ffc0e8', .15, sss=.6, sscale=.1, coat=1., alpha=.75), 10) for a in np.linspace(0, math.tau, 14, endpoint=False)])
    if tail == 'pom': P.append(ell((-w*.8, d*.5, .2), .14, '#ffffff', k=.03, fur=1.2))
    if tail == 'stub': P.append(cap((-w*.6, d*.4, .24), (-w-.2, d*.4, .12), .13, .03, c, k=.06))
    if tail == 'fish': parts.append(lambda f: [leafmesh((-w*.85, .1, h*.95), (-1, .1, a), .36, .11, membrane(tuple(c), .85), 0, (0, -1, 0), .05) for a in (-.9, -.45, .45, .9)])
    if tail == 'glow': parts.append(lambda f: (tube([(-w*.6, .15, h*.7), (-w-.05, .15, h*.75), (-w-.12, .1, h*1.0)], [.08, .05, .04], skin('skin'), 12) and None) or ball((-w-.13, .08, h*1.1), .14, plain('#ffe88a', .3, glow=1.6, emit=(1, .8, .25))))
    if tail == 'flame': P += path([(-w*.55, .25, h*.5), (-w-.05, .25, h*.5), (-w-.14, .2, h*.8)], [.1, .06, .045], c, k=.05); parts.append(flame((-w-.14, .2, h*.84), .42, .15, 6, seed=3))
    if tail == 'bushy': P += [*path([(-w*.5, .3, .25), (-w-.12, .3, h*.65), (-w-.2, .25, h*1.25)], [.1, .2, .14], c, k=.08, fur=1.5), ell((-w-.2, .24, h*1.5), (.1, .1, .13), '#fff6e6', k=.09, fur=1.4)]
    if K.get('wing'):
        wc = natural(K['wing'])
        def wg(f):
            for s in (-1, 1):
                if K['n'] in ('Buzzle',): m = membrane('#dfeeff', .28); leafmesh((s*w*.7, .15, h*1.35), (s, .2, .55), .5, .17, m, .0, (0, -1, 0), .05); leafmesh((s*w*.7, .15, h*1.2), (s, .2, .05), .36, .12, m, 0, (0, -1, 0), .05)
                elif K['n'] == 'Flutter':
                    for a, L, ww, cc in ((.75, .74, .27, wc), (-.35, .5, .22, c)):
                        m = Mat('bf'); g = m.co('Generated'); e = m.vor(4.5, 'DISTANCE_TO_EDGE', g); v = m.ramp(e, [(.0, .03), (.06, 1.)]).outputs[0]; m.bsdf(col=m.mul(m.mul(tuple(cc), m.ramp(m.noise(4), [(.3, .6), (.7, 1.4)]).outputs[0]), v), rough=.5, sss=.3, sscale=.05, sheen=.5); leafmesh((s*w*.6, .15, h*1.15), (s, .15, a), L, ww, m, 0, (0, -1, 0), .06)
                elif K['n'] == 'Flarewing':
                    m = plain(tuple(wc), .5, .3, 12, sss=.4, sscale=.1); pts = [(s*(w*.7), .15, h*1.3), (s*(w+.25), .2, h*1.95), (s*(w+.62), .2, h*1.55)]; tube(pts, [.05, .04, .015], plain(tuple(c*.7), .5, .4, 30), 10)
                    for a, L in ((.35, .62), (-.05, .55), (-.5, .46)): leafmesh((s*w*.72, .17, h*1.3), (s, .1, a), L, .14, m, 0, (0, -1, 0), .06)
                else: wing((s*w*.86, .02, h*1.2), s, .4 if not big else .46, leafmat(tuple(wc*.8), .7, veins=True), 7, 5, -80, .062)
        parts.append(wg)
    if ext == 'claws':
        for s in (-1, 1): P += path([(s*w*.8, -.1, h*.95), (s*(w+.13), -.2, h*.9), (s*(w+.16), -.28, h*1.2)], [.05, .045, .06], c*.8, k=.03); P += [ell((s*(w+.16), -.3, h*1.38), (.13, .1, .15), c, k=.03), cap((s*(w+.09), -.32, h*1.5), (s*(w+.13), -.34, h*1.78), .06, .015, c*.9, k=.03), cap((s*(w+.24), -.32, h*1.5), (s*(w+.19), -.34, h*1.75), .045, .012, c*.8, k=.02)]
    if ext in ('spots',):
        for a, b, r in ((-.6, 1.5, .26), (.55, 1.7, .2), (.75, .9, .26), (-.8, .7, .2), (.1, 1.95, .16)): P.append(dict(ell((a*w, -d*math.sqrt(max(0, 1-a*a-(b-1)**2)), b*h), (r*w*1.1, .2, r*w), natural(K['sp']), k=.06), mode='paint'))
    if ext == 'stripes':
        for z in (.42, 1.72): P.append(dict(ell((0, .06, h*z), (w*1.2, w*1.2, h*.2), '#1c1210', k=.04), mode='paint'))
    if ext == 'bands' and kind == 'scale': P += [dict(ell((0, d*.35, h*z), (w*1.03, d*.8, .1), c*(.8 if j % 2 else 1.1), k=.03)) for j, z in enumerate((.6, .95, 1.3, 1.62))]
    if ext == 'shell': P += [ell((0, d*.45, h*1.1), (w*1.12, d*.85, h*1.02), natural('#3f7a4a')*.8, k=.02), ell((0, d*.3, h*.55), (w*1.16, d*.95, .07), '#c8b070', k=.03)]
    if ext == 'spines': parts.append(lambda f: spines(P, w, d, h))
    if K.get('stalk'):
        eyes = []; zz = B*1.12
        for s in (-1, 1):
            if kind == 'shell' or K['n'] == 'Snapsy': P.append(cap((s*ex, -d*.35, h*1.6), (s*ex*1.05, -d*.42, zz), .05, .04, c*.8, k=.04))
            else: P.append(ell((s*ex*1.15, -d*.35, B*.98), (.15, .15, .15), c, k=.06))
        eyes = [(s*ex*(1.05 if K['n'] == 'Snapsy' else 1.15), zz+.06 if K['n'] == 'Snapsy' else B*1.02, .1 if K['n'] == 'Snapsy' else .125, 0, -d*.42 if K['n'] == 'Snapsy' else -d*.35-.06) for s in (-1, 1)]
    if K.get('beak'):
        def bk(f):
            y = front(flat(P), 0, ez-.12); o = f.get('m', 0); m = shiny('#e08a1c', .3); tube([(0, y+.05, ez-.1), (0, y-.07, ez-.115), (0, y-.13, ez-.19)], [.08, .055, .008], m, 20); tube([(0, y+.05, ez-.15), (0, y-.05, ez-.165-o*.06), (0, y-.085, ez-.19-o*.09)], [.06, .04, .008], shiny('#b8641a', .35), 16)
        parts.append(bk); mouths = []
    else:
        mz = h*(.98 if kind not in ('shell', 'rock', 'bark') else .95) - (h*.36 if top == 'cap' else 0); mouths = [dict(z=mz-.055, w=w*.30, h=.105, smile=.45, teeth=[(-.45, 1, .035), (.45, 1, .035)] if K['n'] in ('Magmutt', 'Flarewing', 'Yetiny', 'Foxfire', 'Snapsy') else None)]
        if kind in ('fur',) : parts.append(nose(0, mz+.06, (.052, .035, .038), P, '#8a4048' if K['n'] in ('Bunbun', 'Mooshi', 'Flurry') else '#1c1012'))
    mat = None; rough = None
    if kind == 'rock':
        def mat():
            m = Mat('lava'); e = m.vor(3.6, 'DISTANCE_TO_EDGE', m.n('VectorMath', {0: m.co(), 1: m.n('VectorMath', {0: m.n('TexNoise', {'Vector': m.co(), 'Scale': 5.}).outputs[1], 3: .25}, operation='SCALE').outputs[0]}, operation='ADD').outputs[0]); cr = m.ramp(e, [(0, 1.), (.045, .6), (.09, 0.)]).outputs[0]; wet = m.n('Attribute', attribute_name='wet').outputs['Fac']; col = m.n('Attribute', attribute_name='Col').outputs['Color']; n = m.noise(8, 10, .7)
            m.bsdf(col=m.mul(col, m.ramp(n, [(.25, .35), (.75, 1.5)]).outputs[0]), rough=.85, normal=m.bump(m.math('SUBTRACT', m.math('MULTIPLY', n, .9), m.math('MULTIPLY', cr, .6)), .9, .05), emit=(1, .22, .02), glow=m.math('MULTIPLY', cr, 2.2 if K['n'] == 'Lavalump' else 1.3)); return m
    if kind == 'bark':
        def mat(): m = bark(); col = m.n('Attribute', attribute_name='Col').outputs['Color']; b = [x for x in m.t.nodes if x.type == 'BSDF_PRINCIPLED'][0]; old = b.inputs['Base Color'].links[0].from_socket; m.t.links.new(m.mul(m.mul(old, (2.6, 2.6, 2.6)), col, .75), b.inputs['Base Color']); return m
    if kind == 'jelly':
        def mat(): m = Mat('jel'); col = m.n('Attribute', attribute_name='Col').outputs['Color']; m.bsdf(col=col, rough=.12, trans=.35, sss=.7, sscale=.2, coat=1., crough=.03); return m
    fk = dict(droop=.45) if K['n'] in ('Sprig', 'Flurry') else {}
    return Critter(P, 'skin' if kind in ('shell', 'rock', 'bark', 'jelly') else kind, fl, 52000, eyes, mouths, parts, iris, tuple(c*.55), fk, 130, coat=.95 if kind == 'shell' else .55 if K['p'] == 3 else .2, cover=.12, mat=mat, slit=K['n'] in ('Flarewing', 'Froggle'))
def spines(P, w, d, h):
    r = np.random.default_rng(4); m = plain('#efe0b0', .4)
    for i in range(90):
        a, b = r.uniform(0, math.tau), math.acos(r.uniform(-.7, .95)); q = A([math.sin(b)*math.cos(a), math.sin(b)*math.sin(a), math.cos(b)]); 
        if q[1] < -.55 and .2 > q[2] > -.6: continue
        p = A([0, 0, h])+q*A([w, d, h])*.97; spike(tuple(p), tuple(p+q*.11), .0075, m, 0, 5)
JOBS = {}
def job(i, a):
    K = KINDS[i]; c = pal(i, K['alt'] if a else None); w = max(.95, K['w']/100+.62); shoot(f"pal{i}{'b' if a else ''}", c.build, [dict(), dict(m=1.), dict(shut=1)], (-w, w, -.12, K['h']/50+.62), 235, 14, 9, 22)
for i in range(len(KINDS)):
    for a in (0, 1): JOBS[f"pal{i}{'b' if a else ''}"] = (lambda i=i, a=a: job(i, a))

"""The 20 Critter choir singers, two colors each. Four pictures each: mouth closed, half open, wide open, eyes shut
(drum, shake: resting, left hit, right hit, eyes shut; chicks: all closed, then each of the three singing)."""
from critter import *
from pals import natural
COL = dict(bass=[['#6f5bd0', '#a794f0', '#8fe08a'], ['#2f8f86', '#7fd3c0', '#ffd23c']], drum=[['#d9772c', '#fff0c8', '#c8301f'], ['#5a9ad8', '#fff0c8', '#3c4fc0']], shake=[['#6cb544', '#c9f08a', '#ff5fa2'], ['#d95fa8', '#ffc0e2', '#6cc544']],
 lead=[['#ff5fa2', '#ffd23c', '#3f9a5c'], ['#a765d8', '#ffb0d0', '#2f9c78']], trio=[['#2fa8b0', '#b8f2e6', '#ffd23c'], ['#e0604a', '#ffd9b8', '#5fd0c8']], plink=[['#8f7bd0', '#d8ceff'], ['#e59a3c', '#ffe6b0']], wub=[['#f0b92c', '#ef8a35', '#e8402f'], ['#8bc05a', '#3f9a5a', '#ffe14d']],
 bop=[['#3f80e0', '#9fd0ff', '#ffd23c'], ['#e0503f', '#ffb09a', '#8fe3f7']], bird=[['#d8382a', '#ffd9a0', '#d9a03e'], ['#39a0de', '#e8fbff', '#d9803c']], yeti=[['#f4f7ff', '#8fb8d8', '#e84f8c'], ['#c9b8f0', '#f0c0d4', '#3098c8']], horn=[['#8f9ab0', '#e0a8b4', '#d9a53d'], ['#d890a8', '#f0d0a8', '#a8b8c8']],
 owl=[['#9a6034', '#f0dca8', '#ffb52e'], ['#7d6bc0', '#e4dcff', '#ff8a3c']], cat=[['#e8923d', '#fff0d8', '#c8603f'], ['#5b6180', '#dfe4ff', '#d07a98']], robot=[['#9fb4c8', '#39d0d8', '#ff5f5f'], ['#e0b83c', '#ff7ad0', '#4a7fd0']], ghost=[['#e9f3ff', '#a9c8f5', '#ff8fb0'], ['#c8f5d8', '#86d8a8', '#ff9f5a']],
 croc=[['#4f9a50', '#d8e0a0', '#d98a45'], ['#d86a7a', '#ffe3c0', '#7a5cc0']], diva=[['#f0a8b8', '#a83fc0', '#e8c05c'], ['#c0987a', '#1f9f8f', '#d06a98']], strum=[['#c0683f', '#ffe8c0', '#5b3422'], ['#48a090', '#fff0d0', '#2f4f8f']], chicks=[['#f8d84d', '#ff8a1f', '#8a5c38'], ['#bfdcf0', '#f08a9e', '#6a5480']], frog=[['#76b83a', '#f0f0b0', '#3f8a3f'], ['#a878d8', '#ffe0f5', '#6a3fa0']])
N_ = lambda c, k=.86: natural(c, k)
def feet(x, col, r=(.2, .24, .1), y=-.08): return both(ell((x, y, .08), r, col, k=.05, fur=.5))
wood = lambda c='#a8743c': bark(c)
def bass(C, f):
    a, b, d = [N_(c) for c in C]; P = [ell((0, .02, .72), (.88, .62, .74), a), ell((0, -.18, .5), (.62, .5, .44), b, k=.12), feet(.46, a*.7, (.3, .3, .13)), both(cap((.78, -.1, .75), (.9, -.38, .32), .15, .13, a*.9)), both(ell((.3, -.42, 1.12), (.2, .15, .12), a, k=.08))]
    return Critter(P, 'fur', .10, 60000, [(-.28, 1.03, .155), (.28, 1.03, .155)], [dict(z=.68, w=.5, h=.34, smile=.12, deep=.3, teeth=[(-.5, 0, .2), (.5, 0, .2), (-.75, 0, .1), (.75, 0, .1)])], [horn((s*.42, 0, 1.3), (s*.6, -.05, 1.8), .14, bend=.02) for s in (-1, 1)]+[nose(0, .87, (.11, .06, .07), P, '#241828')], '#6a8a1a', tuple(a*.55))
def drumsticks(f, arm, col):
    hit = f.get('hit', 0)
    for i, s in enumerate((-1, 1)):
        up = hit != i+1; h = A([s*.62, -.52, .78 if up else .62]); tube([(s*.56, -.15, .85), (s*.76, -.38, .68), tuple(h)], [.1, .085, .08], arm, 16); tip = A([s*.2, -.72, .98]) if up else A([s*.16, -.74, .5]); q = h-(tip-h)*.25; tube([tuple(q), tuple(tip)], [.024, .02], wood('#d9a860'), 10); ball(tuple(tip), .05, plain('#f4e6c8', .4))
def drum(C, f):
    a, b, d = [N_(c) for c in C]; P = [ell((0, 0, .62), (.62, .5, .62), a), ell((0, -.05, 1.03), (.5, .42, .38), a, k=.12), both(ell((.42, .02, 1.33), (.16, .08, .16), a, k=.04)), both(dict(ell((.42, -.08, 1.33), (.09, .07, .09), b*.7, k=.03, fur=.5), mode='paint')), feet(.3, a*.5), ell((0, -.36, .93), (.2, .16, .14), b, k=.08, fur=.6)]
    def dr(f):
        th = math.radians(68); o = Vector((0, -.56, .4)); n = Vector((0, -math.sin(th), math.cos(th))); 
        for t, r, m in ((-.14, .37, shiny(C[2], .25)), (.0, .372, shiny(C[2], .25)), (.012, .39, metal((.85, .65, .3))), (.03, .39, metal((.85, .65, .3))), (.034, .36, plain('#f0e2c0', .6, .3, 9))): pass
        tube([tuple(o-n*.2), tuple(o+n*.06)], [.4, .4], shiny(tuple(d*.9), .25), 48); tube([tuple(o+n*.03), tuple(o+n*.075)], [.425, .425], metal((.85, .62, .28)), 48); tube([tuple(o+n*.06), tuple(o+n*.085)], [.38, .38], plain('#efe0bc', .6, .3, 9), 48)
        drumsticks(f, plain(tuple(a*.8), .8, .5, 40), a)
    return Critter(P, 'fur', .07, 52000, [(-.2, 1.12, .125), (.2, 1.12, .125)], [dict(z=.875, w=.12, h=.08)], [nose(0, .99, (.06, .04, .042), P), dr], '#4a2810', tuple(a*.55))
def shake(C, f):
    a, b, d = [N_(c) for c in C]; P = [ell((0, 0, .42), (.47, .42, .42), a), ell((0, 0, .85), (.3, .28, .3), a, k=.2), feet(.18, a*.8, (.16, .2, .09))]
    def x(f):
        m = leafmat(C[2]); [leafmesh((0, 0, 1.1), (math.cos(q), math.sin(q), .8), .36, .1, m, .3) for q in np.linspace(.3, 6.0, 6)]; tube([(0, 0, 1.08), (.02, 0, 1.2)], [.035, .03], bark('#5a6a30')); hit = f.get('hit', 0)
        for i, s in enumerate((-1, 1)):
            up = hit == i+1; h = A([s*.58, -.3, .82 if up else .55]); tube([(s*.4, -.1, .55), (s*.55, -.2, .5), tuple(h)], [.05, .045, .05], skin('skin') if 0 else plain(tuple(a*.9), .4, .2, 40), 12); t = h+A([s*.08, -.05, .30]); tube([tuple(h-A([s*.03, 0, .12])), tuple(t)], [.028, .028], wood('#c89a58'), 10); ball(tuple(t+A([s*.03, 0, .1])), (.15, .15, .19), shiny(C[2], .2)); tube([tuple(t+A([s*.03, 0, .1+z])) for z in (-.03, .03)], [.153, .153], shiny('#f4e6c8', .3), 32)
        pass
    return Critter(P, 'skin', 0, 0, [(-.16, .8, .115), (.16, .8, .115)], [dict(z=.6, w=.2, h=.1, teeth=[(t, 1, .05) for t in (-.6, -.2, .2, .6)])], [x], '#3a4a10', tuple(a*.7), coat=.5)
def lead(C, f):
    m_ = f.get('m', 0); H = 1.5+m_*.08; a, b, d = C; P = [ell((0, 0, H), (.42, .2, .42), N_(b)*.8), ell((0, -.08, H-.05), (.36, .2, .34), N_(b), k=.08)]
    def x(f):
        g = leafmat(d); tube([(0, .05, 0), (.08, .06, .5), (-.05, .08, 1.), (0, .1, H)], [.07, .06, .055, .05], g, 14); pm = leafmat(a, .45, veins=True)
        for lay in range(2):
            for i in range(13): q = i/13*math.tau+lay*.24; leafmesh((math.cos(q)*.36, .05+lay*.05, H+math.sin(q)*.36), (math.cos(q), -.25+lay*.2, math.sin(q)), .42+m_*.04, .115, pm, .15, (0, -1, 0), .2)
        for s in (-1, 1): leafmesh((0, 0, .08), (s, -.3, .35), .8, .16, g, .25); leafmesh((0, .05, .45), (s*.8, -.1, .5), .5, .11, g, .3)
    return Critter(P, 'fur', .03, 30000, [(-.15, H+.08, .115), (.15, H+.08, .115)], [dict(z=H-.14, w=.16, h=.15)], [x], '#4a2810', tuple(N_(b)*.5))
def trio(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); hs = [(-.56, 1.04+m*.06), (0, 1.4+m*.06), (.56, 1.04+m*.06)]; P = [ell((0, 0, .42), (.66, .5, .42), a), ell((0, -.2, .36), (.46, .36, .32), b, k=.1), feet(.4, a*.7, (.22, .26, .1))]; eyes = []; mo = []; parts = []
    for x, z in hs: y = -.1 if x else .05; P += path([(x*.45, .05, .6), (x*.95, .1, z-.42), (x, y, z-.1)], [.17, .12, .12], a, k=.08); P += [ell((x, y-.04, z), (.26, .27, .24), a, k=.06), ell((x, y-.26, z-.08), (.17, .14, .1), a*1.1, k=.08)]
    PF = flat(P)
    for x, z in hs: eyes += [(x-.11, z+.07, .085), (x+.11, z+.07, .085)]; mo.append(dict(x=x, z=z-.1, w=.13, h=.11)); parts += [horn((x+s*.09, .05, z+.18), (x+s*.14, .1, z+.42), .045, '#d8b45a', 0) for s in (-1, 1)]
    parts.append(lambda f: [leafmesh((0, .4, .5), (q, .3, .8), .4, .1, membrane(C[2], .9), .1, (0, -1, 0)) for q in (-1, -.4, .4, 1)])
    return Critter(P, 'scale', 0, 0, eyes, mo, parts, '#c88a10', tuple(a*.6), res=190, slit=True, sscale=1.2)
def plink(C, f):
    a, b = [N_(c) for c in C]; P = [*path([(-.85, .05, .06), (-.3, 0, .16), (.3, -.05, .17), (.55, -.1, .3), (.64, -.12, .5)], [.05, .15, .18, .17, .2], a, k=.1), ell((.64, -.16, .56), (.29, .26, .24), a, k=.08), ell((0, -.05, .02), (.75, .24, .05), a*.8, k=.05)]
    def x(f):
        for i, c in enumerate(('#e8402f', '#ff9030', '#ffd21f', '#5cb83c', '#2f9ae0')): q = -1.15+i*.5; o = Vector((-.2, .06, .28)); d = Vector((math.sin(q), 0, math.cos(q))); L = .84-i*.05; tube([tuple(o+d*.05), tuple(o+d*(L+.04))], [.115, .115], metal(tuple(lin(c)*.9+.03), .3), 28); ball(tuple(o+d*(L+.04)), .115, metal(tuple(lin(c)*.9+.03), .3)); ball(tuple(o+d*.2+Vector((0, -.11, 0))), .03, metal((.9, .85, .7)))
        for s in (-1, 1): tube([(.64+s*.1, -.15, .72), (.64+s*.17, -.18, .92)], [.03, .022], plain(tuple(a), .3), 10); ball((.64+s*.175, -.18, .94), .055, plain(tuple(b*.9), .25, coat=.8))
    return Critter(P, 'skin', 0, 0, [(.52, .62, .105), (.76, .62, .105)], [dict(x=.64, z=.44, w=.13, h=.09)], [x], '#4a2810', tuple(a*.7), coat=.9, sscale=.7)
def wub(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); g = .165+m*.12; P = [ell((0, 0, .17+i*g), (.47-abs(i-1)*.03, .42, .165), b if i % 2 else a, k=.03) for i in range(5)]; z = .5+4*g; P += [ell((0, -.03, z), (.42, .39, .37), a, k=.05), ell((0, -.3, z-.12), (.2, .16, .13), '#fff0d0', k=.08, fur=.6)]
    return Critter(P, 'fur', .085, 62000, [(-.16, z+.09, .125), (.16, z+.09, .125)], [dict(z=z-.13, w=.2, h=.16)], [lambda f: [(tube([(s*.14, 0, z+.3), (s*.2, -.05, z+.48), (s*.32, -.08, z+.52)], [.018, .015, .013], plain('#2a1a10', .4), 8), ball((s*.34, -.08, z+.53), .065, plain(tuple(d), .5, .5, 40))) for s in (-1, 1)]], '#4a2810', tuple(a*.5))
def bop(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); P = [ell((0, 0, .72), (.55, .48, .52), a), both(cap((.2, 0, .3), (.22, -.03, .08), .07, .07, a*.7, k=.05, fur=.4)), both(ell((.26, -.12, .05), (.14, .2, .06), d*.8, k=.03, fur=.1)), both(cap((.5, -.05, .7), (.66, -.2, .5), .09, .07, a*.9))]
    return Critter(P, 'fur', .15, 62000, [(0, .9, .26)], [dict(z=.5, w=.23, h=.17, teeth=[(-.5, 1, .07), (.5, 1, .07)])], [lambda f: [(tube([(s*.14, 0, 1.15), (s*.2, -.03, 1.36), (s*(.32-m*.1), -.05, 1.44+m*.08)], [.025, .02, .018], plain(tuple(a*.5), .5), 8), ball((s*(.33-m*.1), -.05, 1.47+m*.08), .085, plain(tuple(d), .35, coat=.5))) for s in (-1, 1)]], '#2a7a4a', tuple(a*.55), dict(wild=.4), pupil=.45)
def bird(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); P = [ell((-.02, 0, .55), (.5, .42, .4), a), ell((.06, -.02, .95), (.35, .33, .32), a, k=.14), ell((.08, -.22, .5), (.32, .28, .3), b, k=.1), *path([(-.4, .1, .45), (-.85, .12, .3)], [.14, .05], a*.8, k=.08)]
    def x(f):
        br = metal(tuple(lin('#e0a040')), .15); t = .25+m*.45; o = Vector((.18, -.3, .9)); dr = Vector((math.cos(t)*.75, -.5, math.sin(t))).normalized(); tube([tuple(o), tuple(o+dr*.18), tuple(o+dr*.38), tuple(o+dr*.52), tuple(o+dr*.58)], [.1, .055, .06, .14, .24], br, 32); ball(tuple(o+dr*.585), (.17, .17, .17), plain('#2a0f08', .9)); 
        fm = leafmat(tuple(a*.75), .7); wing((-.32, -.28, .72), -1, .5, fm, 8, 10+m*70, -60+m*50, .08)
        for i in range(5): leafmesh((.0, 0, 1.22), (-.6+i*.22, .1, 1), .3-abs(i-2)*.03, .05, leafmat(C[2], .6), -.2, (0, -1, 0))
        for s in (-1, 1):
            lg = plain(tuple(d*.7), .5, .5, 60); tube([(s*.14, 0, .2), (s*.15, -.02, .04)], [.03, .025], lg, 8); [tube([(s*.15, -.02, .035), (s*.15+q*.12, -.18, .02)], [.022, .01], lg, 8) for q in (-1, 0, 1)]
        for i in range(4): leafmesh((-.6, .1, .4), (-1, .1, -.35+i*.18), .42, .06, fm, 0, (0, -1, 0))
    return Critter(P, 'feather', .055, 60000, [(-.09, 1.02, .115), (.25, 1.04, .115)], [], [x], '#5a2a08', tuple(a*.5))
def yeti(C, f):
    a, b, d = C[0], N_(C[1]), N_(C[2]); a = lin(a)*.8; m = f.get('m', 0); P = [ell((0, 0, .8), (.64, .5, .8), a), ell((0, .02, 1.3), (.5, .42, .42), a, k=.15), ell((0, -.33, 1.17), (.36, .16, .3), b, k=.06, fur=.05), feet(.3, b, (.24, .3, .11))]; up = m*.9
    for s in (-1, 1): h = (s*(.8+.05*up), -.2, .5+up*.95); P += path([(s*.52, 0, 1.08), (s*.76, -.05, .85+up*.4), h], [.16, .14, .13], a, k=.08)+[ell((h[0], h[1]-.03, h[2]-.1+up*.25), .13, b, k=.05, fur=.05)]
    def hat(f):
        k = plain(tuple(d), .9, 0); km = Mat('knit'); w = km.n('TexWave', {'Vector': km.co(), 'Scale': 7., 'Distortion': 1., 'Detail': 1}, bands_direction='Z').outputs[1]; w2 = km.n('TexWave', {'Vector': km.co(), 'Scale': 9., 'Distortion': 1.}, bands_direction='X').outputs[1]; h = km.math('MULTIPLY', w, w2); km.bsdf(col=km.mul(tuple(d), km.ramp(h, [(0, .55), (1, 1.2)]).outputs[0]), rough=.95, normal=km.bump(h, .8, .03), sheen=.5)
        tube([(0, 0, 1.52), (0, .01, 1.6), (0, .02, 1.75), (0, .03, 1.88), (0, .03, 1.93)], [.5, .5, .4, .2, .04], km, 48); tube([(0, 0, 1.44), (0, 0, 1.58)], [.54, .54], km, 48); V, F = sculpt([ell((0, .03, 1.98), .1)], 30); hair(V, F, np.full(len(V), .09), np.tile(A([.85, .8, .7]), (len(V), 1)), 6000, wild=.7, droop=.2)
    return Critter(P, 'fur', .17, 70000, [(-.15, 1.24, .115), (.15, 1.24, .115)], [dict(z=1.0, w=.18, h=.17, teeth=[(-.6, 0, .07), (.6, 0, .07)])], [hat, nose(0, 1.1, (.06, .045, .04), P, '#3a4a60')], '#2f6aa0', tuple(b*.8), thick=.006)
def elephant(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); P = [ell((0, .05, .55), (.55, .5, .55), a), ell((0, -.02, 1.08), (.46, .42, .42), a, k=.15), both(ell((.68, .1, 1.02), (.36, .06, .42), a, rot=(0, 0, 18), k=.08)), both(dict(ell((.7, -.02, 1.02), (.27, .1, .32), b, k=.08), mode='paint')), feet(.3, a*.85, (.22, .25, .14))]
    q = m*.55; tr = [(0, -.38, 1.02), (0, -.62, .82+q*.1), (.1, -.78, .55+q*.35), (.34, -.86, .42+q*.75), (.52, -.88, .55+q*.9)]; P += path(tr, [.17, .13, .105, .09, .085], a, k=.07)
    def x(f): e = Vector(tr[-1]); dr = Vector((.8, -.55, .35+m*.5)).normalized(); br = metal(tuple(lin(C[2])), .14); tube([tuple(e-dr*.05), tuple(e+dr*.1), tuple(e+dr*.22), tuple(e+dr*.3)], [.085, .1, .17, .28], br, 32); ball(tuple(e+dr*.29), .2, plain('#2a1206', .9))
    return Critter(P, 'skin', 0, 0, [(-.2, 1.16, .1), (.2, 1.16, .1)], [], [x]+[lambda f, s=s: tube([(s*.17, -.35, .92), (s*.21, -.52, .82), (s*.22, -.6, .9)], [.045, .035, .008], tooth(), 12) for s in (-1, 1)], '#5a3a18', tuple(a*.7), res=180, coat=.05, sscale=1.6, rough=lambda G: .006*np.sin(G[:, 2]*70+np.sin(G[:, 0]*25)*1.5))
def owl(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); P = [ell((0, 0, .6), (.54, .46, .6), a), ell((0, 0, 1.12), (.48, .42, .34), a, k=.14), ell((0, -.2, .48), (.36, .33, .42), b, k=.1), both(ell((.21, -.32, 1.12), (.2, .1, .2), b, k=.05, fur=.6)), both(cap((.3, -.05, 1.35), (.46, -.02, 1.6), .1, .02, a*.6, k=.07, fur=1.6))]
    def x(f):
        wing((-.46, -.1, .95), -1, .62, leafmat(tuple(a*.6), .7), 8, -35+m*55, -95+m*45, .09); wing((.46, -.1, .95), 1, .62, leafmat(tuple(a*.6), .7), 8, -35+m*55, -95+m*45, .09); y = front(flat(P), 0, 1.0); k = shiny('#d89a2c', .3); tube([(0, y+.05, 1.06), (0, y-.09, 1.02), (0, y-.13, .9)], [.08, .06, .008], k, 16); m > .3 and tube([(0, y+.04, .96), (0, y-.06, .9-m*.05), (0, y-.09, .87-m*.08)], [.06, .04, .008], shiny('#a86a20', .35), 12)
        for s in (-1, 1): [tube([(s*.17, -.2, .1), (s*.17+q*.1, -.42, .05), (s*.17+q*.13, -.48, .0)], [.045, .035, .008], shiny('#d8a040', .5), 8) for q in (-1, 0, 1)]
    return Critter(P, 'feather', .065, 62000, [(-.21, 1.13, .15), (.21, 1.13, .15)], [], [x], C[2], tuple(a*.5), pupil=.5)
def cat(C, f):
    a, b, d = [N_(c) for c in C]; P = [ell((0, .05, .42), (.42, .4, .44), a), ell((0, -.12, .4), (.24, .3, .34), b, k=.08), ell((0, -.05, 1.1), (.52, .42, .4), a, k=.06), both(ell((.12, -.4, .98), (.14, .1, .1), b, k=.06, fur=.5)), both(cap((.32, 0, 1.36), (.45, .02, 1.66), .16, .03, a, k=.05)), both(dict(ell((.37, -.1, 1.45), (.07, .08, .13), '#e0a0a0', k=.04, fur=.3), mode='paint')), feet(.2, b, (.13, .2, .09), -.2), *path([(.3, .3, .15), (.75, .35, .2), (.95, .3, .6), (.8, .28, .85)], [.1, .1, .1, .08], a, k=.05, fur=1.2)]
    for z, x in ((1.42, 0), (1.36, .13), (1.36, -.13), (.7, .42), (.7, -.42), (.45, .44), (.45, -.44), (1.05, .52), (1.05, -.52), (1.2, .5), (1.2, -.5)): P.append(dict(ell((x, -.1, z), (.035 if abs(x) < .2 else .16, .5, .1 if abs(x) < .2 else .03), d*.7, k=.05), mode='paint'))
    return Critter(P, 'fur', .06, 70000, [(-.21, 1.15, .13), (.21, 1.15, .13)], [dict(z=.93, w=.12, h=.15, teeth=[(-.5, 1, .05), (.5, 1, .05)])], [nose(0, 1.03, (.05, .035, .035), P, '#c8707a'), lambda f: [tube([(s*.15, -.48, .98+i*.03), (s*.45, -.58, 1.0+i*.06), (s*.75, -.5, .97+i*.1)], [.004, .004, .0015], plain('#f8f8f8', .3), 5) for s in (-1, 1) for i in range(3)]], '#5a9a2a', tuple(a*.55), slit=False, pupil=.6)
def bx(c, r, mat, bev=.06, rot=None):
    x, y, z = r; o = mesh([(sx*x, sy*y, sz*z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 5; o.location = c
    if rot: o.rotation_euler = [math.radians(q) for q in rot]
    return o
class Robot:
    def __init__(s, C): s.C = C
    def build(s, f):
        a, b, d = s.C; m = f.get('m', 0); bo = Mat('paint'); n = bo.noise(9, 8, .7); w = bo.ramp(n, [(.56, 0.), (.64, 1.)]).outputs[0]; bo.bsdf(col=bo.mul(bo.mul(tuple(lin(a)), bo.ramp(n, [(.3, .8), (.7, 1.1)]).outputs[0]), (.30, .22, .17), bo.math('MULTIPLY', w, .7), 'MIX'), metal=.75, rough=bo.math('ADD', .25, bo.math('MULTIPLY', w, .4)), coat=.4, normal=bo.bump(n, .1, .01)); dk = metal((.12, .12, .14), .35); st = metal((.6, .6, .62), .25)
        bx((0, 0, .44), (.44, .32, .28), bo, .08); bx((0, 0, 1.07), (.52, .4, .35), bo, .12); tube([(0, 0, .7), (0, 0, .76)], [.16, .16], dk); tube([(0, 0, 1.4), (0, 0, 1.56)], [.02, .02], st, 10); ball((0, 0, 1.62), .1, plain(d, .2, glow=.6+m*3, emit=tuple(lin(d)), coat=1.))
        for q in (-1, 1):
            tube([(q*.26, -.12, .1), (q*.26, .12, .1)], [.14, .14], plain('#1c1a1e', .8, .5, 30), 32); tube([(q*.26, -.15, .1), (q*.26, -.12, .1)], [.07, .07], st, 24); tube([(q*.52, -.05, 1.07), (q*.6, -.05, 1.07)], [.1, .1], st, 24)
            up = m*.5; tube([(q*.44, -.02, .55), (q*.62, -.1, .42+up*.5), (q*.7, -.2, .3+up)], [.05, .05, .05], dk, 14); [tube([(q*.7, -.2, .28+up), (q*.7+z*.07, -.22, .2+up), (q*.7+z*.03, -.22, .12+up)], [.03, .028, .015], st, 10) for z in (-1, 1)]
            tube([(q*.24, -.36, 1.18), (q*.24, -.44, 1.18)], [.165, .165], dk, 36); c = tuple(lin(b)); 
            if f.get('shut'): tube([(q*.24-.1, -.45, 1.18), (q*.24+.1, -.45, 1.18)], [.02, .02], plain(b, .3, glow=2, emit=c), 10)
            else: ball((q*.24, -.42, 1.18), (.14, .07, .14), plain('#050608', .1, coat=1.)); ball((q*.24, -.455, 1.18), (.085, .05, .085), plain(b, .1, glow=1.5, emit=c, coat=1.)); ball((q*.24-.04, -.5, 1.22), .02, plain('#ffffff', .1, glow=3., emit=(1, 1, 1)))
            for z in (.3, .58): ball((q*.38, -.33, z), .022, st)
        bx((0, -.38, .89), (.27, .04, .085), dk, .03)
        for i in range(7): h = .012+m*.055*abs(math.sin(i*1.9+1)); bx((-.2+i*.066, -.43, .89), (.02, .006, h), plain(b, .3, glow=1.6, emit=tuple(lin(b))), .004)
        for i, c in enumerate((d, b, '#6cc544', '#ffb52e')): ball((-.27+i*.18, -.32, .45), .058, plain(c, .15, glow=.5, emit=tuple(lin(c)), coat=1.))
def ghost(C, f):
    a, b, d = [N_(c, .95) for c in C]; m = f.get('m', 0)
    def mat():
        q = Mat('gh'); lw = q.n('LayerWeight', {0: .45}).outputs[1]; z = q.n('SeparateXYZ', {0: q.co()}).outputs[2]; q.bsdf(col=tuple(a), rough=.35, sss=.6, sscale=.2, emit=tuple(b), glow=q.math('MULTIPLY', lw, .55), alpha=q.math('MULTIPLY', q.math('ADD', .55, q.math('MULTIPLY', lw, .5)), q.ramp(z, [(.0, 0.), (.42, 1.)]).outputs[0]), coat=.3, normal=q.bump(q.noise(3, 3), .2, .05)); return q
    P = [ell((0, 0, 1.05), (.5, .42, .5), a), cap((0, 0, 1.0), (0, .02, .35), .48, .46, a, k=.1), both(cap((.44, -.1, .85), (.74+.04*m, -.2, .72+m*.38), .1, .08, a))]+[ell((math.cos(q)*.4, math.sin(q)*.36, .2), (.15, .15, .3), a, k=.08) for q in np.linspace(0, math.tau, 8, endpoint=False)]
    return Critter(P, 'skin', 0, 0, [(-.19, 1.15, .13), (.19, 1.15, .13)], [dict(z=.88, w=.12, h=.22, tongue=None)], [], '#2a2a6a', tuple(a*.7), mat=mat, pupil=.7)
def croc(C, f):
    a, b, d = [N_(c) for c in C]; o = f.get('m', 0); P = [ell((-.02, .05, .55), (.42, .4, .56), a), ell((.06, -.14, .45), (.28, .28, .4), b, k=.08), feet(.22, a*.8, (.18, .24, .09)), *path([(-.25, .25, .2), (-.65, .3, .14), (-.95, .25, .1)], [.2, .12, .03], a), both(cap((.36, -.1, .62), (.5, -.35, .5), .08, .06, a*.9)), ell((.05, -.05, 1.08), (.32, .32, .3), a, k=.1), both(ell((.17, -.12, 1.3), (.12, .12, .1), a, k=.06))]
    dr = A([.62, -.62]); u = .30*o; l = -.32*o; J = lambda t, e, z: (.08+dr[0]*t*math.cos(e), -.1+dr[1]*t*math.cos(e), z+t*math.sin(e)); P += path([J(.05, u, 1.07), J(.5, u, 1.06), J(.86, u, 1.05)], [.2, .14, .12], a, k=.04)+path([J(.05, l, .95), J(.5, l, .92), J(.8, l, .92)], [.16, .1, .085], b, k=.015)
    def x(f):
        for i in range(5):
            for s in (-1, 1):
                n = A([.7, .7])*s*.085; t = .4+i*.1; p = A(J(t, u, .97)); q = A(J(t, l, 1.0)); p[:2] += n; q[:2] += n; spike(tuple(p), tuple(p-A([0, 0, .1])), .025, tooth()); (o > .1) and spike(tuple(q-A([0, 0, .02])), tuple(q+A([0, 0, .08])), .022, tooth())
        [horn((-.3-i*.02, .3, 1.1-i*.24), (-.42-i*.02, .42, 1.22-i*.24), .07, C[2], 0) for i in range(4)] and [horn((-.3-i*.02, .3, 1.1-i*.24), (-.44-i*.02, .42, 1.24-i*.24), .08, C[2], 0, C[2])(f) for i in range(4)]
        if o > .1: tube([J(.1, l*.4, .98), J(.4, l*.8, .99), J(.62, l*.8, 1.0)], [.08, .08, .04], plain('#d9606a', .3, coat=.7, sss=.3, sscale=.05), 14)
        for s in (-1, 1): p = A(J(.9, u, 1.14)); p[:2] += A([.7, .7])*s*.05; ball(tuple(p), .022, plain('#141210', .6))
    return Critter(P, 'scale', 0, 0, [(-.05, 1.34, .1, 0, -.24), (.27, 1.34, .1, 0, -.18)], [], [x], '#c8a010', tuple(a*.7), res=190, slit=True, sscale=1.1)
def diva(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); P = [ell((0, 0, 1.28), (.43, .38, .38), a), ell((0, 0, .85), (.26, .22, .3), a, k=.06), both(ell((.44, .02, 1.5), (.12, .05, .14), a, k=.06)), ell((0, -.36, 1.23), (.15, .12, .1), a*A([1, .8, .82]), k=.05)]
    for s in (-1, 1): P += path([(s*.24, 0, .95), (s*(.5+.1*m), -.15, .72+m*.35), (s*(.55+.2*m), -.35, .7+m*.75)], [.07, .06, .055], a, k=.05)
    def x(f):
        sat = Mat('satin'); w = sat.noise(3, 4); g = sat.co('Generated'); sat.bsdf(col=tuple(b), rough=.28, sheen=.8, spec=.8, normal=sat.bump(w, .3, .05)); n = 96; V = []; F = []
        for j in range(26):
            t = j/25; r = .25+.42*t**1.5; z = .98-t*.96
            for i in range(n): q = i/n*math.tau; rr = r*(1+.09*t*math.sin(q*13+math.sin(t*5))); V.append((rr*math.cos(q), rr*math.sin(q)*.85, z))
        F = [(j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n) for j in range(25) for i in range(n)]; o = mesh(V, np.array(F), sat); o.modifiers.new('s', 'SOLIDIFY').thickness = .02; g = metal((.95, .8, .5), .15); R = np.random.default_rng(2); [ball((V[k][0]*1.01, V[k][1]*1.01, V[k][2]), .012, g, seg=12) for k in R.integers(n*3, n*26, 90)]
        hv, hf = sculpt([ell((0, .08, 1.45), (.45, .38, .3)), ell((0, .05, 1.82), .2, k=.04), dict(ell((0, -.36, 1.25), (.42, .34, .36), k=.03), mode='cut')], 90); hc = np.tile(d*.9, (len(hv), 1)); mesh(hv, hf, plain(tuple(d*.4), .6)); hair(hv, hf, np.full(len(hv), .05), hc, 30000, droop=.95, wild=.05, clump=.2)
        [ball((math.sin(q)*.27, -math.cos(q)*.24, .93-.05*math.cos(q)), .042, shiny('#f8f0e4', .12, sss=.2, sscale=.02), seg=20) for q in np.linspace(-1.5, 1.5, 11)]; y = front(flat(P), 0, 1.24); [ball((s*.05, y-.0, 1.24), (.022, .02, .03), plain('#7a3040', .6)) for s in (-1, 1)]
    return Critter(P, 'skin', 0, 0, [(-.18, 1.36, .105), (.18, 1.36, .105)], [dict(z=1.09, w=.15, h=.16)], [x], '#3a6a8a', tuple(b*.7+.1), coat=.15)
def strum(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); P = [ell((0, 0, .7), (.58, .5, .6), a), ell((0, -.25, 1.06), (.3, .24, .22), '#e8c8a0', k=.1, fur=.4), both(ell((.4, 0, 1.3), (.14, .07, .15), a*.8, k=.05, fur=.5)), feet(.28, a*.5)]
    def x(f):
        w = Mat('wd'); mp = w.n('Mapping', {0: w.co(), 'Scale': (1, 1, .12)}); n = w.noise(18, 6, .6, mp.outputs[0]); w.bsdf(col=w.mul(w.ramp(n, [(.3, '#a8662c'), (.7, '#e0a860')]).outputs[0], 1.) if 0 else w.ramp(n, [(.3, '#9a5a26'), (.7, '#d89a50')]).outputs[0], rough=.22, coat=.8, crough=.06); y = -.56; tube([(0, y+.14, .44), (0, y, .44)], [.34, .34], w, 56); tube([(0, y+.02, .44), (0, y-.012, .44)], [.35, .35], bark('#4a2a18'), 56); tube([(0, y-.0, .44), (0, y-.014, .44)], [.33, .33], w, 56); tube([(0, y-.01, .44), (0, y-.02, .44)], [.12, .12], plain('#160c08', .9), 36)
        [tube([(-.16+i*.08, y-.045, .74), (-.16+i*.08+m*.012*(-1)**i, y-.05, .44), (-.16+i*.08, y-.045, .14)], [.006]*3, metal((.95, .85, .6)), 6) for i in range(5)]; bx((0, y-.03, .17), (.22, .02, .02), bark('#3a2014'), .01); bx((0, y-.03, .72), (.22, .02, .015), bark('#3a2014'), .01)
        q = m*.36; am = plain(tuple(a*.7), .8, .5, 40); tube([(-.5, -.15, .78), (-.68, -.45, .6), (-.42, -.68, .42)], [.09, .08, .07], am, 14); tube([(.5, -.15, .78), (.72, -.5, .66), (.44-q, -.74, .46)], [.09, .08, .07], am, 14)
    return Critter(P, 'fur', .2, 42000, [(-.17, 1.16, .11), (.17, 1.16, .11)], [dict(z=.93, w=.12, h=.08)], [x, nose(0, 1.05, (.05, .04, .04), P)], '#3a2010', tuple(a*.5), dict(droop=.3, wild=.22, clump=.1, curl=.02), thick=.011)
def chicks(C, f):
    a, b, d = [N_(c) for c in C]; w = f.get('who', 0); hs = [(-.45, .58), (0, .78), (.45, .58)]; P = []; eyes = []; parts = []
    for i, (x, z) in enumerate(hs): z += .12*(w == i+1); y = -.05 if x else .12; P += [cap((x*.8, .05, .15), (x, y, z), .22, .24, a, k=.04), ell((x, y, z), (.28, .27, .27), a, k=.05)]; eyes += [(x-.11, z+.06, .075), (x+.11, z+.06, .075)]
    def x(f):
        for i, (x, z) in enumerate(hs):
            z += .12*(w == i+1); o = .1*(w == i+1); y = (-.05 if x else .12)-.26; k = shiny(C[1], .35); tube([(x, y+.06, z-.03), (x, y-.05, z-.03+o*.3), (x, y-.13, z-.05+o*.5)], [.07, .045, .006], k, 14); tube([(x, y+.06, z-.07), (x, y-.03, z-.08-o*.5), (x, y-.09, z-.09-o)], [.055, .035, .006], k, 14); [leafmesh((x, y+.2, z+.24), (q, -.1, 1), .12, .02, leafmat(C[0]), -.3, (0, -1, 0)) for q in (-.4, .1, .5)]
        R = np.random.default_rng(3); tw = [bark(c) for c in ('#6b4a2c', '#8a6a42', '#a88a58')]
        for i in range(330): q = R.uniform(0, math.tau); z = R.uniform(.02, .36); r = .52+z*.75+R.uniform(-.06, .04); L = R.uniform(.25, .55); pts = [((r+R.uniform(-.03, .03))*math.cos(q+t*L), (r)*math.sin(q+t*L)*.72, z+R.uniform(-.05, .05)) for t in (-.7, 0, .7)]; tube(pts, [.008, .013, .006], tw[i % 3], 5)
        tube([(0, .02, .02), (0, .02, .3)], [.5, .66], bark('#4a3420'), 40).scale = (1, .72, 1)
    return Critter(P, 'fur', .075, 60000, eyes, [], [x], '#1a1008', tuple(a*.5), dict(wild=.4, droop=.4), pupil=.9)
def frog(C, f):
    a, b, d = [N_(c) for c in C]; m = f.get('m', 0); P = [ell((0, .05, .5), (.62, .5, .5), a), ell((0, -.05, .75), (.58, .46, .32), a, k=.1), both(ell((.58, .1, .28), (.27, .36, .27), a, k=.06)), both(ell((.3, -.12, 1.05), (.2, .2, .2), a, k=.05)), ell((0, -.26-m*.12, .4), (.42+m*.12, .32+m*.1, .27+m*.08), b, k=.08), both(cap((.36, -.35, .4), (.3, -.52, .08), .09, .07, a, k=.05)), both(*[cap((.3, -.52, .06), (.3+q*.13, -.68, .03), .04, .03, a, k=.03) for q in (-1, 0, 1)]), both(*[cap((.62, -.15, .06), (.68+q*.13, -.36, .03), .045, .03, a, k=.03) for q in (-1, 0, 1)])]
    for x, z in ((-.42, .9), (.1, .98), (.45, .8), (-.6, .42), (.62, .38), (-.1, 1.02), (-.52, .7)): P.append(dict(ell((x, -.2, z), (.07, .5, .055), d*.7, k=.04), mode='paint'))
    return Critter(P, 'skin', 0, 0, [(-.3, 1.08, .16, 0, -.2), (.3, 1.08, .16, 0, -.2)], [dict(z=.74, w=.4, h=.12, smile=.3, tongue='#d9606a')], [], '#d8a020', tuple(a*.7), coat=1., slit=False, irisr=.86, pupil=.55, res=170)
FN = dict(bass=bass, drum=drum, shake=shake, lead=lead, trio=trio, plink=plink, wub=wub, bop=bop, bird=bird, yeti=yeti, horn=elephant, owl=owl, cat=cat, robot=lambda C, f: Robot(C), ghost=ghost, croc=croc, diva=diva, strum=strum, chicks=chicks, frog=frog)
def job(k, two):
    C = COL[k][two]; fr = [dict(), dict(hit=1), dict(hit=2), dict(shut=1)] if k in ('drum', 'shake') else [dict(who=i) for i in range(4)] if k == 'chicks' else [dict(), dict(m=.5), dict(m=1.), dict(shut=1)]
    shoot(f'choir_{k}{two}', lambda f: FN[k](C, f).build(f), fr, (-1.25, 1.3, -.25, 2.45), 185, 8, 9, 22)
JOBS = {f'choir_{k}{t}': (lambda k=k, t=t: job(k, t)) for k in FN for t in (0, 1)}

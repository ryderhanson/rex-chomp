"""Build a buddy: every piece of the friends, the monsters and the trainer. The names and sizes match build/parts.js (100 of its units = 1 here).
Pieces that take a color are rendered in a neutral white (T_ materials), followed by a mask that shows which parts of them are colored."""
from place import *
from choir import bx
from folk import crown
from bits import puffy, star5
import re
from scipy.ndimage import distance_transform_edt
from PIL import ImageDraw
JOBS = {}; PPU = 180
# ---------- Outlines from the cartoon pieces, blown up into round shapes ----------
def outline(d):
    out = []; cur = None; p = (0, 0)
    for cmd, args in re.findall(r'([MLHVQCZ])([^MLHVQCZ]*)', d):
        v = [float(x) for x in re.findall(r'-?\d*\.?\d+', args)]
        if cmd == 'M': cur = [(v[0], v[1])]; out.append(cur); p = cur[0]; v = v[2:]; cmd = 'L'
        if cmd == 'L':
            for i in range(0, len(v), 2): p = (v[i], v[i+1]); cur.append(p)
        elif cmd == 'H': p = (v[0], p[1]); cur.append(p)
        elif cmd == 'V': p = (p[0], v[0]); cur.append(p)
        elif cmd in 'QC':
            k = 4 if cmd == 'Q' else 6
            for i in range(0, len(v), k):
                b = [p]+[(v[i+j], v[i+j+1]) for j in range(0, k, 2)]
                for t in np.linspace(0, 1, 13)[1:]:
                    q = [A(x) for x in b]
                    while len(q) > 1: q = [q[j]*(1-t)+q[j+1]*t for j in range(len(q)-1)]
                    cur.append(tuple(q[0]))
                p = b[-1]
    return out
def blow(d, D, R, res=1.6, polys=None): # D = half the thickness, R = how wide the rounded edge is
    ps = polys or outline(d); al = A([q for p in ps for q in p]); lo, hi = al.min(0)-6, al.max(0)+6; K = 4; w, h = [int(v*K)+1 for v in hi-lo]
    im = Image.new('L', (w, h)); dr = ImageDraw.Draw(im); [dr.polygon([((x-lo[0])*K, (y-lo[1])*K) for x, y in p], fill=255) for p in ps]; M = np.asarray(im) > 127
    S = (distance_transform_edt(M)-distance_transform_edt(~M))/K; xs = np.arange(lo[0], hi[0], res); zs = np.arange(lo[1], hi[1], res); S = S[np.minimum((zs-lo[1])*K, h-1).astype(int)][:, np.minimum((xs-lo[0])*K, w-1).astype(int)]
    ys = np.arange(-D-4, D+4.01, res); f = np.sqrt((R-np.minimum(S, R))[None]**2+(ys[:, None, None]*R/D)**2)-R
    V, F, _, _ = marching_cubes(f.astype(np.float32), 0, spacing=(res, res, res)); return np.stack([V[:, 2]+lo[0], V[:, 0]+ys[0], -(V[:, 1]+lo[1])], 1)/100, F[:, ::-1].copy()
def I(d, mat, D=22, R=22, y=0, res=1.6, fur=0, n=9000, **k):
    V, F = blow(d, D, R, res); V[:, 1] += y/100; o = mesh(V, F, mat, col=np.ones((len(V), 3)), extra={'wet': np.zeros(len(V))})
    if fur: fluff(V, F, fur, n=n, **k)
    return o
def fluff(V, F, L, col=.6, n=9000, tint=True, **k):
    kw = dict(droop=.6, clump=.45, wild=.25, thick=.0075); kw.update(k); o = hair(V, F, np.full(len(V), L), np.tile(A([col]*3, float)*A([1, .985, .97]) if np.isscalar(col) else col, (len(V), 1)), n=n, **kw)
    if tint: o.data.materials[0].name = 'T_hair'
    return o
def B(prims, mat, res=110, fur=0, n=12000, rough=None, **k):
    V, F = sculpt(flat(prims), res, rough); mesh(V, F, mat, col=np.ones((len(V), 3)), extra={'wet': np.zeros(len(V))})
    if fur: fluff(V, F, fur, n=n, **k)
# ---------- Materials: T_ ones take the color of the piece ----------
def T(m): m.m.name = 'T_'+m.m.name; return m
MAIN, LITE, DARK = '#bcb8b4', '#ffffff', '#7f7b78'
tskin = lambda c=MAIN: T(plain(c, .42, .3, 45, sss=.12, sscale=.05, coat=.35, crough=.2))
def tscale(c=MAIN, s=9.):
    m = Mat('scale'); e = m.vor(s, 'DISTANCE_TO_EDGE'); h = m.ramp(e, [(0, 0.), (.12, .8), (.4, 1.)]).outputs[0]; m.bsdf(col=m.mul(m.mul(tuple(lin(c)), m.ramp(h, [(0, .35), (.5, 1.)]).outputs[0]), m.ramp(m.vor(s, out=1), [(0, .8), (1, 1.1)]).outputs[0]), rough=.4, coat=.4, crough=.2, normal=m.bump(h, .6, .03)); return T(m)
tpaint = lambda c=MAIN: T(plain(c, .3, .06, 60, coat=1., crough=.06))
troot = lambda: T(plain('#a8a4a0', .9))
steel = lambda: metal((.62, .64, .67), .25)
gold = lambda: metal((1., .72, .22), .16)
white = lambda: plain('#f4f0ea', .35, .1, 20, coat=.5)
black = lambda: plain('#0c0a0e', .25, coat=1.)
rubber = lambda c: plain(c, .35, .25, 50, coat=.6, crough=.15, sss=.1, sscale=.04)
def gloss(c, **k): return plain(c, .1, .05, 6, coat=1., crough=.03, **k)
def pipe(d, r, mat, y=0, seg=18): # a round tube along an outline
    for p in outline(d): q = [p[0]]+[b for a, b in zip(p, p[1:]) if abs(a[0]-b[0])+abs(a[1]-b[1]) > .5]; q = q if len(q) < 8 else q[::3]+([q[-1]] if (len(q)-1) % 3 else []); tube([(x/100, y/100, -z/100) for x, z in q], [r/100]*len(q), mat, seg); [ball((x/100, y/100, -z/100), r/100, mat, seg=24) for x, z in (q[0], q[-1])]
at = lambda x, z, y=0: (x/100, y/100, -z/100)
def dot(x, z, r, mat, y=0, q=1.): return ball(at(x, z, y), (r/100, r/100*q, r/100), mat, seg=32)
def E(x, z, r, y=-10, iris='#5a3214', look=(0, -1, 0), lid_=0, pupil=.5, irisr=.56, **k): # an eyeball
    eyeball(at(x, z, y), r/100, iris, look=look, pupil=pupil, irisr=irisr, sclera='#f6f1ea', **k)
    if lid_: lid(at(x, z, y), r/100, '#c8c4c0', T(skin('skin', 1, .1)), lid_, look=look, tilt=-10)
# ---------- Rendering ----------
def shootp(name, build, box=(-160, 160, -130, 130), ppu=PPU, tint=True, tilt=4, spp=20, hdr='forest.exr', fire=False):
    x0, x1, zt, zb = [v/100 for v in box]; z0, z1 = -zb, -zt; w, h = int((x1-x0)*ppu), int((z1-z0)*ppu); os.makedirs(OUT, exist_ok=True); ims = []
    for mask in ((0, 1) if tint else (0,)):
        reset(w, h, spp if not mask else 6); light(hdr, .8, 3.3, rim=2.6); cam = camera(0, 0, max(w, h)/ppu, 0, tilt); cam.location += cam.rotation_euler.to_matrix()@Vector(((x0+x1)/2, (z0+z1)/2, 0)); build()
        if fire and not mask: v = bpy.context.scene.view_settings; v.view_transform = 'Standard'; v.look = 'None'; v.exposure = -.75
        if mask:
            s = bpy.context.scene; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.cycles.max_bounces = 1
            for m in bpy.data.materials:
                if not m.use_nodes: continue
                t = m.node_tree; o = next((n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'), None)
                if o: e = t.nodes.new('ShaderNodeEmission'); v = 1. if m.name.startswith('T_') else 0.; e.inputs[0].default_value = (v, v, v, 1); t.links.new(e.outputs[0], o.inputs[0])
        p = f'{OUT}/{name}.{mask}.tmp.png'; render(p); im = Image.open(p).convert('RGBA'); im.load(); os.remove(p)
        if mask: a = np.asarray(im).astype(float); q = np.full(a.shape, 255, np.uint8); q[..., 3] = np.clip(a[..., 0], 0, 255)*(a[..., 3] > 0); im = Image.fromarray(q)
        ims.append(grade(im, 1.25) if not mask else im)
    sheet(name, ims, -x0*ppu, z1*ppu, ppu)
def J(name, fn, box, **k): JOBS[name] = lambda: shootp(name, fn, box, **k)
E_ = lambda x, z, r, ry=None, D=None, y=0, **k: ell(at(x, z, y), (r/100, (D or r*.85)/100, (ry or r)/100), **k)
FL = .11
# ---------- Heads ----------
HB = (-110, 110, -100, 90)
def pumpkin(): m = tskin(); [B([E_(44*s, 2, 32, 48, 40)], m) for s in (-1, 1)]; [B([E_(20*s, 2, 34, 54, 50)], m) for s in (-1, 1)]; B([E_(0, 2, 25, 57, 54)], m); tube([at(2, -46), at(0, -62), at(14, -78)], [.1, .07, .06], bark('#5a7a34'), 12)
def skullh():
    m = tskin(LITE); hole = lambda x, z, r, ry: dict(E_(x, z, r, ry, 30, -52, k=.04), mode='cut'); B([E_(0, -10, 65, 58, 58, k=.05), E_(0, 40, 40, 22, 40, -4, k=.12), hole(-26, -8, 21, 22), hole(26, -8, 21, 22), hole(0, 18, 7, 8)], m, 150, rough=nz(9, .006)); [dot(x, -6, 24, black(), -22) for x in (-25, 25)]
def cathead(): V, F = blow('M-62 -34C-30 -58 30 -58 62 -34C78 -20 80 -4 84 10C72 48 40 52 0 52C-40 52 -72 48 -84 10C-80 -4 -78 -20 -62 -34Z', 50, 48); mesh(V, F, troot()); fluff(V, F, .13, n=16000); [fluff(*blow(d, 6, 5), .08, .16, 900, tint=False) for d in ('M-14 -40V-26L-9 -26V-40Z', 'M-3 -42V-22L3 -22V-42Z', 'M9 -40V-26L14 -26V-40Z') for _ in (0,) if 0]; B([E_(16, 30, 19, 15, 16, -44), E_(-16, 30, 19, 15, 16, -44)], T(plain(LITE, .9)), 60, FL*.6, 3000, col=.95)
def dinoh():
    B([E_(0, -20, 45, 44, 42, k=.2), E_(0, 26, 78, 33, 52, -8, k=.25)], tscale(), 150); B([E_(0, 32, 64, 22, 14, -52, k=.1)], tscale(LITE, 13), 90); [dot(x, 6, 5, black(), -58) for x in (-15, 15)]
def boxh():
    bx((0, 0, 0), (.68, .5, .56), tpaint(), .1); [tube([at(66*s, 1), at(84*s, 1)], [.15, .15], steel()) for s in (-1, 1)]; [dot(x, z, 4.5, steel(), -50) for x in (-55, 55) for z in (-42, 42)]; bx(at(0, -42, -46), (.44, .06, .035), T(plain(LITE, .3, coat=1.)), .02)
HEADS = dict(ball=lambda: B([E_(0, 0, 66, 62, 58)], tskin(), 120, rough=nz(9, .004)), box=boxh, egg=lambda: B([E_(0, 10, 60, 58, 54, k=.05), E_(0, -26, 42, 50, 42, k=.2)], tscale(MAIN, 5.), 120), cat=cathead, dino=dinoh,
    gum=lambda: B([E_(0, 26, 68, 34, 50, k=.1), E_(0, -4, 48, 38, 42, k=.2), E_(0, -40, 27, 32, 26, k=.25)], T(plain(MAIN, .12, .1, 5, sss=.6, sscale=.2, coat=1., crough=.03)), 130), star=lambda: I(STAR, T(plain(MAIN, .35, .6, 60, sss=.2, sscale=.05, coat=.3)), 36, 30, res=1.5),
    fuzz=lambda: B([E_(0, 0, 60, 57, 52)], troot(), 90, .2, 26000, wild=.45), skull=skullh, pump=pumpkin)
STAR = 'M0 -84Q8 -84 13 -72L27 -38L66 -36Q84 -33 72 -20L42 6L54 44Q58 62 40 54L0 32L-40 54Q-58 62 -54 44L-42 6L-72 -20Q-84 -33 -66 -36L-27 -38L-13 -72Q-8 -84 0 -84Z'
for n, f in HEADS.items(): J('bf_head_'+n, f, HB)
# ---------- Eyes ----------
EB = (-75, 75, -90, 50); two = lambda f: (lambda: [f(s) for s in (-1, 1)])
def shades(): I('M-54 -14H54L50 10Q46 20 32 20H20Q8 18 6 2H-6Q-8 18 -20 20H-32Q-46 20 -50 10Z', gloss('#0e0c14'), 7, 5, -10, 1.)
def stalks(s): tube([at(22*s, 14), at(26*s, -16), at(32*s, -42)], [.075, .065, .075], tskin()); E(33*s, -54, 20, 0, lid_=.25)
EYES = dict(round=two(lambda s: E(24*s, 0, 20)), dot=two(lambda s: (dot(25*s, 0, 12, black(), 0, .7), dot(25*s+4, -5, 3, plain('#ffffff', .3, glow=.6, emit=(1, 1, 1)), -9))), joy=two(lambda s: pipe(f'M{10*s} 6Q{25*s} -18 {40*s} 6', 4.5, black())),
    mad=two(lambda s: (E(25*s, 2, 19, iris='#b01810', pupil=.4), I(f'M{4*s} -6L{44*s} -26L{46*s} -12L{6*s} 6Z', plain('#1a1216', .6, .5, 40), 9, 6, -28))), three=lambda: [E(x, z, r) for x, z, r in ((0, -24, 16), (-28, 4, 16), (28, 4, 16))], big=lambda: (E(-26, 0, 27, iris='#1f6ac0'), E(28, 2, 18)), stalk=two(stalks), cool=shades, cyclops=lambda: E(0, -2, 38, iris='#3a8a1f', pupil=.5, irisr=.62),
    spider=two(lambda s: [dot(x*s, z, r, gloss('#7a0a14', sss=.2, sscale=.03), -4) for x, z, r in ((17, 6, 14), (42, -4, 10), (14, -22, 8), (34, -26, 7))]))
for n, f in EYES.items(): J('bf_eyes_'+n, f, EB, ppu=220, tint=n == 'stalk', hdr='studio.exr', tilt=0)
# ---------- Mouths ----------
gum_, tongue_ = lambda: plain('#4a0a16', .4, .2, 20, coat=.6), lambda: plain('#d9566a', .3, .3, 50, sss=.3, sscale=.05, coat=.7)
def lips_(d, w=3.4, c=MAIN): p = outline(d)[0]; q = p[::2]+[p[0]]; tube([(x/100, -.05, -z/100) for x, z in q], [w/100]*len(q), tskin(c), 12)
def mouth(d, y=0): I(d, gum_(), 4, 4, y, 1.); lips_(d)
def tth(x0, x1, z, n, h, y=-5): w = (x1-x0)/n; [spike(at(x0+(i+.5)*w, z, y), at(x0+(i+.5)*w, z+h, y-3), abs(w)*.0052, tooth(), 0, 12) for i in range(n)]
SM, FA, SH, FI = 'M-24 -8Q0 2 24 -8Q22 20 0 20Q-22 20 -24 -8Z', 'M-32 -9Q0 4 32 -9Q28 22 0 22Q-28 22 -32 -9Z', 'M-48 -20Q0 -4 48 -20Q46 32 0 34Q-46 32 -48 -20Z', 'M-34 -12Q0 0 34 -12Q32 24 0 24Q-32 24 -34 -12Z'
def trunk(): m = tskin(); tube([at(0, -10, 6), at(4, 8, -10), at(3, 24, -18), at(-4, 40, -20), at(-24, 50, -22)], [.13, .12, .11, .1, .1], m, 24); [tube([at(4-9*c, 6+i*9, -20+0), at(4, 9+i*9, -22-i), at(4+9*c, 6+i*9, -20)], [.012, .02, .012], T(plain(DARK, .6)), 8) for i in range(4) for c in (1,)]; dot(-31, 51, 7, plain('#5a3038', .6), -24)
def grille(): bx((0, 0, -.02), (.33, .06, .13), metal((.25, .28, .32), .3), .03); [ball(at(-21+i*14, 2, -6), (.045, .03, .075), plain('#8ff0ff', .2, glow=2.2, emit=tuple(lin('#5fe4ff')))) for i in range(4)]
MOUTHS = dict(smile=lambda: (mouth(SM), I('M-13 13Q0 2 13 13Q8 18 0 18Q-8 18 -13 13Z', tongue_(), 5, 5, -2, .8)), fang=lambda: (mouth(FA), [spike(at(16*s, -4, -6), at(16*s, 15, -8), .06, tooth()) for s in (-1, 1)]),
    beak=lambda: (B([E_(0, 0, 26, 13, 20, -4, k=.1), cap(at(0, 2, -14), at(0, 25, -26), .13, .02, k=.12)], rubber('#e88a14'), 70), [dot(7*s, -8, 2.6, black(), -20) for s in (-1, 1)]), grin=lambda: (I('M-36 -12H36Q40 16 18 18H-18Q-40 16 -36 -12Z', gum_(), 4, 4), lips_('M-36 -12H36Q40 16 18 18H-18Q-40 16 -36 -12Z'), [bx(at(x, z, -5), (.062, .035, .062), tooth(), .02) for x in (-27, -13.5, 0, 13.5, 27) for z in (-4, 9.5) if abs(x) < 25 or z < 0]),
    tongue=lambda: (mouth('M-28 -6Q0 4 28 -6Q24 14 0 14Q-24 14 -28 -6Z'), I('M-10 4H14V28Q14 40 2 40Q-10 40 -10 28Z', tongue_(), 6, 6, -7, .8)), grille=grille, trunk=trunk, lips=lambda: (I('M-26 0Q-12 -16 0 -6Q12 -16 26 0Q12 4 0 3Q-12 4 -26 0Z', gloss('#d81848', sss=.2, sscale=.04), 9, 7, -2, .8), I('M-26 0Q-12 4 0 3Q12 4 26 0Q12 19 0 19Q-12 19 -26 0Z', gloss('#d81848', sss=.2, sscale=.04), 10, 8, -3, .8)),
    shark=lambda: (mouth(SH), tth(-40, 40, -13, 8, 21), tth(-30, 30, 28, 7, -16)), fire=lambda: (mouth(FI), flame(at(0, 24, -8), .34, .16, 6)({})))
for n, f in MOUTHS.items(): J('bf_mouth_'+n, f, (-60, 60, -40, 70), ppu=220, tint=n not in ('beak', 'grille', 'lips'), tilt=0, fire=n in ('fire', 'grille'))
# ---------- On top ----------
def bunny(s): I(f'M{10*s} 20C{0*s} -30 {10*s} -86 {34*s} -84C{58*s} -82 {52*s} -20 {38*s} 20Z', troot(), 11, 11, 0, 1.6, FL, 7000); I(f'M{22*s} 4C{16*s} -28 {23*s} -62 {33*s} -64C{43*s} -62 {40*s} -20 {33*s} 4Z', plain('#e8a0a8', .6, .2, 40, sss=.3, sscale=.04), 7, 7, -12)
def cone(): m = Mat('pc'); g = m.n('SeparateXYZ', {0: m.co()}); st = m.math('FRACT', m.math('ADD', m.math('MULTIPLY', g.outputs[0], 1.6), m.math('MULTIPLY', g.outputs[2], 3.6))); m.bsdf(col=m.ramp(st, [(0, '#1c88d8'), (.6, '#ffd21f')], 'CONSTANT').outputs[0], rough=.35, coat=.6); tube([at(0, 12), at(0, -30), at(0, -66)], [.31, .16, .01], m, 48); B([ell(at(x, -68+z, y), .05, k=.03) for x, z, y in ((0, 0, 0), (5, 3, 0), (-5, 3, 0), (0, -5, 3), (3, 0, -6), (-3, -2, -6))], plain('#e83a6a', .9), 40, .05, 1500, col=lin('#e83a6a'), tint=False)
def prophat():
    for i, c in enumerate(('#d83a28', '#f0b814', '#2f7ad0', '#3aa040')*2):
        a = i*math.pi/4; n = 10; V = [(0, 0, .26)]; [V.append((.39*math.sin(t)*math.cos(a+q), .39*math.sin(t)*math.sin(a+q), -.14+.4*math.cos(t))) for t in np.linspace(.15, math.pi/2, n) for q in np.linspace(0, math.pi/4, 9)]
        F = [(0, 1+j, 2+j) for j in range(8)]+[(1+k*9+j, 1+k*9+9+j, 1+k*9+10+j, 2+k*9+j) for k in range(n-1) for j in range(8)]; mesh(V, F, plain(c, .8, .2, 60))
    tube([at(0, -24), at(0, -44)], [.03, .03], steel()); [leafmesh(at(0, -44), (s, .25*s, .05), .52, .13, leafmat('#3aa040', .3, 0, False), .05, (0, 0, 1), .05) for s in (-1, 1)]; dot(0, -46, 6, gold())
def flower(): tube([at(0, 14), at(0, -20)], [.04, .03], plain('#3a8a30', .5), 10); [leafmesh(at(0, -36, 0), (math.cos(a), -.35, math.sin(a)), .4, .14, leafmat('#e8609c', .45), .15, (0, -1, 0), .2) for a in np.linspace(0, math.tau, 7, endpoint=False)]; dot(0, -36, 11, plain('#f0b818', .8, .9, 30), -5)
def crowntop(): crown(.38, .42); [setattr(o, 'location', o.location+Vector((0, 0, -.14))) for o in list(bpy.context.scene.collection.objects) if o.type == 'MESH']
TOPS = dict(bunny=two(bunny), cat=lambda: (I('M-26 26L10 -46Q18 -52 22 -42L34 34Z', troot(), 12, 14, 0, 1.6, FL, 6000), I('M-6 18L11 -26L20 22Z', plain('#e8a0a8', .6, .2, 40, sss=.3, sscale=.04), 6, 8, -12)), horn=lambda: [tube([at(-1, 24), at(12, 0), at(24, -22), at(14, -46)], [.15, .13, .08, .008], (lambda m, w: (m.bsdf(col=m.mul(tuple(lin('#e8d8b0')), m.ramp(w, [(0, .55), (1, 1.1)]).outputs[0]), rough=.35, coat=.4, normal=m.bump(w, .4, .02)), m)[1])(m_, m_.n('TexWave', {'Vector': m_.co(), 'Scale': 7., 'Distortion': 2.}, bands_direction='Z').outputs[1]), 24) for m_ in (Mat('hn'),)],
    ant=two(lambda s: (tube([at(14*s, 16), at(18*s, -20), at(37*s, -48)], [.032, .028, .024], plain('#2a1c22', .5), 10), dot(38*s, -52, 14, T(plain(MAIN, .1, sss=.3, sscale=.05, coat=1., crough=.03, emit=(1, 1, 1), glow=.15))))), mohawk=lambda: I('M-22 14Q-36 -14 -30 -36Q-18 -30 -14 -18Q-16 -46 4 -62Q12 -44 10 -24Q22 -42 38 -42Q38 -8 22 14Q0 4 -22 14Z', T(plain(MAIN, .6, .9, 22, coat=.2)), 14, 10, 0, 1.2, .06, 5000, comb=lambda P: np.tile([0, 0, 3.5], (len(P), 1)), wild=.1, droop=.9), party=cone, flower=flower, prop=prophat, crown=crowntop, flame=lambda: flame(at(0, 22), .98, .34, 11)({}))
for n, f in TOPS.items(): J('bf_top_'+n, f, (-75, 75, -110, 50), tint=n in ('bunny', 'cat', 'ant', 'mohawk'), fire=n == 'flame')
# ---------- Bodies ----------
BB = (-115, 115, -105, 105)
def robotb():
    bx((0, 0, 0), (.64, .46, .64), tpaint(), .1); bx(at(0, -9, -44), (.42, .05, .30), steel(), .04); bx(at(0, -9, -49), (.37, .03, .25), plain('#0d2a33', .1, coat=1., emit=tuple(lin('#0f5a68')), glow=.6), .02); pipe('M-28 0H-14L-6 -20L6 12L14 0H28', 1.8, plain('#6affc8', .3, glow=3., emit=tuple(lin('#4affb8'))), -54, 8); [dot(x, 41, 8, plain(c, .15, coat=1., glow=.5, emit=tuple(lin(c))), -46, .6) for x, c in ((-24, '#e83020'), (0, '#ffc010'), (24, '#30c040'))]; [dot(x, z, 4, steel(), -46) for x in (-54, 54) for z in (-54, 54)]
def snail(): m = tskin('#b8b4b0'); a = np.linspace(0, 5.2*math.pi, 90); r = 8+52*(a/a[-1])**.9; tube([at(r_*math.cos(t), 2+r_*math.sin(t), -26+34*(r_/60)**2) for r_, t in zip(r[::2], a[::2])], [(.05+.13*q) for q in np.linspace(0, 1, 45)], tscale(MAIN, 5), 22); B([E_(0, 2, 60, 58, 34, 8)], m, 80)
def slime():
    m = Mat('sl'); m.bsdf(col=lin(LITE), rough=.06, trans=.35, sss=.6, sscale=.3, coat=1., crough=.02, ior=1.35, normal=m.bump(m.noise(2.5, 4), .25, .06)); B([E_(0, -8, 54, 56, 46, k=.1), E_(0, 36, 68, 26, 50, k=.25), *[E_(x, 60, 17, 14, 20, -10, k=.12) for x in (-60, -32, 0, 32, 60)], *[E_(x, z, r, k=.03, y=-40) for x, z, r in ((24, 18, 9), (-16, 32, 7), (30, -12, 6))]], T(m), 140)
def icebody(): m = Mat('ic'); n = m.noise(4, 8); m.bsdf(col=lin(LITE), rough=.12, trans=.3, ior=1.31, coat=1., crough=.03, sss=.3, sscale=.15, normal=m.bump(n, .4, .05)); r = R_(4); T(m); o = B([E_(0, 2, 56, 58, 42)], m, 40); [crystal(at(x, z, y), L, w, m, l) for x, z, y, L, w, l in ((-34, 44, -14, .95, .27, (-.35, -.1)), (30, 46, -14, 1.02, .28, (.3, -.1)), (0, 52, -30, 1.12, .30, (0, -.05)), (-52, 58, 0, .6, .2, (-.5, 0)), (52, 58, 0, .62, .2, (.5, 0)), (-14, 62, -42, .55, .18, (-.2, -.2)), (22, 62, -42, .5, .17, (.25, -.2)))]
def lava():
    m = Mat('lv'); e = m.vor(2.6, 'DISTANCE_TO_EDGE'); c = m.ramp(e, [(0, 1.), (.035, 1.), (.07, 0.)]).outputs[0]; n = m.noise(6, 10, .65); rk = lin(MAIN); m.bsdf(col=m.mul(tuple(rk), m.ramp(n, [(.25, .45), (.75, 1.3)]).outputs[0]), rough=.85, normal=m.bump(m.math('ADD', n, m.ramp(e, [(0, 0.), (.12, 1.)]).outputs[0]), .8, .06)); T(m); B([E_(0, 0, 66, 62, 54)], m, 120, rough=nz(6, .02))
    g = plain('#ff7a10', .5, glow=5., emit=tuple(lin('#ff5a08'))); [pipe(d, 3.2, g, -50+abs(0), 10) for d in ('M-20 -46L-8 -24L-30 2L-14 28L-20 46', 'M-8 -24L26 -14L42 -22M26 -14L18 20L36 34')]
def fuzzb(): B([E_(0, 0, 64, 62, 54)], troot(), 90, .2, 28000, wild=.45); B([E_(0, 18, 34, 32, 14, -52)], T(plain(LITE, .9)), 60, .09, 5000, col=.97)
BODIES = dict(ball=lambda: (B([E_(0, 0, 68, 66, 56)], tskin(), 120, rough=nz(9, .004)), B([E_(0, 16, 42, 40, 16, -46)], tskin(LITE), 80)), pear=lambda: (B([E_(0, 22, 70, 47, 56, k=.1), E_(0, -34, 40, 36, 36, k=.3)], tscale(), 130), B([E_(0, 26, 42, 34, 16, -47)], tscale(LITE, 13), 80)), robot=robotb, fuzz=fuzzb, snail=snail,
    heart=lambda: I('M0 72C-112 8 -78 -76 -24 -62Q-8 -58 0 -46Q8 -58 24 -62C78 -76 112 8 0 72Z', T(plain(MAIN, .1, .05, 6, coat=1., crough=.03, sss=.2, sscale=.08)), 44, 44, 0, 1.8), egg=lambda: (B([E_(0, 14, 62, 52, 52, k=.05), E_(0, -20, 46, 46, 42, k=.2)], T(plain(MAIN, .55, .15, 30, coat=.2)), 120), I('M-58 8L-42 -8L-22 12L0 -8L22 12L42 -8L58 8L56 26L42 18L22 38L0 18L-22 38L-42 18L-56 26Z', T(plain(LITE, .5, .2, 30)), 5, 4, -52)), slime=slime, ice=icebody, lava=lava)
for n, f in BODIES.items(): J('bf_body_'+n, f, BB, fire=n == 'lava')
# ---------- Arms (the right one, from the shoulder) ----------
AB = (-35, 110, -75, 115)
def sleeve(pts, r=11, fur=0, **k): B(path([at(*p) for p in pts], [r/100]*len(pts), k=.05), tskin() if not fur else troot(), 80, fur, 5000, **k)
def feathers(o, dirs, L, w, mat, y=0): [leafmesh(at(*o[i % len(o)], y-i*.6), (math.cos(a), 0, math.sin(a)), l/100, w/100, mat, .06, (0, -1, 0), .12) for i, (a, l) in enumerate(zip(dirs, L))]
def wingarm(): m = T(leafmat('#e6e2de', .6, veins=False)); B([cap(at(0, 0), at(22, 14), .14, .15)], troot(), 50, .05, 2500); [leafmesh(at(6+i*2.2, 2+i*1.6, -2-i), (math.cos(a), 0, math.sin(a)), l, .115, m, .08, (0, -1, 0), .12) for i, (a, l) in enumerate(zip(np.radians(np.linspace(-28, -86, 8)), np.linspace(.92, .5, 8)))]; [leafmesh(at(2+i*3, -2+i*2, -14), (math.cos(a), 0, math.sin(a)), .4, .09, T(leafmat(LITE, .6, veins=False)), .08, (0, -1, 0), .12) for i, a in enumerate(np.radians(np.linspace(-25, -80, 6)))]
def robarm(): s = steel(); pipe('M0 0L22 14L26 40', 7, s); dot(22, 14, 10, gold(), -4); bx(at(27, 48), (.2, .16, .09), tpaint(), .03); [tube([at(27+x*10, 56), at(27+x*16, 66), at(27+x*7, 78)], [.05, .055, .02], s, 12) for x in (-1, 1)]
def hammer(): tube([at(32, 64), at(62, -26)], [.05, .05], bark('#8a5a30'), 16); o = bx((0, 0, 0), (.32, .18, .18), metal((.5, .52, .56), .3), .05); o.location = at(58, -30); o.rotation_euler = (0, math.radians(18), 0); sleeve([(0, 0), (16, 20), (36, 42)], 9); B([E_(42, 42, 16, 14, 15, -6)], tskin(), 50)
def tent(): m = tskin(); P = [at(*p) for p in ((-2, 0), (24, 4), (36, 24), (34, 50), (46, 70), (66, 68), (74, 56))]; tube(P, [.16, .15, .13, .12, .1, .07, .03], T(plain(MAIN, .15, .15, 20, sss=.3, sscale=.06, coat=1., crough=.04)), 28); [ball(at(x, z, -12), (r/100, .025, r/100), T(plain(LITE, .3, coat=.6))) for x, z, r in ((28, 10, 5.5), (32, 27, 5.5), (32, 45, 5), (42, 62, 4.5), (56, 66, 3.5))]
def drill():
    sleeve([(0, 0), (16, 8), (25, 26)], 9); bx(at(27, 34), (.23, .18, .08), gold(), .03); n = 90; V = []; k = 24; F = []
    for j in range(n):
        t = j/(n-1)
        for i in range(k): a = i/k*math.tau; r = .20*(1-t)*(1+.16*math.cos(a-t*26))+.004; V.append((.28+r*math.cos(a), r*math.sin(a), -.42-.58*t))
    F = [(j*k+i, j*k+(i+1) % k, (j+1)*k+(i+1) % k, (j+1)*k+i) for j in range(n-1) for i in range(k)]; mesh(V, F, steel())
ARMS = dict(paw=lambda: (B([cap(at(0, 0), at(22, 20), .12, .12), cap(at(22, 20), at(27, 42), .12, .13), E_(28, 50, 19, 17, 17, k=.05)], troot(), 80, FL, 9000), [dot(x, z, r, plain('#d98a90', .5, .2, 40), -22, .5) for x, z, r in ((28, 55, 7), (19, 45, 3.5), (28, 42, 3.5), (37, 45, 3.5))]), glove=lambda: (sleeve([(0, 0), (18, 10), (27, 34)], 9), B([E_(33, 58, 24, 24, 22, k=.04), E_(8, 52, 9, 13, 11, -6, k=.06)], rubber('#c81c18'), 90), tube([at(27, 26), at(27, 40)], [.17, .17], white(), 32)),
    claw=lambda: (sleeve([(0, 0), (20, 6), (30, 28)], 8), I('M28 24C62 14 82 48 58 82C58 64 50 60 42 58C36 66 34 74 38 86C8 76 4 36 28 24Z', T(plain(MAIN, .2, .7, 26, coat=1., crough=.05, sss=.1, sscale=.04)), 18, 16, -4, 1.4)), robot=robarm, noodle=lambda: (pipe('M0 0Q34 -4 26 22Q18 46 40 56', 7, T(plain(MAIN, .2, coat=1., sss=.2, sscale=.05))), [pipe(f'M42 58L{x} {y}', 5, T(plain(MAIN, .2, coat=1., sss=.2, sscale=.05)), -3) for x, y in ((60, 50), (58, 68), (42, 76))]), hammer=hammer, wing=wingarm, tent=tent,
    ice=lambda: (sleeve([(0, 0), (18, 10), (26, 34)], 9), [crystal(at(x, z, y), L, .13, ice('#8fd4ee'), l, 6) for x, z, y, L, l in ((30, 76, 0, .5, (0, 0)), (30, 74, -8, .42, (-.55, -.1)), (30, 74, -8, .42, (.55, -.1)), (28, 70, -12, .36, (.1, -.5)))], B([E_(30, 58, 23, 22, 20)], ice('#b4e4f6'), 26)), drill=drill)
for n, f in ARMS.items(): J('bf_arms_'+n, f, AB)
# ---------- Legs (the right one, from the hip) ----------
LB = (-50, 100, -60, 80)
def toes(z, y=-20): [ball(at(x, z-4, y-2), (.035, .05, .035), tooth(), seg=20) for x in (-6, 6, 18)]
def spring(): a = np.linspace(0, 5*math.tau, 70); tube([at(14*math.cos(t), -8+48*i/69, 14*math.sin(t)) for i, t in enumerate(a)], [.028]*70, steel(), 8); B([E_(4, 50, 24, 13, 26, -6), dict(E_(4, 90, 200, 32, 200, k=.02), mode='cut')], tpaint(), 60)
def boot(): B([cap(at(0, -12), at(0, 6), .09, .09)], tskin(), 40); B([cap(at(1, 4), at(1, 32), .16, .16, k=.05), E_(8, 36, 27, 13, 24, -10, k=.12)], rubber('#c01c18'), 80); tube([at(0, -6), at(0, 8)], [.19, .19], white(), 32); bx(at(9, 42, -8), (.27, .24, .035), plain('#2a1a1c', .7), .03)
def spid(): m = T(plain(MAIN, .3, .3, 30, coat=.5)); [B(path([at(-8, z0, y), at(kx, kz, y), at(x, 52, y-6)], [.06, .055, .018], k=.02), m, 90, .035, 2500, wild=.6) for z0, kx, kz, x, y in ((-12, 42, -42, 78, 8), (-8, 30, -20, 50, 0), (0, 12, 6, 20, -8))]
def tutu():
    n = 140; V = []; [V.append((.06+(.06+.42*t)*math.cos(a), (.06+.36*t)*math.sin(a), .16-.22*t+.035*t*math.sin(a*13+k))) for k in (0,) for t in np.linspace(0, 1, 12) for a in np.linspace(0, math.tau, n, endpoint=False)]; mesh(V, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(11) for i in range(n)], plain('#f4a0cc', .7, .2, 60, sheen=1., alpha=.92)); B([cap(at(2, 6), at(2, 38), .065, .055)], tskin(), 50); B([E_(6, 44, 17, 9, 24, -6)], gloss('#d83a80'), 50)
def rocketleg(): m = steel(); tube([at(2, -14), at(3, 8), at(3, 36)], [.15, .19, .22], m, 32); tube([at(3, 0), at(3, 12)], [.2, .205], rubber('#c81c18'), 32); flame(at(3, 34), .01, .12, 3)({}); [tube([at(3+x*8, 34), at(3+x*9, 48), at(3+x*4, 62+z)], [.09, .07, .004], fire_(), 14) for x, z in ((0, 2), (-1, -6), (1, -6))]
def fire_(): m = Mat('fi'); z = m.n('SeparateXYZ', {0: m.co('Generated')}).outputs[2]; m.bsdf(col='#ff9a20', rough=.8, emit=m.ramp(z, [(0, '#ff4a08'), (.5, '#ff9a18'), (1, '#ffe878')]).outputs[0], glow=2.2, alpha=.9); return m
LEGS = dict(feet=lambda: (B([cap(at(0, -10), at(1, 18), .12, .12, k=.05), E_(6, 24, 24, 13, 24, -10, k=.08), dict(E_(4, 74, 200, 40, 200, k=.02), mode='cut')], tskin(), 80), toes(33)), bird=lambda: [pipe(d, 4, rubber('#e08a1c'), y, 12) for d, y in (('M0 -14V44', 0), ('M0 44L-16 50', -6), ('M0 44L6 51', -14), ('M0 44L24 50', -6))], spring=spring, wheel=lambda: (tube([at(0, -12), at(0, 20)], [.06, .06], steel()), (lambda o: setattr(o, 'location', at(2, 21)))(mesh([((.18+.07*math.cos(b))*math.cos(a), .10*math.sin(b), (.18+.07*math.cos(b))*math.sin(a)) for a in np.linspace(0, math.tau, 48, endpoint=False) for b in np.linspace(0, math.tau, 16, endpoint=False)], [(i*16+j, ((i+1) % 48)*16+j, ((i+1) % 48)*16+(j+1) % 16, i*16+(j+1) % 16) for i in range(48) for j in range(16)], plain('#17151a', .7, .5, 40))), dot(2, 21, 15, tpaint(), 0, .5), dot(2, 21, 5, steel(), -7)), boot=boot,
    frog=lambda: (B([E_(14, 6, 27, 25, 22, k=.05), cap(at(20, 24, -10), at(42, 30, -14), .06, .045, k=.06), cap(at(10, 26, -12), at(30, 31, -24), .05, .04, k=.05), cap(at(0, 26, -10), at(4, 31, -26), .05, .04, k=.05)], T(plain(MAIN, .15, .4, 26, sss=.2, sscale=.05, coat=1., crough=.08)), 90)), tutu=tutu, spider=spid, rocket=rocketleg)
for n, f in LEGS.items(): J('bf_legs_'+n, f, LB, tint=n not in ('bird', 'rocket'), fire=n == 'rocket')
# ---------- Backs ----------
def birdwing(): m, l = T(leafmat('#e0dcd8', .6, veins=False)), T(leafmat(LITE, .6, veins=False)); [leafmesh(at(34+i*6, -6-i*2, i*.8), (math.cos(a), .05, math.sin(a)), L, .13, m, .1, (0, -1, 0), .12) for i, (a, L) in enumerate(zip(np.radians(np.linspace(48, -14, 10)), np.linspace(1.0, .5, 10)))]; [leafmesh(at(34+i*5, -6-i*1.5, -8), (math.cos(a), .0, math.sin(a)), L, .1, l, .1, (0, -1, 0), .12) for i, (a, L) in enumerate(zip(np.radians(np.linspace(46, -10, 8)), np.linspace(.55, .3, 8)))]
def flywing():
    m = T(plain(MAIN, .5, .3, 30, sheen=.6)); d = ('M30 -8C40 -84 116 -104 132 -72C142 -44 108 -10 34 0Z', 'M32 0C80 -6 116 14 104 42C90 66 48 50 30 16Z'); [I(q, m, 4, 6, 0, 1.3) for q in d]; [dot(x, z, r, T(plain(LITE, .6)), -2, .4) for x, z, r in ((96, -58, 14), (80, 26, 10), (116, -72, 6), (98, 34, 5))]; [tube([at(32, -4, -5), at((32+x)/2, (z-4)/2-4, -6), at(x, z, -4)], [.02, .014, .006], T(plain('#55504c', .7)), 8) for x, z in ((120, -80), (128, -60), (100, -30), (100, 14), (92, 40), (60, 40))]
def capeb():
    m = Mat('cp'); m.bsdf(col=m.mul(tuple(lin(MAIN)), m.ramp(m.noise(3), [(.3, .8), (.7, 1.1)]).outputs[0]), rough=.75, sheen=1., normal=m.bump(m.noise(30, 3), .15, .01)); T(m); n = 90; K = 30; V = [((i/n*2-1)*(.40+.56*(j/K)**.8), .10*math.cos((i/n*2-1)*20+j/K*1.5)*(.15+j/K), .58-1.5*j/K) for j in range(K+1) for i in range(n+1)]
    mesh(V, [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(K) for i in range(n)], m).modifiers.new('s', 'SOLIDIFY').thickness = .02
def spikesb(): m = tscale(MAIN, 7); [I('M'+'L'.join(f'{x*math.cos(a)-z*math.sin(a):.1f} {x*math.sin(a)+z*math.cos(a):.1f}' for x, z in ((-26, -40), (-14, -80*r), (0, -106*r), (14, -80*r), (26, -40)))+'Z', m, 9, 14, i % 2*4, 1.5) for i, (a, r) in enumerate(((-1.25, 1), (1.25, 1), (-.75, 1.15), (.75, 1.15)))]
def jet(): tube([at(75, 44), at(75, -30), at(75, -52), at(75, -70)], [.2, .21, .16, .02], steel(), 40); tube([at(75, -20), at(75, -4)], [.217, .217], rubber('#c81c18'), 40); [tube([at(75+x*9, 42), at(75+x*10, 60), at(75+x*4, 80+z)], [.1, .08, .004], fire_(), 14) for x, z in ((0, 2), (-1, -8), (1, -8))]
def shellb(): m = tscale(MAIN, 2.4); B([E_(0, 2, 90, 84, 30, 6)], m, 120); o = tube([(.90*math.cos(a), .02, -.02+.84*math.sin(a)) for a in np.linspace(0, math.tau, 40)], [.065]*40, tskin(LITE), 14)
def bugwing():
    m = Mat('bw'); lw = m.n('LayerWeight', {0: .5}).outputs[1]; m.bsdf(col=m.ramp(m.noise(1.6), [(.35, '#a8e8f8'), (.5, '#e4d8ff'), (.65, '#ffe0f0')]).outputs[0], rough=.08, alpha=.6, coat=1., emit=(.7, .9, 1), glow=.15); [I(q, m, 1.6, 2, 0, 1.2) for q in ('M30 -10C60 -80 140 -96 150 -66C150 -36 90 -8 34 0Z', 'M32 0C80 0 128 14 120 36C104 54 54 36 30 14Z')]
    v = plain('#3a4a5a', .5); [tube([at(32, 0, -3), at((32+x)/2, z/2-b, -3), at(x, z, -3)], [.018, .012, .005], v, 8) for x, z, b in ((146, -74, 14), (146, -56, 8), (118, -26, 4), (100, -14, 0), (118, 24, -4), (104, 40, -4), (76, 38, -4))]; [tube([at(x, z, -3), at(x+6, z+d, -3)], [.008, .006], v, 6) for x, z, d in ((70, -44, 16), (92, -58, 18), (112, -70, 20), (100, -36, 14), (80, 18, 10), (98, 26, 10))]
def dragwing():
    m = T(plain(MAIN, .5, .5, 14, sss=.4, sscale=.05, coat=.2)); I('M34 -10L74 -92L150 -96Q132 -66 146 -34Q120 -36 112 -8Q92 -16 78 14Q58 0 34 14Z', m, 3, 5, 0, 1.3); b = T(plain('#a09c98', .4, .4, 30, coat=.3)); B(path([at(32, 4, -2), at(56, -50, -4), at(74, -92, -4)], [.075, .06, .055], k=.02), b, 80); [tube([at(74, -92, -4), at((74+x)/2, (z-92)/2-3, -7), at(x, z, -2)], [.04, .03, .008], b, 12) for x, z in ((150, -96), (146, -34), (112, -8), (78, 14))]; spike(at(74, -92, -4), at(70, -114, -6), .05, tooth())
BACKS = dict(bird=birdwing, fly=flywing, cape=capeb, spikes=spikesb, jet=jet, shell=shellb, bug=bugwing, dragon=dragwing)
for n, f in BACKS.items(): J('bf_back_'+n, f, (-125, 170, -125, 105), ppu=160, tint=n not in ('jet', 'bug'), fire=n == 'jet')
# ---------- Tails ----------
def dinot(): B(path([at(-14, 0), at(30, 6), at(66, -6), at(98, -38)], [.24, .22, .15, .02], k=.06), tscale(MAIN, 9), 110); [spike(at(x, z), at(x+4, z-20), .08, T(plain(LITE, .4, coat=.3))) for x, z in ((14, -16), (36, -14), (58, -16), (76, -26))]
def foxt(): P = path([at(-6, 6), at(26, 0), at(52, -22), at(60, -34)], [.1, .2, .26, .24], k=.08); B(P, troot(), 90, .2, 16000); B([E_(70, -44, 20, 22, 20)], plain('#f4ead8', .9), 50, .17, 6000, col=A([.93, .87, .76]), tint=False)
def fisht(): B([cap(at(-10, 0), at(44, -8), .14, .1)], tscale(MAIN, 9), 70); m = T(plain(MAIN, .3, .4, 14, sss=.3, sscale=.04, coat=.6)); I('M40 -14C52 -22 58 -44 98 -54C90 -28 90 -4 100 24C72 18 56 6 40 2Z', m, 4, 8, 0, 1.2); [tube([at(48, -7, -5), at((48+x)/2, (z-7)/2, -6), at(x, z, -3)], [.016, .012, .004], T(plain(DARK, .5)), 8) for x, z in ((92, -46), (86, -28), (84, -12), (88, 4), (92, 18))]
TAILS = dict(dino=dinot, fox=foxt, fish=fisht, curl=lambda: pipe('M-6 0C30 10 40 -34 20 -34C2 -34 14 6 46 -2C74 -10 70 -48 52 -44C38 -40 52 -10 82 -24', 7, tskin()), bolt=lambda: I('M-10 -10L34 -20L30 -2L70 -16L62 6L112 -30L78 34L70 18L40 36L42 18L-10 18Z', gloss('#ffc408', emit=tuple(lin('#ffb000')), glow=.35), 9, 7, 0, 1.3), pom=lambda: B([E_(20, -4, 24)], T(plain(LITE, .9)), 50, .14, 9000, col=.95, wild=.5),
    sting=lambda: ([dot(x, z, r, T(plain(MAIN, .2, .3, 30, coat=.9)), 0) for x, z, r in ((0, 4, 14), (20, 8, 14), (40, 4, 14), (56, -10, 13), (63, -28, 12.5), (60, -46, 12))], tube([at(56, -56), at(48, -76), at(30, -90), at(6, -84)], [.13, .14, .08, .005], gloss('#5a1f98', sss=.2, sscale=.04), 24)), fire=lambda: (B(path([at(-14, 2), at(30, 8), at(66, -14)], [.22, .19, .1], k=.06), tscale(MAIN, 9), 90), flame(at(72, -8), .78, .26, 8)({})))
for n, f in TAILS.items(): J('bf_tail_'+n, f, (-40, 130, -115, 60), tint=n != 'bolt', fire=n in ('fire', 'bolt'))
# ---------- The trainer, like a little toy figure ----------
vin = lambda c=LITE: T(plain(c, .4, .04, 60, sss=.3, sscale=.06, coat=.3, crough=.25)); cloth = lambda c, **k: plain(c, .85, .35, 90, sheen=.4, **k)
J('me_head', lambda: B([E_(0, 0, 45, 45, 43, k=.03), *[E_(45*s, 6, 9, 11, 7, 4, k=.03) for s in (-1, 1)], E_(0, 9, 4.5, 4, 6, -43, k=.05)], vin(), 130), (-62, 62, -55, 55), tilt=0)
def face(f):
    for s in (-1, 1):
        if f: pipe(f'M{8*s} 3Q{17*s} -11 {26*s} 3', 2.6, black())
        else: dot(17*s, 0, 8, black(), 0, .5); dot(17*s+2.5, -3, 2.2, plain('#ffffff', .3, glow=.8, emit=(1, 1, 1)), -5)
        pipe(f'M{9*s} -15Q{17*s} -20 {25*s} -15', 1.7, plain('#3a2418', .7))
    if f: I('M-14 13Q0 18 14 13Q12 31 0 31Q-12 31 -14 13Z', plain('#5a0f1e', .4), 3, 3, 0, .8); I('M-11 14.500Q0 18 11 14.500L10 19Q0 22 -10 19Z', white(), 3, 2, -2, .6)
    else: pipe('M-10 16Q0 25 10 16', 2.2, plain('#7a2a30', .5))
def facejob():
    ims = []
    for f in (0, 1): shootp('me_face_%d' % f, lambda: face(f), (-40, 40, -30, 40), ppu=220, tint=False, tilt=0); j = json.load(open(f'{OUT}/me_face_{f}.json')); im = Image.open(f'{OUT}/me_face_{f}.webp').convert('RGBA'); full = Image.new('RGBA', (180, 160)); full.paste(im, (int(90-j['x']), int(70-j['y']))); ims.append(full); [os.remove(f'{OUT}/me_face_{f}.{e}') for e in ('json', 'webp')]
    sheet('me_face', ims, 90, 70, 220)
JOBS['me_face'] = facejob
comb0 = lambda P: np.c_[P[:, 0]*1.5, np.full(len(P), -.3), np.full(len(P), -.6)]
def cut(P): return P+[dict(E_(0, 17, 41, 36, 400, -40, k=.02), mode='cut')]
facefree = lambda P: ~(((P[:, 0]/.41)**2+((P[:, 2]+.17)/.34)**2 < 1) & (P[:, 1] < .05))
def scalp(z=-6, r=48): return cut([E_(0, z, r, r-2, r-1, 3, k=.04)])
HAIRS = {'short': lambda: B(scalp(), troot(), 110, .07, 16000, comb=comb0, keep=facefree, wild=.15), 'spiky': lambda: B(scalp()+[cap(at(x*.7, z*.7, y), at(x, z, y), .14, .015, k=.05) for x, z, y in ((-60, -20, 0), (-52, -48, 0), (-26, -66, -4), (6, -72, -6), (38, -60, -4), (58, -30, 0), (-10, -58, -22), (22, -54, -22))], T(plain('#c8c4c0', .5, .9, 14, coat=.3)), 130), 'curly': lambda: B([dict(q, k=.03) for q in [E_(x, z, r, y=y) for x, z, r, y in ((-42, -12, 15, -4), (-34, -34, 17, -10), (-14, -47, 18, -14), (12, -48, 18, -14), (34, -34, 17, -10), (43, -12, 15, -4), (-22, -30, 15, -30), (0, -34, 16, -34), (22, -30, 15, -30), (0, -30, 40, 10))]]+[dict(E_(0, 17, 40, 34, 400, -40, k=.02), mode='cut')], troot(), 110, .06, 18000, keep=facefree, curl=.9, wild=.7), 'long': lambda: B(scalp(), troot(), 110, .08, 16000, comb=comb0, keep=facefree, wild=.1, droop=.85), 'pig': lambda: B(scalp(), troot(), 110, .06, 16000, comb=comb0, keep=facefree, wild=.1, droop=.85)}
for n, f in HAIRS.items(): J('me_hair_'+n, f, (-80, 80, -90, 70), tilt=0)
down = lambda P: np.tile([0, -.2, -2.], (len(P), 1))
J('me_hair_long_b', lambda: B([E_(0, -6, 49, 47, 30, 14, k=.05), E_(0, 34, 52, 30, 20, 16, k=.2)], troot(), 100, .12, 16000, comb=down, wild=.12), (-80, 80, -70, 90), tilt=0); J('me_hair_pig_b', lambda: [(B([E_(62*s, -2, 15, 26, 13, 4)], troot(), 60, .1, 6000, comb=down, wild=.2), dot(47*s, -12, 7, gloss('#d83a70'))) for s in (-1, 1)], (-100, 100, -60, 60), tilt=0)
def helmet(): m = Mat('gl'); lw = m.n('LayerWeight', {0: .25}).outputs[1]; m.bsdf(col='#dff2ff', rough=.03, coat=1., crough=.01, alpha=m.math('ADD', .10, m.math('MULTIPLY', lw, .55))); dot(0, 0, 60, m); tube([(.42*math.cos(a), .42*math.sin(a), -.46) for a in np.linspace(0, math.tau, 40)], [.06]*40, white(), 14)
def dinohat(): m = plain('#4fa838', .9, .4, 60); B([E_(0, -8, 53, 50, 52, 6, k=.04), dict(E_(0, 16, 42, 34, 400, -40, k=.04), mode='cut')], m, 110, .03, 14000, col=lin('#4fa838'), tint=False); [spike(at(x, -50+abs(x)*.2), at(x*1.15, -74+abs(x)*.35), .11, plain('#f0b818', .8, .3, 50)) for x in (-26, 0, 26)]; [E(24*s, -36, 10, -36) for s in (-1, 1)]
def wizhat(): m = plain('#3a42b0', .9, .4, 60, sheen=.6); n = 60; [mesh([(r*math.cos(a), r*.8*math.sin(a), z+.05*math.sin(a*2+1)) for r, z in ((.62, .20), (.40, .26)) for a in np.linspace(0, math.tau, n, endpoint=False)], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], m).modifiers.new('s', 'SOLIDIFY').__setattr__('thickness', .03)]; tube([at(0, -24), at(2, -52), at(12, -80), at(28, -106)], [.41, .25, .13, .01], m, 40); tube([(.405*math.cos(a), .405*math.sin(a), .29) for a in np.linspace(0, math.tau, 40)], [.035]*40, gold(), 12); puff = puffy([(x*.12, z*.12) for x, z in star5()], .02, gold(), .01); puff.location = at(3, -54, -26)
def caphat(): m = cloth('#c8281c'); B([E_(0, -16, 49, 42, 48, 2, k=.03), dict(E_(0, 52, 100, 70, 100, k=.02), mode='cut'), dict(E_(0, 6, 70, 26, 60, 0, k=.02), mode='cut')], m, 110); B([E_(34, -14, 38, 6, 30, -34, rot=(0, 8, 0))], cloth('#8a1610'), 70); dot(0, -40, 11, white(), -36, .5)
def crownhat(): crown(.4, .42); [setattr(o, 'location', o.location+Vector((0, 0, .30))) for o in list(bpy.context.scene.collection.objects) if o.type == 'MESH']
for n, f in dict(cap=caphat, wiz=wizhat, space=helmet, crown=crownhat, dino=dinohat).items(): J('me_hat_'+n, f, (-85, 85, -120, 75), tint=False, tilt=6 if n in ('wiz', 'crown') else 0)
TEE = [E_(0, 14, 34, 18, 20, k=.05), E_(0, 40, 34, 24, 21, k=.2), dict(E_(0, 80, 100, 20, 100, k=.02), mode='cut')]
def suit(n):
    c = dict(tee='#2390d8', hero='#c8261c', space='#eeeef2', ninja='#24202e', stripe='#e87a24', tutu='#e86aa8')[n]; m = cloth(c)
    if n == 'stripe': m = Mat('st'); z = m.n('SeparateXYZ', {0: m.co()}).outputs[2]; m.bsdf(col=m.ramp(m.math('FRACT', m.math('MULTIPLY', z, 4.2)), [(0, '#e87a24'), (.5, '#f6ecd8')], 'CONSTANT').outputs[0], rough=.85, normal=m.bump(m.noise(90), .3, .01))
    B(TEE, m, 100, rough=nz(8, .004)); y = -21
    if n == 'tee': I('M6 8L-14 34H-2L-8 54L16 26H4Z', plain('#ffd21f', .5), 3, 2, y, .8)
    if n == 'hero': s = puffy([(x*.19, z*.19) for x, z in star5()], .02, gold(), .01); s.location = at(0, 28, y)
    if n == 'space': bx(at(0, 26, y), (.2, .04, .12), steel(), .02); [dot(x, 26, 4.5, plain(q, .2, coat=1., glow=.8, emit=tuple(lin(q))), y-4) for x, q in ((-10, '#e83020'), (0, '#ffc010'), (10, '#30c040'))]; tube([(.27*math.cos(a), .2*math.sin(a), .0) for a in np.linspace(0, math.tau, 30)], [.045]*30, steel(), 12)
    if n == 'ninja': [pipe(d, 2.2, cloth('#5a5468'), y+1, 8) for d in ('M-13 2L8 32', 'M13 2L-6 28')]; tube([(.345*math.cos(a), .225*math.sin(a), -.44) for a in np.linspace(0, math.tau, 30)], [.045]*30, cloth('#c8261c'), 12)
    if n == 'tutu': k = 160; [mesh([((.30+.32*t)*math.cos(a), (.22+.26*t)*math.sin(a), -.38-q-.24*t+.03*t*math.sin(a*15+q*30)) for t in np.linspace(0, 1, 10) for a in np.linspace(0, math.tau, k, endpoint=False)], [(j*k+i, j*k+(i+1) % k, (j+1)*k+(i+1) % k, (j+1)*k+i) for j in range(9) for i in range(k)], plain('#f8b4d8', .7, .2, 60, sheen=1., alpha=.85)) for q in (0, .04)]
for n in ('tee', 'hero', 'space', 'ninja', 'stripe', 'tutu'): J('me_suit_'+n, (lambda n=n: suit(n)), (-75, 75, -20, 90), tint=False, tilt=2)
J('me_arm', lambda: B([cap(at(0, 0), at(13, 14), .062, .06, k=.03), cap(at(13, 14), at(16, 36), .06, .055, k=.03), E_(17, 41, 11, 11, 10, k=.03), cap(at(9, 38, -4), at(6, 44, -6), .035, .03, k=.03)], vin(), 80), (-20, 45, -20, 65), tilt=0); J('me_sleeve', lambda: B([cap(at(0, 0), at(11, 16), .10, .115, k=.02), dict(E_(24, 36, 20, 16, 40, k=.01), mode='cut')], T(cloth(LITE)), 70), (-20, 45, -20, 50), tilt=0)
J('me_leg', lambda: (B([cap(at(0, 0), at(1, 34), .10, .095)], T(cloth(LITE)), 60), B([E_(6, 40, 17, 10, 21, -7, k=.05), dict(E_(0, 148, 200, 100, 200, k=.01), mode='cut')], white(), 60), bx(at(6, 46, -7), (.165, .2, .02), plain('#3a3438', .8), .015)), (-25, 45, -20, 60), tilt=0)
def mecape(): m = cloth('#e8a818'); n = 70; K = 24; mesh([((i/n*2-1)*(.24+.24*(j/K)), .06*math.cos((i/n*2-1)*14+j/K)*(.2+j/K), -.82*j/K) for j in range(K+1) for i in range(n+1)], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(K) for i in range(n)], m).modifiers.new('s', 'SOLIDIFY').thickness = .02
J('me_cape', mecape, (-60, 60, -15, 95), tint=False, tilt=0)

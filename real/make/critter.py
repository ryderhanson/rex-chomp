"""A creature: soft blobs plus eyes, mouths and hard parts, rendered in a few expressions."""
from lib import *
import json
from PIL import Image, ImageEnhance
def grade(im, sat=1.42, con=1.06):
    a = im.getchannel('A') if im.mode == 'RGBA' else None; q = ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(con)
    if a: q.putalpha(a)
    return q

def front(prims, x, z, y0=-3., back=False):
    """Where the surface is, seen from the front at (x, z). None if there is nothing there."""
    ys = np.linspace(-2.2, 2.2, 221); P = np.stack([np.full(221, x), ys, np.full(221, z)], 1); d = field(prims, P); i = np.where(d < 0)[0]
    if not len(i): return None
    j = i[-1] if back else i[0]; return float(ys[j])
class Critter:
    def __init__(s, prims, kind='fur', flen=.075, n=60000, eyes=(), mouths=(), parts=(), iris='#4a2810', lid='#5a4636', hairkw=None, res=150, coat=.25, sscale=1., cover=.2, thick=.0052, mat=None, pupil=.62, slit=False, irisr=.93, lash=False, rough=None, liddark=.8):
        s.__dict__.update(locals()); s.prims = flat(prims); s.hairkw = hairkw or {}; s.E = []
        for e in eyes: # (x, z, r[, sink]) are pushed onto the surface; a 5th value sets y by hand
            x, z, r = e[:3]; y = e[4] if len(e) > 4 else (front(s.prims, x, z) or 0)+r*(e[3] if len(e) > 3 else .42); s.E.append((A([x, y, z]), r))
        s.M = []
        for m in mouths: # dict(x, z, w, h, smile, teeth, tongue)
            m = dict(dict(x=0, w=.12, h=.1, smile=.4, teeth=None, tongue='#d9606a', deep=.16, tilt=0, line=.015), **m); m['y'] = front(s.prims, m['x'], m['z']) if m.get('y') is None else m['y']; s.M.append(m)
    def cuts(s, m, o):
        x, y, z, w, h = m['x'], m['y'], m['z'], m['w'], m['h']
        if o < .06:
            q = np.linspace(-1, 1, 9); pts = []
            for t in q: zz = z+m['smile']*w*(t*t-.35); yy = front(s.prims, x+t*w, zz); pts.append((x+t*w, y if yy is None else yy, zz))
            return [dict(c, mode='cut', lip=.004) for c in path(pts, [m['line']*(1-.5*abs(t)) for t in q], '#2a0f10', k=.012)]
        return [ell((x, y+m['deep']*.35, z-h*o*.42), (w*(.78+.2*o), m['deep'], max(.02, h*o)), '#5a0f1a', k=.025, mode='cut', lip=.01)]
    def build(s, f):
        """f: m = how open each mouth is, shut = eyes closed, plus anything the parts want to know"""
        m = f.get('m', 0); ms = m if isinstance(m, (list, tuple)) else [m]*len(s.M); cuts = flat([s.cuts(q, o) for q, o in zip(s.M, ms)]); full = s.prims+cuts
        V, F = sculpt(full, s.res, s.rough); d, c, fur, wet = field(full, V, True); furry = s.kind in ('fur', 'feather'); mat = s.mat() if s.mat else skin('feather' if furry else s.kind, s.sscale, s.coat)
        mesh(V, F, mat, col=c*(.55 if furry else 1), extra={'wet': wet}); lidmat = skin('skin', 1, .1)
        if s.flen:
            V0, F0 = (V, F) if not cuts else sculpt(s.prims, s.res); d, c0, f0, _ = field(s.prims, V0, True)
            def keep(P):
                k = np.ones(len(P), bool)
                for e, r in s.E: k &= np.linalg.norm(P-e, axis=1) > r*1.09
                for q in cuts: k &= dist(q, P) > (.012 if q['t'] == 'e' else .002)
                return k
            L = f0*s.flen
            for e, r in s.E: L = L*np.clip((np.linalg.norm(V0-e, axis=1)-r)/(r*1.6), .28, 1) # short around the eyes
            for q in s.M: L = L*np.clip((np.linalg.norm((V0-A([q['x'], q['y'], q['z']]))/A([q['w'], .2, .1]), axis=1)-.4)/2.2, .22, 1)
            kw = dict(droop=.62, clump=.45, wild=.2) if s.kind == 'fur' else dict(droop=.86, clump=.12, wild=.08, curl=.04); th = s.thick*(2.1 if s.kind == 'feather' else 1); kw.update(s.hairkw)
            hair(V0, F0, L, c0, n=int(s.n*(.8 if s.kind == 'feather' else 1)), thick=th, keep=keep, **kw)
        for e, r in s.E:
            look = (e[0]*.35+.12, -1, .06); eyeball(tuple(e), r, s.iris, look=look, pupil=s.pupil, irisr=s.irisr, slit=s.slit)
            c = 1. if f.get('shut') else s.cover; lid(tuple(e), r, s.lid, lidmat, c, look=look, lower=.3 if f.get('shut') else .1, tilt=-6)
            if f.get('shut'): q = [(e[0]+r*1.0*math.sin(t), e[1]-r*1.02*math.cos(t), e[2]-r*.30-r*.22*math.cos(t)) for t in np.linspace(-1.15, 1.15, 7)]; tube(q, [r*.03]+[r*.07]*5+[r*.03], plain('#1a0f10', .6), 8)
        for q, o in zip(s.M, ms):
            if o > .06:
                x, y, z, w, h = q['x'], q['y'], q['z'], q['w'], q['h']*o
                if s.mat: ball((x, y+q['deep']*.9, z-h*.42), (w*(.78+.2*o)*1.02, q['deep']*.85, h*1.02), plain('#4a0c16', .6, 0, 9)) # own materials know nothing about dark mouths
                if q['tongue']: ball((x, y+.03, z-h*1.02), (w*.62, q['deep']*.6, h*.42), plain(q['tongue'], .3, .25, 50, sss=.3, sscale=.05, coat=.7))
                for tx, up, ln in q['teeth'] or []:
                    ed = math.sqrt(max(0, 1-(tx*.95)**2)); zz = z-h*.42+(h*ed if up else -h*ed); yy = y+.045+abs(tx)*.03; spike((x+tx*w, yy, zz+(.02 if up else -.02)), (x+tx*w, yy-.012, zz-ln*(1 if up else -1)), .02+ln*.16, tooth())
        for p in s.parts: p(f)

# ---------- Reusable hard parts ----------
P_ = lambda fn: fn
def nose(x, z, r, prims, col='#1c1012', y=None): 
    yy = front(flat(prims), x, z) if y is None else y
    return lambda f: ball((x, yy-.01, z), r, plain(col, .28, .5, 45, coat=.7, crough=.15))
def horn(a, b, r, col='#d8c49a', bend=.05, tip='#5a4228'):
    def go(f):
        m = Mat('horn'); z = m.n('SeparateXYZ', {0: m.co('Generated')}).outputs[2]; w = m.n('TexWave', {'Vector': m.co(), 'Scale': 9., 'Distortion': 3., 'Detail': 3}, bands_direction='Z').outputs[1]; m.bsdf(col=m.mul(m.ramp(z, [(.2, col), (1, tip)]).outputs[0], m.ramp(w, [(0, .6), (1, 1.1)]).outputs[0]), rough=.4, normal=m.bump(w, .35, .015), coat=.3)
        spike(a, b, r, m, bend, 24)
    return go
def leafmesh(o, d, L, w, mat, curl=.25, up=(0, 0, 1), fold=.25, seg=14):
    """A leaf, petal or feather: starts at o, points along d."""
    d = Vector(d).normalized(); up = Vector(up); sd = d.cross(up); sd = sd.normalized() if sd.length > 1e-4 else Vector((1, 0, 0)); nn = sd.cross(d); V = []; F = []; o = Vector(o)
    for i in range(seg+1):
        t = i/seg; ww = w*math.sin(math.pi*min(1, t**.75*.98+.02))
        for j in range(7): q = j/3-1; V.append(tuple(o+d*(L*t)+sd*(ww*q)+nn*(-curl*L*t*t+abs(q)*fold*ww+.012*math.sin(t*23+j)*w)))
    for i in range(seg):
        for j in range(6): a = i*7+j; F.append((a, a+1, a+8, a+7))
    ob = mesh(V, F, mat); m = ob.modifiers.new('s', 'SOLIDIFY'); m.thickness = .008; return ob
def leafmat(col, rough=.42, trans=.25, veins=True, **k):
    m = Mat('leaf'); g = m.co('Generated'); v = m.n('TexWave', {'Vector': g, 'Scale': 7., 'Distortion': 2.5, 'Detail': 3}).outputs[1]; c = m.mul(tuple(lin(col)), m.ramp(m.noise(7, 6), [(.3, .6), (.7, 1.3)]).outputs[0])
    if veins: c = m.mul(c, m.ramp(v, [(0, .7), (.25, 1.05)]).outputs[0], .7)
    m.bsdf(col=c, rough=rough, sss=.35, sscale=.05, rad=(1, 1, .4), normal=m.bump(v, .25, .008), coat=.15, **k); return m
def wing(o, sgn, L, mat, n=7, a0=70, a1=-35, w=.05):
    for i in range(n): a = math.radians(a0+(a1-a0)*i/(n-1)); leafmesh(o, (sgn*math.cos(a), .25, math.sin(a)), L*(1-.25*abs(i/(n-1)-.35)), w*1.25, mat, .12, (0, -1, .1), .1)
def membrane(col, a=.45):
    m = Mat('wing'); e = m.vor(7, 'DISTANCE_TO_EDGE', m.co('Object')); v = m.ramp(e, [(0, 1.), (.035, 1.), (.06, 0.)]).outputs[0]; m.bsdf(col=m.mul(tuple(lin(col)), (.12, .07, .04), v, 'MIX'), rough=.18, alpha=m.math('ADD', a, m.math('MULTIPLY', v, .5)), coat=.6, sss=.1, sscale=.05); return m
def flame(o, h, r, n=7, col='#ff7a1a', seed=1):
    def go(f):
        R = np.random.default_rng(seed); 
        for i in range(n):
            m = Mat('fire'); z = m.n('SeparateXYZ', {0: m.co('Generated')}).outputs[2]; lw = m.n('LayerWeight', {0: .35}).outputs[1]; em = m.n('Emission', {'Color': m.ramp(z, [(0, '#ffe070'), (.35, '#ff9410'), (.75, col), (1, '#c8220a')]).outputs[0], 'Strength': 1.9}); tr = m.n('BsdfTransparent'); al = m.math('MULTIPLY', m.math('SUBTRACT', 1., lw), m.ramp(z, [(0, .95), (.6, .8), (1, .1)]).outputs[0]); mx = m.n('MixShader', {0: al, 1: tr, 2: em}); m.t.links.new(mx.outputs[0], m.out.inputs[0])
            q = i/n*math.tau; k = .0 if i == 0 else r*.55; H = h*(1. if i == 0 else R.uniform(.45, .8)); x, y = o[0]+math.cos(q)*k, o[1]+math.sin(q)*k; sw = R.uniform(-.25, .25)*H
            tube([(x, y, o[2]-.02), (x+sw*.3, y, o[2]+H*.3), (x-sw*.3, y, o[2]+H*.65), (x+sw*.6, y, o[2]+H)], [r*.5, r*.62, r*.32, .004], m, 16)
        L = bpy.data.lights.new('f', 'POINT'); L.energy = 6*h; L.color = (1, .45, .12); L.shadow_soft_size = .1; ob = link(bpy.data.objects.new('f', L)); ob.location = (o[0], o[1]-.1, o[2]+h*.5)
    return go
def shiny(col, rough=.18, **k): return plain(col, rough, .12, 8, coat=.8, crough=.05, **k)
def metal(col, rough=.22): m = Mat('metal'); m.bsdf(col=col, metal=1., rough=m.ramp(m.noise(12, 6), [(.3, rough*.6), (.7, rough*1.7)]).outputs[0], normal=m.bump(m.noise(60, 3), .05, .004)); return m
def rock(col='#7d746c', scale=1., moss=None):
    m = Mat('rock'); n = m.noise(4*scale, 10, .65); c = m.mul(tuple(lin(col)), m.ramp(n, [(.25, .45), (.75, 1.5)]).outputs[0]); v = m.vor(6*scale, 'DISTANCE_TO_EDGE'); 
    if moss: c = m.mul(c, tuple(lin(moss)), m.ramp(m.math('ADD', m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Normal']}).outputs[2], m.math('MULTIPLY', n, .6)), [(.75, 0.), (1., 1.)]).outputs[0], 'MIX')
    h = m.math('ADD', n, m.math('MULTIPLY', m.ramp(v, [(0, 0.), (.08, 1.)]).outputs[0], .25)); m.bsdf(col=c, rough=.85, normal=m.bump(h, .8, .06)); return m
def bark(col='#6b4a30'):
    m = Mat('bark'); mp = m.n('Mapping', {0: m.co(), 'Scale': (1, 1, .22)}); n = m.noise(22, 8, .7, mp.outputs[0]); m.bsdf(col=m.mul(tuple(lin(col)), m.ramp(n, [(.3, .35), (.7, 1.5)]).outputs[0]), rough=.9, normal=m.bump(n, 1., .05)); return m
def ice(col='#bfe6f5'):
    m = Mat('ice'); m.bsdf(col=col, rough=.08, trans=.75, ior=1.31, normal=m.bump(m.noise(5, 6), .35, .05), coat=.5, sss=.1, sscale=.1, alpha=.93); return m
def crystal(o, L, r, mat, lean=(0, 0), seg=6, twist=0):
    o = Vector(o); d = Vector((lean[0], lean[1], 1)).normalized(); a = d.cross(Vector((0, 1, 0))).normalized(); b = d.cross(a); V = []
    for t, k in ((0, .8), (.72, 1.), (1, .06)): V += [tuple(o+d*L*t+(a*math.cos(q)+b*math.sin(q))*r*k) for q in [twist+i*math.tau/seg for i in range(seg)]]
    F = [(j*seg+i, j*seg+(i+1) % seg, (j+1)*seg+(i+1) % seg, (j+1)*seg+i) for j in range(2) for i in range(seg)]+[tuple(range(seg))[::-1], tuple(2*seg+i for i in range(seg))]; return mesh(V, F, mat, smooth=False)

# ---------- Rendering a set of expressions into one picture ----------
OUT = os.environ.get('ART_OUT', '/home/user/art/out')
def shoot(name, build, frames, box, ppu=200, turn=0, tilt=8, samples=26, hdr='forest.exr', unit=100, **lk):
    """box = (left, right, bottom, top) in units around the ground point. ppu = pixels per unit."""
    os.makedirs(OUT, exist_ok=True); x0, x1, z0, z1 = box; w, h = int((x1-x0)*ppu), int((z1-z0)*ppu); ims = []
    for i, f in enumerate(frames):
        reset(w, h, samples); light(hdr, **lk); t, b = math.radians(turn), math.radians(tilt); cx, cz = (x0+x1)/2, (z0+z1)/2
        cam = camera(0, 0, max(w, h)/ppu, turn, tilt); M = cam.rotation_euler.to_matrix(); cam.location += M@Vector((cx, cz, 0)); build(f); p = f'{OUT}/{name}.{i}.tmp.png'; render(p); ims.append(grade(Image.open(p).convert('RGBA'))); os.remove(p)
    sheet(name, ims, -x0*ppu, z1*ppu, ppu*100/unit)
def sheet(name, ims, ax, ay, ppu):
    bb = [im.split()[3].point(lambda v: 255 if v > 6 else 0).getbbox() or (0, 0, 1, 1) for im in ims]; l, t, r, b = min(q[0] for q in bb), min(q[1] for q in bb), max(q[2] for q in bb), max(q[3] for q in bb); l, t = max(0, l-1), max(0, t-1); w, h = r-l+1, b-t+1
    im = Image.new('RGBA', (w*len(ims), h)); [im.paste(q.crop((l, t, l+w, t+h)), (i*w, 0)) for i, q in enumerate(ims)]
    im.save(f'{OUT}/{name}.webp', quality=82, alpha_quality=88, method=5); json.dump(dict(w=w, h=h, x=round(ax-l, 1), y=round(ay-t, 1), n=len(ims), s=round(100/ppu, 4)), open(f'{OUT}/{name}.json', 'w')) # s = game units per pixel

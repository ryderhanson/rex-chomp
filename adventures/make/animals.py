"""Sculpts the animals for Adventures and writes ../models/<name>.bin.

Each animal is a set of rounded shapes, each tied to a bone, melted together into one skin.
Units are meters: x = its left side, y = up, z = forward. Needs numpy, scikit-image, fast-simplification.
Run: python3 animals.py [name ...]
"""
import json, os, struct, sys
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

V = lambda *a: np.array(a, dtype=np.float32)

class Animal:
    def __init__(s, melt=.014, step=.014, tris=12000, scale=1.0):
        s.p, s.cuts, s.bones, s.eyes = [], [], [], []; s.melt, s.step, s.tris, s.scale = melt, step, tris, scale
    def bone(s, name, parent, at): s.bones.append((name, parent, V(*at)))
    def ell(s, bone, c, r, pitch=0, roll=0, yaw=0, mirror=False, paint=0):
        s.p.append(('e', bone, V(*c), V(*r), rot(pitch, yaw, roll), paint))
        if mirror: s.p.append(('e', flip(bone), V(-c[0], *c[1:]), V(*r), rot(pitch, -yaw, -roll), paint))
    def limb(s, bone, a, b, ra, rb, mirror=False, paint=0):
        s.p.append(('c', bone, V(*a), V(*b), (ra, rb), paint))
        if mirror: s.p.append(('c', flip(bone), V(-a[0], *a[1:]), V(-b[0], *b[1:]), (ra, rb), paint))
    def cut(s, a, b, r, mirror=False):
        s.cuts.append((V(*a), V(*b), r))
        if mirror: s.cuts.append((V(-a[0], *a[1:]), V(-b[0], *b[1:]), r))
    def eye(s, c, r, iris, pupil='round', yaw=.5, pitch=0):
        for m in (1, -1): s.eyes.append(dict(c=[round(float(q) * s.scale, 4) for q in (c[0] * m, c[1], c[2])], r=r * s.scale, iris=iris, pupil=pupil, yaw=yaw * m, pitch=pitch))

def flip(n): return n[:-1] + 'R' if n.endswith('L') else n
def rot(pitch, yaw, roll):
    cx, sx, cy, sy, cz, sz = np.cos(pitch), np.sin(pitch), np.cos(yaw), np.sin(yaw), np.cos(roll), np.sin(roll)
    return (np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])).astype(np.float32)

def dist(p, P):
    if p[0] == 'e':
        q = (P - p[2]) @ p[4]; r = p[3]; k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1)
        return np.where(k0 < 1e-4, -r.min(), k0 * (k0 - 1) / np.maximum(k1, 1e-6))
    a, b, (ra, rb) = p[2], p[3], p[4]; d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)

def field(an, P):
    s = np.zeros(P.shape[:-1], np.float32)
    for p in an.p: s += np.exp(-np.clip(dist(p, P) / an.melt, -40, 40))
    d = -an.melt * np.log(np.maximum(s, 1e-30))
    for a, b, r in an.cuts:
        e = b - a; t = np.clip(((P - a) @ e) / max(e @ e, 1e-9), 0, 1); c = np.linalg.norm(P - a - t[..., None] * e, axis=-1) - r
        k = .006; h = np.clip(.5 - .5 * (d + c) / k, 0, 1); d = d * (1 - h) - c * h + k * h * (1 - h)
    return d

def build(name, an, color):
    pts = np.concatenate([np.stack([p[2] - p[3].max(), p[2] + p[3].max()]) if p[0] == 'e' else np.stack([np.minimum(p[2], p[3]) - max(p[4]), np.maximum(p[2], p[3]) + max(p[4])]) for p in an.p])
    lo, hi = pts.min(0) - .05, pts.max(0) + .05; ax = [np.arange(lo[i], hi[i], an.step, dtype=np.float32) for i in range(3)]
    D = np.concatenate([field(an, np.stack(np.meshgrid(ax[0][i:i + 8], ax[1], ax[2], indexing='ij'), -1)) for i in range(0, len(ax[0]), 8)])
    v, f, _, _ = marching_cubes(D, 0, spacing=(an.step,) * 3); v = (v + lo).astype(np.float32)
    if len(f) > an.tris: v, f = fast_simplification.simplify(v, f.astype(np.int32), target_count=an.tris)
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int64)
    used, f = np.unique(f, return_inverse=True); v = v[used]; f = f.reshape(-1, 3)
    e = .004; n = np.stack([field(an, v + V(*(e * (np.arange(3) == i)))) - field(an, v - V(*(e * (np.arange(3) == i)))) for i in range(3)], -1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    if (np.einsum('ij,ij->i', np.cross(b - a, c - a), n[f[:, 0]])).mean() < 0: f = f[:, ::-1]
    names = [b[0] for b in an.bones]; W = np.zeros((len(v), len(names)), np.float32); ds = np.stack([dist(p, v) for p in an.p], 1); m = ds.min(1, keepdims=True); w = np.exp(-(ds - m) / .022)
    paint = (w * np.array([p[5] for p in an.p])).sum(1) / w.sum(1)
    for i, p in enumerate(an.p): W[:, names.index(p[1])] += w[:, i]
    top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw = np.round(tw / tw.sum(1, keepdims=True) * 255); tw[:, 0] += 255 - tw.sum(1)
    top, tw = (np.pad(q, ((0, 0), (0, 4 - q.shape[1]))) for q in (top, tw))
    # how closed in each point is (for soft creases)
    ao = np.clip(sum(np.clip(field(an, v + n * h) / h, 0, 1) for h in (.03, .07, .14)) / 3, 0, 1)
    C = np.clip(color(v, n, paint), 0, 1); C = np.concatenate([C, (.35 + .65 * ao)[:, None]], 1)
    s = an.scale; q = np.abs(v).max() * s / 32000
    meta = dict(q=float(q), nv=len(v), ni=f.size, bones=[[b[0], names.index(b[1]) if b[1] else -1, *[round(float(x) * s, 4) for x in b[2]]] for b in an.bones], eyes=an.eyes)
    j = json.dumps(meta, separators=(',', ':')).encode(); j += b' ' * (-(len(j) + 4) % 4)
    out = struct.pack('<I', len(j)) + j
    pad = lambda x: x + b'\0' * (-len(x) % 4)
    out += pad(np.round(v * s / q).astype('<i2').tobytes()) + pad(np.round(n * 127).astype('i1').tobytes()) + np.round(C * 255).astype('u1').tobytes() + top.astype('u1').tobytes() + tw.astype('u1').tobytes() + f.astype('<u2').tobytes()
    os.makedirs('../models', exist_ok=True); open(f'../models/{name}.bin', 'wb').write(out); print(name, len(v), 'points', f.shape[0], 'triangles', len(out) // 1024, 'KB')

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mix(c, d, t): return c * (1 - t[:, None]) + np.asarray(d) * t[:, None]
near = lambda v, c, r, soft=.5: 1 - ss(r * (1 - soft), r, np.linalg.norm((np.abs(v * [1, 0, 0]) + v * [0, 1, 1] - np.array(c)), axis=1))


# ---------- Tiger ----------
def tiger():
    a = Animal(melt=.016, step=.0135, tris=13000)
    for n, p, c in [('hips', None, (0, .74, -.42)), ('spine', 'hips', (0, .76, -.12)), ('chest', 'spine', (0, .76, .22)), ('neck', 'chest', (0, .82, .55)), ('head', 'neck', (0, .93, .82)), ('jaw', 'head', (0, .905, .90)),
                    ('tail1', 'hips', (0, .80, -.66)), ('tail2', 'tail1', (0, .62, -.88)), ('tail3', 'tail2', (0, .40, -1.02)), ('tail4', 'tail3', (0, .30, -1.2))]: a.bone(n, p, c)
    for s, m in (('L', 1), ('R', -1)):
        for n, p, c in [('fa', 'chest', (.13, .66, .42)), ('fb', 'fa', (.145, .38, .36)), ('fc', 'fb', (.145, .11, .41)), ('ha', 'hips', (.12, .68, -.42)), ('hb', 'ha', (.14, .42, -.32)), ('hc', 'hb', (.14, .27, -.60)), ('hd', 'hc', (.14, .07, -.55))]: a.bone(n + s, p if p in ('chest', 'hips') else p + s, (c[0] * m, *c[1:]))
    a.ell('chest', (0, .70, .36), (.165, .235, .29)); a.ell('spine', (0, .70, -.02), (.155, .19, .42)); a.ell('hips', (0, .72, -.42), (.155, .205, .27))
    a.ell('chest', (0, .88, .36), (.075, .07, .2)); a.limb('neck', (0, .80, .52), (0, .93, .80), .165, .125)
    a.ell('head', (0, .985, .885), (.125, .112, .14)); a.ell('head', (0, 1.0, .97), (.06, .055, .10), pitch=.35); a.ell('head', (.036, .935, 1.055), (.046, .042, .058), mirror=True, paint=1); a.ell('head', (0, .967, 1.085), (.027, .02, .025), paint=2)
    a.ell('head', (.085, .93, .90), (.06, .085, .075), mirror=True, paint=1); a.limb('jaw', (0, .898, .93), (0, .893, 1.055), .048, .032, paint=1); a.ell('head', (.05, 1.035, .985), (.032, .02, .03), mirror=True)
    a.ell('head', (.098, 1.085, .845), (.05, .058, .022), roll=-.45, yaw=.25, mirror=True, paint=3)
    a.ell('chest', (.115, .66, .40), (.075, .2, .14), mirror=False); a.p[-1] = ('e', 'faL', *a.p[-1][2:]); a.ell('faR', (-.115, .66, .40), (.075, .2, .14))
    a.limb('faL', (.13, .58, .40), (.145, .38, .36), .088, .068, True); a.limb('fbL', (.145, .38, .36), (.145, .11, .41), .066, .05, True); a.ell('fcL', (.145, .05, .46), (.062, .048, .088), mirror=True, paint=1)
    for i in (-1.4, -.45, .45, 1.4): a.ell('fcL', (.145 + i * .026, .038, .525), (.02, .032, .034), mirror=True, paint=1)
    a.ell('haL', (.115, .63, -.43), (.085, .215, .165), pitch=-.2, mirror=True); a.limb('haL', (.135, .56, -.38), (.14, .42, -.33), .11, .08, True); a.limb('hbL', (.14, .42, -.33), (.14, .27, -.59), .075, .045, True); a.limb('hcL', (.14, .27, -.60), (.14, .08, -.55), .044, .04, True); a.ell('hdL', (.14, .045, -.495), (.056, .042, .085), mirror=True, paint=1)
    for i in (-1.4, -.45, .45, 1.4): a.ell('hdL', (.14 + i * .023, .035, -.43), (.018, .028, .032), mirror=True, paint=1)
    t = [(0, .80, -.62), (0, .62, -.88), (0, .40, -1.02), (0, .30, -1.2), (0, .37, -1.4)]
    for i in range(4): a.limb(f'tail{i+1}', t[i], t[i + 1], .046 - i * .004, .042 - i * .004)
    a.eye((.062, 1.016, 1.004), .0275, '#d9a520', yaw=.42)
    def color(v, n, paint):
        c = np.tile([.66, .235, .03], (len(v), 1)); x = np.abs(v[:, 0]); y, z = v[:, 1], v[:, 2]
        c = mix(c, [.48, .15, .02], ss(.8, .95, y) * (1 - ss(.45, .6, z)) * .6)
        white = [.80, .74, .62]; under = ss(.1, -.45, n[:, 1]) * ss(.42, .5, y) * (1 - ss(.72, .82, y)); c = mix(c, white, under)
        c = mix(c, white, ss(.12, .0, x - .02) * 0 + (1 - ss(.02, .1, np.abs(v[:, 0]) - .06)) * (y < .5) * .8)  # inner legs
        c = mix(c, white, (1 - ss(.86, .915, y)) * ss(.66, .8, z) * .9); c = mix(c, white, (1 - ss(.935, .962, y)) * ss(.98, 1.03, z) * .95)
        c = mix(c, white, near(v, (.062, 1.058, .985), .034)); c = mix(c, white, near(v, (.115, .935, .92), .06) * .8)
        c = mix(c, [.07, .045, .035], near(v, (.062, 1.014, 1.0), .042, .35)); c = mix(c, [.50, .17, .15], near(v, (0, .968, 1.108), .030, .3))
        ear = near(v, (.1, 1.09, .845), .075) * ss(1.03, 1.05, y); c = mix(c, [.05, .04, .035], ear * ss(.0, -.4, n[:, 2])); c = mix(c, [.80, .66, .55], ear * ss(.2, .7, n[:, 2]))
        return c
    build('tiger', a, color)

# ---------- Monkey (a capuchin) ----------
def monkey():
    a = Animal(melt=.013, step=.0115, tris=12000, scale=1.25)
    for n, p, c in [('hips', None, (0, .52, -.26)), ('spine', 'hips', (0, .55, -.06)), ('chest', 'spine', (0, .57, .12)), ('neck', 'chest', (0, .64, .28)), ('head', 'neck', (0, .73, .36)), ('jaw', 'head', (0, .69, .42)),
                    ('tail1', 'hips', (0, .57, -.38)), ('tail2', 'tail1', (0, .68, -.60)), ('tail3', 'tail2', (0, .88, -.72)), ('tail4', 'tail3', (0, 1.04, -.62))]: a.bone(n, p, c)
    for s, m in (('L', 1), ('R', -1)):
        for n, p, c in [('fa', 'chest', (.095, .56, .20)), ('fb', 'fa', (.12, .33, .16)), ('fc', 'fb', (.115, .07, .22)), ('ha', 'hips', (.085, .50, -.27)), ('hb', 'ha', (.12, .30, -.14)), ('hc', 'hb', (.12, .08, -.31)), ('hd', 'hc', (.12, .04, -.22))]: a.bone(n + s, p if p in ('chest', 'hips') else p + s, (c[0] * m, *c[1:]))
    a.ell('chest', (0, .56, .14), (.115, .135, .17)); a.ell('spine', (0, .53, -.06), (.10, .115, .21)); a.ell('hips', (0, .52, -.26), (.10, .12, .15)); a.limb('neck', (0, .60, .24), (0, .70, .35), .085, .07)
    a.ell('head', (0, .775, .37), (.092, .098, .10)); a.ell('head', (0, .74, .43), (.066, .062, .058), paint=1); a.ell('head', (0, .708, .475), (.043, .034, .036), paint=1); a.limb('jaw', (0, .682, .43), (0, .682, .468), .036, .03, paint=1); a.ell('head', (0, .785, .452), (.062, .015, .02), paint=1); a.ell('head', (0, .737, .497), (.018, .012, .012), paint=1)
    a.ell('head', (.10, .762, .36), (.018, .034, .028), yaw=.4, mirror=True, paint=2)
    a.limb('faL', (.09, .565, .18), (.12, .33, .16), .06, .038, True); a.limb('fbL', (.12, .33, .16), (.115, .07, .22), .037, .024, True); a.ell('fcL', (.115, .028, .25), (.03, .02, .042), mirror=True, paint=2)
    for i in (-1.5, -.5, .5, 1.5): a.limb('fcL', (.115 + i * .013, .024, .27), (.115 + i * .018, .013, .325), .0105, .009, True, paint=2)
    a.limb('fcL', (.10, .024, .25), (.075, .014, .28), .0105, .009, True, paint=2)
    a.limb('haL', (.08, .50, -.26), (.12, .30, -.14), .078, .046, True); a.limb('hbL', (.12, .30, -.14), (.12, .08, -.30), .044, .025, True); a.limb('hcL', (.12, .045, -.31), (.12, .026, -.20), .026, .024, True, paint=2)
    for i in (-1.5, -.5, .5, 1.5): a.limb('hdL', (.12 + i * .013, .024, -.20), (.12 + i * .017, .013, -.145), .011, .009, True, paint=2)
    t = [(0, .56, -.36), (0, .68, -.60), (0, .88, -.72), (0, 1.04, -.62), (0, 1.0, -.50)]
    for i in range(4): a.limb(f'tail{i+1}', t[i], t[i + 1], .032 - i * .0035, .029 - i * .0035)
    a.eye((.034, .763, .478), .0180, '#6b3a14', yaw=.22)
    def color(v, n, paint):
        c = np.tile([.205, .095, .036], (len(v), 1)); y, z = v[:, 1], v[:, 2]; x = np.abs(v[:, 0])
        c = mix(c, [.12, .06, .03], (1 - ss(.15, .42, y)) * .8); c = mix(c, [.50, .32, .16], ss(-.2, -.8, n[:, 1]) * ss(.35, .5, y) * .8); c = mix(c, [.66, .46, .25], near(v, (.09, .56, .22), .13) * .9)
        c = mix(c, [.62, .42, .24], near(v, (0, .76, .42), .125, .3) * ss(.35, .40, z)); c = mix(c, [.52, .29, .20], near(v, (0, .735, .47), .068, .4)); c = mix(c, [.09, .045, .03], ss(.82, .845, y) * (1 - ss(.5, .55, np.abs(z - .33) * 4)) * near(v, (0, .86, .37), .12)); c = mix(c, [.16, .09, .07], near(v, (.033, .762, .473), .027, .3))
        c = mix(c, [.17, .10, .08], ss(1.5, 1.95, paint)); return c
    build('monkey', a, color)

# ---------- Frog (a red-eyed tree frog, giant) ----------
def frog():
    a = Animal(melt=.013, step=.0115, tris=11000, scale=1.5)
    for n, p, c in [('hips', None, (0, .27, -.20)), ('spine', 'hips', (0, .30, -.04)), ('chest', 'spine', (0, .32, .10)), ('neck', 'chest', (0, .35, .18)), ('head', 'neck', (0, .36, .22)), ('jaw', 'head', (0, .32, .22))]: a.bone(n, p, c)
    for s, m in (('L', 1), ('R', -1)):
        for n, p, c in [('fa', 'chest', (.125, .28, .13)), ('fb', 'fa', (.20, .17, .08)), ('fc', 'fb', (.19, .04, .18)), ('ha', 'hips', (.09, .25, -.24)), ('hb', 'ha', (.235, .24, -.02)), ('hc', 'hb', (.19, .06, -.27)), ('hd', 'hc', (.24, .03, -.07))]: a.bone(n + s, p if p in ('chest', 'hips') else p + s, (c[0] * m, *c[1:]))
    a.ell('spine', (0, .285, -.02), (.135, .115, .20), pitch=-.22); a.ell('hips', (0, .25, -.18), (.095, .08, .13), pitch=-.3); a.ell('chest', (0, .30, .11), (.135, .105, .13)); a.ell('head', (0, .345, .225), (.135, .068, .125), pitch=.1); a.ell('jaw', (0, .305, .215), (.122, .055, .115), paint=1)
    a.ell('head', (.088, .405, .235), (.052, .048, .052), mirror=True)
    a.limb('faL', (.11, .28, .13), (.20, .17, .08), .045, .032, True); a.limb('fbL', (.20, .17, .08), (.19, .04, .18), .032, .022, True)
    for dx, dz in ((-.055, .045), (-.018, .085), (.03, .08), (.065, .03)): a.limb('fcL', (.19, .03, .19), (.19 + dx, .014, .19 + dz), .014, .009, True, paint=3); a.ell('fcL', (.19 + dx, .015, .19 + dz), (.019, .012, .019), mirror=True, paint=3)
    a.limb('haL', (.08, .25, -.22), (.235, .24, -.02), .062, .044, True); a.limb('hbL', (.235, .24, -.02), (.19, .07, -.27), .042, .026, True); a.limb('hcL', (.19, .06, -.27), (.24, .03, -.08), .024, .019, True)
    for dx, dz in ((-.05, .07), (-.015, .12), (.03, .115), (.065, .06)): a.limb('hdL', (.24, .025, -.08), (.24 + dx, .012, -.08 + dz), .014, .008, True, paint=3); a.ell('hdL', (.24 + dx, .014, -.08 + dz), (.018, .011, .018), mirror=True, paint=3)
    a.eye((.102, .413, .247), .040, '#c81e10', 'slit', yaw=1.0)
    def color(v, n, paint):
        c = np.tile([.075, .30, .015], (len(v), 1)); y, z = v[:, 1], v[:, 2]; x = np.abs(v[:, 0])
        c = mix(c, [.15, .42, .03], ss(.3, .9, n[:, 1]) * .5); c = mix(c, [.86, .87, .70], ss(-.25, -.75, n[:, 1]) * (paint < 1.5) * (x < .15)); c = mix(c, [.86, .87, .72], ss(.2, .8, paint) * (paint < 1.5) * ss(.33, .31, y))
        side = ss(.35, .75, np.abs(n[:, 0])) * (1 - ss(.27, .31, y)) * ss(.17, .2, y) * (np.abs(z) < .2) * (x < .16); c = mix(c, [.10, .20, .60], side * .85); c = mix(c, [.88, .74, .16], side * (np.sin(z * 75) > .55))
        c = mix(c, [.80, .19, .01], ss(1.4, 2.6, paint)); return c
    build('frog', a, color)

# ---------- Dinosaur (a young T. rex) ----------
def dino():
    a = Animal(melt=.016, step=.0145, tris=13000, scale=1.12)
    for n, p, c in [('hips', None, (0, .80, -.10)), ('spine', 'hips', (0, .82, .10)), ('chest', 'spine', (0, .86, .28)), ('neck', 'chest', (0, .97, .43)), ('head', 'neck', (0, 1.18, .60)), ('jaw', 'head', (0, 1.13, .63)),
                    ('tail1', 'hips', (0, .82, -.32)), ('tail2', 'tail1', (0, .82, -.68)), ('tail3', 'tail2', (0, .80, -1.0)), ('tail4', 'tail3', (0, .80, -1.3))]: a.bone(n, p, c)
    for s, m in (('L', 1), ('R', -1)):
        for n, p, c in [('fa', 'chest', (.11, .80, .40)), ('fb', 'fa', (.125, .70, .37)), ('fc', 'fb', (.12, .66, .46)), ('ha', 'hips', (.11, .78, -.08)), ('hb', 'ha', (.145, .47, .06)), ('hc', 'hb', (.145, .25, -.15)), ('hd', 'hc', (.145, .05, -.06))]: a.bone(n + s, p if p in ('chest', 'hips') else p + s, (c[0] * m, *c[1:]))
    a.ell('spine', (0, .80, .10), (.15, .195, .26)); a.ell('chest', (0, .84, .30), (.13, .165, .19), pitch=-.3); a.ell('hips', (0, .80, -.12), (.135, .17, .22)); a.limb('neck', (0, .92, .38), (0, 1.15, .56), .115, .09)
    a.ell('head', (0, 1.21, .63), (.098, .092, .125)); a.limb('head', (0, 1.205, .68), (0, 1.175, .95), .075, .052); a.ell('head', (.04, 1.19, .82), (.045, .045, .14), mirror=True); a.ell('head', (.06, 1.268, .69), (.026, .018, .055), mirror=True, paint=2); a.ell('head', (0, 1.245, .86), (.02, .014, .06), paint=2)
    a.limb('jaw', (.045, 1.115, .66), (.018, 1.108, .93), .036, .03, True, paint=1); a.limb('jaw', (0, 1.11, .64), (0, 1.105, .92), .042, .03, paint=1)
    t = [(0, .82, -.26), (0, .82, -.68), (0, .80, -1.0), (0, .80, -1.3), (0, .84, -1.62)]; r = [.125, .078, .05, .032, .014]
    for i in range(4): a.limb(f'tail{i+1}', t[i], t[i + 1], r[i], r[i + 1])
    a.ell('haL', (.105, .68, -.05), (.082, .20, .15), mirror=True, pitch=.25); a.limb('haL', (.115, .68, -.03), (.145, .47, .05), .105, .07, True); a.limb('hbL', (.145, .47, .05), (.145, .25, -.14), .068, .038, True); a.ell('hbL', (.145, .40, -.05), (.045, .10, .06), mirror=True); a.limb('hcL', (.145, .25, -.15), (.145, .055, -.06), .037, .034, True)
    for dx in (-.055, 0, .055): a.limb('hdL', (.145 + dx * .3, .04, -.05), (.145 + dx, .028, .10), .03, .02, True, paint=1.0); a.limb('hdL', (.145 + dx, .03, .10), (.145 + dx * 1.12, .012, .15), .015, .004, True, paint=3)
    a.limb('hdL', (.13, .05, -.07), (.115, .02, -.13), .016, .007, True, paint=3)
    a.limb('faL', (.105, .80, .39), (.125, .70, .37), .038, .026, True); a.limb('fbL', (.125, .70, .37), (.12, .66, .46), .024, .018, True)
    for dx in (-.014, .014): a.limb('fcL', (.12 + dx, .655, .465), (.12 + dx * 1.4, .635, .515), .012, .004, True, paint=3)
    a.eye((.079, 1.232, .70), .022, '#e0a41c', 'slit', yaw=1.0)
    def color(v, n, paint):
        c = np.tile([.17, .165, .06], (len(v), 1)); y = v[:, 1]
        c = mix(c, [.085, .08, .03], ss(.2, .95, n[:, 1]) * .8); c = mix(c, [.46, .37, .21], ss(-.05, -.7, n[:, 1]) * ss(.35, .5, y)); c = mix(c, [.62, .54, .34], ss(.3, .9, paint) * (paint < 1.3) * (y > .9) * ss(1.14, 1.11, y))
        c = mix(c, [.40, .16, .07], ss(1.4, 1.9, paint) * (paint < 2.4)); c = mix(c, [.06, .05, .04], ss(2.2, 2.9, paint)); c = mix(c, [.06, .055, .03], near(v, (.079, 1.232, .70), .036, .4)); return c
    build('dino', a, color)

# ---------- Elephant (stands by the lake) ----------
def elephant():
    a = Animal(melt=.03, step=.03, tris=11000, scale=1.05)
    for n, p, c in [('hips', None, (0, 1.4, -.5)), ('chest', 'hips', (0, 1.5, .3)), ('head', 'chest', (0, 1.8, .95)), ('trunk1', 'head', (0, 1.6, 1.35)), ('trunk2', 'trunk1', (0, 1.2, 1.55)), ('trunk3', 'trunk2', (0, .8, 1.6)), ('trunk4', 'trunk3', (0, .45, 1.6)), ('earL', 'head', (.28, 1.95, .95)), ('earR', 'head', (-.28, 1.95, .95)), ('tail1', 'hips', (0, 1.6, -1.12))]: a.bone(n, p, c)
    a.ell('hips', (0, 1.42, -.45), (.52, .60, .72)); a.ell('chest', (0, 1.42, .25), (.50, .60, .65)); a.ell('chest', (0, 1.55, -.05), (.44, .57, .7)); a.limb('chest', (0, 1.6, .55), (0, 1.82, .95), .42, .32)
    a.ell('head', (0, 1.92, 1.05), (.29, .34, .30)); a.ell('head', (.10, 2.10, 1.0), (.16, .16, .2), mirror=True); a.ell('head', (0, 1.68, 1.15), (.21, .24, .22)); a.ell('head', (0, 1.50, 1.08), (.12, .12, .16))
    t = [(0, 1.74, 1.28), (0, 1.25, 1.52), (0, .85, 1.58), (0, .50, 1.58), (0, .26, 1.66)]; r = [.17, .125, .10, .08, .062]
    for i in range(4): a.limb(f'trunk{i+1}', t[i], t[i + 1], r[i], r[i + 1])
    for i in range(3): a.ell('earL', (.36 + i * .10, 1.86 - i * .09, .86 - i * .05), (.16 - i * .01, .32 - i * .03, .032), yaw=-.5, mirror=True, paint=2)
    for s in ('hips', 'chest'):
        z = -.72 if s == 'hips' else .48; a.limb(s, (.27, 1.2, z), (.27, .65, z + .02), .25, .175, True); a.limb(s, (.27, .65, z + .02), (.27, .12, z), .165, .17, True); a.ell(s, (.27, .08, z + .03), (.19, .09, .20), mirror=True)
    a.limb('tail1', (0, 1.62, -1.12), (0, .85, -1.24), .05, .022); a.limb('head', (.19, 1.60, 1.20), (.27, 1.34, 1.46), .05, .036, True, paint=1); a.limb('head', (.27, 1.34, 1.46), (.27, 1.28, 1.72), .036, .012, True, paint=1)
    a.eye((.245, 1.86, 1.20), .034, '#4a2a10', yaw=1.0)
    def color(v, n, paint):
        c = np.tile([.185, .165, .15], (len(v), 1)); c = mix(c, [.26, .20, .15], ss(.7, .1, v[:, 1]) * .6); c = mix(c, [.42, .31, .27], ss(1.5, 2, paint) * .35); c = mix(c, [.88, .82, .68], ss(.45, .9, paint) * (paint < 1.4) * (v[:, 2] > 1.2) * (np.abs(v[:, 0]) > .1)); return c
    build('elephant', a, color)

# ---------- Macaw body (the wings are added in the game) ----------
def macaw():
    a = Animal(melt=.008, step=.0085, tris=2600, scale=1.35)
    a.bone('body', None, (0, .16, 0)); a.ell('body', (0, .20, 0), (.058, .10, .062), pitch=.45); a.ell('body', (0, .305, .055), (.044, .046, .05)); a.limb('body', (0, .25, .03), (0, .30, .05), .05, .042)
    a.limb('body', (0, .31, .095), (0, .285, .128), .024, .010, paint=1); a.limb('body', (0, .15, -.05), (0, -.10, -.21), .034, .012, paint=2); a.limb('body', (.022, .11, .01), (.024, .015, .03), .011, .009, True, paint=3)
    a.eye((.037, .315, .072), .0085, '#e8dc90', yaw=1.1)
    def color(v, n, paint):
        c = np.tile([.72, .03, .03], (len(v), 1)); c = mix(c, [.92, .88, .80], near(v, (.036, .308, .075), .03, .4)); c = mix(c, [.08, .07, .07], ss(.4, .8, paint) * (paint < 1.3) * ss(.30, .285, v[:, 1])); c = mix(c, [.85, .80, .70], ss(.4, .8, paint) * (paint < 1.3) * ss(.285, .30, v[:, 1])); c = mix(c, [.05, .16, .62], ss(-.05, -.16, v[:, 2])); c = mix(c, [.2, .18, .17], ss(2.3, 2.8, paint)); return c
    build('macaw', a, color)

ALL = dict(tiger=tiger, monkey=monkey, frog=frog, dino=dino, elephant=elephant, macaw=macaw)
if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    for k in sys.argv[1:] or ALL: ALL[k]()

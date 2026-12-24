"""Sculpts characters from soft blobs, grows fur on them and renders them with Blender (pip install bpy scikit-image).
Units: 1 = 100 game units. x is right, z is up, and the viewer looks along +y (so a face points to -y)."""
import bpy, math, os, sys
import numpy as np
from skimage.measure import marching_cubes
from mathutils import Vector, Matrix
A = np.array
DATA = os.path.join(os.path.dirname(bpy.__file__), str(bpy.app.version[0])+'.'+str(bpy.app.version[1]), 'datafiles', 'studiolights', 'world')

def lin(h):
    if not isinstance(h, str): return A(h, float)[:3]
    h = h.lstrip('#'); h = h if len(h) == 6 else ''.join(q*2 for q in h); c = A([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def rotm(r):
    x, y, z = [math.radians(v) for v in r]
    return A((Matrix.Rotation(z, 3, 'Z') @ Matrix.Rotation(y, 3, 'Y') @ Matrix.Rotation(x, 3, 'X')))

# ---------- Soft blobs ----------
def ell(c, r, col='#888888', rot=None, k=.12, fur=1., **o):
    r = (r, r, r) if np.isscalar(r) else r
    return dict(t='e', c=A(c, float), r=A(r, float), R=rotm(rot) if rot else None, col=lin(col), k=k, fur=fur, **o)
def cap(a, b, ra, rb, col='#888888', k=.08, fur=1., **o):
    return dict(t='c', a=A(a, float), b=A(b, float), ra=ra, rb=rb, col=lin(col), k=k, fur=fur, **o)
def path(pts, rs, col='#888888', k=.06, fur=1., **o):
    return [cap(pts[i], pts[i+1], rs[i], rs[i+1], col, k, fur, **o) for i in range(len(pts)-1)]
def mir(p):  # the same blob on the other side
    q = dict(p)
    for n in ('c', 'a', 'b'):
        if n in q: q[n] = q[n]*A([-1, 1, 1])
    if q.get('R') is not None: M = np.diag([-1., 1, 1]); q['R'] = M@q['R']@M
    return q
def both(*ps):
    out = []
    for p in ps:
        for q in (p if isinstance(p, list) else [p]): out += [q, mir(q)]
    return out
def dist(p, P):
    if p['t'] == 'e':
        d = P-p['c']
        if p['R'] is not None: d = d@p['R']
        r = p['r']; k0 = np.sqrt(((d/r)**2).sum(-1)); k1 = np.sqrt(((d/r**2)**2).sum(-1))+1e-9
        return k0*(k0-1)/k1
    ba = p['b']-p['a']; pa = P-p['a']; h = np.clip((pa@ba)/(ba@ba+1e-12), 0, 1)
    return np.sqrt(((pa-h[:, None]*ba)**2).sum(-1))-(p['ra']+(p['rb']-p['ra'])*h)
def field(prims, P, attrs=False):
    """Blobs melt together (k = how much). mode 'cut' carves a hole; mode 'paint' only changes the color."""
    prims = flat(prims); d = np.full(len(P), 9.); col = np.zeros((len(P), 3)); fur = np.zeros(len(P)); wet = np.zeros(len(P))
    for p in prims:
        m = p.get('mode'); e = dist(p, P); k = max(p['k'], 1e-4)
        if m == 'paint':
            if attrs: h = np.clip(.5-e/k, 0, 1)[:, None]; h = h*h*(3-2*h); col = col*(1-h)+p['col']*h; fur = fur*(1-h[:, 0])+p['fur']*h[:, 0]
            continue
        if m == 'cut':
            h = np.clip(.5-(d+e)/(2*k), 0, 1); d = d*(1-h)+(-e)*h+k*h*(1-h)
            if attrs: q = np.clip(.5-(e-p.get('lip', .012))/.02, 0, 1); col = col*(1-q[:, None])+p['col']*q[:, None]; fur = fur*(1-np.clip(.5-(e-p.get('lip', .012)-.01)/.03, 0, 1)); wet = np.maximum(wet, q)
            continue
        h = np.clip(.5+.5*(d-e)/k, 0, 1); d = d*(1-h)+e*h-k*h*(1-h)
        if attrs:
            H = h[:, None]; col = col*(1-H)+p['col']*H; fur = fur*(1-h)+p['fur']*h; wet = wet*(1-h)+p.get('wet', 0)*h
    return (d, col, fur, wet) if attrs else d
def flat(ps):
    out = []
    for p in ps: out += flat(p) if isinstance(p, (list, tuple)) else [p]
    return out
def sculpt(prims, res=150, rough=None):
    prims = flat(prims); lo = np.full(3, 9.); hi = -lo
    for p in prims:
        if p.get('mode'): continue
        if p['t'] == 'e': R = p['r'].max() if p['R'] is not None else p['r']; lo = np.minimum(lo, p['c']-R); hi = np.maximum(hi, p['c']+R)
        else:
            for q, r in ((p['a'], p['ra']), (p['b'], p['rb'])): lo = np.minimum(lo, q-r); hi = np.maximum(hi, q+r)
    lo -= .06; hi += .06; s = (hi-lo).max()/res; n = np.ceil((hi-lo)/s).astype(int)+1
    G = np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*s for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
    D = field(prims, G)
    if rough: D = D+rough(G)
    V, F, N, _ = marching_cubes(D.reshape(n), 0, spacing=(s, s, s)); V = V+lo
    return V, F

# ---------- Blender ----------
def reset(w=512, h=512, samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = 6; c.transparent_max_bounces = 12
    try: c.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e: print('no denoiser', e)
    s.render.film_transparent = True; s.render.resolution_x = w; s.render.resolution_y = h; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .35
    return s
def link(o): bpy.context.scene.collection.objects.link(o); return o
def light(hdr='forest.exr', strength=.7, key=3.5, keycol=(1, .93, .82), rim=3., turn=0, keydir=(-.55, -.7, 1.)):
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground'); bg.inputs[1].default_value = strength
    f = os.path.join(DATA, hdr) if hdr else None
    if f and os.path.exists(f):
        t = nt.nodes.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(f); m = nt.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = math.radians(turn); co = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(co.outputs['Generated'], m.inputs[0]); nt.links.new(m.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], bg.inputs[0])
    else: bg.inputs[0].default_value = (.6, .75, 1, 1)
    out = nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(bg.outputs[0], out.inputs[0])
    def sun(d, e, c, a):
        L = bpy.data.lights.new('s', 'SUN'); L.energy = e; L.color = c; L.angle = a; o = link(bpy.data.objects.new('s', L)); o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); return o
    if key: sun(keydir, key, keycol, .25)
    if rim: sun((.8, .9, .7), rim, (.85, .93, 1), .3)
    L = bpy.data.lights.new('soft', 'AREA'); L.energy = 60; L.size = 1.1; L.shape = 'DISK'; o = link(bpy.data.objects.new('soft', L)); o.location = (-2.2, -4, 4.2); o.rotation_euler = Vector((-2.2, -4, 3.4)).to_track_quat('Z', 'Y').to_euler() # the sparkle in the eyes
def camera(cx, cz, scale, turn=0, tilt=8, persp=None):
    """Looks at (cx, 0, cz). turn = how far the viewer walks around to one side, tilt = how far they look down."""
    cam = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', cam)); cam.type = 'ORTHO'; cam.ortho_scale = scale; cam.clip_end = 500
    a, b = math.radians(turn), math.radians(tilt); d = Vector((math.sin(a)*math.cos(b), -math.cos(a)*math.cos(b), math.sin(b))); R = 12
    if persp: cam.type = 'PERSP'; cam.angle = math.radians(persp); R = scale/2/math.tan(cam.angle/2)
    o.location = Vector((cx, 0, cz))+d*R; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o
class Mat:
    """A tiny helper for wiring material nodes."""
    def __init__(s, name='m'): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.t.nodes.new('ShaderNodeOutputMaterial')
    def n(s, kind, inp=None, **props):
        x = s.t.nodes.new('ShaderNode'+kind)
        for k, v in props.items(): setattr(x, k, v)
        for k, v in (inp or {}).items():
            i = x.inputs[k]
            if hasattr(v, 'links') or isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
            elif isinstance(v, bpy.types.Node): s.t.links.new(v.outputs[0], i)
            else:
                if hasattr(i.default_value, '__len__') and not np.isscalar(v): v = list(v)+[1]*(len(i.default_value)-len(v))
                i.default_value = v
        return x
    def ramp(s, fac, stops, interp='LINEAR'):
        r = s.n('ValToRGB', {'Fac': fac}); e = r.color_ramp.elements; r.color_ramp.interpolation = interp
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p; c = lin(c) if isinstance(c, str) else ([c]*3 if np.isscalar(c) else c); q.color = (*c, 1)
        return r
    def mul(s, a, b, f=1., mode='MULTIPLY'): return s.n('Mix', {6: a, 7: b, 0: f}, data_type='RGBA', blend_type=mode).outputs[2]
    def math(s, op, a, b=0.): return s.n('Math', {0: a, 1: b}, operation=op).outputs[0]
    def bump(s, h, strength=.4, d=.02): return s.n('Bump', {'Height': h, 'Strength': strength, 'Distance': d})
    def bsdf(s, **k):
        names = {'col': 'Base Color', 'rough': 'Roughness', 'metal': 'Metallic', 'sss': 'Subsurface Weight', 'rad': 'Subsurface Radius', 'sscale': 'Subsurface Scale', 'coat': 'Coat Weight', 'crough': 'Coat Roughness', 'trans': 'Transmission Weight', 'ior': 'IOR', 'normal': 'Normal', 'emit': 'Emission Color', 'glow': 'Emission Strength', 'alpha': 'Alpha', 'sheen': 'Sheen Weight', 'spec': 'Specular IOR Level'}
        b = s.n('BsdfPrincipled', {names[q]: (lin(v) if isinstance(v, str) else v) for q, v in k.items()}); s.t.links.new(b.outputs[0], s.out.inputs[0]); return b
    def co(s, kind='Object'): return s.n('TexCoord').outputs[kind]
    def noise(s, scale, detail=4, rough=.55, vec=None, out=0): return s.n('TexNoise', {'Vector': vec if vec is not None else s.co(), 'Scale': scale, 'Detail': detail, 'Roughness': rough}).outputs[out]
    def vor(s, scale, feature='F1', vec=None, out=0, rnd=1.): return s.n('TexVoronoi', {'Vector': vec if vec is not None else s.co(), 'Scale': scale, 'Randomness': rnd}, feature=feature).outputs[out]
def mesh(V, F, mat=None, col=None, smooth=True, extra=None):
    m = bpy.data.meshes.new('m'); V = np.asarray(V, np.float32); 
    if isinstance(F, np.ndarray):
        m.vertices.add(len(V)); m.vertices.foreach_set('co', V.ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start', (np.arange(len(F))*F.shape[1]).astype(np.int32)); m.update(calc_edges=True); m.validate()
    else: m.from_pydata(V.tolist(), [], F)
    if smooth: m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    for n, a in ({'Col': col} if col is not None else {}).items(): x = m.attributes.new(n, 'FLOAT_COLOR', 'POINT'); x.data.foreach_set('color', np.c_[a, np.ones(len(a))].astype(np.float32).ravel())
    for n, a in (extra or {}).items(): x = m.attributes.new(n, 'FLOAT', 'POINT'); x.data.foreach_set('value', a.astype(np.float32))
    o = link(bpy.data.objects.new('o', m)); 
    if mat: m.materials.append(mat.m if isinstance(mat, Mat) else mat)
    return o
def ball(c, r, mat, rot=None, seg=48):
    u, v = np.meshgrid(np.linspace(0, 2*np.pi, seg, endpoint=False), np.linspace(0, np.pi, seg//2+1)); r = A((r, r, r) if np.isscalar(r) else r, float)
    P = np.stack([np.sin(v)*np.cos(u), np.sin(v)*np.sin(u), np.cos(v)], -1).reshape(-1, 3)*r; n = seg; F = [(j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n) for j in range(seg//2) for i in range(n)]
    o = mesh(P, np.array(F)); o.data.materials.append(mat.m if isinstance(mat, Mat) else mat); o.location = c
    if rot: o.rotation_euler = [math.radians(x) for x in rot]
    return o
def tube(pts, rs, mat, seg=20, col=None):
    P = [Vector(p) for p in pts]; 
    if len(P) > 2: # smooth the line
        t = np.linspace(0, len(P)-1, (len(P)-1)*8+1); Q = []
        for x in t: i = min(int(x), len(P)-2); f = x-i; a, b, c, d = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]; Q.append(.5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
        rs = np.interp(t, range(len(P)), rs); P = Q
    V = []; up = Vector((.013, 1, .02))
    for i, p in enumerate(P):
        d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); a = d.cross(up).normalized(); b = d.cross(a)
        for j in range(seg): q = j/seg*math.tau; V.append(p+(a*math.cos(q)+b*math.sin(q))*float(rs[i]))
    n = len(P); F = [(i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j) for i in range(n-1) for j in range(seg)]+[tuple(range(seg))[::-1], tuple((n-1)*seg+j for j in range(seg))]
    return mesh([tuple(v) for v in V], F, mat)

# ---------- Fur ----------
def hair(V, F, length, col, n=60000, seed=1, thick=.0062, droop=.5, comb=None, curl=.12, wild=.25, keep=None, segs=5, clump=.35):
    """Strands grow from the surface. length and col are per vertex; comb = extra direction (function of position)."""
    r = np.random.default_rng(seed); T = V[F]; c = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]); ar = np.sqrt((c**2).sum(1)); lf = length[F].mean(1); w = ar*(lf > .004); cum = np.cumsum(w); f = np.searchsorted(cum, r.random(n)*cum[-1]); f = np.minimum(f, len(F)-1)
    a, b = r.random(n), r.random(n); q = a+b > 1; a[q] = 1-a[q]; b[q] = 1-b[q]; W = np.stack([1-a-b, a, b], 1); P = (T[f]*W[..., None]).sum(1); C = (col[F[f]]*W[..., None]).sum(1); L = (length[F[f]]*W).sum(1)*r.uniform(.6, 1.15, n)
    VN = np.zeros_like(V); [np.add.at(VN, F[:, i], c) for i in range(3)]; VN /= np.linalg.norm(VN, axis=1)[:, None]+1e-12; N = (VN[F[f]]*W[..., None]).sum(1); N /= np.linalg.norm(N, axis=1)[:, None]+1e-9
    if keep is not None: k = keep(P); P, C, L, N = P[k], C[k], L[k], N[k]; n = len(P)
    g = np.tile([0, 0, -1.], (n, 1)); 
    if comb is not None: g = g+comb(P)
    cell = np.floor(P/.05).astype(int); h = (cell*[73856093, 19349663, 83492791]).sum(1) % 9973; R = np.random.default_rng(5).normal(size=(9973, 3)); tuft = R[h]
    g = g+tuft*clump; tan = g-(g*N).sum(1)[:, None]*N; tan /= np.linalg.norm(tan, axis=1)[:, None]+1e-9
    D = N*(1-droop)+tan*droop+r.normal(size=(n, 3))*wild*.5; D /= np.linalg.norm(D, axis=1)[:, None]; S = r.normal(size=(n, 3)); t = np.linspace(0, 1, segs)
    pts = P[:, None]+L[:, None, None]*(D[:, None]*t[None, :, None]+(tan*.45+A([0, 0, -.25]))[:, None]*(t**2)[None, :, None]*droop+S[:, None]*(np.sin(t*4)*t*curl)[None, :, None]*.5)
    hc = bpy.data.hair_curves.new('h'); hc.add_curves([segs]*n); hc.points.foreach_set('position', pts.astype(np.float32).ravel()); rad = np.tile(thick*(1-t*.8), n)*np.repeat(r.uniform(.7, 1.3, n), segs)
    ra = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', rad.astype(np.float32))
    C = C*r.uniform(.6, 1.25, (n, 1))*(1+.22*np.clip(tuft[:, :1], -1.5, 1.5)); ca = hc.attributes.new('hc', 'FLOAT_COLOR', 'POINT'); Cp = np.repeat(np.clip(C, 0.002, .98), segs, 0)*np.tile(.35+.65*np.minimum(1, t*1.5), n)[:, None]; ca.data.foreach_set('color', np.c_[Cp, np.ones(len(Cp))].astype(np.float32).ravel())
    m = Mat('hair'); at = m.n('Attribute', attribute_name='hc'); hb = m.n('BsdfHairPrincipled', {'Color': at.outputs['Color'], 'Roughness': .38, 'Radial Roughness': .55}, parametrization='COLOR'); m.t.links.new(hb.outputs[0], m.out.inputs[0]); hc.materials.append(m.m)
    return link(bpy.data.objects.new('hair', hc))

# ---------- Materials ----------
def skin(kind='skin', scale=1., coat=.25):
    m = Mat(kind); at = m.n('Attribute', attribute_name='Col').outputs['Color']; wet = m.n('Attribute', attribute_name='wet').outputs['Fac']; n1 = m.noise(9*scale, 6); mott = m.ramp(n1, [(.3, .72), (.7, 1.12)]); col = m.mul(at, mott.outputs[0], .8)
    if kind == 'scale':
        e = m.vor(26*scale, 'DISTANCE_TO_EDGE'); h = m.ramp(e, [(0, 0.), (.16, .8), (.5, 1.)]); cr = m.vor(26*scale, 'F1', out=1); hs = m.ramp(cr, [(0, .75), (1, 1.15)]); col = m.mul(col, hs.outputs[0], .7); col = m.mul(col, m.ramp(e, [(0, .38), (.12, 1.)]).outputs[0], .8)
        hh = m.math('ADD', h.outputs[0], m.math('MULTIPLY', m.noise(5*scale, 6), 1.6)); nb = m.bump(hh, .55, .018); m.bsdf(col=col, rough=.48, normal=nb, sss=.06, sscale=.05, rad=(1, .4, .25), coat=m.math('MAXIMUM', wet, coat*.4), crough=.18)
    elif kind == 'feather':
        nb = m.bump(m.noise(40*scale, 3), .3, .01); m.bsdf(col=col, rough=.75, normal=nb, sheen=.4)
    else:
        h = m.math('ADD', m.noise(60*scale, 4), m.math('MULTIPLY', m.vor(38*scale), .6)); nb = m.bump(h, .22, .01); m.bsdf(col=col, rough=.38, normal=nb, sss=.25, sscale=.08, rad=(1, .45, .3), coat=m.math('MAXIMUM', wet, coat), crough=.12)
    return m
def plain(col, rough=.5, bump=0, bs=20, **k):
    m = Mat('p'); 
    if bump: k['normal'] = m.bump(m.noise(bs, 6), bump, .02)
    c = m.mul(tuple(lin(col)), m.ramp(m.noise(6, 6), [(.3, .75), (.7, 1.15)]).outputs[0], .8) if isinstance(col, str) else col
    m.bsdf(col=c, rough=rough, **k); return m
def tooth(): 
    m = Mat('t'); z = m.n('SeparateXYZ', {0: m.co('Generated')}).outputs[2]; m.bsdf(col=m.ramp(z, [(0, '#c9a86a'), (.6, '#f6ecd2')]).outputs[0], rough=.22, sss=.2, sscale=.04, coat=.6, crough=.08, normal=m.bump(m.noise(30, 3), .1, .01)); return m
def eyeball(c, r, iris='#6b3f1c', look=(0, -1, 0), pupil=.5, irisr=.78, slit=False, sclera='#efe6da'):
    m = Mat('eye'); o = m.co(); s = m.n('SeparateXYZ', {0: m.n('VectorMath', {0: o}, operation='NORMALIZE').outputs[0]}); z = s.outputs[2]; ang = m.math('ARCCOSINE', z); x = m.math('DIVIDE', ang, 1.5708)
    ix = irisr; ph = m.math('ARCTAN2', s.outputs[1], s.outputs[0]); fib = m.n('TexNoise', {'Vector': m.n('CombineXYZ', {0: m.math('MULTIPLY', ph, 5.), 1: m.math('MULTIPLY', x, 1.5)}).outputs[0], 'Scale': 3., 'Detail': 6}).outputs[0]; I = lin(iris)
    prof = m.ramp(x, [(0, tuple(I*2.6+.03)), (ix*.55, tuple(I*1.7)), (ix*.85, tuple(I*.75)), (ix, (.004, .003, .003))]); ic = m.mul(prof.outputs[0], m.ramp(fib, [(.3, .35), (.7, 1.6)]).outputs[0]); isr = m.ramp(x, [(ix-.005, 0.), (ix+.03, 1.)]); col = m.mul(ic, tuple(lin(sclera)), isr.outputs[0], 'MIX')
    if slit: e = m.math('SQRT', m.math('ADD', m.math('POWER', m.math('DIVIDE', s.outputs[0], .2), 2.), m.math('POWER', m.math('DIVIDE', s.outputs[1], .78), 2.))); pm = m.ramp(m.math('MULTIPLY', e, .5), [(.46, 1.), (.52, 0.)])
    else: pm = m.ramp(x, [(ix*pupil-.012, 1.), (ix*pupil+.012, 0.)])
    col = m.mul(col, (.002, .002, .003), pm.outputs[0], 'MIX'); m.bsdf(col=col, rough=.6, coat=.85, crough=.02, spec=.0, emit=m.mul(ic,(0,0,0),pm.outputs[0],'MIX'), glow=.08)
    b = ball(c, r, m); b.rotation_euler = Vector(look).to_track_quat('Z', 'Y').to_euler(); return b
def lid(c, r, col, mat, cover=.3, look=(0, -1, 0), tilt=0, lower=.12):
    """Eyelids: caps of a slightly larger ball. cover 0 = wide open, 1 = shut."""
    q = Vector(look).to_track_quat('Z', 'Y'); R = r*1.07
    for top in (1, 0):
        amt = cover if top else lower; 
        if amt <= 0: continue
        V, F = [], []; n, k = 40, 16; a1 = math.pi*(amt*.78 if top else amt)+.001 # sweep down from the top
        for j in range(k+1):
            for i in range(n+1):
                th = -math.pi/2+math.pi*i/n; ph = a1*j/k; x = math.sin(th); y = math.cos(th)
                p = Vector((x, y*math.cos(ph), y*math.sin(ph))) if top else Vector((x, -y*math.cos(ph), y*math.sin(ph))); th2 = math.radians(tilt)*(1 if c[0] < 0 else -1); p = Vector((p.x*math.cos(th2)-p.y*math.sin(th2), p.x*math.sin(th2)+p.y*math.cos(th2), p.z)); V.append(tuple(Vector(c)+(q@p)*R))
        for j in range(k):
            for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
        o = mesh(np.array(V), np.array(F), mat, col=np.tile(lin(col)*.8, (len(V), 1)), extra={'wet': np.zeros(len(V))}); sm = o.modifiers.new('s', 'SOLIDIFY'); sm.thickness = r*.09; sm.offset = 0
def spike(a, b, r, mat, bend=0, seg=16):
    a, b = Vector(a), Vector(b); m = (a+b)/2+Vector((0, 0, bend)); return tube([a, m, b], [r, r*.62, r*.03], mat, seg)

def render(path):
    s = bpy.context.scene; s.render.filepath = path; so = os.dup(1); dn = os.open(os.devnull, os.O_WRONLY); os.dup2(dn, 1)
    try: bpy.ops.render.render(write_still=True)
    finally: os.dup2(so, 1); os.close(so); os.close(dn)

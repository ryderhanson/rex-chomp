"""Whole landscapes. k_ = the view above the horizon, r_ = Rex's worlds, b_ = Wild pals battles, g_ = ground seen from above, x_ = block faces."""
from place import *
JOBS = {}
def finish(name, w, h, spp, hz=None, q=84, sat=1.25, con=1.05, post=None, alpha=False):
    s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y = w, h; s.cycles.samples = spp; r.film_transparent = False; p = f'{OUT}/{name}.tmp.png'; os.makedirs(OUT, exist_ok=True); render(p); im = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
    if hz: # distance haze from a second, quick picture of how far away everything is
        col, far, amt = hz[:3]; m = Mat('dep'); d = m.math('DIVIDE', m.n('CameraData').outputs[2], far*6.); e = m.n('Emission', {'Color': d, 'Strength': 1.}); m.t.links.new(e.outputs[0], m.out.inputs[0]); s.view_layers[0].material_override = m.m; s.cycles.samples = 2; s.cycles.use_denoising = False; r.film_transparent = True; s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; r.image_settings.color_depth = '16'; render(p)
        D = np.asarray(bpy_img(p)); a = D[..., 3:]; dd = np.where(a > .01, D[..., :1]/np.maximum(a, .01), 0)*6.; f = amt*(1-np.exp(-dd))*a; im = im*(1-f)+(A([int(col[i:i+2], 16)/255 for i in (1, 3, 5)]))*f
    os.remove(p); im = Image.fromarray((np.clip(im, 0, 1)*255).astype(np.uint8)); im = grade(im, sat, con); im = post(im) if post else im; im.save(f'{OUT}/{name}.webp', quality=q, method=5); json.dump(dict(w=im.width, h=im.height), open(f'{OUT}/{name}.json', 'w'))
def bpy_img(p): i = bpy.data.images.load(p); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; a = np.zeros(w*h*4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1]
def view(w, h, fov, hor, z=1.7, x=0, turn=0): # hor = where the horizon is, 0 top to 1 bottom
    o = eyecam(z, 0, fov); o.data.shift_y = (hor-.5)*h/w if h <= w else (hor-.5); o.location.x = x; o.rotation_euler.z = math.radians(turn); return o
def water(z, col, y0, y1, wave=.12, w=900, foam=False):
    m = Mat('wa'); mp = m.n('Mapping', {0: m.co(), 'Scale': (.5, 1.6, 1)}).outputs[0]; n = m.math('ADD', m.noise(.9, 6, .6, mp), m.math('MULTIPLY', m.noise(.12, 4, .6, mp), 3.)); m.bsdf(col=col, rough=.07, spec=.6, normal=m.bump(n, .55, wave), coat=.5, crough=.03); return mesh([(-w, y0, z), (w, y0, z), (w, y1, z), (-w, y1, z)], [(0, 1, 2, 3)], m)
def spread(n, x, y, seed, keep=None, k=(.7, 1.3), H=None):
    r = R_(seed); out = []
    while len(out) < n:
        Y = y[0]+(y[1]-y[0])*r.random()**1.5; X = r.uniform(*x)*(Y/y[1]*1.0 if x[1] > 50 else 1.)
        if keep and not keep(X, Y): continue
        out.append((X, Y, float(H(A([X]), A([Y]))[0]) if H else 0, r.uniform(*k), r.uniform(0, 6.28)))
    return out
def hills(H, seed, y0, y1, base=0, f=60., ridge=False, w=1.6): return lambda X, Y: base+H*np.clip((Y-y0)/(y1-y0), 0, 1)**w*np.maximum(-.1, .5+fbm(X/f, Y/f, seed, 8, ridge)*.75)
# ---------- Skies with far land. The horizon sits just above the bottom edge. ----------
W_, H_ = 1360, 612
def back(name, body, hz=None, spp=16, **k):
    def go(): reset(W_, H_, spp); bpy.context.scene.cycles.max_bounces = 3; body(); view(W_, H_, 58, .965); finish(name, W_, H_, spp, hz, **k)
    JOBS[name] = go
def meadow():
    sky('day', top='#2f74c0', bot='#b8dcf0', clouds=.62, strength=1.); sunlight(38, 215, 4., '#fff0d8'); H = hills(26, 4, 30, 260, -.3, 95); g = land('#3f6a1f', '#7fa83c', '#7a7058', .25, d=.2); grid(-330, 330, 2, 420, 420, 260, H, g, 1.7); T1 = joined(lambda: tree(3, 6., n=1500, leaf=.2)); T2 = joined(lambda: tree(9, 7., ('#2f5a1a', '#6f9c36'), n=1500, leaf=.2)); copies(T1, spread(420, (-200, 200), (75, 240), 1, lambda x, y: fbm(A([x/40]), A([y/40]), 9)[0] > .05, (.8, 1.5), H)); copies(T2, spread(420, (-200, 200), (75, 240), 2, lambda x, y: fbm(A([x/40]), A([y/40]), 9)[0] > .0, (.8, 1.5), H)); M = land('#5a7a4a', '#7a8a6a', '#7d8088', .05, snow=62.); grid(-800, 800, 420, 1200, 420, 160, hills(150, 8, 420, 900, -4, 260, True, 1.), M)
back('k_meadow', meadow, ('#a8c8e0', 700, .7))
def isle(night):
    def go():
        if night: sky('n', top='#050a24', bot='#1f3a6a', clouds=.35, cc='#3a4a78', stars=1.4, strength=.8); sunlight(34, 200, .9, '#a8c4ff'); 
        else: sky('d', top='#1f6fc4', bot='#a8dcf0', clouds=.6); sunlight(48, 200, 4.2, '#fff2dc')
        water(0, '#0a3a5c' if not night else '#061428', 2, 3000, .1); g = land('#2f5a1c', '#5f8a34', '#6a6258', .12, (.5, .7))
        for cx, cy, r, h, s in ((-75, 210, 62, 34, 1), (105, 330, 90, 58, 2), (10, 560, 120, 46, 3), (-300, 620, 160, 80, 6)):
            H = lambda X, Y: -3+(h*(.55+fbm(X/60, Y/60, s, 8, True)*.55)+4)*np.clip(1-np.hypot((X-cx)/r, (Y-cy)/(r*.6))**2, -.3, 1)**1.2 if 0 else -3+(h*(.6+fbm(X/60, Y/60, s, 8)*.8)+5)*np.sign(1-np.hypot((X-cx)/r, (Y-cy)/(r*.6))**2)*abs(np.clip(1-np.hypot((X-cx)/r, (Y-cy)/(r*.6))**2, -.3, 1))**1.1; grid(cx-r*1.2, cx+r*1.2, cy-r*.8, cy+r*.8, 260, 150, H, g)
            if cy < 400: P1 = joined(lambda: palm(s, 5.)) if s < 3 else []; copies(P1, [(x, y, z-.2, k*1.25, a) for x, y, z, k, a in spread(90, (cx-r, cx+r), (cy-r*.6, cy+r*.2), s, lambda x, y: .2 < H(A([x]), A([y]))[0] < h*.6, (.8, 1.3), H)]) if s < 3 else None
    return go
back('k_island', isle(False), ('#b4dcee', 800, .8)); back('k_islandnight', isle(True), ('#1c3460', 700, .75), con=1.15)
def beach():
    sky('s', top='#3a5a9a', bot='#ffb070', clouds=.7, cc='#ffc8a0', strength=.95); sunlight(12, 170+180, 3., '#ffb070'); water(0, '#1c4a5c', 14, 3000, .1); g = land('#4a5a24', '#7a7a34', '#8a5a40', .1, (.5, .7)); grid(60, 620, 260, 700, 320, 160, lambda X, Y: -4+90*np.clip(1-np.hypot((X-330)/270, (Y-480)/200)**2, -.1, 1)**1.1*(.6+fbm(X/90, Y/90, 5, 8, True)*.55), g); grid(-700, -130, 420, 900, 320, 160, lambda X, Y: -4+70*np.clip(1-np.hypot((X+420)/280, (Y-650)/210)**2, -.1, 1)**1.1*(.6+fbm(X/90, Y/90, 7, 8, True)*.55), g); grid(-60, 60, 1, 16, 200, 80, lambda X, Y: .1-.012*Y+fbm(X/3, Y/3, 3)*.03, land('#c89a5c', '#e8c890', '#b08a5a', 1.))
back('k_beach', beach, ('#ffbe90', 900, .8))
def snowland(night):
    def go():
        if night: sky('n', top='#060c28', bot='#2a4680', clouds=.3, cc='#4a5a90', stars=1.4, strength=.8); sunlight(36, 210, 1.1, '#a8c0ff')
        else: sky('d', top='#3f86cc', bot='#d4e8f6', clouds=.5); sunlight(28, 235, 3.4, '#fff0e0')
        sn = land('#c4d4e8', '#eef4fc', '#5a6272', .3, (.55, .72), .5); H = hills(20, 6, 25, 200, -.3, 70); grid(-330, 330, 2, 330, 420, 240, H, sn, 1.7); grid(-900, 900, 330, 1100, 520, 220, hills(300, 11, 330, 640, -4, 230, True, .9), land('#c4d4e8', '#f0f6ff', '#4a5262', .06, (.60, .78), .9, 2.)); P1 = joined(lambda: pine(1, 7.)); P2 = joined(lambda: pine(4, 8., .7)); k = lambda x, y: fbm(A([x/45]), A([y/45]), 3)[0] > .0; copies(P1, spread(330, (-220, 220), (40, 240), 1, k, (.7, 1.4), H)); copies(P2, spread(330, (-220, 220), (40, 240), 2, k, (.7, 1.4), H))
    return go
back('k_snow', snowland(False), ('#d0e2f2', 620, .75), sat=1.15); back('k_snownight', snowland(True), ('#2a4478', 620, .7), sat=1.15, con=1.12)
def space(two):
    def go():
        sky('n', top='#04040f' if not two else '#02060f', bot='#1a1038' if not two else '#062030', clouds=0, cc='#7a3ab0' if not two else '#1f8a8a', stars=2.2, strength=1.); sunlight(26, 235, 4.5, '#fff4e4', .005)
        def H(X, Y):
            z = fbm(X/14, Y/14, 3, 7)*.5+hills(42, 12, 60, 260, -.4, 70)(X, Y); r = R_(4)
            for i in range(60): cx, cy = r.uniform(-120, 120), r.uniform(8, 190); q = r.uniform(1.2, 9)*(.5+cy/120); d = np.hypot(X-cx, (Y-cy))/q; z = z+q*.22*np.where(d < 1, d*d-1+.35, .35*np.exp(-(d-1)*3.))
            return z
        grid(-260, 260, 2, 300, 620, 420, H, land('#6a6674', '#a8a4b0', '#5a5664', .5, (.3, .5), .8, .1), 1.6)
        e = Mat('ea'); n = e.noise(2.2 if not two else 1.2, 10, .62); cl = e.ramp(e.noise(3.4, 12, .68), [(.5, 0.), (.66, 1.)]).outputs[0]; base = e.ramp(n, [(.46, '#0c3474'), (.50, '#1f5a94'), (.51, '#3f7030'), (.62, '#8a7a4a')]).outputs[0] if not two else e.ramp(e.noise(1., 8, .6, e.n('Mapping', {0: e.co(), 'Scale': (.25, .25, 3.)}).outputs[0]), [(.3, '#7a3c1c'), (.5, '#d89a5a'), (.7, '#f0d8a8')]).outputs[0]; e.bsdf(col=e.mul(base, (.9, .93, .96), cl if not two else 0., 'MIX'), rough=.5, sheen=.3); b = ball((330, 900, 330), 120, e, (20, 25, 0), 96)
        if two: rg = Mat('rg'); g = rg.n('VectorMath', {0: rg.co()}, operation='LENGTH').outputs[1]; rg.bsdf(col='#d8c098', rough=.8, alpha=rg.ramp(rg.noise(1., 6, .7, rg.n('CombineXYZ', {0: rg.math('MULTIPLY', g, .16)}).outputs[0]), [(.4, .05), (.6, .9)]).outputs[0]); n = 160; V = [(math.cos(a)*r, math.sin(a)*r, 0) for r in (155, 265) for a in np.linspace(0, math.tau, n, endpoint=False)]; o = mesh(V, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], rg); o.location = (330, 900, 330); o.rotation_euler = (math.radians(22), math.radians(-18), 0)
    return go
back('k_space', space(False)); back('k_space2', space(True))
def jungleback():
    sky('d', top='#4a90b8', bot='#e8f0c0', clouds=.5); sunlight(42, 200, 4., '#fff0c8'); H = hills(24, 3, 20, 170, -.4, 60); grid(-300, 300, 2, 300, 360, 220, H, land('#2a4a18', '#4f7a2c', '#5a4a34', .3), 1.7); T_ = [joined(lambda: tree(3, 9., ('#1a4412', '#4f8a2c'), n=1500, leaf=.28)), joined(lambda: tree(5, 11., ('#24521a', '#74a03a'), n=1500, leaf=.28)), joined(lambda: palm(1, 8.)), joined(lambda: palm(2, 9.))]; [copies(t, spread(n, (-200, 200), (26, 190), i, None, (.7, 1.4), H)) for i, (t, n) in enumerate(zip(T_, (520, 420, 170, 170)))]; grid(-800, 800, 300, 900, 420, 200, hills(170, 5, 300, 600, -4, 160, True, .9), land('#2f5a24', '#5a8040', '#5a5a48', .1, (.4, .6)))
back('k_jungle', jungleback, ('#dcecc4', 330, .85))
def volcanoback():
    sky('s', top='#2a1428', bot='#c8502c', clouds=.85, cc='#5a3038', strength=.9); sunlight(16, 130, 1.8, '#ff9a60'); grid(-300, 300, 2, 400, 500, 300, hills(16, 5, 20, 220, -.3, 40, True), land('#2a2024', '#4a383a', '#1f181c', .3, (.5, .7), 1.), 1.7); m = Mat('lv'); m.bsdf(col='#ff5a10', emit=(1, .2, .015), glow=2.4); 
    before = set(bpy.data.objects); cone(230, 290, 1.4); [setattr(o, 'location', Vector((110, 760, -6))) for o in set(bpy.data.objects)-before if o.type == 'MESH' and len(o.data.vertices) > 4000]; [setattr(o, 'location', Vector((110, 760, 217))) for o in set(bpy.data.objects)-before if o.type == 'MESH' and len(o.data.vertices) < 4000]; before = set(bpy.data.objects); cone(110, 170, .8); [setattr(o, 'location', Vector((-330, 900, -6+(0 if len(o.data.vertices) > 4000 else 107)))) for o in set(bpy.data.objects)-before if o.type == 'MESH']
def smoke(im): # smoke from the top of the big volcano
    W, H = im.size; a = np.asarray(im).astype(np.float32)/255; y, x = np.mgrid[0:H, 0:W]; t = np.clip((H*.60-y)/(H*.60), 0, 1); cx = W*.632+t*150+np.sin(t*7)*24; wd = 24+t*150; n = fbm(x/110., y/110.+3, 4, 6)*.5+.5; d = np.exp(-((x-cx)/wd)**2*1.6)*(y < H*.60)*np.clip(t*12, 0, 1)*np.clip(n*1.7-.1, 0, 1); c = A([.30, .21, .23])*(.7+.7*n[..., None])+A([.8, .25, .05])*np.exp(-t*9)[..., None]; a = a*(1-d[..., None]*.9)+c*d[..., None]*.9; return Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
back('k_volcano', volcanoback, ('#b04c34', 700, .7), post=smoke)
def under(night):
    def go():
        s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background'] if 'Background' in w.node_tree.nodes else w.node_tree.nodes.new('ShaderNodeBackground'); out = [n for n in w.node_tree.nodes if n.type == 'OUTPUT_WORLD'] or [w.node_tree.nodes.new('ShaderNodeOutputWorld')]; w.node_tree.links.new(b.outputs[0], out[0].inputs[0]); b.inputs[0].default_value = (.03, .30, .48, 1) if not night else (.01, .05, .16, 1); b.inputs[1].default_value = 1.; sunlight(70, 180, 3. if not night else 1.1, '#c8f4ff' if not night else '#7a9aff', .2); H = lambda X, Y: hills(9, 7, 6, 60, -.5, 16)(X, Y)+fbm(X/4, Y/4, 2)*.15; grid(-80, 80, 2, 90, 400, 240, H, land('#a89468', '#e0cc98', '#5a5a50', 1., (.5, .7)), 1.4)
        for i, (c, k) in enumerate((('#e8506e', 'branch'), ('#f08a3c', 'fan'), ('#9a5ac8', 'tube'), ('#d8a848', 'brain'), ('#e878b0', 'branch'))): G = joined(lambda: coral(c, i+1, 1.8, k)); copies(G, spread(34, (-26, 26), (12, 48), i, None, (.8, 1.9), H))
        copies(joined(lambda: kelp(4., seed=2)), spread(50, (-28, 28), (13, 50), 9, None, (.8, 1.5), H)); copies(joined(lambda: boulder(2, 1.6, '#5a6258', '#4a7a4a')), spread(30, (-30, 30), (14, 55), 12, None, (.8, 2.4), H))
    return go
def rays(night):
    def go(im):
        W, H = im.size; a = np.asarray(im).astype(np.float32)/255; y, x = np.mgrid[0:H, 0:W]; g = 1-y/H; top = A([.55, .92, .95]) if not night else A([.16, .30, .62]); sky_ = A([.05, .42, .66]) if not night else A([.02, .08, .24]); u = (x+ (H-y)*-.35)/W; r = np.zeros_like(u); 
        for f, p in ((9, 0), (17, 2), (31, 4)): r += np.maximum(0, np.sin(u*f*2+p))**6
        a = a*(1-.75*(g**2)[..., None])+(sky_*(1-g[..., None])+top*g[..., None])*.75*(g**2)[..., None]; a += (r*g**1.3*.10*(1 if not night else .5))[..., None]*top; return Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
    return go
back('k_sea', under(False), ('#1f86b0', 24, .95), post=rays(False)); back('k_seanight', under(True), ('#0c2c5c', 24, .95), post=rays(True))
def candyland(night):
    def go():
        if night: sky('n', top='#1c1040', bot='#a85a9a', clouds=.6, cc='#c878b8', stars=1.2, strength=.8); sunlight(30, 210, 1.6, '#e0b0ff')
        else: sky('d', top='#f08ac0', bot='#ffe8d0', clouds=.75, cc='#fff0f6'); sunlight(40, 215, 3.4, '#fff0e0')
        f = Mat('fr'); n = f.noise(.5, 6); sp = f.vor(2.2); cr = f.vor(2.2, out=1); hue = f.n('SeparateColor', {0: cr}).outputs[0]; dt = f.ramp(sp, [(.13, 1.), (.16, 0.)]).outputs[0]; f.bsdf(col=f.mul(f.ramp(n, [(.3, '#8ad8b8'), (.7, '#c8f4dc')]).outputs[0], f.ramp(hue, [(0, '#e83a5a'), (.25, '#f8c81c'), (.5, '#5a7af0'), (.75, '#ffffff')], 'CONSTANT').outputs[0], dt, 'MIX'), rough=.3, coat=.6, sss=.3, sscale=.3, normal=f.bump(f.math('ADD', n, dt), .3, .2)); H = hills(22, 5, 14, 170, -.3, 55); grid(-300, 300, 2, 300, 420, 260, H, f, 1.7)
        m = Mat('ch'); n = m.noise(.05, 6); g = m.n('SeparateXYZ', {0: m.co()}).outputs[2]; m.bsdf(col=m.ramp(m.math('ADD', m.math('DIVIDE', g, 130.), m.math('MULTIPLY', m.math('SUBTRACT', n, .5), .5)), [(.42, '#e87aa8'), (.46, '#fff4f0')]).outputs[0], rough=.3, coat=.5, sss=.3, sscale=1.); grid(-800, 800, 300, 900, 300, 160, hills(170, 6, 300, 560, -4, 170, False, .8), m)
        for i, (fn, n, k) in enumerate(((lambda: lolly('#e0284a', 1.35), 60, 6), (lambda: lolly('#2f8ad8', 1.35), 60, 6), (lambda: lolly('#f0a01c', 1.35), 50, 6), (lambda: candycane(1.2), 90, 6), (lambda: sm([ell((0, 0, .3), (.4, .4, .42), k=.05)], shiny('#38a848', .3, sss=.5, sscale=.2), 40), 90, 6), (lambda: sm([ell((0, 0, .3), (.4, .4, .42), k=.05)], shiny('#5a5ae0', .3, sss=.5, sscale=.2), 40), 90, 6))): copies(joined(fn), [(x, y, z, q*k, 0.) for x, y, z, q, a in spread(n, (-150, 150), (24, 150), i, None, (.6, 1.3), H)])
    return go
back('k_candy', candyland(False), ('#ffd8e0', 420, .75), sat=1.2); back('k_candynight', candyland(True), ('#a060a0', 420, .7), sat=1.2)

# ---------- Whole pictures ----------
def full(name, body, hor, hz=None, w=1360, h=1020, fov=60, z=1.7, spp=18, **k):
    def go(): reset(w, h, spp); bpy.context.scene.cycles.max_bounces = 3; body(); view(w, h, fov, hor, z); finish(name, w, h, spp, hz, **k)
    JOBS[name] = go
def rexland(kind):
    def go():
        H = hills(20, 21, 30, 200, 0, 55); near = lambda x, y: abs(x) > 1.5+y*.10
        if kind == 0: sky(top='#2f7ac0', bot='#c8e8ec', clouds=.6); sunlight(40, 215, 4.2, '#fff0d4'); g = land('#6a7a34', '#b8a060', '#8a6a48', .5); C = ('#24521a', '#6a9a34'); cn = dict(glow=0, col='#6a5a50')
        if kind == 1: sky(top='#5a2a4a', bot='#ff9a4a', clouds=.75, cc='#ffb488'); sunlight(12, 130, 3.4, '#ff9a58'); g = land('#4a3424', '#8a5434', '#5a3a30', .5); C = ('#2a2c14', '#6a5a24'); cn = dict(glow=1.8)
        if kind == 2: sky(top='#060a28', bot='#3a3a7a', clouds=.35, cc='#5a4a90', stars=1.5, strength=.9); sunlight(36, 220, 1.3, '#a8bcff'); g = land('#3a4a4a', '#6a7480', '#4a4a5a', .5); C = ('#143a34', '#3a6a5a'); cn = dict(glow=.5)
        if kind == 3: sky(top='#4a90d0', bot='#dceef8', clouds=.5); sunlight(28, 220, 3.3, '#fff0e0'); g = land('#d0deee', '#f2f7fd', '#6a7080', .5, (.5, .7), .4); C = ('#1a3a24', '#3a6a40'); cn = dict(glow=0, snow=True, col='#5a5a68')
        G = lambda X, Y: H(X, Y)+fbm(X/5, Y/5, 2)*.12; grid(-240, 240, 1.2, 330, 460, 330, G, g, 1.9); b = set(bpy.data.objects); cone(120, 150, **cn)
        for o in set(bpy.data.objects)-b: o.location = Vector((60, 420, -4+(114 if len(o.data.vertices) < 4000 else 0)))
        if kind == 3:
            P = joined(lambda: pine(1, 7.)); P2 = joined(lambda: pine(3, 8.)); copies(P, spread(160, (-120, 120), (16, 130), 1, near, (.7, 1.3), G)); copies(P2, spread(160, (-120, 120), (16, 130), 2, near, (.7, 1.3), G)); copies(joined(lambda: boulder(3, .5, '#7a8290', snow=True)), spread(40, (-14, 14), (6, 30), 4, None, (.5, 1.8), G))
        else:
            T_ = [joined(lambda: palm(1, 7., C)), joined(lambda: palm(2, 8., C)), joined(lambda: tree(4, 8., C, n=1500, leaf=.25)), joined(lambda: fern(1, C, 1.3)), joined(lambda: fern(2, C, 1.))]; [copies(t, spread(n, x, y, i, near, (.7, 1.3), G)) for i, (t, n, x, y) in enumerate(zip(T_, (60, 60, 170, 160, 160), ((-110, 110),)*3+((-22, 22),)*2, ((17, 110), (17, 110), (45, 170), (5, 34), (5, 34))))]; copies(joined(lambda: boulder(5, .5, '#7a7064', '#4a6a24' if kind == 0 else None)), spread(36, (-16, 16), (5, 32), 7, None, (.4, 1.6), G))
            if kind != 1: copies(joined(lambda: grass(1, 1, .5, .3, C, 60, .015)), spread(1500, (-12, 12), (3.4, 22), 8, lambda x, y: fbm(A([x/3]), A([y/3]), 5)[0] > .05, (.6, 1.3), G))
    return go
for i, hzc in enumerate(('#c4e0e8', '#f09a5a', '#34386c', '#d8e8f4')): full(f'r_{i}', rexland(i), .74, (hzc, 420, .8), con=1.1 if i == 2 else 1.05)
def arena(b):
    def go():
        rim = lambda x, y: y > 11 or abs(x) > 6.5+y*.25; nz_ = lambda X, Y: fbm(X/6, Y/6, 3)*.18; put = lambda fn, n, y, s, k=(.7, 1.3), x=(-20, 20): copies(joined(fn), spread(n, x, y, s, rim, k, nz_))
        if b == 0: sky(top='#5a9ad4', bot='#dcecf8', clouds=.5); sunlight(38, 215, 3.4, '#fff2e4'); grid(-60, 60, .5, 90, 460, 340, nz_, land('#cfdcec', '#f2f7fd', '#8a94a4', .9, (.5, .7), .5, .1), 1.6); put(lambda: pine(1, 4.), 60, (11, 34), 1); put(lambda: pine(5, 4.6), 60, (11, 34), 2); put(lambda: icerock(), 22, (9, 18), 3); put(lambda: boulder(3, .6, '#7a8290', snow=True), 20, (7, 20), 4)
        if b == 1: sky(top='#5a8a6a', bot='#dce8b0', clouds=.3); sunlight(48, 205, 4., '#fff0c0', .1); grid(-60, 60, .5, 90, 460, 340, nz_, land('#2f4a1c', '#5f7a30', '#4a3a24', 1.6, d=.1), 1.6); put(lambda: tree(3, 6., n=900, leaf=.3), 60, (12, 34), 1); put(lambda: tree(8, 7., n=900, leaf=.3), 50, (12, 34), 2); put(lambda: fern(1), 150, (7, 22), 3, (.7, 1.6)); put(lambda: toad(h=.7), 26, (7, 15), 4); put(lambda: grass(1, 1, .4, .3, blades=60, w=.013), 700, (3, 20), 5)
        if b == 2: sky(top='#2a1428', bot='#c04c28', clouds=.8, cc='#5a3038'); sunlight(30, 210, 2.2, '#ffb088'); m = Mat('lv'); e = m.vor(.55, 'DISTANCE_TO_EDGE', m.n('VectorMath', {0: m.co(), 1: m.n('VectorMath', {0: m.n('TexNoise', {'Vector': m.co(), 'Scale': 1.2, 'Detail': 5}).outputs[1], 3: .8}, operation='SCALE').outputs[0]}, operation='ADD').outputs[0]); cr = m.ramp(e, [(0, 1.), (.02, .7), (.045, 0.)]).outputs[0]; n = m.noise(2, 12, .7); m.bsdf(col=m.ramp(n, [(.3, '#171114'), (.7, '#4a3a3c')]).outputs[0], rough=.9, normal=m.bump(m.math('SUBTRACT', n, cr), .9, .15), emit=(1, .2, .02), glow=m.math('MULTIPLY', cr, 2.4)); grid(-60, 60, .5, 90, 460, 340, nz_, m, 1.6); put(lambda: boulder(7, .8, '#3a3234'), 60, (8, 30), 1, (.6, 2.)); put(lambda: cone(2.2, 1.8, 1.3), 14, (14, 34), 2, (.8, 2.2))
        if b == 3: sky(top='#3a90cc', bot='#c8ecf2', clouds=.5); sunlight(50, 210, 4., '#fff4dc'); grid(-60, 60, .5, 90, 460, 340, lambda X, Y: nz_(X, Y)*.8+.22-.55*np.clip(np.hypot(X/7.5, (Y-7.5)/4.2)-1, 0, 1)+.6*np.clip((Y-30)/20, 0, 1), land('#d8c08a', '#f4e4bc', '#b89a68', 1.2, d=.05), 1.6); wm = Mat('w'); wn = wm.noise(1.6, 5); wm.bsdf(col='#3ac4cc', rough=.04, alpha=.55, normal=wm.bump(wn, .4, .08), spec=.7, coat=.6); mesh([(-90, .5, .0), (90, .5, .0), (90, 90, .0), (-90, 90, .0)], [(0, 1, 2, 3)], wm); copies(joined(lambda: palm(1, 5.)), spread(26, (-20, 20), (30, 50), 1, None, (.7, 1.3))); copies(joined(lambda: palm(2, 5.)), spread(26, (-20, 20), (30, 50), 2, None, (.7, 1.3))); put(lambda: reeds(), 40, (10, 20), 3); put(lambda: lilypad(True), 24, (10, 17), 4, (.8, 1.6)); put(lambda: boulder(5, .5, '#a89878'), 16, (10, 20), 5)
        if b == 4: sky(top='#3a80c8', bot='#c4e2f2', clouds=.6); sunlight(45, 210, 4.2, '#fff0d4'); grid(-60, 60, .5, 90, 460, 340, nz_, land('#3f6a1c', '#80a83c', '#7a6040', 1.2, d=.1), 1.6); put(lambda: tree(3, 5., n=900, leaf=.26), 40, (16, 40), 1); put(lambda: bush(4, ('#2f6a20', '#7ab040'), .7, '#e86a9a'), 40, (9, 24), 2); copies(joined(lambda: grass(1, 1, .34, .3, ('#3f7a1c', '#94c044'), 60, .013)), spread(1900, (-22, 22), (2.6, 24), 5, None, (.6, 1.2), nz_)); [copies(joined(lambda: daisy(c, m_)), spread(120, (-16, 16), (3.5, 18), 10+i, lambda x, y: rim(x, y) or fbm(A([x/2]), A([y/2]), 7)[0] > .25, (.8, 1.3), nz_)) for i, (c, m_) in enumerate((('#f8f6f0', '#f0b81c'), ('#e86a98', '#f0b81c'), ('#f4c41c', '#8a4a14')))]
        if b == 5: sky(top='#3f80c0', bot='#f4e0b8', clouds=.3); sunlight(36, 225, 4.4, '#ffe8c4'); grid(-60, 60, .5, 90, 520, 420, lambda X, Y: nz_(X, Y)+.018*np.sin(Y*9+X*1.5+fbm(X/3, Y/3, 5)*6)+1.8*np.clip((Y-16)/20, 0, 1)*(1+fbm(X/14, Y/14, 9)), land('#d8a860', '#f0cc90', '#b87a48', .8, d=.05), 1.6); put(cactus, 34, (10, 32), 1, (.8, 1.9)); put(lambda: boulder(1, .7, '#a8744a'), 40, (8, 30), 2, (.6, 2.)); put(lambda: grass(1, 2, .5, .2, ('#8a6a2c', '#d8bc70'), 60, .013), 130, (7, 26), 3); grid(-400, 400, 100, 420, 420, 160, hills(70, 14, 100, 190, -3, 60, True, .7), land('#b87a4a', '#d89a60', '#a05a38', .1, (.4, .7)))
    return go
for i, hzc in enumerate(('#dce8f4', '#cfe0a8', '#a8482c', '#d0ecee', '#c8e2ec', '#f0dcb4')): full(f'b_{i}', arena(i), .17, (hzc, 130 if i != 1 else 60, .75), z=2.6, fov=52)
# ---------- Ground from above, made to repeat ----------
def seamless(im, k=.22):
    a = np.asarray(im).astype(np.float32); 
    for ax in (0, 1):
        n = a.shape[ax]; m = int(n*k); a = np.moveaxis(a, ax, 0); w = np.linspace(0, 1, m)[:, None, None]; w = w*w*(3-2*w); h = a[:n-m].copy(); h[:m] = a[:m]*w+a[n-m:]*(1-w); a = np.moveaxis(h, 0, ax)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS)
def tile(name, body, size=4., spp=16, px=656, **k):
    def go():
        reset(px, px, spp); bpy.context.scene.cycles.max_bounces = 3; light('forest.exr', .6, 3.2, rim=0, keydir=(-.5, .55, 1.)); body(size); c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); c.type = 'ORTHO'; c.ortho_scale = size; o.location = (0, 0, 20); bpy.context.scene.camera = o; finish(name, px, px, spp, None, post=seamless, **k)
    JOBS[name] = go
fl = lambda s, H, m, n=330: grid(-s*.6, s*.6, -s*.6, s*.6, n, n, H, m); sc_ = lambda n, s, seed, k=(.7, 1.3): [(x, y, 0, q, a) for x, y, q, a in zip(*(lambda r: (r.uniform(-s*.6, s*.6, n), r.uniform(-s*.6, s*.6, n), r.uniform(*k, n), r.uniform(0, 6.28, n)))(R_(seed)))]
def g_grass(s): fl(s, lambda X, Y: 0*X, land('#2f4a18', '#4f6a24', '#4a3a24', 2.)); copies(joined(lambda: grass(1, 1, .22, .17, ('#3f7a1c', '#9cc84a'), 80, .012)), sc_(1100, s, 1)); copies(joined(lambda: grass(1, 5, .26, .17, ('#4a8a24', '#b0d85a'), 60, .012)), sc_(600, s, 2)); copies(joined(lambda: grass(1, 7, .14, .12, ('#6aa030', '#c8e070'), 40, .03)), sc_(160, s, 3))
def g_forest(s):
    fl(s, lambda X, Y: fbm(X, Y, 3)*.05, land('#33301a', '#4a5a22', '#3a2a1a', 2.)); r = R_(5); n = 2600; P = np.c_[r.uniform(-s*.6, s*.6, (n, 2)), r.uniform(.02, .10, n)]; cards(P, np.tile(A([0, 0, .25]), (n, 1)), .17, leafy('#4a3414', '#9a7a34'), 3, 0); cards(P[:900]+A([.03, .02, .03]), np.tile(A([0, 0, .25]), (900, 1)), .15, leafy('#4a6a20', '#7a9a34'), 4, 0); copies(joined(lambda: grass(1, 1, .2, .2, ('#2f5a1a', '#6a9a34'), 50, .013)), sc_(260, s, 6)); copies(joined(lambda: fern(1, L=.5)), sc_(14, s, 7))
def g_lava(s): m = Mat('lv'); e = m.vor(.9, 'DISTANCE_TO_EDGE', m.n('VectorMath', {0: m.co(), 1: m.n('VectorMath', {0: m.n('TexNoise', {'Vector': m.co(), 'Scale': 1.8, 'Detail': 5}).outputs[1], 3: .5}, operation='SCALE').outputs[0]}, operation='ADD').outputs[0]); cr = m.ramp(e, [(0, 1.), (.018, .7), (.04, 0.)]).outputs[0]; n = m.noise(3, 12, .7); m.bsdf(col=m.ramp(n, [(.3, '#1a1316'), (.7, '#5a464a')]).outputs[0], rough=.85, normal=m.bump(m.math('SUBTRACT', n, cr), 1., .12), emit=(1, .2, .02), glow=m.math('MULTIPLY', cr, 1.5)); fl(s, lambda X, Y: fbm(X*1.2, Y*1.2, 4, 7, True)*.10, m)
def g_water(s):
    m = Mat('wt'); w = m.n('VectorMath', {0: m.co(), 1: m.n('VectorMath', {0: m.n('TexNoise', {'Vector': m.co(), 'Scale': 1.6, 'Detail': 3}).outputs[1], 3: .7}, operation='SCALE').outputs[0]}, operation='ADD').outputs[0]; ca = m.math('ADD', m.ramp(m.vor(1.7, 'DISTANCE_TO_EDGE', w), [(0, 1.), (.05, .35), (.18, 0.)]).outputs[0], m.math('MULTIPLY', m.ramp(m.vor(2.9, 'DISTANCE_TO_EDGE', w), [(0, 1.), (.07, .2), (.2, 0.)]).outputs[0], .5)); c = m.ramp(m.noise(.8, 4), [(.3, '#1f9ab0'), (.7, '#4fd0d0')]).outputs[0]; m.bsdf(col=m.mul(c, (.75, 1., .95), m.math('MULTIPLY', ca, .55), 'MIX'), rough=.12, coat=.4, normal=m.bump(m.noise(2.4, 4), .25, .06)); fl(s, lambda X, Y: 0*X, m, 4)
def g_sand(s): fl(s, lambda X, Y: .022*np.sin(Y*13+X*2+fbm(X*.7, Y*.7, 5)*7)+fbm(X*1.5, Y*1.5, 3)*.03, land('#cda060', '#eccb90', '#b88a50', 3., (.2, .4), .5, .03)); copies(joined(lambda: boulder(1, .05, '#a88a60')), sc_(40, s, 3, (.4, 1.5)))
def g_snow(s): m = Mat('sn'); n = m.noise(6, 10, .7); m.bsdf(col=m.ramp(m.noise(1.5, 6), [(.3, '#d4e2f2'), (.7, '#f6faff')]).outputs[0], rough=.55, sss=.4, sscale=.1, rad=(.6, .8, 1), normal=m.bump(n, .5, .04)); fl(s, lambda X, Y: fbm(X*.9, Y*.9, 3)*.13, m)
def g_moon(s):
    def H(X, Y):
        z = fbm(X*1.5, Y*1.5, 3, 8)*.06; r = R_(8)
        for i in range(34): cx, cy = r.uniform(-s*.55, s*.55, 2); q = r.uniform(.06, .42)*r.random()+.05; d = np.hypot(X-cx, Y-cy)/q; z = z+q*.35*np.where(d < 1, d*d-1+.3, .3*np.exp(-(d-1)*3.5))
        return z
    fl(s, H, land('#7a7688', '#b4b0c0', '#6a6678', 2., (.2, .4), .6, .04))
def g_candy(s): f = Mat('fr'); n = f.noise(1.6, 5); f.bsdf(col=f.ramp(n, [(.3, '#8fdcbc'), (.7, '#c8f4dc')]).outputs[0], rough=.25, coat=.6, sss=.4, sscale=.1, normal=f.bump(n, .4, .08)); fl(s, lambda X, Y: fbm(X*1.3, Y*1.3, 5, 3)*.08, f, 120); r = R_(3); [tube([tuple(p-d), tuple(p+d)], [.022, .022], shiny(('#e8384f', '#f8c81c', '#5a7af0', '#f8f8f8', '#f080b8')[i % 5], .2), 8) for i, (p, d) in enumerate((A([*r.uniform(-s*.6, s*.6, 2), .06]), .06*A([math.cos(q), math.sin(q), 0])) for q in r.uniform(0, 6, 230))]
def g_dirt(s): fl(s, lambda X, Y: fbm(X*1.5, Y*1.5, 3, 8)*.10, land('#4a3018', '#7a5430', '#5a3a20', 2.5, (.2, .4), .9, .05)); copies(joined(lambda: boulder(2, .09, '#8a7a68')), sc_(110, s, 3, (.4, 1.8)))
def g_choc(s): m = Mat('cc'); n = m.noise(2.5, 8, .65); m.bsdf(col=m.ramp(n, [(.3, '#3a1a0c'), (.7, '#6e3a1e')]).outputs[0], rough=.35, coat=.5, normal=m.bump(n, .5, .06)); fl(s, lambda X, Y: fbm(X, Y, 3, 5)*.10, m); copies(joined(lambda: ball((0, 0, .02), (.07, .05, .04), shiny('#d8a868', .4), seg=16)), sc_(70, s, 4))
def g_basalt(s): fl(s, lambda X, Y: fbm(X*1.4, Y*1.4, 6, 8, True)*.13, land('#2a2226', '#4a3c40', '#1f181c', 2.5, (.3, .5), .9, .06))
for n, k in (('grass', {}), ('forest', {}), ('lava', {}), ('water', {}), ('sand', {}), ('snow', dict(sat=1.1)), ('moon', dict(sat=1.1)), ('candy', dict(sat=1.1)), ('dirt', {}), ('choc', {}), ('basalt', {})): tile('g_'+n, globals()['g_'+n], 4., **k)
# ---------- Block faces ----------
def x_wood(s): 
    m = Mat('w'); mp = m.n('Mapping', {0: m.co(), 'Scale': (.28, 3.2, 1)}).outputs[0]; n = m.noise(2.2, 10, .65, mp); rg = m.n('TexWave', {'Vector': m.n('Mapping', {0: m.co(), 'Scale': (.12, 1.4, 1)}).outputs[0], 'Scale': 1.6, 'Distortion': 9., 'Detail': 4, 'Detail Scale': 1.2}, bands_direction='Y').outputs[1]; m.bsdf(col=m.mul(m.ramp(rg, [(0, '#8a5424'), (.6, '#c08a4c'), (1, '#d8a868')]).outputs[0], m.ramp(n, [(.3, .55), (.6, 1.1)]).outputs[0]), rough=.65, normal=m.bump(m.math('ADD', n, m.math('MULTIPLY', rg, .4)), .7, .04)); fl(s, lambda X, Y: 0*X, m, 4)
def x_ice(s): m = Mat('i'); e = m.vor(.8, 'DISTANCE_TO_EDGE', m.n('VectorMath', {0: m.co(), 1: m.n('VectorMath', {0: m.n('TexNoise', {'Vector': m.co(), 'Scale': 1.5}).outputs[1], 3: .8}, operation='SCALE').outputs[0]}, operation='ADD').outputs[0]); cr = m.ramp(e, [(0, 1.), (.012, .3), (.04, 0.)]).outputs[0]; n = m.noise(1.4, 9, .65); b = m.ramp(m.vor(9), [(.05, 1.), (.09, 0.)]).outputs[0]; m.bsdf(col=m.mul(m.ramp(n, [(.3, '#5aa8d0'), (.7, '#c4ecfa')]).outputs[0], (.95, .99, 1.), m.math('MAXIMUM', cr, m.math('MULTIPLY', b, .5)), 'MIX'), rough=.08, coat=1., crough=.02, sss=.5, sscale=.2, rad=(.4, .8, 1), normal=m.bump(n, .4, .08)); fl(s, lambda X, Y: 0*X, m, 4)
def x_stone(s): fl(s, lambda X, Y: fbm(X*1.1, Y*1.1, 3, 8)*.10, rock('#8a8680', .7))
def x_roof(s):
    r = R_(4); m = Mat('ro'); g = m.n('ObjectInfo').outputs['Random']; n = m.noise(4, 8, .7); m.bsdf(col=m.mul(m.ramp(g, [(0, '#8a2f1c'), (1, '#c8563a')]).outputs[0], m.ramp(n, [(.3, .6), (.7, 1.25)]).outputs[0]), rough=.75, normal=m.bump(n, .5, .04)); src = group(lambda: bx((0, 0, 0), (.235, .30, .035), m, .03))
    for o in src: o.hide_render = True
    for j in range(-9, 10):
        for i in range(-7, 8): o = src[0].copy(); link(o); o.hide_render = False; o.location = (i*.5+(j % 2)*.25, j*.4, r.uniform(0, .02)); o.rotation_euler = (math.radians(9), 0, r.normal()*.015)
for n in ('wood', 'ice', 'stone', 'roof'): tile('x_'+n, globals()['x_'+n], 3., spp=28)

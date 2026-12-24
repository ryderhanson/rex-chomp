"""Splat tanks: the two tanks (body and top apart, seen from 32 sides), the walls of the five places, the crate and the bouncy button.
Seen from above at an angle and then stretched, so that a square on the ground stays a square: the game can place and turn everything as if on a flat map."""
from place import *
from bits import *
JOBS = {}; DOWN, PPU, SIDES = 58, 160, 32
def flatshoot(name, build, box, sides=1, spp=24, ppu=PPU, vivid=1.):
    os.makedirs(OUT, exist_ok=True); x0, x1, z0, z1 = box; w, h = int((x1-x0)*ppu), int((z1-z0)*ppu); q = 1/math.sin(math.radians(DOWN)); ims = []
    reset(w, h, spp); light('forest.exr', keydir=(-.5, -.35, 1.2)); cam = camera(0, 0, max(w, h)/ppu, 0, DOWN); cam.location += cam.rotation_euler.to_matrix()@Vector(((x0+x1)/2, (z0+z1)/2, 0))
    old = set(bpy.data.objects); build(); hub = link(bpy.data.objects.new('hub', None))
    for o in set(bpy.data.objects)-old-{hub}: o.parent = hub
    for i in range(sides):
        hub.rotation_euler = (0, 0, -i*math.tau/sides); p = f'{OUT}/{name}.{i}.tmp.png'; render(p); im = grade(Image.open(p).convert('RGBA')); os.remove(p); im = ImageEnhance.Color(im).enhance(vivid); ims.append(im.resize((w, round(h*q)), Image.LANCZOS))
    sheet(name, ims, -x0*ppu, z1*ppu*q, ppu)

# ---------- The tanks point to the right (+x) ----------
def body(col, dark):
    paint, deep, rub, st = shiny(col, .2, sss=.05), shiny(dark, .3), plain('#24211f', .75, .5, 40), metal((.55, .56, .6), .3)
    bx((0, 0, .19), (.33, .20, .11), paint, .07); bx((.0, 0, .30), (.24, .17, .05), paint, .045); bx((.33, 0, .17), (.05, .15, .06), deep, .03); bx((-.34, 0, .20), (.04, .13, .07), st, .02)
    for s in (-1, 1):
        y = s*.275; bx((0, y, .14), (.365, .078, .125), rub, .075); bx((0, y, .275), (.27, .072, .018), paint, .018)
        for i in range(11): bx((-.30+i*.06, y, .142), (.012, .086, .133), rub, .008)
        for i in range(4): tube([(-.24+i*.16, y+s*.07, .13), (-.24+i*.16, y+s*.095, .13)], [.055, .05], deep, 24)
        ball((.355, s*.12, .235), .035, shiny('#fff2b0', .1), seg=20); tube([(-.36, s*.09, .26), (-.44, s*.09, .32)], [.03, .034], st, 16)
def top(col, dark):
    paint, deep = shiny(col, .16, sss=.05), shiny(dark, .3); sm([ell((0, 0, .40), (.235, .225, .15), k=.04), dict(ell((0, 0, .16), (2, 2, .17), k=.02), mode='cut')], paint, 90); tube([(0, 0, .31), (0, 0, .345)], [.215, .215], deep, 48)
    tube([(.12, 0, .40), (.40, 0, .40)], [.075, .08], paint, 32); tube([(.38, 0, .40), (.41, 0, .40), (.49, 0, .40), (.52, 0, .40)], [.09, .112, .112, .10], deep, 32); ball((.515, 0, .40), (.012, .078, .078), plain('#141014', .9), seg=24)
    for s in (-1, 1): ball((.07, s*.105, .52), .095, paint, seg=36); eyeball((.10, s*.105, .56), .088, '#3a2418', (.72, 0, .7), .62, .60, sclera='#fbf8f2')
    ball((-.13, 0, .54), (.05, .05, .03), deep, seg=24)
for i, (c, d) in enumerate((('#ff6200', '#a02c04'), ('#0f6cec', '#08308a'))):
    JOBS[f'tank_body{i}'] = lambda i=i, c=c, d=d: flatshoot(f'tank_body{i}', lambda: body(c, d), (-.6, .6, -.6, .8), SIDES, vivid=1.45)
    JOBS[f'tank_top{i}'] = lambda i=i, c=c, d=d: flatshoot(f'tank_top{i}', lambda: top(c, d), (-.65, .65, -.6, .95), SIDES, vivid=1.45)

# ---------- Walls, each on one square of the map ----------
def rough_(o, k, a): # a real, bumpy edge
    s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 5; t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = k; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = a; d.mid_level = .5; return o
def hedge():
    bx((0, 0, .2), (.45, .45, .19), plain('#1c3a12', .9), .1); r = R_(3); ms = [leafmat(c, veins=False) for c in ('#3f7a22', '#5c9a30', '#79b43c', '#2f641c')]
    for i in range(900):
        f = r.random(); u, v = r.uniform(-.45, .45, 2)
        if f < .55: p, n = (u, v, .39), A((0, 0, 1.))
        elif f < .82: p, n = (u, -.45, r.uniform(.03, .38)), A((0, -1., .1))
        else: s = 1 if r.random() < .5 else -1; p, n = (s*.45, v, r.uniform(.03, .38)), A((s, 0, .1))
        d = n*.5+r.normal(size=3)*.6; leafmesh(p, d, r.uniform(.07, .12), .034, ms[i % 4], .3, tuple(n+r.normal(size=3)*.2), .25, 5)
def sandstone(): m = rock('#dcb070', 1.6); [rough_(bx((x, y, z), (a, b, .095), m, .035), .12, .035) for x, y, z, a, b in ((-.235, -.24, .1, .225, .225), (.235, -.24, .1, .225, .225), (0, .24, .1, .46, .225), (0, -.24, .3, .46, .225), (-.235, .24, .3, .225, .225), (.235, .24, .3, .225, .225))]
def candy():
    pink, cream = plain('#f08cb4', .4, .15, 5, coat=.4, sss=.4, sscale=.08), plain('#fff4e0', .3, .1, 5, coat=.6, sss=.4, sscale=.08); bx((0, 0, .17), (.46, .46, .17), pink, .08); r = R_(4)
    sm([ell((x*.23, y*.23, .36), (.2, .2, .08), k=.08) for x in (-1, 0, 1) for y in (-1, 0, 1)]+[cap((-.4+i*.16, -.44, .33), (-.4+i*.16, -.455, .33-.05-.07*(i % 2)), .06, .05, k=.06) for i in range(6)], cream, 110)
    for i in range(34): p = A((*r.uniform(-.38, .38, 2), .435)); a = r.uniform(0, math.tau); d = A((math.cos(a), math.sin(a), 0))*.035; tube([tuple(p-d), tuple(p), tuple(p+d)], [.015]*3, shiny(['#e83048', '#ffd020', '#38a8e8', '#5ac040', '#a050d8'][i % 5], .3), 8)
def iceblock(): m = ice('#a8dcf4'); m2 = plain('#f6faff', .6, .3, 9, sss=.5, sscale=.1); bx((0, 0, .17), (.45, .45, .17), plain('#7fc0e0', .1, .3, 4, coat=1., sss=.3, sscale=.2), .05); rough_(bx((0, 0, .37), (.46, .46, .06), m2, .05), .25, .06); [crystal((x, -.455, .30), .16, .03, m2, (0, -.05), 6) for x in ()]
def moonblock(): m = rock('#8d8b98', 1.2); rough_(bx((0, 0, .2), (.44, .44, .2), m, .07), .22, .10); g = Mat('gem'); g.bsdf(col='#7af0e0', rough=.1, emit='#30d0c0', glow=1.4); [crystal((x, y, z), L, .05, g, l) for x, y, z, L, l in ((.2, -.1, .36, .2, (.2, -.3)), (.28, -.02, .36, .14, (.5, 0)), (.12, -.02, .37, .12, (-.3, .1)))]
def crate():
    a, b = bark('#c08a4c'), bark('#8a5a2c'); bx((0, 0, .2), (.37, .37, .2), a, .02)
    for i in range(5): bx((-.30+i*.15, 0, .405), (.066, .37, .015), a, .01); bx((-.30+i*.15, -.375, .2), (.066, .015, .19), a, .01)
    for s in (-1, 1): bx((0, s*.33, .43), (.385, .05, .02), b, .012); bx((s*.335, 0, .425), (.05, .385, .02), b, .012); bx((s*.335, -.402, .2), (.05, .015, .2), b, .01)
    bx((0, -.395, .36), (.385, .015, .045), b, .01); bx((0, -.395, .045), (.385, .015, .045), b, .01); star = puffy([(x*.17, z*.17) for x, z in star5(1.)], .03, shiny('#ffb810', .2)); star.location = (0, 0, .455); star.rotation_euler = (math.radians(-90+DOWN*.5), 0, 0)
def bouncer():
    red, wh = shiny('#e0203a', .12, sss=.2, sscale=.05), shiny('#fff6ea', .2); tube([(0, 0, 0), (0, 0, .16)], [.33, .30], wh, 64); sm([ell((0, 0, .18), (.40, .40, .22), k=.05)], red, 90)
    for i in range(6): a = i/6*math.tau+.3; p = Vector((math.cos(a)*.27, math.sin(a)*.27, .18+.22*math.sqrt(1-(.27/.4)**2))); o = ball(p, (.075, .075, .02), wh, seg=24); o.rotation_euler = Vector((p.x/.16, p.y/.16, (p.z-.18)/.048)).to_track_quat('Z', 'Y').to_euler()
    ball((0, 0, .395), (.10, .10, .015), wh, seg=32)
for n, f in dict(hedge=hedge, sand=sandstone, candy=candy, ice=iceblock, moon=moonblock, crate=crate, bounce=bouncer).items(): JOBS['tank_'+n] = lambda n=n, f=f: flatshoot('tank_'+n, f, (-.6, .6, -.55, .85), 1, 48)

"""The menu's icons in the realistic look: one is modelled here (paint), the rest are put together from finished pictures. Run after everything else: python icons.py"""
from bits import *
from PIL import ImageFilter, ImageDraw
def palette():
    w = Mat('pw'); mp = w.n('Mapping', {0: w.co(), 'Scale': (.5, 3., 3.)}).outputs[0]; n = w.noise(2.2, 10, .6, mp); w.bsdf(col=w.ramp(n, [(.3, '#a86c34'), (.7, '#dca868')]).outputs[0], rough=.35, coat=.6, normal=w.bump(n, .2, .02))
    P = [ell((0, 0, 0), (1.25, .12, .95), k=.05), ell((-.55, 0, .25), (.75, .12, .75), k=.2), dict(ell((.62, 0, -.42), (.26, .5, .22), k=.05), mode='cut'), dict(ell((1.15, 0, -.95), (.5, .5, .35), k=.1), mode='cut')]; sm(P, w, 150)
    for i, (x, z, c) in enumerate(((-.85, .45, '#e01c24'), (-.3, .68, '#1c6ae0'), (.3, .55, '#f8c010'), (.8, .15, '#38a838'), (-.85, -.2, '#8a38c8'), (-.35, -.5, '#ff7a18'))):
        r = R_(i); sm([ell((x, -.13, z), (.21, .1, .19), k=.05), ell((x+.08, -.2, z+.03), (.11, .08, .1), k=.08), ell((x-.12, -.13, z-.1), (.1, .06, .08), k=.08)], shiny(c, .1, sss=.2, sscale=.05), 60, nz(9, .01))
    tube([(-.1, -.55, -.3), (.6, -.6, .5), (1.35, -.65, 1.35)], [.055, .06, .025], shiny('#c0392b', .2), 20); tube([(-.32, -.53, -.55), (-.1, -.55, -.3)], [.075, .065], metal((.85, .82, .78), .2), 20); sm([ell((-.45, -.52, -.7), (.09, .09, .1), k=.05), cap((-.36, -.53, -.6), (-.62, -.5, -.92), .09, .015, k=.05)], shiny('#1c6ae0', .15), 60)
JOBS = {'icon_palette': lambda: shoot('icon_palette', lambda f: palette(), [dict()], (-1.5, 1.6, -1.15, 1.6), 150, 0, 18, 40, unit=100)}
Z = 440
ART = json.loads(open(os.path.dirname(os.path.abspath(__file__))+'/../art.js').read()[len('const ART = '):-2])
def P_(n): return (Image.open(f'{OUT}/{n}.webp').convert('RGBA'), json.load(open(f'{OUT}/{n}.json'))) if os.path.exists(f'{OUT}/{n}.webp') else (Image.open(os.path.dirname(os.path.abspath(__file__))+f'/../art/{n}.webp').convert('RGBA'), ART[n])
def back(n, x=.5, y=1., k=1.): im, _ = P_(n); s = max(Z/im.width, Z/im.height)*k; im = im.resize((int(im.width*s), int(im.height*s)), Image.LANCZOS); a = int((im.width-Z)*x); b = int((im.height-Z)*y); return im.crop((a, b, a+Z, b+Z))
def put(base, n, x, y, k=1., f=0, rot=0, flip=False, shadow=.45): # k = size of 100 game units in pixels / 100
    im, j = P_(n); fr = im.crop((f*j['w'], 0, (f+1)*j['w'], j['h'])); s = j['s']*k; R = int(max(j['w'], j['h'])*s*1.6)+4; q = Image.new('RGBA', (2*R, 2*R)); fr = fr.resize((max(1, int(j['w']*s)), max(1, int(j['h']*s))), Image.LANCZOS); q.paste(fr, (int(R-j['x']*s), int(R-j['y']*s))); q = q.rotate(-rot, Image.BICUBIC, center=(R, R)); q = q.transpose(Image.FLIP_LEFT_RIGHT) if flip else q
    if shadow: a = q.getchannel('A').filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v*shadow)); sh = Image.new('RGBA', q.size, (0, 0, 0, 0)); sh.putalpha(a); L = Image.new('RGBA', base.size); L.paste(sh, (int(x-R+3), int(y-R+8))); base.alpha_composite(L)
    L = Image.new('RGBA', base.size); L.paste(q, (int(x-R), int(y-R))); base.alpha_composite(L)
def head(b, c, x, y, k, op, tilt=0, flip=False):
    U, J = -math.degrees(op*.42), math.degrees(op*.58); d = ImageDraw.Draw(b); s = -1 if flip else 1; T = lambda px, py, a: (x+s*k*(px*math.cos(a)-py*math.sin(a)), y+k*(px*math.sin(a)+py*math.cos(a))); u, w = math.radians(U+tilt), math.radians(J+tilt); d.polygon([T(-40, -40, u), T(270, -10, u), T(120, 20, math.radians(tilt)), T(270, 34, w), T(-20, 70, w)], fill=(52, 12, 18, 255)); put(b, f'rex_jaw{c}', x, y, k, 0, J+tilt, flip, 0); put(b, f'rex_up{c}', x, y, k, 0, U+tilt, flip, .3)
def save(b, n): b.convert('RGB').save(f'{OUT}/{n}.webp', quality=86, method=6); json.dump(dict(w=Z, h=Z), open(f'{OUT}/{n}.json', 'w'))
def ring(): # Belly bump: the panda and the T. rex on their ring
    S = 2; b = back('g_water', k=1.4).resize((Z*S, Z*S)); sand = back('g_sand').resize((Z*S, Z*S)); d = ImageDraw.Draw(b)
    for y, c in ((370, (92, 60, 28)), (322, (188, 142, 78))): d.ellipse([(220-246)*S, (y-146)*S, (220+246)*S, (y+146)*S], fill=c)
    [d.arc([(220-240)*S, (322-140)*S, (220+240)*S, (322+140)*S], a, a+4, fill=(222, 182, 118), width=22*S) for a in range(0, 360, 8)]
    m = Image.new('L', b.size); ImageDraw.Draw(m).ellipse([(220-212)*S, (322-120)*S, (220+212)*S, (322+120)*S], fill=255); b.paste(sand, (0, 0), m); b = b.resize((Z, Z), Image.LANCZOS)
    put(b, 'sumo_panda1_0', 118, 345, 1.75, 5); put(b, 'sumo_dino1_1', 322, 345, 1.75, 5, 0, True); save(b, 'icon_sumo')
def compose():
    ring()
    b = back('r_0', .6, .6); put(b, 'rex_neck0', -10, 520, 1.15, 0, -78, shadow=0); head(b, 0, 98, 240, .84, .62, -4); put(b, 'food_drumstick', 372, 262, .95, 0, -20); save(b, 'icon_rex')
    b = back('r_1', .4, .6); [(put(b, f'rex_neck{c}', x, 500, .72, 0, -80, fl, 0), head(b, c, hx, 275, .46, .6, -6, fl)) for c, x, hx, fl in ((0, -14, 38, False), (2, 454, 402, True))]; put(b, 'food_burger', 220, 110, 1., 0, 10); save(b, 'icon_two')
    b = back('x_wood'); put(b, 'icon_palette', 212, 250, 1.42); save(b, 'icon_paint')
    b = back('k_island', .12, 1.); sea = back('g_water').resize((Z, Z)); m = Image.new('L', (Z, Z)); ImageDraw.Draw(m).polygon([(0, Z), (0, 330)]+[(x, 330+int(10*math.sin(x/38))) for x in range(0, Z+1, 4)]+[(Z, Z)], fill=255); put(b, 'splash_duck', 215, 300, 2.5, 1); b.paste(sea, (0, 0), m.filter(ImageFilter.GaussianBlur(2)).point(lambda v: int(v*.9))); save(b, 'icon_splash')
    b = back('k_candy', .5, 1.); put(b, 'choir_yeti0', 300, 410, 1.45, 1); put(b, 'choir_bass0', 140, 440, 1.75, 2); save(b, 'icon_sing')
    b = back('k_meadow', .3, 1.); put(b, 'x_slingb', 340, 450, 1.15); put(b, 'x_slingf', 340, 450, 1.15); put(b, 'fling_R', 150, 270, 2.3, 1); save(b, 'icon_fling')
    b = back('b_4', .5, .8); put(b, 'pal15', 330, 380, 1.9, 0); put(b, 'pal0', 165, 430, 2.7, 1); save(b, 'icon_pals')
    b = back('r_0', .3, .9); put(b, 'grow14', 215, 400, 1.75, 3); put(b, 'grow1', 385, 425, 1.1, 0, 0, True); save(b, 'icon_grow')
if __name__ == '__main__': os.path.exists(OUT+'/icon_palette.webp') or JOBS['icon_palette'](); compose()

"""Belly bump's six wrestlers, seen from above at an angle, turning from facing the viewer (frame 0) to facing away (frame 16).
The other half of the turn is the same pictures mirrored. Three poses each: standing, pushing, and arms up.
sumo_<name><pose>_<player> has the belt in that player's color. The proportions match the cartoon ones in sumo/wrestlers.js (100 of its units = 1 here)."""
from bits import *
from build import T, plain
from PIL import Image
JOBS = {}; TURNS, PPU, TILT = 17, 150, 42; BELTS = ('#ff8a1f', '#2f8df0')
def N(c, k=.95): return lin(c)*k
def base(c, belly, pose, arm=None, foot=None, k=1.): # the same round body for everybody
    arm = c if arm is None else arm; foot = arm if foot is None else foot
    P = [ell((0, .02, .44), (.58, .53, .36), c), ell((0, 0, .70), (.55, .49, .42), c, k=.2), ell((0, -.05, 1.20), (.42, .38, .35), c, k=.07), dict(ell((0, -.46, .68), (.40, .20, .36), belly, k=.06), mode='paint')]
    P += both(ell((.30, -.12, .10), (.19, .26, .12), foot, k=.05))
    ends = dict(stand=((.50, -.04, .88), (.70, -.26, .60)), push=((.44, -.16, .90), (.30, -.78, .86)), up=((.48, -.02, .92), (.82, -.10, 1.36)))[pose]
    P += both(cap(*ends, .175, .13, arm, k=.06), ell(ends[1], (.155, .155, .15), arm, k=.05))
    return P+[dict(ell((0, 0, .40), (.95, .95, .10), c, k=.02, fur=0), mode='paint')]
def dress(f): # belt, apron, back knot and a wrestler's topknot
    cloth = lambda: T(plain('#e8e4e0', .75, .5, 60, sheen=.4)); q = np.linspace(0, math.tau, 41)
    for z, r in ((.33, .085), (.44, .085)): tube([(math.cos(a)*.555, .02+math.sin(a)*.505, z) for a in q], [r]*41, cloth(), 14)
    sm([ell((0, -.56, .30), (.17, .07, .22), k=.04)], cloth(), 60); sm([ell((0, .56, .42), (.13, .10, .16), k=.04), ell((0, .60, .26), (.08, .07, .16), k=.04)], cloth(), 60)
def bun(z=1.55, y=.0): return lambda f: (sm([ell((0, y, z), (.15, .15, .10), k=.05), ell((0, y-.02, z+.11), (.12, .15, .075), k=.05)], plain('#120e12', .3, .6, 30, coat=.5), 60), tube([(math.cos(a)*.10, y+math.sin(a)*.10, z+.055) for a in np.linspace(0, math.tau, 17)], [.022]*17, plain('#f4efe4', .6), 8))
def beast(P, kind, eyes, mouths, parts, iris, lid, **k): return Critter(P, kind, k.pop('flen', 0), k.pop('n', 0), eyes, mouths, [dress]+parts, iris, tuple(lid), res=k.pop('res', 130), **k)
SMILE = dict(z=1.06, w=.13, h=.10, smile=.5)
def panda(p):
    w, b = N('#efece6'), N('#1d1b20'); P = base(w, w, p, b)+[ell((0, -.36, 1.10), (.17, .13, .12), w*1.05, k=.06, fur=.4)]+both(ell((.30, .02, 1.50), (.13, .08, .13), b, k=.03))+[dict(q, mode='paint') for q in both(ell((.17, -.38, 1.24), (.105, .14, .125), b, k=.03, fur=.5, rot=(0, 24, 0)))]
    return beast(P, 'fur', [(-.155, 1.25, .062), (.155, 1.25, .062)], [dict(SMILE, z=1.05, w=.09, h=.08)], [bun(), nose(0, 1.16, (.055, .04, .035), P)], '#2a1408', b, flen=.06, n=52000, pupil=.8)
def pig(p):
    c = N('#ee9aa2'); P = base(c, c*1.12, p, None, N('#8a4a4c'))+[cap((0, -.36, 1.12), (0, -.50, 1.12), .15, .145, c*1.03, k=.05)]+both(cap((.24, -.04, 1.46), (.34, -.20, 1.56), .11, .03, c*.95, k=.05))+[dict(q, mode='cut') for q in both(ell((.055, -.66, 1.13), (.028, .06, .042), '#7a3038', k=.02))]
    curl = lambda f: tube([(.06*math.sin(t*2.6), .50+t*.09, .66+.06*math.cos(t*2.6)) for t in np.linspace(0, 3.2, 14)], [.032]*14, plain('#e88a94', .4, sss=.2, sscale=.05), 10)
    return beast(P, 'skin', [(-.18, 1.29, .066), (.18, 1.29, .066)], [dict(SMILE, z=.98, w=.10, h=.07)], [bun(), curl], '#3a2414', c*.8, pupil=.75)
def frog(p):
    c, l = N('#56a62a'), N('#e2e8a8'); P = base(c, l, p)+[ell((0, -.14, 1.12), (.46, .34, .22), c, k=.1)]+both(ell((.23, -.12, 1.47), (.15, .14, .14), c, k=.05))+[dict(ell((0, -.40, 1.00), (.36, .16, .10), l, k=.05), mode='paint')]
    return beast(P, 'skin', [(-.23, 1.50, .105, .3), (.23, 1.50, .105, .3)], [dict(SMILE, z=1.10, w=.27, h=.11, smile=.35)], [bun(1.50, .10)], '#c89018', c*.7, coat=.8, pupil=.6, cover=.1)
def tiger(p):
    c, l, d = N('#ea7f1c', 1.), N('#f6efe2'), N('#1c1210'); P = base(c, l, p)+both(ell((.09, -.38, 1.10), (.12, .11, .095), l, k=.04, fur=.4), ell((.31, .0, 1.49), (.12, .07, .12), c, k=.04))
    st = lambda *a, r=.035: [dict(q, mode='paint') for q in both(*path(list(a), [r, r*.8, r*.2][:len(a)], d, k=.012))]
    P += st((.02, -.40, 1.50), (.05, -.30, 1.54), (.06, -.1, 1.58))+st((.42, -.20, 1.28), (.34, -.34, 1.26), (.28, -.40, 1.25))+st((.42, -.20, 1.15), (.34, -.36, 1.13), (.28, -.40, 1.12))
    for z in (.62, .80, .98): P += st((.02, .50-(z-.6)*.2, z), (.30, .42-(z-.6)*.2, z+.04), (.52, .18, z), r=.065)
    for z in (1.12, 1.28, 1.42): P += st((.02, .36, z), (.22, .30, z+.02), (.36, .16, z), r=.055)
    tail = lambda f: tube([(0, .50, .60), (.10, .78, .66), (.30, .86, .90), (.34, .80, 1.08)], [.055, .055, .05, .045], plain('#c05e10', .8), 14)
    return beast(P, 'fur', [(-.165, 1.27, .066), (.165, 1.27, .066)], [dict(SMILE, z=1.035, w=.10, h=.09)], [bun(), nose(0, 1.165, (.055, .04, .038), P, '#c86a70'), tail], '#c08818', c*.5, flen=.05, n=52000, pupil=.55)
def hippo(p):
    c = N('#8c84a6'); P = base(c, N('#d8a8b4'), p)+[ell((0, -.36, 1.07), (.32, .22, .20), c*1.08, k=.08)]+both(ell((.32, .02, 1.48), (.085, .05, .085), c, k=.04))+[dict(q, mode='cut') for q in both(ell((.12, -.56, 1.19), (.035, .07, .028), '#4a3048', k=.02))]
    tt = lambda f: [ball((s*.12, -.545, 1.01), (.038, .03, .05), tooth()) for s in (-1, 1)]
    return beast(P, 'skin', [(-.19, 1.38, .066), (.19, 1.38, .066)], [dict(SMILE, z=1.02, w=.2, h=.10, smile=.3)], [bun(), tt], '#3a2414', c*.75, coat=.5, pupil=.7)
def dino(p):
    c, l = N('#3f9a4c'), N('#e6dc9c'); P = base(c, l, p)+[ell((0, -.36, 1.10), (.27, .27, .17), c, k=.1)]+both(ell((.17, -.18, 1.46), (.11, .13, .09), c, k=.06))+path([(0, .40, .50), (0, .72, .36), (0, .98, .30)], [.26, .15, .04], c, k=.1)+[dict(q, mode='cut') for q in both(ell((.075, -.62, 1.17), (.026, .05, .02), '#1c3a20', k=.015))]
    sp = lambda f: [spike((0, y, z), (0, y+.12, z+.14), .075, plain('#e07a28', .4, coat=.4)) for y, z in ((.33, 1.36), (.38, 1.12), (.47, .86), (.55, .64))]+[spike((s*x, y, 1.03), (s*x, y-.01, .95), .024, tooth()) for x, y in ((.13, -.56), (.20, -.47)) for s in (-1, 1)]
    return beast(P, 'scale', [(-.19, 1.36, .07), (.19, 1.36, .07)], [dict(SMILE, z=1.02, w=.18, h=.10, smile=.35)], [bun(1.57), sp], '#d89a18', c*.7, pupil=.55)
ALL = dict(panda=panda, pig=pig, frog=frog, tiger=tiger, hippo=hippo, dino=dino)
def turnaround(name, pose, turns=TURNS):
    os.makedirs(OUT, exist_ok=True); box = (-1.15, 1.15, -.72, 1.72); w, h = int((box[1]-box[0])*PPU), int((box[3]-box[2])*PPU); s = reset(w, h, 24); light('forest.exr', .85, 3.4, rim=2.4)
    cam = camera(0, 0, max(w, h)/PPU, 0, TILT); cam.location += cam.rotation_euler.to_matrix()@Vector((0, (box[2]+box[3])/2, 0)); old = set(bpy.context.scene.objects)
    ALL[name](pose).build(dict(m=dict(stand=0, push=.75, up=1.)[pose])); hub = link(bpy.data.objects.new('hub', None))
    for o in bpy.context.scene.objects:
        if o not in old and o is not hub and not o.parent: o.parent = hub
    shots = [[], []]
    for mask in (0, 1):
        if mask:
            v = s.view_settings; v.view_transform = 'Standard'; v.look = 'None'; v.exposure = 0; s.cycles.max_bounces = 1; s.cycles.samples = 6
            for m in bpy.data.materials:
                t = m.node_tree; o = t and next((n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'), None)
                if o: e = t.nodes.new('ShaderNodeEmission'); q = 1. if m.name.startswith('T_') else 0.; e.inputs[0].default_value = (q, q, q, 1); t.links.new(e.outputs[0], o.inputs[0])
        for i in range(turns):
            hub.rotation_euler = (0, 0, math.pi*i/(TURNS-1) if turns == TURNS else math.pi*i/max(1, turns-1)); p = f'{OUT}/{name}{pose}.{i}.tmp.png'; render(p); im = Image.open(p).convert('RGBA'); im.load(); os.remove(p); shots[mask].append(im)
    for k, belt in enumerate(BELTS):
        ims = []; b = A([int(belt[j:j+2], 16)/255 for j in (1, 3, 5)])
        for im, m in zip(*shots): a = np.asarray(grade(im, 1.25)).astype(float); q = np.asarray(m).astype(float)[..., :1]/255; a[..., :3] = a[..., :3]*(1-q)+np.minimum(255, a[..., :3].mean(-1, keepdims=True)*b*1.12)*q; ims.append(Image.fromarray(a.astype(np.uint8)))
        sheet(f'sumo_{name}{dict(stand=0, push=1, up=2)[pose]}_{k}', ims, -box[0]*PPU, box[3]*PPU, PPU)
for n in ALL:
    for q in ('stand', 'push', 'up'): JOBS[f'{n}_{q}'] = lambda n=n, q=q: turnaround(n, q)
if __name__ == '__main__' : turnaround(sys.argv[1], sys.argv[2], 3)

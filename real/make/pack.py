"""Copies newly rendered pictures into ../art and adds their sizes and anchors to ../art.js. Pictures already listed there stay."""
import os, json, glob, hashlib, shutil, critter
here = os.path.dirname(os.path.abspath(__file__)); art = here+'/../art'; js = here+'/../art.js'; os.makedirs(art, exist_ok=True)
d = json.loads(open(js).read()[len('const ART = '):-2]) if os.path.exists(js) else {}
for p in glob.glob(critter.OUT+'/*.json'):
    n = os.path.basename(p)[:-5]; w = p[:-5]+'.webp'; shutil.copy(w, art)
    d[n] = {k: (round(v, 4) if isinstance(v, float) else v) for k, v in json.load(open(p)).items()}; d[n]['v'] = hashlib.md5(open(w, 'rb').read()).hexdigest()[:6]
d = {n: d[n] for n in sorted(d) if os.path.exists(f'{art}/{n}.webp')}
open(js, 'w').write('const ART = {\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in d.items())+'\n};\n'); print(len(d), 'pictures', sum(os.path.getsize(f) for f in glob.glob(art+'/*.webp'))//1024, 'KB')

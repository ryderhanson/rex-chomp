"""python run.py pals [names...]: renders the pictures of one module that are not there yet, four at a time."""
import sys, subprocess, os, importlib, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
if sys.argv[1] == '-one': importlib.import_module(sys.argv[2]).JOBS[sys.argv[3]](); sys.exit()
mod = sys.argv[1]; import critter; J = importlib.import_module(mod).JOBS; names = sys.argv[2:] or [n for n in J if not os.path.exists(f'{critter.OUT}/{n}.webp')]; run = []; t = time.time(); N = int(os.environ.get('PAR', 4))
while names or run:
    while names and len(run) < N: n = names.pop(0); run.append((n, subprocess.Popen([sys.executable, __file__, '-one', mod, n], stdout=subprocess.DEVNULL, stderr=open(f'/tmp/{n}.err', 'w'))))
    for n, p in run[:]:
        if p.poll() is not None: run.remove((n, p)); print(n, 'ok' if p.returncode == 0 else 'FAILED '+open(f'/tmp/{n}.err').read()[-700:], f'{time.time()-t:.0f}s', flush=True)
    time.sleep(.2)

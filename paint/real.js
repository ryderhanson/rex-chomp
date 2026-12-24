/* Paint, the realistic look: a wooden desk, real paint in the pots and a paper gallery wall. The paper itself never changes, so saved pictures look the same in both looks. */
{
  const wood = () => `url(../real/art/x_wood.webp?v=${Real.info('x_wood')?.v||1})`, css = document.createElement('style');
  css.textContent = `
#tools{background:linear-gradient(rgba(40,20,6,.28),rgba(30,14,4,.55)),${wood()} 0 0/420px!important;border-top:1px solid rgba(255,235,200,.6)!important;box-shadow:0 -6px 18px rgba(0,0,0,.45)}
#gallery,#viewer{background:linear-gradient(rgba(40,20,6,.30),rgba(24,12,4,.62)),${wood()} 0 0/520px!important}
h1,#empty{color:#fff8ea;text-shadow:0 2px 8px rgba(0,0,0,.7)}
#colors button{background-image:var(--gloss),var(--paint)!important;border:3px solid #e9e6df!important;box-shadow:0 3px 8px rgba(0,0,0,.55),inset 0 4px 7px rgba(0,0,0,.42),inset 0 -2px 4px rgba(255,255,255,.35)!important;--gloss:radial-gradient(ellipse 38% 24% at 36% 28%,rgba(255,255,255,.85),rgba(255,255,255,0) 100%),radial-gradient(circle at 60% 68%,rgba(255,255,255,.22),rgba(0,0,0,.16) 75%)}
#tools [aria-pressed=true]{box-shadow:0 0 0 4px #fff,0 0 0 7px #f0b428,0 4px 12px rgba(0,0,0,.6)!important}
#sizes i{background:radial-gradient(circle at 35% 30%,#6a747c,#12171b 70%)}
.go{background:linear-gradient(#a6e07c,#4e9e35)!important}.stop{background:linear-gradient(#ff9d8e,#d0483a)!important}
#grid button,#stage div{border:10px solid #fbfaf6!important;border-radius:4px!important;background:#fff!important}
#toast{background:linear-gradient(#ffe08a,#eaa91f)!important}`;
  document.head.append(css);
  for(const b of document.querySelectorAll('#colors button')){ const c = b.style.background; b.style.setProperty('--paint',c.includes('gradient') ? c : `linear-gradient(${c},${c})`); }
  Real.load(['x_wood'],true);
}

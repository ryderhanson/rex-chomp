/* The menu's realistic look. Loaded by index.html only when it is switched on. */
{
  const ICON = {'rex/':'icon_rex','rex/?2':'icon_two','paint/':'icon_paint','draw/':'icon_draw','splash/':'icon_splash','sing/':'icon_sing','fling/':'icon_fling','pals/':'icon_pals','grow/':'icon_grow','lunch/':'icon_lunch','bubbles/':'icon_bubbles','build/':'icon_build','hockey/':'icon_hockey','sumo/':'icon_sumo','tanks/':'icon_tanks','music/':'icon_music','bricks/':'icon_bricks','robot/':'icon_robot','snap/':'icon_snap'}; // Adventures' icon is realistic already
  const url = n => `real/art/${n}.webp?v=${Real.info(n)?.v||1}`, css = document.createElement('style');
  css.textContent = `
${Real.info('r_0') ? `body{background:#7fa9b8 url(${url('r_0')}) 60% 100%/cover fixed}#sun,#bg{display:none}` : ''}
h1{color:#fffaf0;-webkit-text-stroke:0;text-shadow:0 3px 4px rgba(0,0,0,.55),0 8px 30px rgba(0,0,0,.6)}
nav a>:first-child{border:0!important;box-shadow:0 2px 4px rgba(0,0,0,.5),0 12px 26px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.4)!important;object-fit:cover}
nav a:active>:first-child{transform:scale(.95)}
nav span,#update{border:0!important;background:linear-gradient(rgba(255,255,255,.95),rgba(224,228,226,.9))!important;color:#26323a;box-shadow:0 1px 2px rgba(0,0,0,.4),0 5px 14px rgba(0,0,0,.35),inset 0 1px 1px #fff}
#update b{border:0;background:linear-gradient(#f0604a,#b82a1a)}`;
  document.head.append(css);
  const names = Object.values(ICON).filter(Real.info);
  Real.load([...names,'r_0'],true).then(() => { for(const a of document.querySelectorAll('nav a')){ const n = ICON[a.getAttribute('href')]; if(!n || !Real.has(n)) continue; const im = new Image(); im.src = url(n); im.alt = ''; im.draggable = false; a.firstElementChild.replaceWith(im); } });
}

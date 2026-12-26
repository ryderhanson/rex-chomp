// What can be said, and what a sentence means. Used for talking and for typing.
import {THINGS,canSpell,wordThing} from './things.js?v=4';
import './things2.js?v=4'; // adds its things to the same list
export const COLOR = {r:'red',o:'orange',y:'yellow',g:'green',b:'blue',p:'purple',k:'pink',w:'white',K:'black',n:'brown',s:'gray',d:'gold',c:'light blue',rainbow:'rainbow'};
const COLORSAY = {s:'grey|silver',p:'violet',rainbow:'rainbow colored|colorful|all the colors'}, NUM = {2:'two',3:'three',4:'four',5:'five'};
const SIZE = {big:['giant',1.55,'big|huge|giant|gigantic|enormous|ginormous|really big'],small:['tiny',.66,'tiny|little|small|teeny|itty bitty']};
export const DO = {again:'another one|one more|do it again|make another',bigger:'bigger|make it bigger|make it huge',smaller:'smaller|make it smaller',smash:'smash it|smash|break it|knock it down|crash|destroy it',clear:'clean up|start over|clear|erase|all gone|delete'};
const many = s => /(s|x|ch|sh)$/.test(s) ? s+'es' : /[^aeiou]y$/.test(s) ? s.slice(0,-1)+'ies' : /fe?$/.test(s) && s!=='giraffe' ? s.replace(/fe?$/,'ves') : /man$/.test(s) ? s.replace(/man$/,'men') : s+'s';
const ODD = {mouse:'mice',fish:'fish',sheep:'sheep',person:'people',child:'children',shoe:'shoes'};
export const find = id => THINGS.find(t => t.id===id);
const clean = s => s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim(), names = t => [...new Set([clean(t.name),...(t.say||'').split('|')])].filter(Boolean);

export const WORDS = []; // the list given to the ears: kind, value, and the ways to say it
for(const t of THINGS){ const n = names(t); WORDS.push({kind:'thing',v:t.id,say:[...n,...(t.hear||'').split('|').filter(Boolean)]}); WORDS.push({kind:'many',v:t.id,say:[...new Set(n.map(s => ODD[s]||many(s)))].filter(s => !n.includes(s))}); }
for(const [v,name] of Object.entries(COLOR)) if(v!=='rainbow') WORDS.push({kind:'color',v,say:[name,...(COLORSAY[v]||'').split('|').filter(Boolean)]});
WORDS.push({kind:'color',v:'rainbow',say:COLORSAY.rainbow.split('|')});
for(const [v,name] of Object.entries(COLOR)) WORDS.push({kind:'paint',v,say:['make it '+name,'paint it '+name]});
for(const [v,s] of Object.entries(SIZE)) WORDS.push({kind:'size',v,say:s[2].split('|')});
for(const [v,s] of Object.entries(NUM)) WORDS.push({kind:'num',v:+v,say:[s]});
for(const [v,s] of Object.entries(DO)) WORDS.push({kind:'do',v,say:s.split('|')});
WORDS.push({kind:'talk',v:0,say:['build me a','build me','build a','make me a','make a','i want a','can you make a','please']});
export const forEars = () => WORDS.map(w => ({say:w.say.map(s => clean(s).toUpperCase())}));

const wish = (thing,o={}) => ({thing,color:null,size:1,n:1,...o});
export function title(w){ // "a tiny blue dragon", "three cats"
  if(w.thing.word) return w.thing.name; const said = w.said, size = w.size>1.2 ? 'giant ' : w.size<.9 ? 'tiny ' : '', c = w.color ? COLOR[w.color]+' ' : '', n = said||w.thing.name; if(w.n>1) return NUM[w.n]+' '+size+c+(ODD[n]||(said && w.many ? n : many(n)));
  const all = size+c+n; return (/^(scissors|popcorn|santa|santa claus|mom|mommy|dad|daddy|grandma|grandpa|mama|papa|milk|water|juice|money|gold)$/.test(n) && !size && !c ? '' : /^(u(?!n|fo)|un(?!i)|[aeio])/i.test(all) ? 'an ' : 'a ')+all;
}

// ---------- What the ears heard: every word on the list with a score ----------
const SURE = 2.2, PART = 9, EXTRA = 4; // how far ahead the best one has to be; how far behind a longer name ("dump truck") may be and still count; how much better a color or size has to make the fit
export function understand({best,none}){ // an early "building" is only "build me a"
  const all = best.map(b => ({...b,...WORDS[b.id]})).filter(b => !(b.kind==='thing' && b.say[b.said]==='building' && b.to<.5)), pick = k => all.filter(b => b.kind===k), things = new Map();
  for(const b of all) if(b.kind==='thing' || b.kind==='many'){ const o = things.get(b.v); if(!o || b.score>o.score+(b.kind==='many' ? .8 : 0)) things.set(b.v,b); }
  const T = [...things.values()].sort((a,b) => b.score-a.score); if(!T.length) return {type:'nothing'};
  const words = b => ' '+b.say[b.said]+' ', long = T.find(b => b!==T[0] && T[0].score-b.score<PART && words(b).includes(words(T[0]))), unsure = long && T[0].score-long.score>PART/2; // "truck", but it could well have been "dump truck"
  if(long){ T.splice(T.indexOf(long),1); T.splice(unsure ? 1 : 0,0,long); } const top = T[0];
  const apart = (a,b) => a.to<=b.from+.02 || a.from>=b.to-.02, talk = pick('talk')[0]?.score ?? -99, extra = (k,min) => pick(k).filter(b => b.score>none+min+(b.v==='d' ? 3 : 0) && b.score>talk && apart(b,top)).sort((a,b) => b.score-a.score)[0];
  const cmd = pick('do')[0], hue = pick('color')[0], paint = pick('paint')[0];
  if(cmd && cmd.score>top.score+.8 && cmd.score>none-3) return {type:'do',what:cmd.v};
  if(paint && paint.score>top.score+2 && paint.score>none+3) return {type:'do',what:'color',color:paint.v};
  if(hue && hue.score>top.score+3 && hue.score>none+3 && !T.some(b => apart(b,hue) && b.score>none-5)) return {type:'do',what:'color',color:hue.v};
  const c = extra('color',EXTRA), s = extra('size',EXTRA-1), n = extra('num',EXTRA+2), o = {color:c?.v||null,size:s ? SIZE[s.v][1] : 1,n:n ? n.v : top.kind==='many' ? 2 : 1};
  const as = b => { const w = WORDS[b.id], s = w.say[b.said], h = find(b.v).hear; return {...o,said:h && h.split('|').includes(s) ? null : s,many:b.kind==='many'}; }; const lead = top.score-(T.find(b => b!==top && !(long && !unsure && words(top).includes(words(b))))?.score ?? -99); return {type:lead>SURE && !unsure && top.score>none-7 ? 'build' : 'ask',wish:wish(find(top.v),as(top)),guesses:T.slice(0,4).map(b => wish(find(b.v),as(b))),lead,top:top.score-none};
}

// ---------- Typed words ----------
const has = (text,s) => (' '+text+' ').includes(' '+s+' ');
export function read(text){
  const t = clean(text); if(!t) return null; let best = null; for(const w of WORDS) if(w.kind==='thing'||w.kind==='many') for(const s of w.say) if(has(t,clean(s)) && (!best || s.length>best.s.length)) best = {s:clean(s),w};
  const rest = best ? (' '+t+' ').replace(' '+best.s+' ',' ').trim() : t, got = k => WORDS.filter(w => w.kind===k).map(w => ({v:w.v,s:w.say.map(clean).filter(s => has(rest,s)).sort((a,b) => b.length-a.length)[0]})).filter(x => x.s).sort((a,b) => b.s.length-a.s.length)[0];
  if(!best){ const c = got('do'), h = got('color'); if(c && c.s===rest) return {type:'do',what:c.v}; if(h && new RegExp('^(make it )?'+h.s+'$').test(rest)) return {type:'do',what:'color',color:h.v}; return canSpell(t) ? {type:'build',wish:wish(wordThing(t))} : null; }
  const c = got('color'), s = got('size'), n = got('num'), d = +(rest.match(/\b[2-5]\b/)||[0])[0]; return {type:'build',wish:wish(find(best.w.v),{said:best.s,many:best.w.kind==='many',color:c?.v||null,size:s ? SIZE[s.v][1] : 1,n:n?.v || d || (best.w.kind==='many' ? 2 : 1)})};
}
export { wish };

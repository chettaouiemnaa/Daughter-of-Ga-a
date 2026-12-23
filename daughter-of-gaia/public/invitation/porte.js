/* Daughter of Gaïa — invitation à la porte (généré par vers-site.py) */
{
const GUESTS = {
  "fares-seffen": "Fares Seffen",
  "nourhene-baroudi": "Nourhene Baroudi",
  "zakia-siala-chettaoui": "Zakia Siala Chettaoui",
  "molka-boujmil": "Molka Boujmil",
  "yasmine-sellimi": "Yasmine Sellimi",
  "raissa-boujemaa": "Raissa Boujemaa",
  "youssef-hmida": "Youssef Hmida"
};
/* la porte cintrée dans porte.jpg, en fractions de l'image : centre, demi-largeur, naissance de l'arc, seuil */
const ARCH = {cx:.501, half:.207, spring:.442, base:.847};
/* les points de lumière, en fractions de l'image : x, y, diamètre (en largeur d'image) */
const FEUX = {lg:[.108,.413,.26], ld:[.893,.413,.26], foyer:[.51,.826,.2], lueur:[.51,.835,.95]};
const DOOR = 'double';   /* 'simple' : un seul battant, gond à gauche */
const IMG = {w:1504, h:2672};
/* le montage : l'allée, puis les détails qui font la signature du lieu, en plans courts et rythmés.
   o = point d'où part le mouvement, from/to = mouvement de caméra, in = transition d'entrée */
const SHOTS = [
  {src:'allee',           o:'47% 64%', from:'scale(1)',                    to:'scale(1.75)',                 d:3600},
  {src:'b-cheval-proche', film:1, b:4300, o:'32% 42%', from:'scale(1.18)',                 to:'scale(1.04)',                 in:'fondu'},   // le cheval pie, la tête sur la barrière
  {src:'b-prairie',       film:1, b:4300, o:'50% 60%', from:'scale(1.14) translateX(4%)',  to:'scale(1.14) translateX(-4%)', in:'fondu'},   // les chevaux broutent sous les oliviers
  {src:'b-pavillon-soir', o:'60% 62%', from:'scale(1.16) translateX(6%)',  to:'scale(1.16) translateX(-3%)', in:'glisse'},  // la caméra continue de glisser jusqu'à la cabane, sans zoom
  {src:'b-salon-arbres',  o:'50% 86%', from:'scale(1.6)',                  to:'scale(1)',                    d:8500, in:'fondu'}  // du brasero, on recule sous les grands arbres
];
const FIRST = 3000, BEAT = 2800, EASE = 'cubic-bezier(.45,0,.25,1)';
const FLORA = [
  {src:'fleur-3', o:'100% 0',    w:.0, css:'left:22%;top:-6%;width:56%;transform:translate(0,-110%) rotate(180deg) scaleY(-1)', end:'translate(0,-34%) rotate(180deg) scaleY(-1)'},
];

const inv = document.getElementById('inv'), $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const slug = decodeURIComponent((location.pathname.match(/^\/invitation\/([^/]+)\/?$/) || [])[1] || location.hash.slice(1)).toLowerCase();
const name = GUESTS[slug] || (/^[a-z0-9-]{2,60}$/.test(slug) ? slug.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ') : '');
if (name) $('guest').textContent = name;
$('rsvp').href = 'https://wa.me/21628980970?text=' + encodeURIComponent(`Bonjour Daughter of Gaïa${name ? ', c’est ' + name : ''}. Je vous confirme ma présence le samedi 26 décembre 2026. À très bientôt !`);
$('rsvp').target = '_blank'; $('rsvp').rel = 'noopener';
const LIEU = 'Daughter of Gaïa, 64 avenue Fattouma Bourguiba, La Soukra, Tunisie';
$('maps').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(LIEU);
$('cal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Daughter of Gaïa — Découverte du domaine') +
  '&dates=20261226T100000Z/20261226T160000Z&location=' + encodeURIComponent(LIEU) + '&details=' + encodeURIComponent('Invitation Daughter of Gaïa. Contact : +216 28 980 970');

const renderFlora = () => $('flora').innerHTML = FLORA.map(f => `<div class="fl" style="${f.css};--w:${f.w}s"><img src="/invitation/monde/${f.src}.webp" alt="" style="transform-origin:${f.o}"></div>`).join('');
renderFlora();

/* passe des fractions de l'image (affichée en « cover ») aux pixels du cadre */
function geo(){
  const W = inv.clientWidth, H = inv.clientHeight, k = Math.max(W / IMG.w, H / IMG.h);
  const ox = (W - IMG.w * k) / 2, oy = (H - IMG.h * k) / 2;
  return {W, H, px: fx => ox + fx * IMG.w * k, py: fy => oy + fy * IMG.h * k};
}
function arc(cx, sy, r, from, to){
  const pts = [];
  for (let a = from; from > to ? a >= to - .01 : a <= to + .01; a += from > to ? -5 : 5) {
    const t = a * Math.PI / 180; pts.push([cx + r * Math.cos(t), sy - r * Math.sin(t)]);
  }
  return pts;
}
const poly = pts => pts.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',');
function layout(){
  const g = geo(), cx = g.px(ARCH.cx), r = g.px(ARCH.cx + ARCH.half) - cx, sy = g.py(ARCH.spring), by = g.py(ARCH.base);
  const full = [[cx - r, by], ...arc(cx, sy, r, 180, 0), [cx + r, by]];
  const left = [[cx - r, by], ...arc(cx, sy, r, 180, 90), [cx, by]];
  const right = [[cx, by], ...arc(cx, sy, r, 90, 0), [cx + r, by]];
  /* mur percé : contour du cadre puis l'arche, règle evenodd = un trou */
  $('mur').style.clipPath = `polygon(evenodd,0 0,${g.W}px 0,${g.W}px ${g.H}px,0 ${g.H}px,0 0,${poly(full)},${(cx - r).toFixed(1)}px ${by.toFixed(1)}px,0 0)`;
  const single = DOOR === 'simple';
  $('gauche').style.clipPath = `polygon(${poly(single ? full : left)})`;
  $('droite').style.clipPath = `polygon(${poly(right)})`;
  $('droite').hidden = single;
  $('gauche').style.transformOrigin = `${cx - r}px 50%`;
  $('droite').style.transformOrigin = `${cx + r}px 50%`;
  for (const [id, [x, y, l]] of Object.entries(FEUX)) { const e = $(id), t = g.px(l) - g.px(0);
    if (e) Object.assign(e.style, {left: g.px(x) + 'px', top: g.py(y) + 'px', width: t + 'px', height: (id === 'foyer' ? .5 : id === 'lueur' ? .55 : 1) * t + 'px'}); }
  document.querySelectorAll('.braise').forEach(b => { b.style.left = g.px(.51 + +b.dataset.x) + 'px'; b.style.top = g.py(.82) + 'px'; });
  $('stage').style.transformOrigin = `${cx}px ${(sy + by) / 2}px`;
  Object.assign($('door').style, {left: cx - r + 'px', top: sy - r + 'px', width: 2 * r + 'px', height: by - sy + r + 'px', borderRadius: `${r}px ${r}px 0 0`});
}
layout(); addEventListener('resize', layout);
new ResizeObserver(layout).observe(inv);   /* recentre la porte dès que la taille du cadre change */
document.fonts?.ready.then(layout);

let timers = [], running = false, anims = [];
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
const go = (el, kf, o) => { const a = el.animate(kf, Object.assign({fill: 'forwards'}, o)); anims.push(a); return a; };
function bird(delay, y, d){
  at(delay, () => {
    const b = document.createElement('div'); b.className = 'bird';
    b.style.setProperty('--y', y + 'cqh'); b.style.setProperty('--d', d + 's');
    b.innerHTML = '<img src="/invitation/monde/oiseau-2.webp" alt="">'; $('sky').appendChild(b);
    b.addEventListener('animationend', e => { if (e.target === b) b.remove(); });
  });
}
$('scenes').innerHTML = SHOTS.map((s, k) => `<div class="shot" style="z-index:${k}"><div class="pic" style="transform-origin:${s.o};transform:${s.from}"><img src="/invitation/monde/${s.src}.webp" alt="">${s.film && !reduce ? `<video src="/invitation/monde/${s.src}.mp4" muted playsinline preload="none" disablepictureinpicture tabindex="-1" aria-hidden="true"></video>` : ''}</div></div>`).join('');
const shots = [...document.querySelectorAll('.shot')], pics = shots.map(w => w.firstChild);
/* le brasero de la dernière scène : posé dans le même repère que le dessin, il suit exactement la caméra */
const vie = document.createElement('div'); vie.className = 'vie';
Object.assign(vie.style, {transformOrigin: SHOTS.at(-1).o, transform: SHOTS.at(-1).from});
vie.innerHTML = '<div class="feu lueur" id="lueur"></div><div class="feu foyer" id="foyer"></div>' + Array.from({length: 8}, (_, k) =>
  `<span class="braise" data-x="${((k * 37 % 11) / 11 - .5) * .11}" style="--d:${3.2 + k * 37 % 5 * .55}s;--w:${-k * 1.1}s;--x:${(k * 53 % 9 - 4) * 1.1}cqw"></span>`).join('');
shots.at(-1).append(vie); layout();
/* transitions d'entrée, toutes douces : fondu qui glisse, arche, cercle */
const ENTER = {
  fondu:  (w) => go(w, [{opacity: 0, transform: 'scale(1.05)'}, {opacity: 1, transform: 'scale(1)'}], {duration: 1200, easing: EASE}),
  glisse: (w) => go(w, [{opacity: 0}, {opacity: 1}], {duration: 1900, easing: 'cubic-bezier(.4,0,.3,1)'}),
  arche:  (w) => go(w, [{clipPath: 'inset(30% 24% 10% 24% round 40cqw 40cqw 0 0)', opacity: 0}, {clipPath: 'inset(0% 0% 0% 0% round 0cqw 0cqw 0 0)', opacity: 1}], {duration: 1400, easing: EASE}),
  cercle: (w) => go(w, [{clipPath: 'circle(12% at 50% 55%)', opacity: 0}, {clipPath: 'circle(80% at 50% 55%)', opacity: 1}], {duration: 1400, easing: EASE}),
  slideL: (w, p) => { go(w, [{transform: 'translateX(100%)', opacity: 1}, {transform: 'translateX(0)', opacity: 1}], {duration: 520, easing: EASE});
                      go(p, [{transform: 'translateX(0)'}, {transform: 'translateX(-30%)'}], {duration: 520, easing: EASE}); },
  slideR: (w, p) => { go(w, [{transform: 'translateX(-100%)', opacity: 1}, {transform: 'translateX(0)', opacity: 1}], {duration: 520, easing: EASE});
                      go(p, [{transform: 'translateX(0)'}, {transform: 'translateX(30%)'}], {duration: 520, easing: EASE}); },
  slideU: (w, p) => { go(w, [{transform: 'translateY(100%)', opacity: 1}, {transform: 'translateY(0)', opacity: 1}], {duration: 560, easing: EASE});
                      go(p, [{transform: 'translateY(0)'}, {transform: 'translateY(-25%)'}], {duration: 560, easing: EASE}); },
  arch:   (w) => go(w, [{clipPath: 'inset(36% 30% 12% 30% round 40cqw 40cqw 0 0)', opacity: 1}, {clipPath: 'inset(0% 0% 0% 0% round 0cqw 0cqw 0 0)', opacity: 1}], {duration: 700, easing: EASE}),
  iris:   (w) => go(w, [{clipPath: 'circle(0% at 50% 55%)', opacity: 1}, {clipPath: 'circle(80% at 50% 55%)', opacity: 1}], {duration: 620, easing: EASE}),
  zoom:   (w) => go(w, [{transform: 'scale(1.3)', opacity: 0}, {transform: 'scale(1)', opacity: 1}], {duration: 380, easing: 'cubic-bezier(.2,0,.2,1)'})
};
/* les scènes filmées : le dessin fixe reste dessous et prend le relais si le téléphone refuse la vidéo */
const films = pics.map(p => p.querySelector('video'));
films.forEach(v => { if (v) { v.muted = true; v.addEventListener('playing', () => v.classList.add('vif')); } });
const charge = () => films.forEach(v => { if (v) { v.preload = 'auto'; v.load(); } });
document.readyState === 'complete' ? charge() : addEventListener('load', charge);   /* après la porte, pour ne pas la retarder */
let enCours = -1;
const filme = k => { const v = films[k]; enCours = k; if (v) { v.currentTime = 0; v.play().catch(() => {}); } };
const debloque = () => films.forEach((v, k) => { if (v) v.play().then(() => { if (enCours === k) return; v.pause(); v.currentTime = 0; v.classList.remove('vif'); }).catch(() => {}); });   /* sur le geste qui ouvre la porte */
const rythme = k => SHOTS[k].b || BEAT;
function play(k){
  filme(k); if (k > 0 && films[k - 1]) at(1600, () => films[k - 1].pause());
  const s = SHOTS[k], last = k === SHOTS.length - 1;
  for (const el of last ? [pics[k], vie] : [pics[k]])
    go(el, [{transform: s.from}, {transform: s.to}], {duration: s.d || rythme(k) + 1400, easing: last ? 'cubic-bezier(.3,0,.2,1)' : 'linear'});
  if (k) { ENTER[s.in](shots[k], shots[k - 1]); at(1600, () => { if (k > 1) shots[k - 2].style.visibility = 'hidden'; }); }
}
function final(){
  inv.classList.add('s-final'); inv.classList.remove('s-visit');
  document.querySelectorAll('.fl').forEach((f, k) => f.style.transform = FLORA[k].end);
  bird(4000, 8, 13); bird(11000, 15, 15);
  at(reduce ? 0 : 5600, () => inv.classList.add('s-fiche'));   /* une fois le nom et la date écrits */
}
/* la musique : elle démarre quand on pousse la porte (geste requis sur iPhone), monte doucement, se coupe d'un geste */
const audio = $('musique'); let muet = false, fade;
audio.addEventListener('canplay', () => inv.classList.add('a-son'), {once: true});
function volume(to, ms){
  clearInterval(fade); const from = audio.volume, t0 = performance.now();
  fade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); audio.volume = from + (to - from) * k; if (k === 1) { clearInterval(fade); if (!to) audio.pause(); } }, 50);
}
function musique(){
  if (muet) return;
  audio.volume = 0; const p = audio.play(); if (p) p.catch(() => {});
  volume(.8, 3500);
}
$('son').addEventListener('click', e => {
  e.stopPropagation(); muet = !muet; $('son').classList.toggle('muet', muet);
  $('son').setAttribute('aria-label', muet ? 'Remettre la musique' : 'Couper la musique');
  if (muet) volume(0, 400); else { const p = audio.play(); if (p) p.catch(() => {}); volume(.8, 800); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else if (running && !muet) audio.play().catch(() => {}); });
function open(){
  if (running) return; running = true; musique();
  inv.classList.add('s-open'); if (!reduce) debloque();
  if (reduce) { $('stage').style.opacity = 0; showLast(); final(); return; }
  /* 1. les deux battants s'ouvrent */
  const swing = (el, deg) => { const from = getComputedStyle(el).transform; el.style.animation = 'none';
    go(el, [{transform: from === 'none' ? 'rotateY(0deg)' : from}, {transform: `rotateY(${deg}deg)`}], {duration: 2600, easing: 'cubic-bezier(.45,0,.2,1)'}); };
  swing($('gauche'), -104);
  if (DOOR !== 'simple') swing($('droite'), 104);
  /* 2. on passe la porte : la façade grandit et s'efface, l'allée se rapproche */
  at(1500, () => {
    go($('stage'), [{transform: 'scale(1)', opacity: 1}, {transform: 'scale(3.2)', opacity: 1, offset: .75}, {transform: 'scale(4)', opacity: 0}], {duration: 2600, easing: 'cubic-bezier(.55,0,.35,1)'});
    /* 3. on avance dans l'allée, puis on passe d'un lieu à l'autre */
    play(0); inv.classList.add('s-visit');
  });
  let quand = 1500 + FIRST;
  for (let k = 1; k < SHOTS.length; k++) { at(quand, () => play(k)); if (k < SHOTS.length - 1) quand += rythme(k); }
  bird(2400, 12, 8);
  at(quand + 1200, final);
}
function showLast(){
  const L = shots.length - 1;
  films.forEach(v => v && v.pause());
  shots.forEach((w, k) => { w.getAnimations().forEach(a => a.cancel()); w.style.opacity = k === L ? 1 : 0; });
  pics.forEach(p => p.getAnimations().forEach(a => a.cancel()));
  vie.getAnimations().forEach(a => a.cancel());
  pics[L].style.transform = vie.style.transform = SHOTS[L].to;
}
function skip(){
  timers.forEach(clearTimeout); timers = []; anims.forEach(a => a.finish());
  showLast(); final();
}
function reset(){
  timers.forEach(clearTimeout); timers = []; anims.forEach(a => a.cancel()); anims = [];
  $('sky').querySelectorAll('.bird').forEach(b => b.remove());
  clearInterval(fade); audio.pause(); audio.currentTime = 0;
  inv.scrollTop = 0; inv.className = audio.readyState > 2 ? 'a-son' : ''; running = false; renderFlora();
  $('gauche').style.animation = ''; $('droite').style.animation = '';
  $('stage').style.opacity = '';
  shots.forEach(w => { w.style.opacity = ''; w.style.visibility = ''; });
  enCours = -1; films.forEach(v => { if (v) { v.pause(); v.classList.remove('vif'); } });
  pics.forEach((p, k) => p.style.transform = SHOTS[k].from); vie.style.transform = SHOTS.at(-1).from;
}
$('door').addEventListener('click', open);
$('skip').addEventListener('click', e => { e.stopPropagation(); skip(); });
$('stage').addEventListener('click', open);
$('again').addEventListener('click', reset);
$('cue').addEventListener('click', () => { inv.classList.add('s-fiche'); inv.scrollTo({top: inv.clientHeight * .74, behavior: reduce ? 'auto' : 'smooth'}); });
inv.addEventListener('scroll', () => {
  if (!inv.classList.contains('s-final')) return;
  if (inv.scrollTop > 8) inv.classList.add('s-fiche');
  inv.classList.toggle('s-lu', inv.scrollTop > inv.clientHeight * .16);
}, {passive: true});
}

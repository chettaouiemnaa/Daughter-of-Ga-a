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
/* Donne vie à un dessin : feuillages dans la brise, chevaux qui broutent, queues qui balancent.
   Le dessin n'est pas redessiné : il est déformé très légèrement, en pleine résolution. */
const VENT_FS = `#version 300 es
precision highp float;
uniform sampler2D uImg, uVent, uQueues; uniform float t; uniform vec2 uT; uniform float uForce; uniform int uCheval;
in vec2 v; out vec4 o;
vec2 tourne(vec2 d, float a){ float c = cos(a), s = sin(a); return vec2(c*d.x - s*d.y, s*d.x + c*d.y); }
/* une bouchée : l'encolure glisse lentement, puis tire un petit coup sur l'herbe */
vec2 broute(vec2 p, float w, vec2 pivot, vec2 nez, float ph){
  float lent = sin(t*.75 + ph) + .45*sin(t*1.63 + ph*2.1);
  float porte = smoothstep(.1, .6, sin(t*.55 + ph*1.7));
  float coup = pow(max(0., sin(t*3.1 + ph)), 5.) * porte;
  vec2 d = tourne(p - pivot, w*(.026*lent - .026*coup)) - (p - pivot);
  float m = exp(-dot(p - nez, p - nez) / 5200.);
  d.y += m * 3.4 * sin(t*7.4 + ph) * (.35 + .65*porte);
  return d;
}
/* queue pendue derrière les pattes : elle ploie depuis son attache */
vec4 queue(vec2 p, float k, vec4 b, vec2 pivot, float len, float a){
  vec2 q = p - pivot; float pr = clamp(q.y / len, 0., 1.15);
  q = tourne(q, a * pow(pr, .8)) + pivot - b.xy;
  vec2 taille = b.zw - b.xy;
  if (q.x < 0. || q.y < 0. || q.x >= taille.x || q.y >= taille.y) return vec4(0.);
  vec4 c = texture(uQueues, vec2(k*100. + q.x, q.y) / vec2(300., 720.));
  vec2 l = p - b.xy;
  if (l.x >= 0. && l.y >= 0. && l.x < taille.x && l.y < taille.y) c.a *= 1. - texture(uQueues, vec2(k*100. + l.x, l.y + 240.) / vec2(300., 720.)).r;
  return c;
}
void main(){
  vec2 p = v * uT; vec3 m = texture(uVent, v).rgb;
  /* rafales qui traversent l'image de gauche à droite */
  float r = .62 + .38*sin(t*.62 - p.x*.0021 + p.y*.0008) * (.7 + .3*sin(t*.23 + p.y*.0013));
  float f = m.r * uForce;
  vec2 d = f * r * vec2(
    17.*sin(t*1.15 - p.x*.0036 + p.y*.0029) + 6.5*sin(t*2.55 + p.x*.0205 + p.y*.0125) + 3.2*sin(t*4.4 + p.x*.049 - p.y*.041),
     8.*sin(t*.98 + p.x*.0047 + 1.) + 5.*sin(t*2.95 - p.x*.0165 + p.y*.0235) + 3.*sin(t*4.9 + p.x*.037 + p.y*.052));
  d.x += m.g * r * (4.5*sin(t*1.7 - p.x*.011 + p.y*.02) + 2.*sin(t*3.6 + p.x*.045));
  vec4 q = vec4(0.);
  if (uCheval == 1) {
    if (p.x < 640.) d += broute(p, m.b, vec2(420., 1640.), vec2(540., 1935.), 0.);
    else if (p.x < 1070.) d += broute(p, m.b, vec2(870., 1660.), vec2(960., 2110.), 2.4);
    /* le cheval pie : il respire et tourne une oreille */
    vec2 e = p - vec2(1078., 1575.); float w = exp(-dot(e*vec2(1., .85), e*vec2(1., .85)) / 9000.);
    d += w * vec2(3.2*sin(t*.7) + 1.2*sin(t*1.9), 2.4*sin(t*.9 + 1.));
    vec2 g = p - vec2(1127., 1508.); float oreille = pow(max(0., sin(t*.8 + .6)), 18.) * sin(t*13.);
    d += exp(-dot(g, g) / 420.) * vec2(7.*oreille, 0.);
    q = queue(p, 0., vec4(1284.,1730.,1376.,1940.), vec2(1322.,1748.), 165., .085*sin(t*1.25) + .035*sin(t*2.7 + 1.));
    if (q.a < .01) q = queue(p, 1., vec4(604.,1790.,704.,2020.), vec2(660.,1805.), 190., .070*sin(t*1.05 + 2.) + .030*sin(t*2.3));
    if (q.a < .01) q = queue(p, 2., vec4(136.,1740.,236.,1932.), vec2(190.,1760.), 150., .085*sin(t*1.15 + 4.) + .035*sin(t*2.5 + 2.));
  }
  if (uCheval == 2) {
    /* le cheval à la barrière : il tourne une oreille, cligne des yeux, souffle ; sa crinière se soulève */
    vec2 od = p - vec2(690., 985.), og = p - vec2(490., 985.);
    float ad = pow(max(0., sin(t*.9 + .4)), 4.), ag = pow(max(0., sin(t*.9 + 3.)), 4.);
    float wd = smoothstep(0., -110., od.y) * exp(-pow(abs(p.x - 676.)/62., 4.)) * smoothstep(780., 830., p.y);
    float wg = smoothstep(0., -110., og.y) * exp(-pow(abs(p.x - 456.)/62., 4.)) * smoothstep(780., 830., p.y);
    d += tourne(od, -.17*wd*ad) - od + tourne(og, .15*wg*ag) - og;
    float cli = pow(max(0., sin(t*1.05 + 5.)), 60.);
    vec2 yd = p - vec2(676., 1168.), yg = p - vec2(425., 1172.);
    float ferme = smoothstep(23., 18., length(yd * vec2(.70, 1.))), fermeg = smoothstep(19., 14., length(yg * vec2(1.05, .95)));
    float bord = mix(-26., 19., cli);   /* hauteur de la paupière, un peu bombée */
    float ed = yd.y - bord + .012*yd.x*yd.x, eg = yg.y - bord + .014*yg.x*yg.x;
    float pd = ferme * smoothstep(3., -3., ed), pg = fermeg * smoothstep(3., -3., eg);
    vec4 paupiere = vec4(vec3(.232, .208, .180) + .016*sin(p.x*.5 + p.y*.35), max(pd, pg));
    paupiere.rgb *= 1. - .66 * smoothstep(6., 0., abs((pd > pg ? ed : eg) + 3.));
    q = paupiere;
    vec2 nz = p - vec2(500., 1510.); d += .030 * sin(t*1.7) * nz * exp(-dot(nz, nz) / 9000.);
    float cr = smoothstep(760., 900., p.x) * smoothstep(1240., 1130., p.x) * smoothstep(1010., 1100., p.y - (p.x - 850.)*.38 + 0.) * smoothstep(1420., 1330., p.y);
    d.x += cr * r * (6.*sin(t*1.9 - p.x*.012 + p.y*.013) + 3.*sin(t*3.7 + p.x*.03 + p.y*.02));
  }
  if (uCheval == 3) { /* le cheval au bout de l'allée remue doucement la tête */
    vec2 e = p - vec2(828., 1680.); d += exp(-dot(e, e) / 2600.) * (tourne(p - vec2(745., 1730.), .035*sin(t*1.1) + .015*sin(t*2.3)) - (p - vec2(745., 1730.)));
  }
  vec3 c = texture(uImg, (p + d) / uT).rgb;
  if (uCheval == 1) { /* l'herbe redessinée derrière les queues */
    vec4 b = p.x > 1000. ? vec4(1284.,1730.,1376.,1940.) : p.x > 500. ? vec4(604.,1790.,704.,2020.) : vec4(136.,1740.,236.,1932.); float k = p.x > 1000. ? 0. : p.x > 500. ? 1. : 2.;
    if (all(greaterThan(p, b.xy)) && all(lessThan(p, b.zw))) { vec4 h = texture(uQueues, vec2(k*100. + p.x - b.x, 480. + p.y - b.y) / vec2(300., 720.)); c = mix(c, h.rgb, h.a); }
  }
  o = vec4(mix(c, q.rgb, q.a), 1.);
}`;
const VENT_VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = vec2(a.x, 1. - a.y); gl_Position = vec4(a*2. - 1., 0., 1.); }`;
async function vent(canvas, {img, carte, queues, force = 1, cheval = 0}){
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false}); if (!gl) return null;
  const charge = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const [a, b, c] = await Promise.all([charge(img), charge(carte), queues ? charge(queues) : null]);
  const pr = gl.createProgram(); for (const [ty, s] of [[gl.VERTEX_SHADER, VENT_VS], [gl.FRAGMENT_SHADER, VENT_FS]]) { const h = gl.createShader(ty); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0,1,0,0,1,1,1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  [[a, 'uImg'], [b, 'uVent'], [c, 'uQueues']].forEach(([im, n], k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im || new ImageData(1, 1));
    for (const [q, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, q, w);
    gl.uniform1i(u(n), k); });
  gl.uniform2f(u('uT'), 1504, 2672); gl.uniform1f(u('uForce'), force); gl.uniform1i(u('uCheval'), cheval);
  const ut = u('t'); return t => { gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1f(ut, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
}

/* le montage : l'allée, puis les détails qui font la signature du lieu, en plans courts et rythmés.
   o = point d'où part le mouvement, from/to = mouvement de caméra, in = transition d'entrée */
const SHOTS = [
  {src:'allee',           cheval:3, o:'47% 64%', from:'scale(1)',                    to:'scale(1.75)',                 d:3600},
  {src:'b-cheval-proche', cheval:2, o:'32% 42%', from:'scale(1.18)',                 to:'scale(1.04)',                 in:'fondu'},   // le cheval pie, la tête sur la barrière
  {src:'b-prairie',       cheval:1, o:'50% 60%', from:'scale(1.14) translateX(4%)',  to:'scale(1.14) translateX(-4%)', in:'fondu'},   // les chevaux broutent sous les oliviers
  {src:'b-pavillon-soir', cheval:0, o:'60% 62%', from:'scale(1.16) translateX(6%)',  to:'scale(1.16) translateX(-3%)', in:'glisse'},  // la caméra continue de glisser jusqu'à la cabane, sans zoom
  {src:'b-salon-arbres',  cheval:0, o:'50% 86%', from:'scale(1.6)',                  to:'scale(1)',                    d:8500, in:'fondu'}  // du brasero, on recule sous les grands arbres
];
const FIRST = 3000, BEAT = 3300, EASE = 'cubic-bezier(.45,0,.25,1)';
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
$('scenes').innerHTML = SHOTS.map((s, k) => `<div class="shot" style="z-index:${k}"><div class="pic" style="transform-origin:${s.o};transform:${s.from}"><img src="/invitation/monde/${s.src}.webp" alt=""><canvas></canvas></div></div>`).join('');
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
/* le vent, scène par scène : on prépare la suivante pendant qu'on regarde celle-ci, on libère celles qui sont passées.
   Sans WebGL, ou si l'invité a demandé moins d'animations, le dessin fixe reste en place. */
const scenes = {};
const toile = k => pics[k].querySelector('canvas');
function prepare(k){
  if (reduce || scenes[k] || !SHOTS[k]) return;
  const c = toile(k), s = SHOTS[k], e = scenes[k] = {c, t0: 0};
  c.width = Math.min(1170, Math.round(inv.clientWidth * Math.min(devicePixelRatio || 1, 3))); c.height = Math.round(c.width * IMG.h / IMG.w);
  vent(c, {img: `/invitation/monde/${s.src}.webp`, carte: `/invitation/monde/vent-${s.src}.webp`, queues: s.cheval === 1 ? '/invitation/monde/queues.webp' : '', cheval: s.cheval})
    .then(d => { if (scenes[k] === e) { e.dessine = d; tourner(); } }).catch(() => {});
}
function souffle(k){ prepare(k); if (scenes[k]) { scenes[k].t0 = performance.now(); scenes[k].actif = true; tourner(); } }
function calme(k){
  const e = scenes[k]; if (!e) return; delete scenes[k];
  e.c.replaceWith(document.createElement('canvas')); e.c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
}
let boucle = 0, avant = 0, lents = 0;
function tourner(){ if (!boucle) boucle = requestAnimationFrame(image); }
function image(n){
  const vues = Object.values(scenes).filter(e => e.actif && e.dessine); boucle = 0;
  if (!vues.length || document.hidden) return;
  boucle = requestAnimationFrame(image);
  if (n - avant < 30 || inv.scrollTop > inv.clientHeight) return;   /* 30 images par seconde suffisent à une brise */
  lents = n - avant > 60 && n - avant < 400 ? lents + 1 : 0; avant = n;
  for (const e of vues) {
    if (lents > 12 && e.c.width > 500) { e.c.width = Math.round(e.c.width * .7); e.c.height = Math.round(e.c.width * IMG.h / IMG.w); }   /* téléphone à la peine : on allège */
    e.dessine((n - e.t0) / 1000); e.c.classList.add('vif');
  }
  if (lents > 12) lents = 0;
}
document.addEventListener('visibilitychange', tourner);
prepare(0); prepare(1);
function play(k){
  const s = SHOTS[k], last = k === SHOTS.length - 1;
  souffle(k); prepare(k + 1); if (k) at(1950, () => calme(k - 1));
  for (const el of last ? [pics[k], vie] : [pics[k]])
    go(el, [{transform: s.from}, {transform: s.to}], {duration: s.d || BEAT + 1400, easing: last ? 'cubic-bezier(.3,0,.2,1)' : 'linear'});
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
  inv.classList.add('s-open'); souffle(0);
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
  SHOTS.slice(1).forEach((_, k) => at(1500 + FIRST + BEAT * k, () => play(k + 1)));
  bird(2400, 12, 8);
  at(1500 + FIRST + BEAT * (SHOTS.length - 2) + 1200, final);
}
function showLast(){
  const L = shots.length - 1;
  for (let k = 0; k < L; k++) calme(k);
  if (!scenes[L]?.actif) souffle(L);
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
  shots.forEach((w, k) => { w.style.opacity = ''; w.style.visibility = ''; calme(k); });
  prepare(0); prepare(1);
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

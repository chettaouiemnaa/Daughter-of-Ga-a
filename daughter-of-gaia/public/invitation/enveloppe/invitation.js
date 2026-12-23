/* Daughter of Gaïa — invitation. Images servies depuis /invitation/enveloppe/img/ */
window.DG_ASSETS = {
  "envPaper": "/invitation/enveloppe/img/papier.jpg",
  "envSeal": "/invitation/enveloppe/img/cachet.webp",
  "signature": "/invitation/enveloppe/img/signature.png",
  "scene": "/invitation/enveloppe/img/domaine.jpg",
  "sceneSoft": "/invitation/enveloppe/img/domaine-flou.jpg",
  "boughs": [
    "/invitation/enveloppe/img/branche-0.webp",
    "/invitation/enveloppe/img/branche-1.webp",
    "/invitation/enveloppe/img/branche-2.webp",
    "/invitation/enveloppe/img/branche-3.webp"
  ],
  "birds": [
    "/invitation/enveloppe/img/oiseau-0.png",
    "/invitation/enveloppe/img/oiseau-1.png",
    "/invitation/enveloppe/img/oiseau-2.png"
  ]
};

/* =========================================================
   Daughter of Gaïa — enveloppe, cachet et carton
   Composant autonome : DGInvite(conteneur, options)
   ========================================================= */
(function(){
const A = window.DG_ASSETS;          // chemins des images
const SVGNS = 'http://www.w3.org/2000/svg';
const f1 = n => (Math.round(n*10)/10);

function rng(seed){ let s=seed%2147483647; if(s<=0) s+=2147483646; return ()=> (s=s*16807%2147483647,(s-1)/2147483646); }

const TEMPLATE = c => `
  <div class="dg-world">
    <div class="dg-ph"><img class="p-bg" alt="" src="${A.scene}"><img class="p-soft" alt="" src="${A.sceneSoft}"></div>
    <div class="dg-mist"></div>
    <div class="dg-birds" aria-hidden="true">${A.birds.map((b,i)=>`<span class="dg-bd b${i}"><img alt="" src="${b}"></span>`).join('')}</div>
    <div class="dg-dark"></div>
    <div class="dg-fol" aria-hidden="true"></div>
    <div class="dg-text">
      <img class="dg-logo" src="${A.signature}" alt="Daughter of Gaïa — Domaine • La Soukra">
      <p class="dg-s">${c.guest ? c.sentenceGuest : c.sentence}</p>
      ${c.guest ? `<p class="dg-guest">${c.guest}</p>` : ''}
      <h1 class="dg-title">${c.guest ? c.title.replace(/<br\s*\/?>/g, ' ') : c.title}</h1>
      <p class="dg-d">${c.date}</p>
      <p class="dg-t">${c.time}</p>
      <p class="dg-a">${c.address}</p>
    </div>
  </div>
  <section class="dg-more" aria-label="Informations">
    <button class="dg-cue" type="button" aria-label="Voir les informations"><span>Informations</span><i></i></button>
    <div class="dg-mi">
      <p class="dg-ml">Au programme</p>
      <p class="dg-mv">${c.chef}</p>
      <p class="dg-mv dg-and">${c.show}</p>
    </div>
    <span class="dg-mr"></span>
    <div class="dg-mi">
      <p class="dg-ml">Dress code</p>
      <p class="dg-mv">${c.dress}</p>
      <p class="dg-mn">${c.dressNote}</p>
    </div>
    <span class="dg-mr"></span>
    <div class="dg-mi">
      <p class="dg-ml">Accès</p>
      <p class="dg-mv dg-sm">${c.addressFull}</p>
      <p class="dg-mn">${c.parking}</p>
      <div class="dg-btns">
        <a class="dg-btn" href="${c.mapsUrl}" target="_blank" rel="noopener">Itinéraire</a>
        <a class="dg-btn" href="${c.calUrl}" target="_blank" rel="noopener">Ajouter au calendrier</a>
      </div>
    </div>
    <span class="dg-mr"></span>
    <div class="dg-mi">
      <p class="dg-ml">Votre invitation</p>
      <p class="dg-mv">${c.placesText}</p>
      <p class="dg-mn">${c.priceText}</p>
      <a class="dg-btn dg-main" href="${c.rsvpUrl}" target="_blank" rel="noopener">Confirmer ma présence</a>
      <p class="dg-mn dg-xs">La confirmation s\u2019ouvre dans WhatsApp, avec un message déjà prêt.</p>
      ${c.payUrl ? `<a class="dg-btn dg-pay" href="${c.payUrl}" target="_blank" rel="noopener">Régler ma participation</a>` : ''}
    </div>
    <span class="dg-mr"></span>
    <div class="dg-mi">
      <p class="dg-ml">Contact</p>
      <a class="dg-mv dg-tel" href="tel:${c.phone.replace(/\s/g,'')}">${c.phone}</a>
    </div>
  </section>
  <div class="dg-env">
    <div class="dg-door dg-dl"><div class="dg-din" style="background-image:url(${A.envPaper})"></div><div class="dg-dsh"></div></div>
    <div class="dg-door dg-dr"><div class="dg-din" style="background-image:url(${A.envPaper})"></div><div class="dg-dsh"></div></div>
    <div class="dg-intro">
      <p class="dg-i1">Une invitation vous attend</p>
      <span class="dg-i2"></span>
      <p class="dg-i3">Touchez le cachet pour découvrir</p>
    </div>
    <img class="dg-wax" alt="Cachet de cire aux initiales DG" src="${A.envSeal}">
  </div>`;

/* grandes branches peintes qui ferment la vue, puis s'écartent */
function foliage(){
  const r = rng(23), out = [];
  const add = (src, L, y, size, stay, dur, z) => {
    const ox = stay ? -(size*.42 + r()*6) : -(size + 25 + r()*20);
    out.push(`<img alt="" src="${src}" style="${L?'left':'right'}:-8%;top:${f1(y)}%;width:${f1(size)}%;z-index:${z};` +
      `--ox:${f1(L ? ox : -ox)}cqw;--oy:${stay ? f1(-2 - r()*3) : f1((r()-.5)*8)}cqh;--r:${f1((r()-.5)*34)}deg;--f:${L?1:-1};--dur:${f1(dur)}s">`);
  };
  for(let i=0;i<8;i++)  add(A.boughs[2], i%2===0, -8 + (i>>1)*25 + r()*8, 120 + r()*60, false, 5.2 + r()*.9, 1);
  for(let i=0;i<10;i++) add(A.boughs[i%2], i%2===1, -12 + (i>>1)*21 + r()*8, 95 + r()*55, false, 4.1 + r()*1, 2);
  add(A.boughs[3], true, 4, 190, false, 3.3, 4); add(A.boughs[3], false, 40, 205, false, 3.6, 4);
  add(A.boughs[3], true, 70, 185, false, 3.1, 4);
  return out.join('');
}

window.DGInvite = function(root, opts = {}){
  const content = Object.assign({
    sentence: 'a le plaisir de vous convier',
    sentenceGuest: 'a le plaisir de convier',
    chef: 'Une table signée par le chef Aziz Kriaa',
    show: '&amp; un show',
    price: 450,
    payUrl: '',                 /* lien de paiement : à renseigner */
    dress: 'Chic champêtre',
    dressNote: 'Le domaine se découvre sur l\u2019herbe&nbsp;: préférez les talons larges ou les chaussures plates.',
    places: 1,
    addressFull: '64 avenue Fattouma Bourguiba<br>La Soukra, Tunis',
    parking: 'Parking privé sur place',
    phone: '+216 28 980 970',
    whatsapp: '21628980970',
    mapsQuery: 'Daughter of Gaïa, 64 avenue Fattouma Bourguiba, La Soukra, Tunisie',
    eventName: 'Découverte du domaine',
    dateText: 'samedi 26 décembre 2026',
    calStart: '20261226T100000Z', calEnd: '20261226T160000Z',    /* 11 h – 17 h, heure de Tunis */
    guest: '',
    title: 'à la découverte<br>du domaine',
    date: 'Samedi 26 décembre 2026',
    time: 'de 11 h à 17 h',
    address: 'à La Soukra'
  }, opts.content || {});
  root.classList.add('dg');
  content.guest = String(content.guest || '').replace(/[<>&]/g, '');
  const NB = ['une','deux','trois','quatre','cinq','six','sept','huit','neuf','dix'];
  const n = Math.max(1, Math.min(10, parseInt(content.places, 10) || 1));
  content.placesText = `Valable pour ${NB[n-1]} personne${n > 1 ? 's' : ''}`;
  const fmt = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  content.priceText = n > 1 ? `Participation : ${fmt(content.price*n)} DT, soit ${fmt(content.price)} DT par personne`
                            : `Participation : ${fmt(content.price)} DT par personne`;
  content.payUrl = /^https:\/\//.test(content.payUrl || '') ? content.payUrl : '';
  const q = encodeURIComponent;
  content.mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + q(content.mapsQuery);
  content.calUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + q('Daughter of Gaïa — ' + content.eventName) +
    '&dates=' + content.calStart + '/' + content.calEnd + '&location=' + q(content.mapsQuery) +
    '&details=' + q('Invitation Daughter of Gaïa. Contact : ' + content.phone);
  const who = content.guest ? `, c\u2019est ${content.guest}` : '';
  const msg = `Bonjour Daughter of Gaïa${who}. ` + (n > 1 ? `Je vous confirme notre présence (${NB[n-1]} personnes)` : 'Je vous confirme ma présence') +
    ` le ${content.dateText}. À très bientôt !`;
  content.rsvpUrl = 'https://wa.me/' + content.whatsapp + '?text=' + q(msg);
  root.innerHTML = TEMPLATE(content);
  if(content.guest) root.classList.add('has-guest');
  root.querySelector('.dg-fol').innerHTML = foliage();
  root.querySelector('.dg-cue').addEventListener('click', e => {
    e.stopPropagation();
    root.scrollTo({top: root.querySelector('.dg-more').offsetTop - root.clientHeight * .06, behavior: 'smooth'});
  });
  const STATES = ['s-press','s-open','s-part','s-build','s-gone','s-mist','s-done'];

  function layout(){
    const cw = root.clientWidth, ch = root.clientHeight;
    root.style.setProperty('--u', (Math.min(cw, 430)/100)+'px');
  }

  let timers = [], opened = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  function open(){
    if(opened) return; opened = true;
    opts.onOpenStart && opts.onOpenStart();
    root.classList.add('s-press');
    at(140,  () => { root.classList.remove('s-press'); root.classList.add('s-open','s-part'); });
    at(2300, () => root.classList.add('s-build'));
    at(2900, () => root.classList.add('s-gone'));
    at(4700, () => root.classList.add('s-mist'));
    at(7300, () => { root.classList.add('s-done'); opts.onOpened && opts.onOpened(); });
  }
  function reset(){
    timers.forEach(clearTimeout); timers = []; opened = false;
    root.classList.add('dg-instant'); root.classList.remove(...STATES);
    void root.offsetWidth; root.classList.remove('dg-instant');
  }
  function showOpened(){
    root.classList.add('dg-instant', ...STATES.slice(1)); opened = true; void root.offsetWidth;
    requestAnimationFrame(() => root.classList.remove('dg-instant'));
  }
  layout();
  if(opts.interactive !== false){
    root.addEventListener('click', () => { if(!opened) open(); });
    root.setAttribute('role','button'); root.setAttribute('tabindex','0');
    root.setAttribute('aria-label','Ouvrir l\u2019invitation');
    root.addEventListener('keydown', e => { if((e.key==='Enter'||e.key===' ') && !opened){ e.preventDefault(); open(); } });
  }
  if(opts.state === 'opened') showOpened();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 150); });
  return { open, reset, showOpened, layout };
};
})();

/* Un lien par invité : on ajoute #prenom-nom à la fin de l'adresse (lettres sans accent, chiffres et tirets). */
const GUESTS = {
  "fares-seffen":     {name: "Fares Seffen",     places: 1},
  "nourhene-baroudi": {name: "Nourhene Baroudi", places: 1},
  "zakia-siala-chettaoui": {name: "Zakia Siala Chettaoui", places: 1},
  "molka-boujmil": {name: "Molka Boujmil", places: 1},
  "yasmine-sellimi": {name: "Yasmine Sellimi", places: 1},
  "raissa-boujemaa": {name: "Raissa Boujemaa", places: 1},
  "youssef-hmida": {name: "Youssef Hmida", places: 1}
};
function guestFromHash(){
  const slug = decodeURIComponent((location.pathname.match(/^\/invitation\/enveloppe\/([^/]+)\/?$/) || [])[1] || (location.hash || '').slice(1)).toLowerCase();
  if(!/^[a-z0-9-]{2,60}$/.test(slug)) return {name: '', places: 1};
  if(GUESTS[slug]) return GUESTS[slug];
  return {name: slug.split('-').filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), places: 1};
}
const G = guestFromHash();
DGInvite(document.getElementById('inv'), {content: {guest: G.name, places: G.places}});
addEventListener('hashchange', () => location.reload());

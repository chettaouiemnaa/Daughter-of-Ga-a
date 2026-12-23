"""Construit la version « site » de l'invitation à la porte (daughterofgaia.com/invitation/<invité>)
à partir de la page du prototype (invitations/prototypes/monde-anime/index.html).

- le script part dans un fichier à part (le site interdit les scripts écrits dans la page) ;
- les images sont prises en pleine résolution et converties en WebP, pour une image nette ;
- le nom de l'invité se lit dans l'adresse : /invitation/youssef-hmida (ou #youssef-hmida).
Usage : python3 vers-site.py <racine du dépôt>
"""
import re, shutil, sys, pathlib
from PIL import Image

R = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SRC = R / 'invitations/prototypes/monde-anime/index.html'
MONDE = R / 'invitations/public/monde'
PROTO_IMG = R / 'invitations/prototypes/monde-anime/img'
OUT = R / 'daughter-of-gaia/public/invitation'
IMG = OUT / 'monde'
IMG.mkdir(parents=True, exist_ok=True)

# 1. images, en pleine résolution
grandes = {'porte': MONDE / 'porte.jpg', 'allee': MONDE / 'allee-cheval.jpg',
           'b-cheval-proche': PROTO_IMG / 'b-cheval-proche.jpg', 'b-prairie': PROTO_IMG / 'b-prairie.jpg',
           'b-pavillon-soir': MONDE / 'balade/pavillon-soir.jpg', 'b-salon-arbres': MONDE / 'balade/salon-arbres.jpg'}
for nom, f in grandes.items():
    im = Image.open(f).convert('RGB')
    if im.width > 1504: im = im.resize((1504, 2672), Image.LANCZOS)
    im.save(IMG / f'{nom}.webp', quality=84, method=6)
# feuillages, oiseau, papillon : les versions détourées (les PNG de public/monde/elements ont encore leur fond blanc)
for f in PROTO_IMG.glob('*.mp4'): shutil.copy(f, IMG / f.name)   # les scènes filmées (la première image de chaque film sert de dessin fixe)
for nom in ['bord-vert-g', 'bord-vert-d', 'fleur-3', 'oiseau-2', 'papillon-1']:
    im = Image.open(PROTO_IMG / f'{nom}.webp')
    assert im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] == 0, f'{nom} : pas détouré'
    shutil.copy(PROTO_IMG / f'{nom}.webp', IMG / f'{nom}.webp')

# 2. image d'aperçu quand on partage le lien (WhatsApp, Messenger…) : la porte, 1200 x 630
porte = Image.open(MONDE / 'porte.jpg').convert('RGB')
# la façade en largeur : l'arche, les lanternes et le bougainvillier
ht = round(porte.width * 630 / 1200); y = round(porte.height * .245)
fond = porte.crop((14, y, porte.width - 14, y + ht)).resize((1200, 630), Image.LANCZOS)
fond.save(OUT / 'apercu-porte.jpg', quality=86)

# 3. la page
html = SRC.read_text()
script = re.search(r'<script>\n(.*?)\n</script>', html, re.S)
js, html = script.group(1), html[:script.start()] + '<script src="/invitation/porte.js"></script>' + html[script.end():]
def chemins(t):
    t = re.sub(r'img/([\w-]+)\.(?:jpg|webp)', r'/invitation/monde/\1.webp', t)
    return t.replace("img/${s.src}.mp4", "/invitation/monde/${s.src}.mp4").replace("img/${s.src}.jpg", "/invitation/monde/${s.src}.webp").replace("img/${f.src}.webp", "/invitation/monde/${f.src}.webp")
html, js = chemins(html), chemins(js)
assert 'img/' not in js and 'img/' not in html.split('<body')[0].replace('<img', ''), 'chemin d\u2019image oublié'
# le nom de l'invité : /invitation/prenom-nom, ou #prenom-nom
ancien = "const slug = decodeURIComponent(location.hash.slice(1)).toLowerCase();"
assert ancien in js
js = js.replace(ancien, "const slug = decodeURIComponent((location.pathname.match(/^\\/invitation\\/([^/]+)\\/?$/) || [])[1] || location.hash.slice(1)).toLowerCase();")
tete = '''<!DOCTYPE html>
<html lang="fr">
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1c120b">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="description" content="Poussez la porte : une invitation vous attend au domaine Daughter of Gaïa, à La Soukra.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Daughter of Gaïa">
<meta property="og:title" content="Une invitation vous attend · Daughter of Gaïa">
<meta property="og:description" content="Poussez la porte pour découvrir votre invitation.">
<meta property="og:image" content="https://www.daughterofgaia.com/invitation/apercu-porte.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
'''
html = tete + html.replace('<title>Le domaine en invitation</title>', '<title>Une invitation vous attend · Daughter of Gaïa</title>')
html = re.sub(r'<meta name="claude:[^>]*>\n', '', html)
# sur ordinateur, la façade floutée habille les côtés à la place du noir
html = html.replace('</style>', '''@media (min-width:1025px),(min-width:601px) and (orientation:landscape){
body::before{content:"";position:fixed;inset:-40px;background:url(/invitation/monde/porte.webp) center 42%/cover;filter:blur(26px) brightness(.62)}
#inv{box-shadow:0 0 70px rgba(20,8,2,.55)}}
</style>''', 1)
html = html.replace('<div id="inv">', '</head>\n<body>\n<div id="inv">', 1) + '\n</body>\n</html>\n'
(OUT / 'index.html').write_text(html)
(OUT / 'porte.js').write_text('/* Daughter of Gaïa — invitation à la porte (généré par vers-site.py) */\n' + js + '\n')
print('ok', (OUT / 'index.html').stat().st_size, (OUT / 'porte.js').stat().st_size)

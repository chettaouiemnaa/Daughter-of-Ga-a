"""Prépare les queues des chevaux de la prairie : queues détourées, pattes qui passent devant, herbe redessinée derrière.
Usage : python3 vent-prairie.py <prairie.jpg> <dossier de sortie>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
src, out = sys.argv[1], sys.argv[2]
I = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H, W = I.shape[:2]
def poly(*pts, flou=0):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(flou)) if flou else m).astype(np.float32) / 255
rng = np.random.default_rng(4)

# ---- queues : (zone de la queue, pattes qui passent devant, colonnes d'herbe propre, cadre)
Q = {
 'pie':    dict(z=[(1319,1752),(1326,1756),(1334,1795),(1341,1835),(1345,1868),(1345,1912),(1334,1922),(1318,1910),(1314,1860),(1315,1790)],
                p=[(1322,1740),(1334,1792),(1341,1833),(1346,1866),(1345,1930),(1400,1930),(1400,1740)], c=(1226,1250), b=(1284,1730,1376,1940)),
 'gris':   dict(z=[(658,1808),(666,1826),(669,1900),(664,1965),(652,2000),(637,1994),(635,1950),(639,1905),(645,1858),(653,1825)],
                p=[(662,1795),(648,1838),(638,1880),(634,1912),(633,1938),(627,1965),(627,2030),(590,2030),(590,1795)], c=(1085,1112), b=(604,1790,704,2020)),
 'alezan': dict(z=[(189,1762),(196,1775),(198,1820),(194,1885),(182,1912),(168,1894),(167,1842),(173,1824),(180,1800)],
                p=[(192,1745),(182,1785),(174,1815),(160,1836),(158,1905),(110,1905),(110,1745)], c=(296,322), b=(136,1740,236,1932)),
}
planche = []
for n, q in Q.items():
    x0, y0, x1, y1 = q['b']; z = poly(*q['z'])[y0:y1, x0:x1]; pattes = poly(*q['p'], flou=.7)[y0:y1, x0:x1]
    C = I[y0:y1, x0:x1]
    herbe = np.median(I[y0:y1, q['c'][0]:q['c'][1]], axis=1); herbe = nd.gaussian_filter1d(herbe, 3, axis=0)
    fond = np.repeat(herbe[:, None], x1 - x0, 1) + nd.gaussian_filter(rng.normal(0, 14, C.shape[:2]), 1.1)[..., None]
    d = np.abs(C - np.repeat(herbe[:, None], x1 - x0, 1)).max(-1)
    a = np.clip((d - 14) / 46, 0, 1) * z
    e = nd.gaussian_filter(nd.binary_dilation(z > .5, iterations=2).astype(np.float32), 1) * (1 - pattes)
    # la couleur de la queue, débarrassée de l'herbe
    coul = np.where(a[..., None] > .05, (C - fond * (1 - a[..., None])) / np.maximum(a[..., None], .05), C).clip(0, 255)
    a = nd.gaussian_filter(a, .5)
    planche.append((np.dstack([coul, a * 255]), pattes, np.dstack([fond, e * 255])))
lw = 100; ht = 240   # planche 300 x 720 : la queue, le masque des pattes, l'herbe derrière
S = np.zeros((ht * 3, lw * 3, 4), np.float32)
for k, (t, p, f) in enumerate(planche):
    h, w = p.shape
    for j, bloc in enumerate((t, np.dstack([p * 255] * 3 + [np.full_like(p, 255)]), f)): S[j * ht:j * ht + h, k * lw:k * lw + w] = bloc
Image.fromarray(S.clip(0, 255).astype(np.uint8), 'RGBA').save(f'{out}/queues.png')

# Découpe les éléments d'une planche sur fond blanc en PNG transparents.
# usage: decoupe.py planche.png dossier_sortie prefixe [min_area]
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out, pre = sys.argv[1:4]; minarea = int(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4].isdigit() else 20000
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.int16)
bg = np.median(np.concatenate([a[:8].reshape(-1,3), a[-8:].reshape(-1,3)]), axis=0)
d = np.abs(a - bg).max(axis=2)                      # distance au fond
fg = d > 14
fg = nd.binary_closing(fg, iterations=4)
if '--plein' in sys.argv: fg = nd.binary_fill_holes(fg)  # remplit l'intérieur pâle des ailes
else: fg = fg | (nd.binary_fill_holes(fg) & ~nd.binary_opening(nd.binary_fill_holes(fg) & ~fg, iterations=6))  # bouche seulement les petits trous
fg = nd.binary_opening(fg, iterations=2)
lab, n = nd.label(fg)
# alpha doux : plein à l'intérieur, fondu sur 2 px au bord
alpha = nd.gaussian_filter(fg.astype(float), 1.0)
alpha = np.clip(alpha * 1.6 - 0.3, 0, 1)
near = nd.binary_dilation(~fg, iterations=14)               # zone proche du fond : on efface le blanc résiduel
alpha = np.where(near, np.minimum(alpha, np.clip((d - 5) / 16, 0, 1)), alpha)
k = 0
for i, sl in enumerate(nd.find_objects(lab), 1):
    ys, xs = sl; area = (lab[sl] == i).sum()
    if area < minarea: continue
    y0, y1 = max(ys.start-6, 0), min(ys.stop+6, a.shape[0]); x0, x1 = max(xs.start-6, 0), min(xs.stop+6, a.shape[1])
    m = (nd.binary_dilation(lab == i, iterations=3))[y0:y1, x0:x1]
    al = (alpha[y0:y1, x0:x1] * m * 255).astype(np.uint8)
    rgba = np.dstack([np.asarray(im)[y0:y1, x0:x1], al])
    k += 1
    Image.fromarray(rgba, 'RGBA').save(f'{out}/{pre}-{k}.png', optimize=True)
    print(f'{pre}-{k}.png', x1-x0, y1-y0, (x0+x1)//2, (y0+y1)//2)

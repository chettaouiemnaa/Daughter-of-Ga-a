"""Efface les feuilles qui flottent dans le dessin du cheval à la barrière.
Chaque feuille est recouverte par un morceau d'herbe (ou de feuillage) voisin, fondu sur les bords.
Usage : python3 sans-feuilles.py <dessin> <sortie>"""
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); out = im.copy()
# tige-pointe de la feuille (x1,y1,x2,y2), demi-largeur, décalage du morceau qui la recouvre
for (x1, y1, x2, y2), l, (dx, dy) in [((797, 940, 853, 884), 20, (66, 6)), ((127, 1720, 230, 1847), 32, (130, -12)),
                                      ((697, 2272, 794, 2194), 26, (-200, -18)), ((160, 2336, 270, 2408), 52, (140, 62))]:
    m = np.zeros(im.shape[:2], np.uint8)
    c = ((x1 + x2) // 2, (y1 + y2) // 2); L = np.hypot(x2 - x1, y2 - y1) / 2 + 14
    cv2.ellipse(m, c, (int(L), l), float(np.degrees(np.arctan2(y2 - y1, x2 - x1))), 0, 360, 255, -1)
    src = np.roll(im, (-dy, -dx), (0, 1))
    x, y, w, h = cv2.boundingRect(m)
    out = cv2.seamlessClone(src[y:y + h, x:x + w], out, m[y:y + h, x:x + w], (x + w // 2, y + h // 2), cv2.NORMAL_CLONE)
cv2.imwrite(sys.argv[2], out, [cv2.IMWRITE_JPEG_QUALITY, 95])

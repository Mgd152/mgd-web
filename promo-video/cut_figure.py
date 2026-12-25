#!/usr/bin/env python3
"""Cut the figure of a cover out cleanly, to stand huge behind the card (template3d.html, cam.back = "giant"). The cover on the card itself stays untouched.
    python3 cut_figure.py assets/<slug>        (needs cover.jpg and char.png)  ->  B_fig.png"""
import os, sys
import cv2, numpy as np
from pymatting import estimate_alpha_cf, estimate_foreground_ml
D = sys.argv[1]; S = 1400; im = cv2.resize(cv2.imread(os.path.join(D, 'cover.jpg')), (S, S), interpolation=cv2.INTER_AREA); m = cv2.resize(cv2.imread(os.path.join(D, 'char.png'), 0), (S, S)).astype(np.float32) / 255
n, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); b = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); tri = np.full((S, S), .5); tri[cv2.erode(b, el(11)) > 0] = 1; tri[cv2.dilate(b, el(9)) == 0] = 0
c = im.astype(np.float64) / 255; a = np.clip((estimate_alpha_cf(c, tri) - .1) / .8, 0, 1); f = estimate_foreground_ml(c, a)
o = np.dstack([f, a]).astype(np.float32); o = cv2.resize(o, None, fx=1.8, fy=1.8, interpolation=cv2.INTER_LANCZOS4)      # he is shown at almost twice the size of the cover: enlarge well and bring the edges back
o[..., :3] += .55 * (o[..., :3] - cv2.GaussianBlur(o[..., :3], (0, 0), 2.2)); cv2.imwrite(os.path.join(D, 'B_fig.png'), (o.clip(0, 1) * 255).astype(np.uint8))

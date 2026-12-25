#!/usr/bin/env python3
"""Cut the figure on a cover into the sheets that puppet.js bends (one outline per part, traced by hand). Nothing is redrawn.

    python3 cut_sheets.py songs/<slug>.sheets.json assets/<slug> [preview.jpg]
sheets.json (0..1200 cover units): {"cover": file, "size": px, "sheets": {name: {"poly": outline, "under": region where the part goes on behind the next one}}}
Writes B_<name>.png, each as large as the whole cover, transparent around the part. The exact edge comes from alpha matting in a band around the outline.
"""
import json, os, sys
import cv2, numpy as np
from pymatting import estimate_alpha_cf, estimate_foreground_ml
cfg = json.load(open(sys.argv[1])); D = sys.argv[2]; S = cfg['size']; k = S / 1200; im = cv2.resize(cv2.imread(os.path.join(D, cfg['cover'])), (S, S), interpolation=cv2.INTER_AREA)
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); out = {}
def poly(p): m = np.zeros((S, S), np.uint8); cv2.fillPoly(m, [np.round(np.array(p) * k * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m
for n, c in cfg['sheets'].items():
    m = poly(c['poly']); ys, xs = np.where(m); b = int(14 * k); sl = np.s_[max(0, ys.min() - b):ys.max() + b, max(0, xs.min() - b):xs.max() + b]; m = m[sl]; r = int(c.get('band', 3) * k); q = .5       # matting at half size keeps the memory small
    f = cv2.resize(im[sl], None, fx=q, fy=q, interpolation=cv2.INTER_AREA).astype(np.float64) / 255; tri = np.full(m.shape, .5); tri[cv2.erode(m, el(r)) > 128] = 1; tri[cv2.dilate(m, el(r)) < 128] = 0
    u = poly(c['under'])[sl] > 128 if 'under' in c else np.zeros(m.shape, bool); tri[u & (m > 128)] = 1; tri = cv2.resize(tri, f.shape[1::-1], interpolation=cv2.INTER_NEAREST)
    a = np.clip((estimate_alpha_cf(f, tri) - .08) / .84, 0, 1); g = estimate_foreground_ml(f, a); a = cv2.resize(a, m.shape[::-1], interpolation=cv2.INTER_CUBIC).clip(0, 1); g = cv2.resize(g, m.shape[::-1], interpolation=cv2.INTER_CUBIC)
    solid = cv2.GaussianBlur((a > .985).astype(np.float32), (0, 0), 1.5)[..., None]; g = (im[sl] / 255 * solid + g * (1 - solid)).clip(0, 1)      # full detail inside, clean colours at the edge
    if u.any(): g8 = (g * 255).astype(np.uint8); z = (u & (a > 0)).astype(np.uint8); s = cv2.resize(cv2.inpaint(cv2.resize(g8, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), cv2.resize(z, (g8.shape[1] // 4, g8.shape[0] // 4), interpolation=cv2.INTER_NEAREST), 5, cv2.INPAINT_TELEA), g8.shape[1::-1], interpolation=cv2.INTER_CUBIC) / 255.; w = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.5)[..., None]; g = g * (1 - w) + s * w
    o = np.zeros((S, S, 4), np.uint8); o[sl] = (np.dstack([g, a]) * 255).clip(0, 255).astype(np.uint8); cv2.imwrite(os.path.join(D, f'B_{n}.png'), o); out[n] = cv2.resize(o, (700, 700), interpolation=cv2.INTER_AREA).astype(np.float32); print(n, 'done')
if len(sys.argv) > 3: cv2.imwrite(sys.argv[3], np.hstack([o[..., :3] * o[..., 3:] / 255 + np.array([90, 150, 40]) * (1 - o[..., 3:] / 255) for o in out.values()]).astype(np.uint8))

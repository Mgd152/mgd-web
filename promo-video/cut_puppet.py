#!/usr/bin/env python3
"""Take the figure on the cover apart so that it can be animated behind (and in front of) the card (template3d.html, cam.back = "puppet").
Nothing is redrawn: the head comes loose from the collar, the pixels it covers are filled from their surroundings.

    python3 cut_puppet.py songs/<slug>.puppet.json assets/<slug>       (needs char.png, the mask of the figure)
puppet.json (all in 0..1200 cover units): head / front = outlines traced by hand (front = what lies in front of the neck: collar, zip),
box = the part of the cover around the head.  Writes B_body.png and B_head.png (whole-cover size, transparent around).
"""
import json, os, sys
import cv2, numpy as np
from pymatting import estimate_alpha_cf, estimate_foreground_ml
cfg = json.load(open(sys.argv[1])); D = sys.argv[2]; P = lambda n: os.path.join(D, n); S = cfg.get('size', 2400); k = S / 1200
im = cv2.resize(cv2.imread(P(cfg['cover'])), (S, S), interpolation=cv2.INTER_AREA); el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
def poly(p, blur=0):
    m = np.zeros((S, S), np.uint8); cv2.fillPoly(m, [np.round(np.array(p) * k * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return cv2.GaussianBlur(m, (0, 0), blur) if blur else m
x0, y0, x1, y1 = [int(v * k) for v in cfg['box']]; sl = np.s_[y0:y1, x0:x1]; c = im[sl].astype(np.float64) / 255
hd = poly(cfg['head'])[sl]; fr = poly(cfg['front'], .6 * k / 2)[sl].astype(np.float32) / 255; r = int(3.2 * k)
tri = np.full(hd.shape, .5); tri[cv2.erode(hd, el(r)) > 128] = 1; tri[cv2.dilate(hd, el(r)) < 128] = 0; inside = (fr > .5); tri[inside] = 1        # behind the collar the head simply goes on
a = np.clip((estimate_alpha_cf(c, tri) - .06) / .86, 0, 1); fg = estimate_foreground_ml(c, a)
near = cv2.dilate((hd > 128).astype(np.uint8), el(int(22 * k))) > 0; a[inside & ~near] = 0; a[inside & (cv2.erode(cv2.dilate(hd, el(int(26 * k))), el(int(20 * k))) < 128)] = 0
F8 = (fg.clip(0, 1) * 255).astype(np.uint8); F8 = cv2.inpaint(F8, ((fr > .02) & (a > 0)).astype(np.uint8), 6, cv2.INPAINT_TELEA)                       # neck and hair under the collar
A8 = (cv2.GaussianBlur(a.astype(np.float32), (0, 0), .5) * 255).clip(0, 255).astype(np.uint8)
hole = ((cv2.dilate((a > .02).astype(np.uint8), el(int(2 * k))) > 0) & (fr < .02)).astype(np.uint8); q = cv2.resize(im[sl], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
fill = cv2.inpaint(q, cv2.resize(hole, q.shape[1::-1], interpolation=cv2.INTER_NEAREST), 5, cv2.INPAINT_TELEA); fill = cv2.resize(cv2.GaussianBlur(fill, (0, 0), 1.5), hole.shape[::-1], interpolation=cv2.INTER_CUBIC)
w = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.2)[..., None]; w[hole > 0] = 1; base = im[sl] * (1 - w) + fill * w; base[fr > .02] = im[sl][fr > .02]
ch = cv2.resize(cv2.imread(P('char.png'), 0), (S, S), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255; ch = np.clip((ch - .12) / .8, 0, 1)
b = im.copy(); b[sl] = base.clip(0, 255).astype(np.uint8); al = ch.copy(); g = al[sl]; g[(hole > 0) | ((fr < .5) & (np.mgrid[y0:y1, x0:x1][0] < cfg.get('clear', 300) * k))] = 0; al[sl] = np.maximum(g, fr * (g > .3))
cv2.imwrite(P('B_body.png'), np.dstack([b, al * 255]).astype(np.uint8)); full = np.zeros((S, S, 4), np.uint8); full[sl] = np.dstack([F8, A8]); cv2.imwrite(P('B_head.png'), full)

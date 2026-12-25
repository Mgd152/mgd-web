#!/usr/bin/env python3
"""Prepare a cover for template3d.html: a depth map (the head stands out) and masks that tell the light where the chrome lettering is.
The picture itself is never cut up or repainted.

    python3 cut_layers.py assets/<slug>/layers.json

layers.json: {"cover": "cover.jpg", "char": "char.png" (grey mask), "head": [x, y, radius] (0..1), "text": {"a": [[[x,y],...], ...], "b": [...]}}
The lettering is traced by hand as rough polygons in 0..1000 cover units; the exact edge comes from alpha matting in a
band around them. Writes L_cover.jpg, L_depth.png, L_env.jpg, L_a.png, L_b.png (colour + alpha) and L_na.png, L_nb.png (surface normals).
"""
import json, os, sys
import cv2, numpy as np
from pymatting import estimate_alpha_cf, estimate_foreground_ml
S = 1500
cfg = json.load(open(sys.argv[1])); D = os.path.dirname(os.path.abspath(sys.argv[1])); P = lambda n: os.path.join(D, n)
im = cv2.resize(cv2.imread(P(cfg['cover'])), (S, S), interpolation=cv2.INTER_AREA)
char = cv2.resize(cv2.imread(P(cfg['char']), 0), (S, S)).astype(np.float32) / 255
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
for k in 'ab':
    if k not in cfg.get('text', {}):      # nothing traced: empty masks, the light then only plays on the picture itself
        cv2.imwrite(P(f'L_{k}.png'), np.zeros((64, 64, 4), np.uint8)); cv2.imwrite(P(f'L_n{k}.jpg'), np.full((64, 64, 3), 128, np.uint8))
for k, polys in cfg.get('text', {}).items():
    m = np.zeros((S, S), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.round(np.array(p) * S / 1000).astype(np.int32)], 255)
    tri = np.full((S, S), 0.5); tri[cv2.erode(m, el(7)) > 0] = 1; tri[cv2.dilate(m, el(9)) == 0] = 0
    ys, xs = np.where(m); b = 40; sl = np.s_[max(0, ys.min() - b):ys.max() + b, max(0, xs.min() - b):xs.max() + b]
    c = im[sl].astype(np.float64) / 255; al = estimate_alpha_cf(c, tri[sl]); al = np.clip((al - 0.12) / 0.76, 0, 1)
    fg = estimate_foreground_ml(c, al)
    A = np.zeros((S, S)); A[sl] = al; A = cv2.GaussianBlur(A, (0, 0), 0.7); F = im.astype(np.float64) / 255; F[sl] = fg
    for f in cfg.get('fade', {}).get(k, []):      # [x, y, r0, r1]: fade the layer out around a point where the letter melts into the picture
        yy, xx = np.mgrid[0:S, 0:S] * 1000 / S; A *= np.clip((np.hypot(xx - f[0], yy - f[1]) - f[2]) / (f[3] - f[2]), 0, 1)
    cv2.imwrite(P(f'L_{k}.png'), np.dstack([F * 255, A * 255]).clip(0, 255).astype(np.uint8))
    # relief: rounded edge from the alpha, fine shape from the brightness of the chrome
    dist = cv2.distanceTransform((A > 0.5).astype(np.uint8), cv2.DIST_L2, 5); h = np.sqrt(np.clip(dist / 22, 0, 1)) * 9
    h = cv2.GaussianBlur(h, (0, 0), 2.2) + 3.5 * cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float64) / 255, (0, 0), 2.0)
    gx, gy = np.gradient(h)[1], np.gradient(h)[0]; n = np.dstack([-gx, -gy, np.full_like(h, 0.9)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    cv2.imwrite(P(f'L_n{k}.jpg'), ((n[..., ::-1] * 0.5 + 0.5) * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
# relief of the picture: nothing is cut out or repainted. The head swells towards the viewer, the rest (lettering too) stays flat.
yy, xx = np.mgrid[0:S, 0:S] / S; hx, hy, hr = cfg['head']; r = np.hypot(xx - hx, yy - hy)
solid = cv2.morphologyEx(((char > 0.3) & (r < hr)).astype(np.uint8), cv2.MORPH_CLOSE, el(30)).astype(np.float32)
for k in cfg.get('text', {}): solid *= 1 - cv2.dilate(cv2.imread(P(f'L_{k}.png'), -1)[..., 3].astype(np.float32) / 255, el(12))
depth = cv2.GaussianBlur(solid, (0, 0), 42) * np.clip(1.15 - 0.5 * r / hr, 0, 1)
cv2.imwrite(P('L_depth.png'), (depth / depth.max() * 255).astype(np.uint8)); cv2.imwrite(P('L_cover.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 96])
# far background: the whole picture 9:16, defocused like through a wide lens (disc blur keeps the lights round), darkened
e = cv2.resize(im, (960, 960), interpolation=cv2.INTER_AREA)[:, 210:750].astype(np.float32) / 255
e = np.power(e, 2.2) * (1 + 5 * np.clip(e.min(-1, keepdims=True) - 0.75, 0, 1)); k = el(46).astype(np.float32); e = cv2.filter2D(e, -1, k / k.sum(), borderType=cv2.BORDER_REFLECT)
e = cv2.GaussianBlur(e, (0, 0), 9); g = e.mean(-1, keepdims=True); tint = np.array(cfg.get('env_tint', [1, 1, 1]), np.float32)[::-1]; e = 0.35 * e * tint + 0.65 * g * tint * 1.1; g = e.mean(-1, keepdims=True);   # env_tint (r, g, b): pulls skin and other stray colours into the cover's main tone
e = np.clip(g + (e - g) * cfg.get('env_sat', 3.2), 0, None); e = np.power(np.clip(e * 1.25 - 0.10, 0, None) * 0.17, 1 / 2.2); yy = np.linspace(0, 1, 960)[:, None, None]; e *= 1 - 0.45 * np.abs(yy - 0.38) ** 1.2
cv2.imwrite(P('L_env.jpg'), (e.clip(0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])

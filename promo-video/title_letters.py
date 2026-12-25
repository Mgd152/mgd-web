#!/usr/bin/env python3
"""Set a song title in tall spiked letters of molten metal, filled with the fire of the cover, for the background of template3d.html.
Use it when the figure on the cover hides part of the lettering, so the cover's own letters cannot give a readable title.

    python3 title_letters.py assets/<slug> MONTAGEM VANDELA      ->  B_a.png, B_b.png (colour + alpha)
"""
import os, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
D, words = sys.argv[1], sys.argv[2:4]; F = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts/new-rocker.ttf'), 600)
cover = cv2.resize(cv2.imread(os.path.join(D, 'cover.jpg')), (900, 900), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
W, M = 1500, 60
for word, key in zip(words, 'ab'):
    im = Image.new('L', (6000, 1200)); d = ImageDraw.Draw(im); x = 100
    for c in word: d.text((x, 100), c, font=F, fill=255); x += d.textlength(c, font=F) * 1.03
    im = im.crop(im.getbbox()); w = W - 2 * M; h = int(w * (.44 if len(word) > 7 else .50)); g = np.array(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    H = int(h * 1.22) + 2 * M; g = np.pad(g, ((M, H - h - M), (M, M))); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); k = (xx - W / 2) / (w / 2)
    top = M + .15 * h * np.minimum(k * k, 1.2); bot = M + h * (1.20 - .13 * np.minimum(k * k, 1.2))                                              # arched like the cover's lettering: tallest in the middle
    a = cv2.remap(g, xx, M + (yy - top) / (bot - top) * h, cv2.INTER_CUBIC).clip(0, 1); dist = cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5)
    tex = cv2.GaussianBlur(cv2.resize(cover[594:774, 108:810], (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 4).max(-1); v = np.clip(.42 + .42 * yy / H + .55 * (tex - tex.mean()), .15, 1.2)
    body = np.dstack([.02 + .12 * v ** 2.4, .06 + .56 * v ** 1.5, .34 + .80 * v ** .8]) * (.55 + .45 * np.clip(dist / 24, 0, 1))[..., None]      # hot inside, darker towards the edge ...
    rim = np.exp(-((dist - 3) / 2.4) ** 2)[..., None]; col = body * (1 - rim) + np.array([.66, .87, 1.0]) * rim                                    # ... with a thin bright rim
    cv2.imwrite(os.path.join(D, f'B_{key}.png'), (np.dstack([col, a]).clip(0, 1) * 255).astype(np.uint8))

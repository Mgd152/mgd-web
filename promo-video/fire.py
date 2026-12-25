#!/usr/bin/env python3
"""Render the flames for a preset with cam.back = "fire" (needs work/<slug>/build/features.js, i.e. run make_video.py --check first).

    python3 fire.py <slug> [frame,frame,...]       -> work/<slug>/build/fire/00000.jpg ...
The fire stays low before the drop, jumps up on it, and leaps with the bass afterwards.
"""
import glob, json, os, subprocess, sys
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(R, 'work', sys.argv[1], 'build'); OUT = os.path.join(B, 'fire'); os.makedirs(OUT, exist_ok=True)
s = open(os.path.join(B, 'features.js')).read(); F = json.loads(s[s.index('{'):s.rindex('}') + 1]); n, fps, drop, end = F['nframes'], F['fps'], F['drop'], F['scanEnd']; t = np.arange(n) / fps
low = np.array(F['envLow'], float); low /= np.percentile(low, 98) + 1e-9; e = np.zeros(n); a = 0
for i in range(n): a = max(min(low[i], 1.2), a * .945) if low[i] > a else a * .945; e[i] = a
e = np.convolve(np.pad(e, 3, 'edge'), np.ones(7) / 7, 'valid')
kick = lambda at, d: np.where(t >= at, np.exp(-np.clip(t - at, 0, None) / d), 0)
rest = np.clip((t - (drop - F['bar'] / 2)) / (F['bar'] / 2), 0, 1) * (t < drop)                 # sinks in the gap before the drop
push = np.where(t < drop, .10 + .16 * np.clip(t / drop, 0, 1) - .26 * rest, .34 + .42 * e) + .75 * kick(drop, .45) + .45 * kick(end, .4)
push = np.convolve(np.pad(push, 2, 'edge'), np.ones(5) / 5, 'valid').clip(0, 1.4); run = 5 + np.cumsum(.95 + .95 * push) / fps
raw = os.path.join(B, 'fire.raw'); np.stack([push, run], 1).astype(np.float32).tofile(raw)
exe = os.path.join(R, 'work', 'fire'); subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', os.path.join(R, 'fire.c'), '-o', exe, '-lm'], check=True)
subprocess.run([exe, str(n), raw, OUT] + ([',' + sys.argv[2] + ','] if len(sys.argv) > 2 else []), check=True)
tint = (json.load(open(os.path.join(B, 'v2.json'))).get('cam') or {}).get('fire') if os.path.exists(os.path.join(B, 'v2.json')) else None      # cam.fire: colours from the dark edge to the hot core, e.g. an aura in the cover's purple and gold
if tint:
    c = np.array([[int(h[i:i + 2], 16) for i in (5, 3, 1)] for h in ['#000000'] + tint], float); x = np.linspace(0, len(c) - 1, 256); LUT = np.stack([np.interp(x, np.arange(len(c)), c[:, k]) for k in range(3)], 1).round().astype(np.uint8)
def conv(f):
    im = cv2.imread(f)
    if tint: im = cv2.LUT(cv2.merge([cv2.transform(im, np.array([[.22, .40, .38]], np.float32))] * 3), LUT[None])
    cv2.imwrite(f[:-4] + '.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 93]); os.remove(f)
with ThreadPoolExecutor() as ex: list(ex.map(conv, glob.glob(OUT + '/*.ppm')))
print('fire frames:', len(glob.glob(OUT + '/*.jpg')))

#!/usr/bin/env python3
"""Render the background for a preset with cam.back = "space": the edge of a dark planet, the sun breaks out over it on the drop
(needs work/<slug>/build/features.js, i.e. run make_video.py --check first).

    python3 space.py <slug> [frame,frame,...]       -> work/<slug>/build/space/00000.jpg ...
With cam.fx.sky the sky joins in from the drop on, in silver and violet and on the beat (the rest of the picture stays as dark as before): stars fly past,
a wave of light runs along the atmosphere, aurora leaps with the bass, comets, dust lifted from the edge, a lens streak through the sun.
"""
import json, os, subprocess, sys
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(R, 'work', sys.argv[1]); B = os.path.join(W, 'build'); OUT = os.path.join(B, os.environ.get('SPACE_OUT', 'space')); os.makedirs(OUT, exist_ok=True)
s = open(os.path.join(B, 'features.js')).read(); F = json.loads(s[s.index('{'):s.rindex('}') + 1]); cam = (json.load(open(os.path.join(B, 'v2.json'))).get('cam') or {})
n, fps, drop, bar, beat = F['nframes'], F['fps'], F['drop'], F['bar'], 60 / F['bpm']; stamp = F['scanEnd'] + F.get('stampOff', .15); t = np.arange(n) / fps
cl = lambda x: np.clip(x, 0, 1); sm = lambda x: cl(x) ** 2 * (3 - 2 * cl(x)); imp = lambda at, d: np.where(t >= at - 1e-6, np.exp(-np.clip(t - at, 0, None) / d), 0)
# the same hit, burst and dim as in template3d.html
rx = F.get('react') or {'th': .22, 'gain': 1., 'pre': .3}; hit = cl((np.array(F['env'], float)[:n] - rx['th']) / (1 - rx['th']) * rx['gain']) ** 1.1
burst = np.maximum.reduce([imp(drop, .42), .8 * imp(stamp, .36), .45 * imp(drop + 2 * bar, .3)] + ([.4 * imp(drop + beat * cam['echo'], .28)] if cam.get('echo') else []))
live = t >= drop - 1e-6
# before the drop: a thin edge of light; it draws together while the bass swells and holds its breath in the last beat
gather = sm((t - (drop - 2.4)) / 1.9); hold = sm((t - (drop - .40)) / .30); wake = sm(t / 2.2)
edge0 = (.20 + .12 * wake + .20 * gather + .06 * hit) * (1 - .45 * hold); sun0 = (.03 + .02 * wake + .15 * gather) * (1 - .55 * hold); wid0 = 20 + 26 * gather + 20 * hold
after = cl((t - drop) / max(.1, F['dur'] - drop)); up = 1 - np.exp(-np.clip(t - drop, 0, None) / 5.0)       # from the drop on the sun climbs very slowly
edge = np.where(live, .74 + .30 * hit + .75 * burst + .10 * up, edge0); sun = np.where(live, .44 + .40 * hit + 1.30 * burst, sun0); wid = np.where(live, 26 - 10 * up, wid0)
rise = np.where(live, -4 + 34 * up, -16 + 6 * gather); az = .100 - .012 * after
arr = np.stack([t, edge, sun, wid, rise, np.where(live, 1., .8 + .2 * wake), az], 1).astype(np.float32)
fxs = cam.get('fx') or {}
if fxs.get('sky'):
    env = np.array(F['envLow'], float)[:n]; env /= np.percentile(env, 98) + 1e-9; bass = np.zeros(n); a = 0
    for i in range(n): a = max(min(env[i], 1.2), a * .94) if env[i] > a else a * .94; bass[i] = a
    bass = np.convolve(np.pad(bass, 4, 'edge'), np.ones(9) / 9, 'valid'); d = t - drop; on = d >= -1e-6; nb = int((F['dur'] - drop) / beat) + 1; bi = np.floor(d / beat + 1e-4)
    # stars fly past: a rush on the drop, a shorter one on every fourth beat, one on the stamp, hardly any movement in between
    rush = 2.5 * imp(drop, .34) + sum((1.25 * imp(drop + 4 * k * beat, .15) for k in range(1, nb // 4 + 1) if abs(drop + 4 * k * beat - stamp) > .2), np.zeros(n)) + 1.7 * imp(stamp, .24)
    speed = np.where(on, .030 + rush, 0); way = np.cumsum(speed) / fps; shut = way - speed * .050
    stars = np.where(on, .34 + .55 * np.minimum(1.6, rush) + .10 * hit, 0)
    # light waves along the edge, one a beat, every second one strong
    waves = np.zeros((n, 4, 2)); hits = [(drop + k * beat, 1.7 if k == 0 else 1.0 if k % 4 == 0 else .72 if k % 2 == 0 else .34) for k in range(nb)]; hits = [(x, 1.6) if abs(x - stamp) < .1 else (x, y) for x, y in hits]
    for k, (at, st) in enumerate(hits): q = t - at; m = (q >= -1e-6) & (q < 1.2); waves[m, k % 4] = np.stack([.012 + .92 * q[m], st * np.exp(-q[m] / .36) * np.minimum(1, (q[m] + .02) / .04)], 1)
    # comets: beat after the drop, from, to, seconds
    C = [(2, (1190, -30), (-170, 520), .80), (6.5, (-130, 40), (1210, 330), .85), (11, (330, -120), (-190, 960), .70), (14.5, (1200, 210), (-150, 60), .90), (17, (760, -120), (1230, 900), .70), (22, (1190, -60), (-160, 430), .85), (25.5, (-120, 250), (1200, 20), .90)]; C = cam['fx'].get('comets') or C
    com = np.zeros((n, 3, 6))
    for k, (b, p0, p1, ln) in enumerate(C): u = (t - drop - b * beat) / ln; m = (u >= 0) & (u < 1.25); com[m, k % 3] = np.stack([np.full(m.sum(), v) for v in (*p0, *p1)] + [np.minimum(u[m], 1) ** .92 + np.maximum(0, u[m] - 1), sm(u[m] / .10) * (1 - sm((u[m] - .80) / .40))], 1)
    grow = sm((d - .05) / 1.0); au = np.where(on, grow * (.62 + .50 * bass + .25 * burst), 0); hi = np.where(on, .20 + .62 * bass + .35 * burst + .12 * grow, 0); hi = np.convolve(np.pad(hi, 5, 'edge'), np.ones(11) / 11, 'valid')
    pull = np.where(on, 0, .20 * cl((t - (drop - bar)) / bar) ** 2.2); dust = np.cumsum(np.where(on, .30 + .75 * bass + 1.3 * burst, 0)) / fps
    X = np.stack([pull, au, hi, t + np.cumsum(.8 * np.where(on, bass, 0)) / fps, np.where(on, .10 + .50 * hit + 1.25 * burst, 0), way, shut, stars, dust, np.where(on, .55 + .55 * bass, 0), np.where(on, d, -1)], 1)
    arr = np.concatenate([arr, X, waves.reshape(n, 8), com.reshape(n, 18)], 1).astype(np.float32); arr[:, 5] = np.where(live, .55, arr[:, 5]); assert arr.shape[1] == 44
idx = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else list(range(n)); raw = os.path.join(B, 'space.f32'); arr[idx].tofile(raw)
exe = os.path.join(W, 'space'); subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', os.path.join(R, 'space.c'), '-o', exe, '-lm'], check=True)
p = subprocess.Popen([exe, 'list', 'planet', '1080', '1920', raw, str(len(idx)), str(arr.shape[1])], stdout=subprocess.PIPE, bufsize=1 << 24)
def save(i, b): cv2.imwrite(os.path.join(OUT, f'{i:05d}.jpg'), np.frombuffer(b, np.uint8).reshape(1920, 1080, 3)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 95])
with ThreadPoolExecutor(2) as ex:
    q = []
    for i in idx:
        q.append(ex.submit(save, i, p.stdout.read(1080 * 1920 * 3)))
        if len(q) > 12: q.pop(0).result()
    for f in q: f.result()
assert p.wait() == 0
print('space frames:', len(idx))

#!/usr/bin/env python3
"""The music goes under water: from a given moment on it sounds as if it played behind a wall of water, far away behind the picture.

    python3 underwater.py in.wav out.wav <seconds>      (make_video.py calls this for cam.verdict "static")
The lid closes within 0.2 s: a gentle low-pass falls from open to about 900 Hz (750-1150, slowly moving), a little dark reverb comes up, the
pitch drifts slightly, and a very quiet burst of static covers the change. Light on purpose: the first version (420 Hz, steep, much reverb)
was too much for the owner. The part lasts 2-3 s (bars_out in the preset), then the video ends.
"""
import sys
import numpy as np, scipy.signal as S, scipy.io.wavfile as W
src, dst, T = sys.argv[1], sys.argv[2], float(sys.argv[3])
sr, x = W.read(src); full = np.iinfo(x.dtype).max if x.dtype.kind == 'i' else 1.0; x = x.astype(np.float64) / full
if x.ndim == 1: x = np.stack([x, x], 1)
n, i0 = len(x), int(T * sr); t = np.arange(n) / sr; rng = np.random.default_rng(5)
# slow drift of pitch (a delay that breathes), a little different left and right
w = np.empty_like(x)
for c in (0, 1): w[:, c] = np.interp(np.arange(n) - sr * (.0045 + .0015 * np.sin(2 * np.pi * .42 * t + c * 1.1) + .0012 * np.sin(2 * np.pi * 1.3 * t + c)), np.arange(n), x[:, c])
lp = lambda y, f, k=4: S.sosfilt(S.butter(k, f, 'low', fs=sr, output='sos'), y, axis=0)
lo, hi = lp(w, 750, 2), lp(w, 1150, 2); m = (.5 + .5 * np.sin(2 * np.pi * .35 * (t - T)))[:, None]; deep = lo * (1 - m) + hi * m
# dark hall
L = int(1.9 * sr); ir = rng.standard_normal((L, 2)) * np.exp(-np.arange(L) / sr / .42)[:, None]; ir = lp(ir, 900, 2); ir /= np.sqrt((ir ** 2).sum(0)); send = lp(x, 1100, 2); wet = np.stack([S.fftconvolve(send[:, c], ir[:, c])[:n] for c in (0, 1)], 1)
under = deep + wet * .13
u = np.clip((t - T) / .20, 0, 1)[:, None]; u = u * u * (3 - 2 * u); mid = lp(x, 3000, 2); a, b = np.clip(u * 2, 0, 1), np.clip(u * 2 - 1, 0, 1)      # open -> 3000 Hz -> under water
y = x * np.cos(a * np.pi / 2) ** 2 + (mid * (1 - b) + under * b) * np.sin(a * np.pi / 2) ** 2
q = t - T; st = S.sosfilt(S.butter(2, [900, 6500], 'band', fs=sr, output='sos'), rng.standard_normal((n, 2)), axis=0) * ((q >= 0) & (q < .5))[:, None] * (np.exp(-np.maximum(q, 0) / .13) * (.55 + .45 * (np.sin(2 * np.pi * 31 * q) > -.2)))[:, None]; y += st * .030
after = np.sqrt((y[i0 + sr // 2:] ** 2).mean()); before = np.sqrt((x[max(0, i0 - 3 * sr):i0] ** 2).mean()); g = min(1.6, .78 * before / max(after, 1e-6)); y *= 1 + (g - 1) * u      # clearly further away, never lost
y = np.where(np.abs(y) > .97, np.sign(y) * .97, y); W.write(dst, sr, (y * 32767).astype(np.int16)); print(f'under water from {T:.2f} s, level {20 * np.log10(g * after / before):.1f} dB')

"""Turn a 30-second preview into the numbers the page moves to.

b  bass and kick, 30-150 Hz only, 30 values a second
s  a 24-band spectrum from low to high, 15 frames a second
k  the kicks: frame and strength 0-9        d  the drop, as a frame
Only the lows drive the motion: claps, melody and voice never do.
"""
import base64
import subprocess

import numpy as np

RATE, FPS, BANDS = 22050, 30, 24


def decode(path):
    try:
        import av
        out = []
        with av.open(str(path)) as f:
            to = av.AudioResampler(format="flt", layout="mono", rate=RATE)
            for frame in f.decode(audio=0):
                out += [r.to_ndarray().reshape(-1) for r in to.resample(frame)]
        return np.concatenate(out).astype("float32")
    except ImportError:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        return np.frombuffer(raw, "float32")


def analyse(path):
    x = decode(path)
    n = len(x)
    spec, freq = np.fft.rfft(x), np.fft.rfftfreq(n, 1 / RATE)
    keep = np.clip((freq - 24) / 10, 0, 1) * np.clip((172 - freq) / 24, 0, 1)
    low = np.fft.irfft(spec * keep, n)
    hop, frames = RATE // FPS, n // (RATE // FPS)
    win = int(RATE * 0.05)
    power = np.convolve(low ** 2, np.ones(win) / win, "same")
    env = np.sqrt(np.maximum(power[np.arange(frames) * hop + hop // 2], 0))
    env = np.clip(env / (np.percentile(env, 98.5) + 1e-9), 0, 1)
    env = np.clip((env - 0.10) / 0.90, 0, 1) ** 1.25

    rise = np.maximum(env - np.concatenate([np.zeros(3), env[:-3]]), 0)
    kicks, last = [], -9
    for i in range(1, frames - 1):
        if rise[i] > 0.2 and rise[i] >= rise[i - 1] and rise[i] > rise[i + 1] and env[min(i + 1, frames - 1)] > 0.3 and i - last >= 5:
            kicks.append([int(i), int(min(9, round(rise[i] * 9)))])
            last = i

    def mean(a, b):
        part = env[max(0, a):min(frames, b)]
        return part.mean() if len(part) else 0
    late = [k for k in kicks if 45 <= k[0] <= 23 * FPS] or kicks[:1] or [[0, 0]]
    drop = max(late, key=lambda k: mean(k[0], k[0] + 90) - mean(k[0] - 75, k[0]) + 0.02 * k[1])[0]

    step, size = RATE // 15, 2048
    edges = np.geomspace(38, 9500, BANDS + 1)
    window, rows = np.hanning(size), []
    pad = np.concatenate([np.zeros(size // 2), x, np.zeros(size)])
    bins = np.fft.rfftfreq(size, 1 / RATE)
    for i in range(0, n // step):
        mag = np.abs(np.fft.rfft(pad[i * step:i * step + size] * window))
        rows.append([mag[(bins >= a) & (bins < b)].max() if ((bins >= a) & (bins < b)).any() else np.interp((a + b) / 2, bins, mag) for a, b in zip(edges, edges[1:])])
    db = 20 * np.log10(np.array(rows) + 1e-4)
    top = np.percentile(db, 99.5)
    bars = np.clip((db - (top - 46)) / 46, 0, 1) ** 1.4

    pack = lambda a: base64.b64encode((np.clip(a, 0, 1) * 255).astype("uint8").tobytes()).decode()
    return {"b": pack(env), "s": pack(bars), "n": BANDS, "k": kicks, "d": int(drop)}

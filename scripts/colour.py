"""Four colours from a cover, in the way the promo videos are coloured: dark ground, glow, highlight and a second hue."""
import math
import pathlib

import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent


def _oklab(rgb):
    c = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    m1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
    m2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
    return np.cbrt(c @ m1.T) @ m2.T


def _hex(light, chroma, hue):
    while True:
        a, b = chroma * math.cos(hue), chroma * math.sin(hue)
        l, m, s = ((light + 0.3963377774 * a + 0.2158037573 * b) ** 3, (light - 0.1055613458 * a - 0.0638541728 * b) ** 3,
                   (light - 0.0894841775 * a - 1.2914855480 * b) ** 3)
        rgb = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
               -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
        if (min(rgb) >= -0.001 and max(rgb) <= 1.001) or chroma < 0.004:
            break
        chroma *= 0.95
    enc = lambda c: 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return "#" + "".join(f"{max(0, min(255, round(255 * enc(max(0.0, min(1.0, c)))))):02x}" for c in rgb)


def palette(name):
    im = Image.open(ROOT / f"covers/{name}-s.webp").convert("RGB").resize((72, 72), Image.LANCZOS)
    lab = _oklab(np.asarray(im).reshape(-1, 3) / 255)
    light, chroma, hue = lab[:, 0], np.hypot(lab[:, 1], lab[:, 2]), np.arctan2(lab[:, 2], lab[:, 1])
    weight = chroma ** 1.5 * (light > 0.22) * (light < 0.97)
    bins = np.histogram(hue, bins=72, range=(-math.pi, math.pi), weights=weight)[0]
    k = np.exp(-0.5 * (np.arange(-6, 7) / 2.2) ** 2)
    smooth = np.convolve(np.concatenate([bins[-6:], bins, bins[:6]]), k / k.sum(), "valid")
    at = lambda i: -math.pi + (i + 0.5) * 2 * math.pi / 72

    def vivid(h):
        near = np.abs(np.angle(np.exp(1j * (hue - h)))) < 0.45
        return float(np.clip((chroma[near] * weight[near]).sum() / (weight[near].sum() + 1e-9) * 1.2, 0.03, 0.21)) if near.any() else 0.05
    h1 = at(int(smooth.argmax()))
    away = np.array([abs(np.angle(np.exp(1j * (at(i) - h1)))) > 0.8 for i in range(72)])
    second = smooth * away
    h2 = at(int(second.argmax())) if second.max() > 0.10 * smooth.max() else h1 + 0.5
    v1, v2 = vivid(h1), vivid(h2)
    return [_hex(0.15, min(0.05, v1 * 0.32), h1), _hex(0.52, v1, h1), _hex(0.82, v1 * 0.72, h1), _hex(0.64, v2, h2)]

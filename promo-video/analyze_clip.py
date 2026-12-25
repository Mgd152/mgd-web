"""Turn one track + cover into everything the renderer needs.

The clip is laid out in bars around the drop:
  [bars_intro] build  ->  DROP  ->  [bars_main] progress dial  ->  [bars_out] verdict + CTA

Outputs (in build/):
  clip.wav       the audio segment with short fades
  features.js    window.FEATURES = {...}  per-frame audio features, palette, timeline, text
  cover_bg.jpg   dark, blurred 9:16 cover for the background aura
  cover_sq.jpg   square cover for the centre disc
"""
import os, json, subprocess, colorsys, argparse
import numpy as np, librosa
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d
from PIL import Image, ImageFilter

p = argparse.ArgumentParser()
p.add_argument('--track', required=True)
p.add_argument('--cover', required=True)
p.add_argument('--drop_at', type=float, default=None)   # drop downbeat in the track (s); found automatically if omitted
p.add_argument('--start', type=float, default=None)     # fixed clip start in the track (s), e.g. 42 for 0:42
p.add_argument('--target', type=float, default=18.0)    # target clip length (s) when --start is used; rounded to whole bars
p.add_argument('--bpm', type=float, default=None)       # estimated from the audio if omitted
p.add_argument('--particles', default='leaves')         # atmosphere motif: leaves | maple | ash | snow | none
p.add_argument('--story', default='')                    # manual score story 'sec:score,sec:score' (clip time); the last score is locked at the end
p.add_argument('--score', type=float, default=None)      # final score (defaults to the last story score)
p.add_argument('--react', default='')                    # sensitivity 'th,gain,pre' (default 0.22,1.0,0.3); low-bass songs: lower th, higher gain
p.add_argument('--atmos', type=float, default=1.0)       # atmosphere density: 1 = base; higher = more fog, rays, particles, embers, haze
p.add_argument('--sway', type=float, default=0.0)        # rhythmic card sway: 0 = off, 1 = pendulum swing per bar
p.add_argument('--energy', type=float, default=1.0)      # reaction strength preset (1 = calm, ~1.6 = hard / motivation)
p.add_argument('--fall', default='auto')                  # the card flashes and drops away at the end, as if eliminated: 'auto' = when the final score is below 6.5 (owner's idea for low scores), '1' / '0' to force
p.add_argument('--mood', default='')                      # 'dark' = a darker, colder grade for songs with a dark vibe: dimmer fog, heavy vignette, more grain, less colour
p.add_argument('--glitch', action='store_true')         # white flash on the drop (the RGB split was removed)
p.add_argument('--judge_crop', default='')               # portrait of the cover character 'x0,y0,x1,y1' (0..1): it pops up at the end and gives the score
p.add_argument('--judge_img', default='')                # cut-out character PNG (transparent background) used instead of a crop of the cover
p.add_argument('--judge_img2', default='')               # a second pose (cut-out PNG) shown while the judge talks at the start; the first image is the final verdict pose
p.add_argument('--judge_line', default='')               # what the character says (default: '<score>/10. trust me.')
p.add_argument('--hook', default='rate this drop ↓')       # handwritten opening line, first ~2 s ('' = none)
p.add_argument('--tier', default='')                     # title on the stamp; default from the score: SKIP / DECENT / REPLAY / PEAK
p.add_argument('--stamp_off', type=float, default=0.15)   # when the stamp lands, in seconds after the verdict bar starts (0 = exactly on the beat)
p.add_argument('--no_stamp_sfx', action='store_true')    # skip the signature stamp thud in the audio
p.add_argument('--scene', default='')                    # scenery from the cover's world: garden (grass + hanging vines) | ''
p.add_argument('--bg_fx', default='')                    # extra background effect: comma list of: blades (drifting katanas), snakes (gliding pale snakes), rings (gold rings), halo (corona + god rays behind the card), swords3d (real 3D longswords, three.js), glitch (scan band + neon glitch streaks on the hits), crystals (floating glass prisms), lightning (forked bolts on the hits), moon (pale moon), trails (light trails on the hits), butterflies (pale butterflies), pines (Christmas trees), chains (hanging chains), chains-x (taut chains crossing behind the card + one out of focus in the corner), slash (blade cuts of light on the hits)
p.add_argument('--bg_objs', default='')                  # cut-out PNGs (comma list) that float in the background (bg_fx: objs)
p.add_argument('--smooth', type=float, default=1.0)      # how round the hits are: 0 = the old hard jump on each kick, 1 = soft attack and a longer tail
p.add_argument('--stars', action='store_true')           # four-point sparkles in the air (off by default: the owner finds them fake)
p.add_argument('--wobble', default='1,1')                 # 'pre,post': how restless the score is before / after the drop (1 = rare +-0.1, 3 = often and up to +-0.3, 0 = still)
p.add_argument('--kick', default='bounce')                # how the card takes a hit: bounce = spring pop like AVEE Player (scale + lift) plus 60% of the shake (owner's choice); jump = the old random offset per frame
p.add_argument('--judge_at', default='')                  # 'start' = the judge rises in the first second and stays; '' = rises after the stamp
p.add_argument('--judge_open', default='')                # what the judge says at the start (judge_at start); the final line comes with the stamp
p.add_argument('--dots', type=float, default=0.55)       # halftone dot layer over the background (owner approved it for all songs); 0 = off
p.add_argument('--voice', default='')                     # a spoken line (audio file) for the judge at the start: mixed over the music, which ducks under it
p.add_argument('--voice_gain', type=float, default=0.55)  # voice peak level (1 = full scale); 0.9 was too loud on Montagem Kieru
p.add_argument('--voice_at', type=float, default=0.7)      # when the line starts (s into the clip)
p.add_argument('--voice_dur', type=float, default=0.0)     # length of the line when there is no voice file yet (the judge still comes up and 'talks')
p.add_argument('--watermark', default='mxzhphxnkk')         # small channel mark in the top right corner of every video ('' = none)
p.add_argument('--muffled', default='')                   # 't0,t1' (clip seconds): a filtered, 'underwater' passage. The screen goes a little darker there and the mids drive the reactions; normal again after it
p.add_argument('--bg_obj_at', default='')                 # where the bg_objs go: 'x,y,width,alpha,flip,float;...' (x, y = centre as 0..1 of the frame, width in px, flip 1 or -1, float 0..1 = weightless drift); default: one faint object top right
p.add_argument('--obj3d_alpha', type=float, default=0.9)  # opacity of the 3D props layer
p.add_argument('--fx_alpha', type=float, default=1.0)     # opacity of the bg_fx things (the owner wants them very faint: 0.3-0.45)
p.add_argument('--obj3d_soft', type=float, default=1.0)   # how out of focus the 3D props are (1 = sharp, 3-4 = soft background)
p.add_argument('--mid_drive', default='')                 # 't0,t1' (clip seconds): a section with little bass (no kick): the mids drive the reactions there, nothing else changes
p.add_argument('--model', default='')                     # a glTF binary (.glb) shown as a real 3D object under the card
p.add_argument('--model_tint', default='')                # hex colour to repaint the model's paint with (e.g. the cover's colour)
p.add_argument('--model_drive', type=float, default=0.0)  # seconds for the model (a car) to cross the frame; 0 = stays in place on a turntable
p.add_argument('--model_float', type=float, default=1.0)  # 1 = the model floats weightlessly (the owner's choice); 0 = turntable
p.add_argument('--model_at', default='')                  # 'y,size,spin,yaw,pitch' (world units; y = -3.3 is the lower third, size 5.2 fills the width)
p.add_argument('--mids', type=float, default=0.0)        # strength of the non-bass hits (150-6000 Hz: snare, clap, melody) in the reactions. 0 = only the lows and the sub drive them (owner's rule, 2026-12-25; it was 0.65)
p.add_argument('--bg_dim', type=float, default=1.0)      # background brightness (0.8 = a little darker)
p.add_argument('--pal', default='')                      # manual palette override: deep,cool,hot,white (hex, comma separated)
p.add_argument('--leaf_colors', default='')              # dark,mid,bright hex for the leaf motif
p.add_argument('--bars_intro', type=int, default=1)
p.add_argument('--bars_main', type=int, default=6)
p.add_argument('--bars_out', type=float, default=2)     # may be a fraction, e.g. when a 30 s preview ends early
p.add_argument('--fps', type=int, default=60)
p.add_argument('--title', default='TRAVESSIA')
p.add_argument('--genre', default='BRAZILIAN FUNK')
p.add_argument('--artist', default='')
p.add_argument('--label', default='PEAK')
p.add_argument('--line', default='')
p.add_argument('--cta', default='SEND YOUR FUNK')
p.add_argument('--index', default='001')
p.add_argument('--intensity', type=float, default=0.8)
p.add_argument('--out', default='build')
a = p.parse_args()

OUT, SR, FPS = a.out, 22050, a.fps
if a.bpm is None:
    y_all, _ = librosa.load(a.track, sr=SR, mono=True)
    tempo, _ = librosa.beat.beat_track(y=y_all, sr=SR)
    a.bpm = float(np.atleast_1d(tempo)[0])
    print(f'estimated bpm {a.bpm:.1f}')
BAR = 4 * 60 / a.bpm
if a.start is None:
    drop = a.bars_intro * BAR
    scan_end = drop + a.bars_main * BAR
    dur = scan_end + a.bars_out * BAR
    start = a.drop_at - drop
else:
    start = a.start
    nbars = max(6, int(round(a.target / BAR)))
    dur = nbars * BAR
    scan_end = dur - a.bars_out * BAR
    if a.drop_at is not None:
        drop = a.drop_at - start
        scan_end = drop + max(1, round((scan_end - drop) / BAR)) * BAR   # keep the verdict on the bar grid of the drop
        dur = scan_end + a.bars_out * BAR
    else:   # biggest rise of low-end energy inside the clip, snapped to the bar grid from the start
        yc, _ = librosa.load(a.track, sr=SR, mono=True, offset=start, duration=dur)
        Sc = np.abs(librosa.stft(yc, n_fft=2048, hop_length=256)); fc = librosa.fft_frequencies(sr=SR, n_fft=2048)
        lowc = gaussian_filter1d(np.log1p(Sc[(fc >= 30) & (fc < 150)].sum(0)), 6)
        tc = librosa.frames_to_time(np.arange(len(lowc)), sr=SR, hop_length=256)
        w = int(1.0 * SR / 256)
        rise = np.array([lowc[i:i + w].mean() - lowc[max(0, i - w):i].mean() if i > 0 else 0 for i in range(len(lowc))])
        ok = (tc > 1.0) & (tc < scan_end - BAR)
        tr = tc[ok][np.argmax(rise[ok])] if ok.any() else BAR
        drop = round(tr / BAR) * BAR
        drop = min(max(drop, BAR / 2), scan_end - BAR)
    a.drop_at = start + drop
NF = int(round(dur * FPS))
print(f'clip {start:.3f} -> {start + dur:.3f} ({dur:.3f}s, {NF} frames), drop at {drop:.3f}, verdict at {scan_end:.3f}')

# ---------- audio clip (for the final mux) ----------
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start:.3f}', '-t', f'{dur:.3f}', '-i', a.track,
                '-af', f'afade=t=in:d=0.03,afade=t=out:st={dur - 0.6:.3f}:d=0.6',
                '-ar', '48000', '-ac', '2', f'{OUT}/clip.wav'], check=True)

# ---------- quiet masters: bring the peak up to about -1 dB so every video plays at a similar level ----------
if True:
    from scipy.io import wavfile
    wsr, wav = wavfile.read(f'{OUT}/clip.wav'); pk = np.abs(wav.astype(np.float64)).max() / 32767
    if 0 < pk < 0.7:
        wavfile.write(f'{OUT}/clip.wav', wsr, np.clip(wav.astype(np.float64) * (0.89 / pk), -32767, 32767).astype(np.int16)); print(f'audio peak {20 * np.log10(pk):.1f} dB -> -1 dB')

# ---------- the judge's spoken line at the start ----------
voice_at = voice_dur = 0.0; voice_env = None
if a.voice_dur and not a.voice: voice_at, voice_dur = a.voice_at, a.voice_dur
if a.voice:
    from scipy.io import wavfile
    vsrc = a.voice if os.path.isabs(a.voice) else os.path.join(os.path.dirname(os.path.abspath(__file__)), a.voice)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vsrc, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                    '-ar', '48000', '-ac', '1', f'{OUT}/voice.wav'], check=True)
    wsr, wav = wavfile.read(f'{OUT}/clip.wav'); wav = wav.astype(np.float64)
    _, vo = wavfile.read(f'{OUT}/voice.wav'); vo = vo.astype(np.float64); vo = vo / max(np.abs(vo).max(), 1) * 32767 * a.voice_gain
    voice_at, voice_dur = a.voice_at, len(vo) / wsr
    tw = np.arange(len(wav)) / wsr
    duck = 1 - 0.45 * np.clip((tw - (voice_at - 0.25)) / 0.25, 0, 1) * np.clip((voice_at + voice_dur + 0.35 - tw) / 0.35, 0, 1)   # music down to 40% under the voice
    wav *= duck[:, None]; i0 = int(voice_at * wsr); seg = wav[i0:i0 + len(vo)]; seg += vo[:len(seg), None]
    wavfile.write(f'{OUT}/clip.wav', wsr, np.clip(wav, -32767, 32767).astype(np.int16))
    ve = np.array([np.sqrt(np.mean(vo[int(i * wsr / FPS):int((i + 1) * wsr / FPS)] ** 2)) if int(i * wsr / FPS) < len(vo) else 0.0 for i in range(int(np.ceil(voice_dur * FPS)) + 1)])
    voice_env = np.round(np.clip(ve / max(np.percentile(ve, 95), 1), 0, 1), 3).tolist()   # loudness of the voice per video frame: drives the talking motion
    print(f'voice {voice_dur:.2f}s at {voice_at:.2f}s')

# ---------- signature stamp sound, mixed in where the stamp lands ----------
if not a.no_stamp_sfx:
    from scipy.io import wavfile
    wsr, wav = wavfile.read(f'{OUT}/clip.wav'); wav = wav.astype(np.float64)
    from scipy.signal import butter, sosfilt
    n = int(0.6 * wsr); tt_ = np.arange(n) / wsr; rg = np.random.default_rng(3)
    lp = lambda x, hi: sosfilt(butter(2, hi, btype='low', fs=wsr, output='sos'), x)
    bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], btype='band', fs=wsr, output='sos'), x)
    dec = lambda d: np.exp(-tt_ / d)
    # "impact": sub boom + noise body + contact + short tail (the variant the owner picked)
    sfx = (np.sin(2 * np.pi * 52 * tt_) * dec(0.16) + lp(rg.standard_normal(n), 400) * dec(0.09) * 0.9
           + bp(rg.standard_normal(n), 800, 4000) * dec(0.02) * 0.35 + lp(rg.standard_normal(n), 1800) * dec(0.22) * 0.12)
    sfx = sfx / np.abs(sfx).max() * 32767 * 0.85
    at = int((scan_end + a.stamp_off) * wsr); seg = wav[at:at + n]; seg += sfx[:len(seg), None]
    wavfile.write(f'{OUT}/clip.wav', wsr, np.clip(wav, -32767, 32767).astype(np.int16))
    wavfile.write(f'{OUT}/stamp_sfx.wav', wsr, sfx.astype(np.int16))

# ---------- analysis on the clip (+ a little context for smoothing) ----------
pad = 1.0
y, _ = librosa.load(a.track, sr=SR, mono=True, offset=max(0, start - pad), duration=dur + 2 * pad)
off = min(pad, start)
HOP = 128
S = np.abs(librosa.stft(y, n_fft=2048, hop_length=HOP))
f = librosa.fft_frequencies(sr=SR, n_fft=2048)
tt = librosa.frames_to_time(np.arange(S.shape[1]), sr=SR, hop_length=HOP) - off  # clip time

def to_frames(v, how='mean'):
    out = np.zeros(NF)
    for i in range(NF):
        m = (tt >= i / FPS) & (tt < (i + 1) / FPS)
        out[i] = (v[m].max() if how == 'max' else v[m].mean()) if m.any() else 0
    return out

def norm(v, lo=5, hi=98):
    a_, b_ = np.percentile(v, lo), np.percentile(v, hi)
    return np.clip((v - a_) / (b_ - a_ + 1e-9), 0, 1)

low = S[(f >= 30) & (f < 120)].sum(0)
bass = norm(to_frames(np.log1p(30 * low / np.percentile(low, 99)), 'max'))
rms = librosa.feature.rms(S=S, frame_length=2048)[0]
loud = norm(gaussian_filter1d(to_frames(20 * np.log10(rms + 1e-6)), FPS * 0.12), 2, 99)

# waveform envelope of the clip for the progress bar
NB_WAVE = 90
edges = np.linspace(0, dur, NB_WAVE + 1)
wave = np.array([rms[(tt >= edges[i]) & (tt < edges[i + 1])].mean() for i in range(NB_WAVE)])
wave = (wave / wave.max()) ** 0.85

# --- visualizer signals (plain signal processing, AVEE-style: instant attack, timed release) ---
def release(x, seconds):
    k = np.exp(-1.0 / (FPS * seconds)); y = np.zeros_like(x); prev = 0.0
    for i, v in enumerate(x):
        prev = v if v > prev else prev * k + v * (1 - k); y[i] = prev
    return y
def frame_at(arr2d):  # value of the STFT column nearest to each video frame's centre
    idx = np.clip(np.searchsorted(tt, (np.arange(NF) + 0.5) / FPS), 0, arr2d.shape[-1] - 1)
    return arr2d[..., idx]
low_db = 20 * np.log10(frame_at(S[(f >= 30) & (f < 150)].sum(0)) + 1e-6)
lo_, hi_ = np.percentile(low_db, 25), np.percentile(low_db, 99.5); lo_ = max(lo_, hi_ - 24)      # what lies more than 24 dB under the kicks is melody leaking down, not bass
env_low = release(np.clip((low_db - lo_) / (hi_ - lo_), 0, 1) ** 1.3, 0.16)
# percussive hits in the mids (snare / clap / perc): positive spectral flux, max within each video frame
mid = (f >= 150) & (f < 6000)
logm = np.log1p(100 * S[mid] / np.percentile(S[mid], 99))
flux = to_frames(np.maximum(0, np.diff(logm, axis=1, prepend=logm[:, :1])).sum(0), 'max')
fl_lo, fl_hi = np.percentile(flux, 50), np.percentile(flux, 99.5)
env_perc = release(np.clip((flux - fl_lo) / (fl_hi - fl_lo), 0, 1) ** 1.2, 0.12)
muf = [float(x) for x in a.muffled.split(',')] if a.muffled else None
mdr = [float(x) for x in a.mid_drive.split(',')] if a.mid_drive else None
if muf or mdr:
    muf_ = muf; muf = muf or mdr
if muf:   # inside the muffled passage the mid hits are tiny next to the rest of the clip: measure them against the passage itself
    fr = np.arange(NF) / FPS; inm = (fr >= muf[0]) & (fr < muf[1])
    if inm.sum() > 10:
        lo_m, hi_m = np.percentile(flux[inm], 50), np.percentile(flux[inm], 99)
        pm = release(np.clip((flux - lo_m) / max(hi_m - lo_m, 1e-9), 0, 1) ** 1.2, 0.12)
        env_perc = np.where(inm, pm, env_perc)
mids_f = np.where(inm, 1.7, a.mids) if muf and inm.sum() > 10 else a.mids
env = np.clip(np.maximum(env_low, 0.85 * mids_f * env_perc) + 0.25 * mids_f * np.minimum(env_low, env_perc), 0, 1)   # bass / kick at full strength, mid hits scaled by --mids
if a.smooth > 0:   # rounder hits: a soft attack and a longer tail instead of a hard jump on each kick
    env = np.maximum(gaussian_filter1d(env, 0.9 * a.smooth), 0.86 * env)
    env = np.clip(np.maximum(env, 0.72 * release(env, 0.08 + 0.12 * a.smooth)), 0, 1)

NBANDS = 48
band_edges = np.geomspace(35, 11000, NBANDS + 1)
bi = np.searchsorted(f, band_edges)
spec_db = np.stack([20 * np.log10(S[bi[b]:max(bi[b] + 1, bi[b + 1])].mean(0) + 1e-6) for b in range(NBANDS)])
spec_db = frame_at(spec_db)
lo_b = np.percentile(spec_db, 20, axis=1, keepdims=True); hi_b = np.percentile(spec_db, 99, axis=1, keepdims=True)
spec = np.clip((spec_db - lo_b) / (hi_b - lo_b), 0, 1) ** 1.3
spec = np.stack([release(spec[b], 0.12) for b in range(NBANDS)]).T          # frames x bands

# kicks: positive flux in the low band
lf = np.maximum(0, np.diff(np.log1p(20 * low / np.percentile(low, 99)), prepend=0))
pk, props = find_peaks(lf, height=0.08, distance=int(0.15 * SR / HOP)); near = np.array([low[max(0, i - 4):i + 24].max() for i in pk]) > np.percentile(low, 99) * 0.10; pk, props = pk[near], {'peak_heights': props['peak_heights'][near]}      # a kick must really carry bass
kt, ks = tt[pk], props['peak_heights']
sel = (kt >= 0) & (kt < dur)
kt, ks = kt[sel], np.clip(ks[sel] / np.percentile(ks[sel], 90), 0, 1)
lv = np.array([low[max(0, i - 4):i + 24].max() for i in pk[sel]]) / np.percentile(low, 99); ks = ks * np.clip(lv / 0.45, 0, 1) ** 0.8      # a soft thump in a quiet passage counts as a soft one
kicks = [[round(float(t), 4), round(float(s), 3)] for t, s in zip(kt, ks)]

# ---------- palette from the cover ----------
im = Image.open(a.cover).convert('RGB')
px = np.asarray(im.resize((200, 200))).reshape(-1, 3).astype(float)
rng = np.random.default_rng(0)
k = 8
c = px[rng.choice(len(px), k, replace=False)]
for _ in range(40):
    d = ((px[:, None, :] - c[None]) ** 2).sum(-1); lab = d.argmin(1)
    c = np.array([px[lab == i].mean(0) if (lab == i).any() else c[i] for i in range(k)])
cnt = np.bincount(lab, minlength=k)
vivid = []
for i in np.argsort(-cnt):
    h, s, vv = colorsys.rgb_to_hsv(*(c[i] / 255))
    if s > 0.45 and vv > 0.35:
        vivid.append(h)
def warmth(h):  # hue distance from warm orange; smaller = warmer
    hd = h * 360
    return min(abs(hd - 40), 360 - abs(hd - 40))
hues = []
for h in vivid:
    if all(min(abs(h - g), 1 - abs(h - g)) > 0.08 for g in hues):
        hues.append(h)
if len(hues) < 2:
    hues = (hues + [(hues[0] + 0.5) % 1] if hues else [0.0, 0.55])[:2]
hot_h, cool_h = sorted(hues[:2], key=warmth)
def hsv(h, s, v):
    r, g, b = colorsys.hsv_to_rgb(h, s, v); return '#%02x%02x%02x' % (int(r * 255), int(g * 255), int(b * 255))
pal = {'bg': hsv(cool_h, 0.55, 0.035), 'deep': hsv(cool_h, 0.92, 0.48), 'cool': hsv(cool_h, 0.80, 0.95),
       'hot': hsv(hot_h, 0.74, 1.0), 'white': hsv(hot_h, 0.06, 1.0)}
if a.pal:
    pal = dict(zip(['deep', 'cool', 'hot', 'white'], a.pal.split(',')), bg=pal['bg'])
print('palette', pal)

# ---------- cover images ----------
w, h = im.size
side = min(w, h)
sq = im.crop(((w - side) // 2, (h - side) // 2, (w + side) // 2, (h + side) // 2)).resize((1000, 1000), Image.LANCZOS)
sq.save(f'{OUT}/cover_sq.jpg', quality=94)
tw = int(side * 9 / 16)
bg = im.crop(((w - tw) // 2, 0, (w + tw) // 2, h)).resize((180, 320), Image.LANCZOS).filter(ImageFilter.GaussianBlur(14))
hsvb = np.asarray(bg.convert('HSV')).astype(float)
hsvb[..., 1] = np.clip(hsvb[..., 1] * 1.25, 0, 255); hsvb[..., 2] = hsvb[..., 2] * 0.66
bg = Image.fromarray(hsvb.astype(np.uint8), 'HSV').convert('RGB')
bg.resize((1080, 1920), Image.BICUBIC).save(f'{OUT}/cover_bg.jpg', quality=92)

def grade_judge(img_, crop_, name_):   # clean cut-out: crop to the bust, grade it towards the cover's palette, add a rim light
    from PIL import ImageFilter as IF_, ImageChops
    src_j = img_ if os.path.isabs(img_) else os.path.join(os.path.dirname(os.path.abspath(__file__)), img_)
    j = Image.open(src_j).convert('RGBA'); jw_, jh_ = j.size
    x0, y0, x1, y1 = map(float, crop_.split(','))
    j = j.crop((int(x0 * jw_), int(y0 * jh_), int(x1 * jw_), int(y1 * jh_)))
    j = j.resize((560, int(560 * j.height / j.width)), Image.LANCZOS)
    rgb = np.asarray(j.convert('RGB')).astype(float) / 255; al = np.asarray(j.split()[3]).astype(float) / 255
    hexrgb = lambda hx: np.array([int(hx[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    cool_c, hot_c = hexrgb(pal['cool']), hexrgb(pal['hot'])
    rgb = (rgb - 0.5) * 1.12 + 0.5                                             # a little more contrast
    lum = rgb.mean(-1, keepdims=True)
    rgb = rgb * (1 - 0.30) + (lum * 0.55 + 0.45 * lum * cool_c * 2.0) * 0.30   # shadows and mids lean to the cover's cool colour
    edge = np.clip(al - np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(IF_.GaussianBlur(7))).astype(float) / 255, 0, 1)
    rgb = rgb + edge[..., None] * hot_c * 2.2                                   # neon rim light in the accent colour
    out_j = np.dstack([np.clip(rgb, 0, 1) * 255, al * 255]).astype(np.uint8)
    Image.fromarray(out_j, 'RGBA').save(f'{OUT}/{name_}')
if a.judge_img:
    grade_judge(a.judge_img, a.judge_crop or '0,0,1,0.6', 'judge.png')
    if a.judge_img2: grade_judge(a.judge_img2, '0,0,1,1', 'judge2.png')
elif a.judge_crop:   # feathered portrait: solid in the middle, fading out at the top and sides, running off the bottom
    x0, y0, x1, y1 = map(float, a.judge_crop.split(','))
    jw = 560; jc = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
    jc = jc.resize((jw, int(jw * jc.height / jc.width)), Image.LANCZOS).convert('RGBA')
    jh = jc.height; vv, uu = np.mgrid[0:jh, 0:jw]
    u = (uu / (jw - 1)) * 2 - 1; v = (vv / (jh - 1)) * 2 - 1
    d = np.where(v < 0.15, (np.abs(u) ** 3 + np.abs((v - 0.15) / 1.15) ** 3) ** (1 / 3), np.abs(u))
    al = np.clip((1.0 - d) / 0.30, 0, 1); al = al * al * (3 - 2 * al)
    arr = np.asarray(jc).copy(); arr[..., 3] = (al * 255).astype(np.uint8)
    Image.fromarray(arr, 'RGBA').save(f'{OUT}/judge.png')

bg_objs = [x for x in a.bg_objs.split(',') if x]
for i_, x_ in enumerate(bg_objs):
    Image.open(x_ if os.path.isabs(x_) else os.path.join(os.path.dirname(os.path.abspath(__file__)), x_)).convert('RGBA').save(f'{OUT}/bgobj{i_}.png')

if a.model:
    import shutil; shutil.copy(a.model if os.path.isabs(a.model) else os.path.join(os.path.dirname(os.path.abspath(__file__)), a.model), f'{OUT}/model.glb')

feat = {
    'fps': FPS, 'nframes': NF, 'dur': dur, 'drop': drop, 'scanEnd': scan_end, 'bar': BAR,
    'bpm': a.bpm, 'clipStart': start, 'title': a.title, 'genre': a.genre, 'label': a.label,
    'line': a.line, 'cta': a.cta, 'index': a.index, 'intensity': a.intensity, 'palette': pal,
    'bass': np.round(bass, 3).tolist(), 'loud': np.round(loud, 3).tolist(), 'kicks': kicks,
    'wave': np.round(wave, 3).tolist(), 'dropAt': a.drop_at,
    'story': ([[float(x.split(':')[0]), float(x.split(':')[1])] for x in a.story.split(',')] + [[scan_end, a.score if a.score is not None else float(a.story.split(',')[-1].split(':')[1])]]) if a.story else None,
    'judge': bool(a.judge_crop or a.judge_img), 'judgeCut': bool(a.judge_img), 'judge2': bool(a.judge_img and a.judge_img2), 'judgeLine': a.judge_line,
    'scene': a.scene, 'bgDim': a.bg_dim, 'bgFx': a.bg_fx, 'model3d': bool(a.model), 'modelFloat': a.model_float, 'modelDrive': a.model_drive, 'modelTint': a.model_tint, 'modelAt': [float(v) for v in a.model_at.split(',')] if a.model_at else None, 'obj3dAlpha': a.obj3d_alpha, 'fxAlpha': a.fx_alpha, 'obj3dSoft': a.obj3d_soft, 'bgObjAt': [[float(v) for v in e.split(',')] for e in a.bg_obj_at.split(';')] if a.bg_obj_at else None, 'muffled': (muf_ if (a.muffled or a.mid_drive) else None), 'watermark': a.watermark, 'voiceAt': voice_at, 'voiceDur': voice_dur, 'voiceEnv': voice_env, 'dots': a.dots, 'judgeAt': a.judge_at, 'judgeOpen': a.judge_open, 'kick': a.kick, 'wobble': [float(x) for x in a.wobble.split(',')], 'stars': a.stars, 'bgObjs': len(bg_objs),
    'hook': a.hook, 'tier': a.tier, 'stampOff': a.stamp_off,
    'fall': (a.fall == '1') or (a.fall == 'auto' and a.score is not None and float(a.score) < 6.5), 'mood': a.mood,
    'atmos': a.atmos, 'sway': a.sway, 'energy': a.energy, 'glitch': a.glitch,
    'react': dict(zip(['th', 'gain', 'pre'], map(float, a.react.split(',')))) if a.react else None,
    'score': a.score if a.score is not None else (float(a.story.split(',')[-1].split(':')[1]) if a.story else None),
    'env': np.round(env, 3).tolist(), 'envLow': np.round(env_low, 3).tolist(), 'envPerc': np.round(env_perc, 3).tolist(),
    'spec': np.round(spec, 2).tolist(), 'artist': a.artist, 'particles': a.particles, 'leafColors': a.leaf_colors.split(',') if a.leaf_colors else None,
}
with open(f'{OUT}/features.js', 'w') as fh:
    fh.write('window.FEATURES = ' + json.dumps(feat) + ';\n')
print('kicks', len(kicks))

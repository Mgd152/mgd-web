#!/usr/bin/env python3
"""One command per song: preset JSON -> audio analysis -> frames -> MP4s.

    python3 make_video.py songs/luz.json            # full video
    python3 make_video.py songs/luz.json --check    # 6 still frames + a contact sheet, to check the look first

Outputs go to out/<slug>/ (all 1080x1920, constant 60 fps, BT.709 colour):
    <slug>_tiktok.mp4          post this on TikTok: ~12 Mbps cap so TikTok re-compresses it as little as possible
    <slug>_tiktok_noaudio.mp4  same picture without sound, to pair with the song's official sound in TikTok
    <slug>_master.mp4          higher bitrate copy for YouTube Shorts / Reels / archive
    <slug>_preview.mp4         light copy to watch on a phone
"""
import argparse, glob, json, os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SKIP = {'slug', 'track', 'cover', 'notes', 'page', 'layers', 'accent', 'cam', 'mbps', 'x264'}   # layers / accent / cam: template3d.html only

p = argparse.ArgumentParser()
p.add_argument('preset')
p.add_argument('--check', action='store_true', help='render a few stills only')
p.add_argument('--workers', type=int, default=3)
p.add_argument('--scale', type=float, default=1, help='render larger and shrink to 1080p: cleaner edges and text')
p.add_argument('--tiktok-only', action='store_true', help='skip the master and preview files')
p.add_argument('--keep-frames', action='store_true')
p.add_argument('--encode-only', action='store_true', help='only re-encode the MP4s from frames kept by an earlier --keep-frames run')
a = p.parse_args()

cfg = json.load(open(a.preset, encoding='utf-8'))
if (cfg.get('cam') or {}).get('verdict') == 'static' and 'bars_out' not in cfg and cfg.get('bpm'): cfg['bars_out'] = round(2.6 * cfg['bpm'] / 240, 3)      # the score, blurred picture and underwater sound last about 2.6 s, then the video ends
slug = cfg['slug']
rel = lambda x: x if os.path.isabs(x) else os.path.join(HERE, x)
work = os.path.join(HERE, 'work', slug)
build, frames, out = os.path.join(work, 'build'), os.path.join(work, 'frames'), os.path.join(HERE, 'out', slug)
for d in (build, out):
    os.makedirs(d, exist_ok=True)

def run(cmd):
    print('$', ' '.join(cmd[:4]), '...', flush=True)
    subprocess.run(cmd, check=True)

# 1) analysis: every preset key becomes a flag of analyze_clip.py
cmd = [sys.executable, os.path.join(HERE, 'analyze_clip.py'), '--track', rel(cfg['track']), '--cover', rel(cfg['cover']), '--out', build]
for k, v in cfg.items():
    if k in SKIP or v is None:
        continue
    if isinstance(v, bool):
        if v:
            cmd.append('--' + k)
    else:
        cmd.append(f'--{k}={v}')   # '=' form, so values that start with '-' are not taken for flags
if not a.encode_only:
    run(cmd)

if cfg.get('layers'):   # layered cover (cut_layers.py) for template3d.html
    for f in glob.glob(os.path.join(rel(cfg['layers']), '[LB]_*')):
        shutil.copy(f, build)
    json.dump({'accent': cfg.get('accent'), 'cam': cfg.get('cam')}, open(os.path.join(build, 'v2.json'), 'w'))

src = open(os.path.join(build, 'features.js'), encoding='utf-8').read()
F = json.loads(src[src.index('{'):src.rindex('}') + 1])
nf, fps = F['nframes'], F['fps']
render = ['node', os.path.join(HERE, 'render.js')]
if cfg.get('page') == 'template3d.html' and a.scale == 1:   # frame-stepped capture, about three times faster
    render[1] = os.path.join(HERE, 'render_fast.js')
page = ['--page', cfg.get('page', 'template.html'), '--query', f'build=/work/{slug}/build']

# 2) stills only
if a.check:
    picks = sorted({int(nf * 0.08), int((F['drop'] + 0.3) * fps), int(nf * 0.45), int(nf * 0.68), int((F['scanEnd'] + 0.6) * fps), nf - 30})
    chk = os.path.join(out, 'check')
    shutil.rmtree(chk, ignore_errors=True)
    run(render + [chk, '--frames', ','.join(map(str, picks)), '--workers', '3', '--q', '95'] + page)
    from PIL import Image
    ims = [Image.open(f).resize((324, 576)) for f in sorted(glob.glob(os.path.join(chk, '*.jpg')))]
    sheet = Image.new('RGB', (324 * len(ims), 576))
    for i, im in enumerate(ims):
        sheet.paste(im, (i * 324, 0))
    sheet.save(os.path.join(out, 'check.jpg'), quality=88)
    print('check sheet:', os.path.join(out, 'check.jpg'))
    sys.exit(0)

# 3) every frame, then the four encodes
if not a.encode_only:
    shutil.rmtree(frames, ignore_errors=True)
    run(render + [frames, '--workers', str(a.workers), '--q', '95', '--scale', str(a.scale)] + page)
tiktok, tiktok_na, master, preview = (os.path.join(out, f'{slug}_{n}.mp4') for n in ('tiktok', 'tiktok_noaudio', 'master', 'preview'))
sound = os.path.join(build, 'clip.wav')
if (cfg.get('cam') or {}).get('verdict') == 'static':      # the music sinks under water when the score appears
    js = open(os.path.join(build, 'features.js')).read(); fj = json.loads(js[js.index('{'):js.rindex('}') + 1]); sound = os.path.join(build, 'clip_under.wav')
    run([sys.executable, os.path.join(HERE, 'underwater.py'), os.path.join(build, 'clip.wav'), sound, str(fj['scanEnd'] + fj.get('stampOff', 0.15))])
src_in = ['-framerate', str(fps), '-i', os.path.join(frames, '%05d.jpg'), '-i', sound]
# frames are full-range JPEG (BT.601): convert to limited-range BT.709 and tag it, so phones show the same colours
colour = ['-vf', ('noise=c0s=5:c0f=t,' if cfg.get('page') == 'template3d.html' else '') + 'scale=1080:1920:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
          '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
steady = ['-r', str(fps), '-fps_mode', 'cfr', '-g', str(fps), '-keyint_min', str(fps), '-sc_threshold', '0']   # constant 60 fps, a keyframe every second
h264 = ['-c:v', 'libx264', '-preset', cfg.get('x264', 'fast' if cfg.get('page') == 'template3d.html' else 'slow'), '-profile:v', 'high', '-level', '4.2']
run(['ffmpeg', '-v', 'error', '-y'] + src_in + colour + h264 + ['-crf', '16', '-maxrate', f"{cfg.get('mbps', 12)}M", '-bufsize', f"{2 * cfg.get('mbps', 12)}M"] + steady +
    ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', tiktok])
run(['ffmpeg', '-v', 'error', '-y', '-i', tiktok, '-an', '-c:v', 'copy', '-movflags', '+faststart', tiktok_na])
if a.tiktok_only:
    if not a.keep_frames: shutil.rmtree(frames, ignore_errors=True)
    print('done:', tiktok); sys.exit(0)
run(['ffmpeg', '-v', 'error', '-y'] + src_in + colour + h264 + ['-crf', '18', '-maxrate', '24M', '-bufsize', '48M'] + steady +
    ['-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', master])
run(['ffmpeg', '-v', 'error', '-y', '-i', master, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', preview])
if not (a.keep_frames or a.encode_only):
    shutil.rmtree(frames, ignore_errors=True)
print('done:', tiktok, tiktok_na, master, preview, sep='\n  ')

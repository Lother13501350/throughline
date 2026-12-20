"""tl clips [name ...] [--final]
The clips in film.json -> clips/prev (896 wide, quick) or clips/final (full size), one WebP per film frame it needs:
colour on top; below it at half size the cut-out mask (left) and the distance to its edge (right), so the film can
recolour, cut out, outline and transform real footage live.
  "dancer": { "file": "raw/123.mp4", "from": 1.0, "dur": 6.2, "matte": "person", "crop": [x, y, w, h], "every": 1, "engine": "portable", "mask": "work/track/cup" }
crop is in fractions of the picture. every: 2 keeps each second frame. size: preview width, 896 unless the clip is only seen small (448 for a tile). keep: 1 keeps only the biggest piece of the cut-out. mask: a folder of PNG masks (from tl track) instead of matte."""
import json, os, shutil, subprocess, sys, tempfile, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
from matte import mattes

GAP = 16   # pixels around each part: compression smears neighbours into each other, and a smeared mask is a faint line in the film. kit.js knows this number

def probe(f):
    s = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,avg_frame_rate:stream_side_data=rotation', '-of', 'json', f]))['streams'][0]
    a, b = s['avg_frame_rate'].split('/'); w, h = s['width'], s['height']
    if any(abs(int(d.get('rotation', 0))) % 180 == 90 for d in s.get('side_data_list', [])): w, h = h, w
    return w, h, float(a) / float(b or 1)

def crumbs(g, keep):  # specks beside the cut-out would each get an outline of their own: drop those under 1/200 of it, or all but the biggest few
    n, lab, st, _ = cv2.connectedComponentsWithStats((g > .3).astype(np.uint8), connectivity=8); A = st[1:, cv2.CC_STAT_AREA] if n > 1 else []
    if len(A) < 2: return g
    least = np.sort(A)[-min(keep, len(A))] if keep else A.max() / 200
    bad = np.isin(lab, 1 + np.flatnonzero(A < least)); return np.where(cv2.dilate(bad.astype(np.uint8), np.ones((9, 9), np.uint8)) * (cv2.dilate((~bad & (lab > 0)).astype(np.uint8), np.ones((5, 5), np.uint8)) == 0) > 0, 0, g)

def make(name, o, final):
    f = o['file']
    if not os.path.exists(f): sys.exit(f'{name}: {f} is not there')
    w0, h0, fps = probe(f); every = int(o.get('every', 1)); x, y, cw, ch = o.get('crop') or (0, 0, 1, 1); full = max(64, round(w0 * cw)); size = int(o.get("size", 896)); W = min(full, round(size * 1920 / 896) if final else size); W -= W % 4
    work = min(w0, round(W / cw * (1 if final else 1.43))); work -= work % 2; tmp = tempfile.mkdtemp(prefix='tl-'); out = f'clips/{"final" if final else "prev"}/{name}'
    try:
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(o.get('from', 0)), '-t', str(o['dur']), '-i', f, '-an', '-vf', f"select='not(mod(n,{every}))',scale={work}:-2:flags=lanczos", '-fps_mode', 'passthrough', '-q:v', '2', tmp + '/%04d.jpg'], check=True)
        how = ''; masks = o.get('mask')
        if masks: ms = sorted(m for m in os.listdir(masks) if m.endswith('.png'))
        elif o.get('matte'): how = mattes(tmp, tmp + '/m', o['matte'], o.get('engine'))
        shutil.rmtree(out, ignore_errors=True); os.makedirs(out); L = sorted(q for q in os.listdir(tmp) if q.endswith('.jpg')); prev = None; H = 0
        for j, q in enumerate(L):
            a = cv2.imread(f'{tmp}/{q}'); hh, ww = a.shape[:2]; box = np.s_[round(y * hh):round((y + ch) * hh), round(x * ww):round((x + cw) * ww)]; a = a[box]; H = round(W * a.shape[0] / a.shape[1] / 4) * 4; c = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
            if masks or how:
                m = cv2.imread(f'{masks}/{ms[min(j, len(ms) - 1)]}' if masks else f'{tmp}/m/{q[:-4]}.png', 0)
                if m.shape != (hh, ww): m = cv2.resize(m, (ww, hh), interpolation=cv2.INTER_LINEAR)
                m = m[box].astype(np.float32) / 255
                if prev is not None: m = np.where(abs(m - prev) < .25, .65 * m + .35 * prev, m)           # calms the edge where nothing really moved
                prev = m; g = crumbs(np.clip((m - .12) / .76, 0, 1), o.get('keep')); hard = (g > .5).astype(np.uint8)
                d = cv2.distanceTransform(hard, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - hard, cv2.DIST_L2, 5); d = cv2.GaussianBlur(d, (0, 0), 1.6) / m.shape[1]; e = np.clip(d / .05 + .5, 0, 1)
                # the old background shines through at the edge: take the colour there from further inside the cut-out
                core = cv2.resize((g > .92).astype(np.uint8), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32); s = 3 * W / 896; b = cv2.GaussianBlur(c.astype(np.float32) * core[..., None], (0, 0), s); bw = cv2.GaussianBlur(core, (0, 0), s)[..., None]
                gs = cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA)[..., None]; k = np.clip((1 - gs) * 4, 0, 1) * (bw > .02) * .85; c = np.clip(c * (1 - k) + b / np.maximum(bw, 1e-3) * k, 0, 255)
                low = np.hstack([cv2.copyMakeBorder(cv2.resize(v, (W // 2 - 2 * GAP, H // 2), interpolation=cv2.INTER_AREA), GAP, 0, GAP, GAP, cv2.BORDER_REPLICATE) for v in (g, e)]) * 255; c = np.vstack([cv2.copyMakeBorder(c, 0, GAP, 0, 0, cv2.BORDER_REPLICATE), np.repeat(low[..., None], 3, 2)]).astype(np.uint8)
            cv2.imwrite(f'{out}/{j:04d}.webp', c, [cv2.IMWRITE_WEBP_QUALITY, 90 if final else 80])
        if not L: sys.exit(f'{name}: no frames between {o.get("from", 0)} s and {o.get("from", 0) + o["dur"]} s')
        r = {'n': len(L), 'fps': round(fps / every, 4), 'w': W, 'h': H, 'm': bool(masks or how)}; json.dump(r, open(out + '.json', 'w'))
        size = sum(os.path.getsize(f'{out}/{q}') for q in os.listdir(out)) / 1e6; print(f'{name:12} {r["n"]} frames {W}x{H} at {r["fps"]:g} fps  {size:.1f} MB  {how or ("mask" if masks else "no cut-out")}', flush=True)
    finally: shutil.rmtree(tmp, ignore_errors=True)

if __name__ == '__main__':
    final = '--final' in sys.argv; C = json.load(open('film.json')).get('clips', {}); names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(C)
    for n in names:
        if n not in C: sys.exit(f'film.json has no clip called {n}')
    with ThreadPoolExecutor(2) as p: list(p.map(lambda n: make(n, C[n], final), names))

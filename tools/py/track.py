"""tl track <clip> <spec.json>   follow ONE object (a cup, a bag) through a clip of film.json, when tl clips cannot isolate it.
spec: { "frame": 40, "shape": [[x, y], ...], "loose": [[[x, y], ...]], "skin": true }
  frame  a frame where the object is whole and clear        shape  its outline there, in fractions of the picture
  loose  areas it may also cover, such as a handle           skin   true if a hand touches it, so fingers are left out
-> work/track/<clip>/%04d.png (masks for "mask" in film.json), <clip>.json (centre and size per frame), <clip>.jpg (look at it!)"""
import json, os, shutil, subprocess, sys, tempfile, cv2, numpy as np
name, spec = sys.argv[1], json.load(open(sys.argv[2])); o = json.load(open('film.json'))['clips'][name]; tmp = tempfile.mkdtemp(prefix='tl-'); out = f'work/track/{name}'; shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(o.get('from', 0)), '-t', str(o['dur']), '-i', o['file'], '-an', '-vf', f"select='not(mod(n,{o.get('every', 1)}))',scale=1280:-2:flags=lanczos", '-fps_mode', 'passthrough', '-q:v', '2', tmp + '/%04d.jpg'], check=True)
F = [cv2.imread(f'{tmp}/{f}') for f in sorted(os.listdir(tmp))]; shutil.rmtree(tmp); n = len(F); H, W = F[0].shape[:2]; k0 = spec['frame']; ker = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
if not 0 <= k0 < n: sys.exit(f'frame {k0} is outside the clip (0-{n - 1})')
poly = lambda p: np.int32([[x * W, y * H] for x, y in p]); flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
def cut(im, core, loose):  # core: almost surely the object. loose: as far as it may reach
    ys, xs = np.where(loose); b = np.s_[max(0, ys.min() - 50):ys.max() + 50, max(0, xs.min() - 50):xs.max() + 50]; a, co, lo = im[b], core[b], loose[b]; g = np.full(co.shape, cv2.GC_BGD, np.uint8); g[lo > 0] = cv2.GC_PR_BGD; g[co > 0] = cv2.GC_PR_FGD; sure = cv2.erode(co, ker(6)) > 0; g[sure] = cv2.GC_FGD
    if spec.get('skin'): y = cv2.cvtColor(cv2.GaussianBlur(a, (5, 5), 0), cv2.COLOR_BGR2YCrCb); s = (y[..., 1] > 138) & (y[..., 2] < 126); g[s & ~sure] = cv2.GC_BGD; g[s & sure] = cv2.GC_PR_BGD
    try: cv2.grabCut(a, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    except cv2.error: pass
    m = cv2.morphologyEx(((g == 1) | (g == 3)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))); r = np.zeros((H, W), np.uint8); r[b] = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))); return r
core = np.zeros((H, W), np.uint8); cv2.fillPoly(core, [poly(spec['shape'])], 1); loose = cv2.dilate(core, ker(8)); [cv2.fillPoly(loose, [poly(p)], 1) for p in spec.get('loose', [])]; R = {k0: cut(F[k0], core, loose)}
for step in (1, -1):
    i = k0 + step
    while 0 <= i < n:
        fl = flow.calc(cv2.cvtColor(F[i], 6), cv2.cvtColor(F[i - step], 6), None); co = (cv2.remap(R[i - step].astype(np.float32), xx + fl[..., 0], yy + fl[..., 1], cv2.INTER_LINEAR) > .5).astype(np.uint8)
        if co.sum() < 150: R[i] = np.zeros((H, W), np.uint8)
        else: r = cut(F[i], co, cv2.dilate(co, ker(7))); q = r.sum() / co.sum(); R[i] = r if .93 < q < 1.07 else co if not .8 < q < 1.2 else ((r + co) > 0).astype(np.uint8) if q < 1 else r & cv2.dilate(co, ker(2))
        i += step
T = []; sheet = []; box = lambda z: cv2.blur(z, (9, 9)); pick = set(np.linspace(0, n - 1, 12).astype(int))
for i in range(n):  # soften the edge along the real picture (guided filter)
    f = R[i].astype(np.float32); g = cv2.cvtColor(F[i], 6).astype(np.float32) / 255; a, b = box(g), box(f); u = (box(g * f) - a * b) / (box(g * g) - a * a + 4e-4); m = np.clip((box(u) * g + box(b - u * a) - .12) / .76, 0, 1) * cv2.dilate(R[i], ker(3)); cv2.imwrite(f'{out}/{i:04d}.png', (m * 255).astype(np.uint8))
    ys, xs = np.where(R[i] > 0); T.append([round(float(np.median(xs)) / W, 4), round(float(np.median(ys)) / H, 4), round(float(np.ptp(xs)) / W, 4), round(float(np.ptp(ys)) / H, 4)] if len(xs) > 150 else None)
    if i in pick: v = F[i] * (1 - .6 * m[..., None]) + np.float32([255, 0, 255]) * .6 * m[..., None]; v = cv2.resize(v.astype(np.uint8), (420, 420 * H // W), interpolation=cv2.INTER_AREA); cv2.putText(v, str(i), (5, 18), 0, .5, (255, 255, 255), 2); sheet.append(v)
while len(sheet) % 4: sheet.append(sheet[-1] * 0)
json.dump(T, open(out + '.json', 'w')); cv2.imwrite(out + '.jpg', np.vstack([np.hstack(sheet[i:i + 4]) for i in range(0, len(sheet), 4)]), [1, 85]); print(f'{n} frames, object lost in {sum(t is None for t in T)}; look at {out}.jpg, then set "mask": "{out}" on the clip')

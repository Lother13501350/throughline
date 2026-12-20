"""tl same <frames> <frames again>   two renders of the same frames must match. Frames are made by several browser pages in turn;
if one page draws something a little differently, the film flickers. Render every 7th frame again, then compare:
  tl render --out work/again --step 7        tl same work/seq work/again"""
import os, sys, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
A, B = sys.argv[1:3]
def f(n):
    d = np.abs(cv2.imread(f'{A}/{n}').astype(np.int16) - cv2.imread(f'{B}/{n}')).max(2); m = d > 24
    if not m.any(): return n, 0, int(d.max()), None
    y, x = np.where(m); return n, int(m.sum()), int(d.max()), (int(x.min()), int(y.min()), int(x.max()), int(y.max()))
L = [n for n in sorted(os.listdir(B)) if n.endswith('.jpg') and os.path.exists(f'{A}/{n}')]
if not L: sys.exit('no frames in common')
with ThreadPoolExecutor(6) as p: R = list(p.map(f, L))
bad = sorted((r for r in R if r[1]), key=lambda r: -r[1]); print(len(R), 'compared,', len(bad), 'with a visible difference'); [print(f'  {n}: {c} pixels, up to {m}, inside {b}') for n, c, m, b in bad[:25]]; sys.exit(1 if any(r[1] > 400 for r in R) else 0)

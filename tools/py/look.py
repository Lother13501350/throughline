"""tl look <out.jpg> <video> ...   one row per video, ten moments with their time, to choose the second to cut from"""
import sys, os, cv2, numpy as np
rows = []
for f in sys.argv[2:]:
    v = cv2.VideoCapture(f); n, fps, r = int(v.get(7)), v.get(5) or 30, []
    for k in range(10):
        i = int(n * (k + .5) / 10); v.set(1, i); ok, a = v.read(); p = np.zeros((141, 250, 3), np.uint8)
        if ok: s = min(250 / a.shape[1], 141 / a.shape[0]); a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); p[:a.shape[0], :a.shape[1]] = a[:141, :250]
        for w, c in ((3, (0, 0, 0)), (1, (255, 255, 255))): cv2.putText(p, f'{os.path.splitext(os.path.basename(f))[0] + " " if k == 0 else ""}{i / fps:.1f}', (3, 12), 0, .4, c, w)
        r.append(p)
    rows.append(np.hstack(r))
cv2.imwrite(sys.argv[1], np.vstack(rows), [1, 88]); print(sys.argv[1])

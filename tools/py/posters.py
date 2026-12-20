"""tl posters <out.jpg> <id/name.jpeg> ...   thumbnails of Pexels videos, numbered, on one sheet.
id/name.jpeg is the end of the poster address on a Pexels result page: images.pexels.com/videos/<id>/<name>.jpeg"""
import sys, cv2, numpy as np, web
from concurrent.futures import ThreadPoolExecutor
def get(s):
    try:
        return cv2.imdecode(np.frombuffer(web.get(f'https://images.pexels.com/videos/{s}?auto=compress&cs=tinysrgb&w=420', 40).read(), np.uint8), 1)
    except Exception as e: print(s, e); return None
ids = sys.argv[2:]; T = []
with ThreadPoolExecutor(8) as p:
    for s, a in zip(ids, p.map(get, ids)):
        t = np.full((190, 300, 3), 255, np.uint8)
        if a is not None: z = min(296 / a.shape[1], 168 / a.shape[0]); a = cv2.resize(a, None, fx=z, fy=z, interpolation=cv2.INTER_AREA); t[:a.shape[0], :a.shape[1]] = a
        cv2.putText(t, s.split('/')[0], (4, 184), 0, .5, (0, 0, 0), 1); T.append(t)
while len(T) % 6: T.append(np.full((190, 300, 3), 255, np.uint8))
cv2.imwrite(sys.argv[1], np.vstack([np.hstack(T[i:i + 6]) for i in range(0, len(T), 6)]), [1, 88]); print(sys.argv[1])

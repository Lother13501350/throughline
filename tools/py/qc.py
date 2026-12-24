"""tl qc <film.mp4>   checks the delivered file itself: format, every frame, jumps, stillness, black corners, sound level and sync -> work/qc/"""
import json, os, subprocess, sys, cv2, numpy as np, soundfile as sf
from scipy.signal import correlate
import tlsound as S
f = sys.argv[1]; F = json.load(open('film.json')); fps = F.get('fps', 60); o = 'work/qc'; os.makedirs(o, exist_ok=True); bad = []; k = 320 / max(F.get('w', 1920), F.get('h', 1080)); W, H = (round(v * k) for v in (F.get('w', 1920), F.get('h', 1080)))
for s in json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,duration,color_space,color_range,pix_fmt,sample_rate,channels', '-of', 'json', f]))['streams']: print(' ', {k: v for k, v in s.items() if v not in ('N/A', '0/0')})
e = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'null', '-'], capture_output=True, text=True).stderr.strip()
if e: bad.append('decode errors: ' + e[:200])
P = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE); prev = None; D, M, T = [], [], []; total = round(F['dur'] * fps); every = max(1, total // 60)
while len(b := P.stdout.read(W * H * 3)) == W * H * 3:
    a = np.frombuffer(b, np.uint8).reshape(H, W, 3); x = a.astype(np.int16); D.append(0 if prev is None else float(np.abs(x - prev).mean())); M.append(float(x.mean())); prev = x; n = len(D) - 1
    if n % every == 0 and len(T) < 60: t = a.copy(); [cv2.putText(t, f'{n / fps:.2f}', (4, 13), 0, .42, c, w) for c, w in (((0, 0, 0), 3), ((255, 255, 255), 1))]; T.append(t)
D, M = np.array(D), np.array(M); print(f'  {len(D)} frames, {len(D) / fps:.2f} s')
if len(D) != total: bad.append(f'{len(D)} frames, film.json asks for {total}')
cut = lambda i: any(abs(i / fps - c) < 1.5 / fps for c in F.get('cuts', []))
def jump(i):  # far bigger than everything around it; a clip at its own 24 fps changes every few frames and is not a jump
    n = np.sort(np.r_[D[max(1, i - 6):i], D[i + 1:i + 7]]); return D[i] > 12 and D[i] - n[-2] > 8 and D[i] > 3 * np.median(n)
print('  jumps:', ' '.join(f'{i / fps:.2f}{" (planned cut)" if cut(i) else ""}' for i in range(2, len(D) - 1) if jump(i)) or 'none')
fl = [f'{i / fps:.2f}' for i in range(1, len(D) - 1) if D[i] > 8 and D[i + 1] > 8 and abs(M[i] - M[i - 1]) > 10 and abs(M[i + 1] - M[i - 1]) < 2]; print('  one-frame flashes:', ' '.join(fl) or 'none')
st, s = [], None
for i in range(1, len(D) + 1):
    if i < len(D) and D[i] < .02: s = i - 1 if s is None else s
    elif s is not None:
        if i - 1 - s > .4 * fps: st.append(f'{s / fps:.2f}-{(i - 1) / fps:.2f}')
        s = None
print('  still over .4 s:', '  '.join(st) or 'none')
while len(T) % 6: T.append(np.zeros((H, W, 3), np.uint8))
cv2.imwrite(o + '/sheet.jpg', np.vstack([np.hstack(T[i:i + 6]) for i in range(0, len(T), 6)]), [1, 90])
for n, t in (('first', 0), ('last', (len(D) - 1) / fps)):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{max(0, t - .004):.4f}', '-i', f, '-frames:v', '1', f'{o}/{n}.png']); a = cv2.imread(f'{o}/{n}.png')
    if a is not None: q = max(int(z.max()) for z in (a[:80, :80], a[:80, -80:], a[-80:, :80], a[-80:, -80:])); print(f'  {n} frame, corners: {"pure black" if q == 0 else f"brightest value {q}"}')
if subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', f]).strip():
    L = S.loudness(f); print('  sound: %.1f LUFS, peak %.1f dBTP' % L[:2])
    if L[1] > -.5: bad.append(f'sound peaks at {L[1]} dBTP')
    src = next((q for q in (['audio/film_vo.wav'] if '_VO_' in os.path.basename(f) else []) + [F.get('sound') or '', 'audio/film.wav'] if q and os.path.exists(q)), None)
    if src and np.isfinite(L[0]):
        x, y = S.read(f).mean(1), sf.read(src)[0].mean(1); n = min(len(x), len(y)); k = int(np.argmax(np.abs(y[:n]))); a, b = max(0, k - 48000), min(n, k + 48000); c = correlate(x[a:b], y[a:b], 'same', 'fft'); ms = (int(np.argmax(c)) - (b - a) // 2) / 48; print(f'  sync with {src}: {ms:+.1f} ms')
        if abs(ms) > 8: bad.append(f'sound is {ms:+.1f} ms off')
print('  look at work/qc/sheet.jpg'); print('PROBLEMS:\n  ' + '\n  '.join(bad) if bad else 'File is sound. Nobody has listened to it: levels are measured, not heard.'); sys.exit(1 if bad else 0)

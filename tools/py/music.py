"""tl music <track> ...   tempo, first beat, steadiness, and a loudness curve per bar, to choose a track and plan the cut"""
import subprocess, sys, numpy as np
from scipy.signal import stft
SR = 22050; BARS = '▁▂▃▄▅▆▇█'
for f in sys.argv[1:]:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    if len(x) < SR * 8: print(f, 'too short or unreadable'); continue
    hop = 128; fr, _, Z = stft(x, SR, nperseg=1024, noverlap=1024 - hop); P = np.abs(Z); o = np.maximum(0, np.diff(np.log1p(100 * P), axis=1)).sum(0); o = np.maximum(0, o - np.convolve(o, np.ones(87) / 87, 'same')); hz = SR / hop; n = np.arange(len(o))
    score = lambda b: abs((o * np.exp(-2j * np.pi * n * b / 60 / hz)).sum()) / o.sum(); C = sorted(((score(b), b) for b in np.arange(70, 180, .1)), reverse=True); top = []
    for s, b in C:
        if all(abs(b - q) > 2 for _, q in top): top.append((s, b))
        if len(top) == 3: break
    s, bpm = max((score(b), b) for b in np.arange(top[0][1] - .3, top[0][1] + .3, .005)); T = 60 / bpm * hz
    beat = max(np.arange(0, T, .5), key=lambda p: o[np.round(np.arange(p, len(o) - 2, T)).astype(int)].mean()); e = P[(fr < 120)].sum(0); off = beat + T * max(range(4), key=lambda k: e[np.round(np.arange(beat + k * T, len(e) - 3, 4 * T)).astype(int)].mean())
    bar = 4 * T; m = int((len(o) - off) / bar); lv = lambda q: np.array([q[int(off + k * bar):int(off + (k + 1) * bar)].mean() for k in range(m)]); draw = lambda v: ''.join(BARS[min(7, int(7.99 * z))] for z in v / max(v.max(), 1e-9))
    print(f'{f}\n  {len(x) / SR:.1f} s, {bpm:.2f} bpm (how sure {s:.2f}; also {", ".join(f"{b:.1f}" for _, b in top[1:])}), first beat {beat / hz:.3f} s, first bar {off / hz:.3f} s, one bar {240 / bpm:.3f} s'); print('  per bar  all ', draw(lv(P.sum(0)))); print('           bass', draw(lv(e))); print('           high', draw(lv(P[fr > 5000].sum(0))))

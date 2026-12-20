"""tl vo-mix   places the phrases of docs/vo_cuts.json on the film and mixes them over audio/music.wav and audio/fx.wav.
vo_cuts.json: { "file": "audio/in/voice.wav", "cuts": [[from, to, film time, "words"], ...] }
-> audio/vo.wav, audio/film_vo.wav, docs/vo.json (captions for the preview)"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
import tlsound as S
SR, rms, db = S.SR, S.rms, S.db; J = json.load(open('docs/vo_cuts.json')); C = sorted(J['cuts'], key=lambda c: c[2]); N = int(json.load(open('film.json'))['dur'] * SR); x = S.read(J['file']).mean(1); T = len(x) / SR; bad = 0
for (a, b, t, w), q in zip(C, C[1:] + [[0, 0, N / SR, 'the end of the film']]):
    if t + b - a > q[2] + .001: print(f'OVERLAP {t + b - a - q[2]:.2f} s: "{w}" runs into "{q[3]}"'); bad = 1
if bad: sys.exit(1)
x = S.even(x, 75); x = x - .14 * S.band(x, 220, 420) + .2 * S.band(x, 2600, 5000) + .15 * S.even(x, 8500)     # less box, a little presence and air
by = sorted(C); V = np.zeros(N); on = np.zeros(N)
for k, (a, b, t, w) in enumerate(C):
    i = by.index(C[k]); room = (C[k + 1][2] if k + 1 < len(C) else N / SR) - t - (b - a); a2 = max(a - .02, by[i - 1][1] if i else 0, a - t); b2 = min(b + min(.09, room + .02), by[i + 1][0] if i + 1 < len(by) else T, T); y = x[int(a2 * SR):int(b2 * SR)].copy(); e = np.abs(y); y *= 1 if w.startswith('(') and w.endswith(')') else min((.11 / rms(y[e > e.max() * .15])) ** .75, 2.5)
    n0, n1 = int(.01 * SR), int(.045 * SR); y[:n0] *= np.linspace(0, 1, n0); y[-n1:] *= np.linspace(1, 0, n1) ** 1.5; p = int(round((t - (a - a2)) * SR)); m = min(len(y), N - p); V[p:p + m] += y[:m]; on[p:p + m] = 1
h = 48; lv = np.sqrt((V[:N // h * h].reshape(-1, h) ** 2).mean(1)); g = np.ones(len(lv)); v = 0                                # 3:1 compressor, 4 ms / 90 ms
for i, q in enumerate(lv): v = q + (v - q) * (.78 if q > v else .989); g[i] = 1 if v < .07 else (v / .07) ** (-2 / 3)
V *= np.interp(np.arange(N), np.arange(len(g)) * h, g); fit = lambda f: np.pad(sf.read(f)[0], ((0, max(0, N - sf.info(f).frames)), (0, 0)))[:N]; M, X = fit('audio/music.wav'), fit('audio/fx.wav')
# one smooth "someone is talking" curve that bridges gaps under .6 s, so the music does not pump between words
w = int(.6 * SR) | 1; d = uniform_filter1d(uniform_filter1d(minimum_filter1d(maximum_filter1d(on, w), w), int(.16 * SR) | 1), int(.22 * SR) | 1); K = lambda v: db(v * d)[:, None]; bed = lambda z, all, mid: z * K(all) + S.band(z, 450, 4200) * (K(all + mid) - K(all)); B = bed(M, -3.5, -4.5) + bed(X, -2, -3)
ir = np.random.default_rng(5).standard_normal((int(.35 * SR), 2)) * np.exp(-S.t(.35) * 16)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); Vs = V[:, None] * np.ones(2) + .06 * np.stack([fftconvolve(V, ir[:, c])[:N] for c in (0, 1)], 1); sp = on > 0; heard = lambda z: rms(S.band(z, 300, 5000)); bb, vv = S.band(B, 300, 5000), S.band(Vs, 300, 5000); Vs *= db(10) * max(rms(bb[sp]), 2e-3) / rms(vv[sp])
up, dn = np.zeros(N), np.zeros(N); vv = S.band(Vs, 300, 5000)                                                             # words that land on a hit: voice up a little, bed down a little
for a, b, t, s in C:
    i, j = int(t * SR), int((t + b - a) * SR); need = max(0, 8 - 20 * np.log10(rms(vv[i:j]) / rms(bb[i:j])))
    if need: u = min(need * .55, 3); e = min(need - u, 4); k = int(.05 * SR); q = np.s_[max(0, i - k):j + k]; up[q] = np.maximum(up[q], u); dn[q] = np.maximum(dn[q], e)
sm = lambda q: uniform_filter1d(q, int(.07 * SR) | 1)[:, None]; Vs *= db(sm(up)); B *= db(-sm(dn)); mix = B + Vs; G = S.master(mix); sf.write('audio/film_vo.wav', mix * G, SR, 'PCM_24'); sf.write('audio/vo.wav', Vs * G, SR, 'PCM_24')
vv, bb = S.band(Vs, 300, 5000), S.band(B, 300, 5000); R = sorted((round(float(20 * np.log10(rms(vv[int(t * SR):int((t + b - a) * SR)]) / rms(bb[int(t * SR):int((t + b - a) * SR)]))), 1), t, s) for a, b, t, s in C); json.dump([[t, round(t + b - a, 2), s] for a, b, t, s in C], open('docs/vo.json', 'w'), ensure_ascii=False, indent=0)
print('audio/film_vo.wav  %.1f LUFS, peak %.1f dBTP, range %.1f' % S.loudness('audio/film_vo.wav')); print(f'voice over music: middle {np.median([r[0] for r in R]):.1f} dB; hardest to hear:', *R[:5])

"""Sound kit for audio/sound.py. Music is cut from a licensed track; every effect is made here from noise and sine waves.
    import tlsound as S
    m = S.open_film()                       # length, bpm and sound path come from film.json
    m.music('audio/in/track.mp3', src=32, dur=16, at=0)      # 16 s of the track, from its second 32, placed at 0
    m.add(2.0, S.hit(70), .6, pan=-.3)      # an effect ON the frame where the picture lands
    m.finish()                              # audio/music.wav, fx.wav, film.wav: -14 LUFS, peaks under -1 dBTP
Choose effects that belong to the film's own world (what would this object sound like?), not a whoosh on every cut."""
import json, subprocess, sys, tempfile, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 48000; _r = np.random.default_rng(7)
t = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: _r.standard_normal(int(d * SR))
db = lambda v: 10 ** (v / 20)
def flt(x, f, kind='low', order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
def even(x, f, kind='high', order=2): return sosfiltfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)  # a filter that keeps the timing of every frequency
def band(x, a, b): return sosfiltfilt(butter(1, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
def rms(x): return float(np.sqrt((x ** 2).mean() + 1e-12))
def sweep(f0, f1, d): return np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, int(d * SR))) / SR)
def env(d, attack=.005, decay=12): u = t(d); return np.minimum(1, u / max(attack, 1e-4)) * np.exp(-u * decay)
# building blocks: change the numbers until it sounds like the thing on screen
def hit(f=70, d=.35, body=15, click=.5): u = t(d); return np.sin(2 * np.pi * (f * u + 1.9 * (1 - np.exp(-u * 32)))) * np.exp(-u * body) + click * flt(noise(d), 1500) * np.exp(-u * 60)
def tick(f=3000, d=.035, dry=.5): u = t(d); return np.sin(2 * np.pi * f * u) * np.exp(-u * 150) * (1 - dry) + flt(noise(d), 2500, 'high') * np.exp(-u * 260) * dry
def drop(f=420, up=1.2, d=.09): return np.sin(2 * np.pi * np.cumsum(f * (1 + up * t(d) / d)) / SR) * np.exp(-t(d) * 45)
def air(d=.5, lo=300, hi=2400, peak=.5): u = t(d) / d; p = np.log(.5) / np.log(peak); e = np.sin(np.pi * u ** p) ** 1.5; n = noise(d); return (flt(n, lo * 1.6) * (1 - u) + flt(n, [lo, min(hi * 1.8, 20000)], 'band') * u) * e
def rub(d=.28, lo=500, hi=4200, rise=.35): u = t(d) / d; return flt(noise(d), [lo, hi], 'band') * np.where(u < rise, u / rise, (1 - u) / (1 - rise)) ** 1.6
def string(f=196, d=.7, bend=.05): u = t(d); p = np.cumsum(f * (1 + bend * np.exp(-u * 9))) / SR * 2 * np.pi; return (np.sin(p) + .5 * np.sin(2 * p) + .25 * np.sin(3 * p)) * np.exp(-u * 6.5)
def bell(f=880, d=1.2, parts=((1, 1, 4), (2.76, .5, 7), (5.4, .25, 11))): u = t(d); return sum(a * np.sin(2 * np.pi * f * m * u) * np.exp(-u * k) for m, a, k in parts)
def grain(d=1., rate=40, f=(700, 2600), q=.3): u = t(d); g = (np.cumsum(np.full(len(u), rate)) / SR) % 1 < q; return flt(noise(d), list(f), 'band') * g * np.minimum(1, np.minimum(u, d - u) / .03)
def read(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True)
    if r.returncode: sys.exit(r.stderr.decode()[-300:])
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(float)
def loudness(f):  # (LUFS, true peak, range)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'loudnorm=I=-14:TP=-1:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(r[r.rindex('{'):r.rindex('}') + 1]); return float(j['input_i']), float(j['input_tp']), float(j['input_lra'])
def limit(x, ceil=.84):  # gain curve of a look-ahead limiter on 4x peaks
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:len(x) * 4].reshape(-1, 4).max(1); g = np.minimum(1, ceil / np.maximum(up, 1e-9)); w = int(.006 * SR) | 1; return uniform_filter1d(minimum_filter1d(g, w * 2 + 1), w)
def master(x, lufs=-14.):  # -> gain per sample that brings x to the target loudness, peaks held
    f = tempfile.mktemp(suffix='.wav'); g = 1.
    try:
        for _ in range(8):
            sf.write(f, x * g * limit(x * g)[:, None], SR, 'FLOAT'); L = loudness(f)[0]
            if not np.isfinite(L): return np.ones((len(x), 1))
            g *= db(lufs - L)
            if abs(L - lufs) < .05: break
    finally:
        if os.path.exists(f): os.remove(f)
    return g * limit(x * g)[:, None]
class Film:
    def __init__(s, dur, out='audio/film.wav'): s.N = int(dur * SR); s.M = np.zeros((s.N, 2)); s.X = np.zeros((s.N, 2)); s.out = out; s._src = {}
    def music(s, f, src, dur, at, gain=1., fade_in=.004, fade_out=.004, low=None):  # low: muffled, as if from another room (Hz)
        if f not in s._src: s._src[f] = read(f)
        x = s._src[f]
        y = x[int(round(src * SR)):int(round((src + dur) * SR))].copy(); n = len(y)
        if n < dur * SR - 2: print(f'music: only {n / SR:.2f} s of the {dur} s asked for exist after {src} s')
        if low: y = flt(y, low)
        e = np.ones(n); i, o = max(1, int(fade_in * SR)), max(1, int(fade_out * SR)); e[:i] = np.linspace(0, 1, i); e[-o:] *= np.linspace(1, 0, o); k = int(round(at * SR)); m = min(n, s.N - k); s.M[k:k + m] += (y * e[:, None] * gain)[:m]
    def add(s, at, y, gain=1., pan=0.):
        k = int(round(at * SR)); y = np.asarray(y); a = max(0, -k); k = max(0, k); m = min(len(y) - a, s.N - k)
        if m > 0: s.X[k:k + m] += y[a:a + m, None] * gain * np.sqrt([1 - pan, 1 + pan])
    def finish(s, music=.8, fx=.6, lufs=-14.):
        M, X = s.M * music, s.X * fx; mix = sosfiltfilt(butter(2, 28, 'high', fs=SR, output='sos'), M + X, axis=0); sf.write('audio/music.wav', M, SR, 'PCM_24'); sf.write('audio/fx.wav', X, SR, 'PCM_24')
        if rms(mix) < 1e-5: print('the film is silent'); sf.write(s.out, mix, SR, 'PCM_24'); return
        sf.write(s.out, mix * master(mix, lufs), SR, 'PCM_24'); print('%s  %.1f LUFS, peak %.1f dBTP, range %.1f' % (s.out, *loudness(s.out)))
        for a in range(0, int(s.N / SR), 8): b = np.s_[a * SR:(a + 8) * SR]; print(f'  {a:3d}-{min(a + 8, s.N / SR):g} s  music {20 * np.log10(rms(M[b])):6.1f} dB   effects {20 * np.log10(rms(X[b])):6.1f} dB')
def open_film(): f = json.load(open('film.json')); return Film(f['dur'], f.get('sound') or 'audio/film.wav')

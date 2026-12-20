"""tl vo-find <recording>   cuts a voice recording into phrases at its silences -> docs/vo_takes.json and a table.
With whisper-cli (whisper.cpp) installed it also writes the words; WHISPER_MODEL points to the model file."""
import glob, json, os, re, shutil, subprocess, sys, tempfile, numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, minimum_filter1d
import tlsound as S
x = S.read(sys.argv[1]).mean(1); h = 240; e = np.sqrt((S.flt(x, 80, 'high')[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); L = 20 * np.log10(e + 1e-7); floor = np.percentile(L, 10); top = np.percentile(L, 95); on = L > min(max(floor + 9, top - 34), top - 18)
gap = int(float(os.environ.get('GAP', .16)) * S.SR / h) | 1; on = minimum_filter1d(maximum_filter1d(on.astype(np.uint8), gap), gap).astype(int); d = np.diff(np.r_[0, on, 0]); T = [[round(a * h / S.SR, 2), round(b * h / S.SR, 2), ''] for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0]) if (b - a) * h / S.SR > .06]
m = os.environ.get('WHISPER_MODEL') or next(iter(sorted(glob.glob(os.path.expanduser('~/.cache/whisper-cpp/ggml-*.bin')), key=os.path.getsize, reverse=True)), None)
if shutil.which('whisper-cli') and m:
    with tempfile.TemporaryDirectory() as q:
        sf.write(q + '/a.wav', S.resample_poly(x, 1, 3), 16000); subprocess.run(['whisper-cli', '-m', m, '-f', q + '/a.wav', '-l', os.environ.get('LANGUAGE_CODE', 'en'), '-ml', '1', '-sow', '-oj', '-of', q + '/a', '-np'], capture_output=True)
        for w in json.load(open(q + '/a.json'))['transcription'] if os.path.exists(q + '/a.json') else []:
            a, b = w['offsets']['from'] / 1000, w['offsets']['to'] / 1000; s = w['text'].strip()
            if s and T and not re.fullmatch(r'[\[(].*', s): k = min(range(len(T)), key=lambda i: max(T[i][0] - (a + b) / 2, (a + b) / 2 - T[i][1], 0)); T[k][2] = (T[k][2] + ' ' + s).strip()
json.dump(T, open('docs/vo_takes.json', 'w'), ensure_ascii=False, indent=0)
for a, b, s in T: i = np.s_[int(a * S.SR):int(b * S.SR)]; print(f'{a:7.2f} {b:7.2f}  {b - a:5.2f} s  {20 * np.log10(S.rms(x[i])):6.1f} dB  {s}')
print(len(T), 'phrases. Word times are a guess: check the words against the script before writing docs/vo_cuts.json')

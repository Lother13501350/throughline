"""Cut-out masks for a folder of JPG frames. kind: person | object.
macOS uses Apple Vision (built in). Everywhere else, or with THROUGHLINE_MATTE=portable, two open models run on the CPU:
Robust Video Matting for people (it remembers the frame before, so edges stay calm) and IS-Net for objects.
They are downloaded once, on first use, into ~/.throughline/models."""
import os, subprocess, sys, cv2, numpy as np, web
HOME = os.environ.get('THROUGHLINE_HOME') or os.path.expanduser('~/.throughline'); HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = {'person': ('rvm_mobilenetv3_fp32.onnx', 'https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx'),
          'object': ('isnet-general-use.onnx', 'https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx')}

def vision(engine):
    if sys.platform != 'darwin' or (engine or os.environ.get('THROUGHLINE_MATTE')) == 'portable': return None
    exe, src = f'{HOME}/bin/matte', f'{HERE}/matte.swift'
    if os.path.exists(exe) and os.path.getmtime(exe) > os.path.getmtime(src): return exe
    os.makedirs(f'{HOME}/bin', exist_ok=True)
    try: r = subprocess.run(['xcrun', 'swiftc', '-O', src, '-o', exe], capture_output=True, text=True)
    except OSError: return None
    if r.returncode: print('macOS Vision is not usable here, using the portable models:', r.stderr.strip()[-200:]); return None
    return exe

def model(kind):
    name, url = MODELS[kind]; f = f'{HOME}/models/{name}'
    if not os.path.exists(f):
        print('downloading', url, flush=True); web.save(url, f)
    return f

def portable(src, out, kind):
    try: import onnxruntime as ort
    except ImportError: sys.exit('cut-outs need one more package: run  tl setup --portable-matte')
    ort.set_default_logger_severity(3); s = ort.InferenceSession(model(kind), providers=['CPUExecutionProvider']); os.makedirs(out, exist_ok=True); rec = [np.zeros((1, 1, 1, 1), np.float32)] * 4
    for f in sorted(x for x in os.listdir(src) if x.endswith('.jpg')):
        im = cv2.cvtColor(cv2.imread(f'{src}/{f}'), cv2.COLOR_BGR2RGB); h, w = im.shape[:2]
        if kind == 'person':
            x = (im.astype(np.float32) / 255).transpose(2, 0, 1)[None]; _, a, *rec = s.run(None, {'src': x, **{f'r{i+1}i': r for i, r in enumerate(rec)}, 'downsample_ratio': np.float32([min(1, 512 / max(h, w))])}); a = a[0, 0]
        else:
            x = cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_LINEAR).astype(np.float32) / max(1, im.max()) - .5; a = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]; a = cv2.resize((a - a.min()) / max(1e-6, a.max() - a.min()), (w, h), interpolation=cv2.INTER_LINEAR)
        cv2.imwrite(f'{out}/{f[:-4]}.png', (np.clip(a, 0, 1) * 255).astype(np.uint8))

def mattes(src, out, kind, engine=None):
    if kind not in MODELS: sys.exit(f'matte must be "person", "object" or left out, not "{kind}"')
    exe = vision(engine)
    if exe: subprocess.run([exe, src, out, kind], check=True)
    else: portable(src, out, kind)
    return 'Vision' if exe else 'portable'

if __name__ == '__main__': print(mattes(*sys.argv[1:4]))

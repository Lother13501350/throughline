"""Downloads that work with every Python: python.org builds on macOS come without certificates, so certifi brings them."""
import os, shutil, ssl, urllib.request, certifi
def get(url, timeout=60): return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=timeout, context=ssl.create_default_context(cafile=certifi.where()))
def save(url, f):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with get(url) as r, open(f + '.part', 'wb') as o: shutil.copyfileobj(r, o); n = r.headers.get('Content-Length')
    if n and os.path.getsize(f + '.part') != int(n): raise OSError(f'{url}: the download stopped early, run it again')
    os.replace(f + '.part', f)

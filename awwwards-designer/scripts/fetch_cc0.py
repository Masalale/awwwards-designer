"""Download CC0 assets from Poly Haven (no key). Models as glTF 2k, textures 2k, skies 4k HDR.

    python3 -I fetch_cc0.py <outdir> model:<id> tex:<id> hdri:<id> ...
"""
import json, sys, os, urllib.request
UA = {'User-Agent': 'asset-fetch-script/1.0'}
def get(url): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
def save(url, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not os.path.exists(path): open(path, 'wb').write(get(url))
out = os.path.abspath(sys.argv[1])
for spec in sys.argv[2:]:
    kind, i = spec.split(':'); files = json.loads(get(f'https://api.polyhaven.com/files/{i}'))
    d = os.path.join(out, i)
    if kind == 'model':
        g = files['gltf']['2k']['gltf']; save(g['url'], f'{d}/{i}.gltf')
        for rel, f in g['include'].items():
            p = os.path.normpath(os.path.join(d, rel)); assert p.startswith(d + os.sep); save(f['url'], p)
    elif kind == 'hdri': save(files['hdri']['4k']['hdr']['url'], f'{d}/{i}.hdr')
    else:
        for k in ('Diffuse', 'nor_gl', 'Rough'):
            if k in files: save(files[k]['2k']['jpg']['url'], f'{d}/{k}.jpg')
    print('ok', spec)

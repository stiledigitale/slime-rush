#!/usr/bin/env python3
"""Costruisce le tre versioni di Jelly Slime Rush dallo stesso gioco (cartella src/).

    python3 build.py            -> tutte le versioni
    python3 build.py web        -> solo il sito
    python3 build.py gamepix    -> solo lo zip per GamePix
    python3 build.py android    -> solo la pagina per l'app Android (dist/android/index.html)

Il gioco è uno solo: le differenze tra le versioni stanno solo in portali/<versione>.js
"""
import json, base64, os, sys, zipfile, glob
ROOT = os.path.dirname(os.path.abspath(__file__))
def P(*a): return os.path.join(ROOT, *a)
def rd(*a): return open(P(*a), encoding='utf-8').read()
def b64(*a): return base64.b64encode(open(P(*a), 'rb').read()).decode()

VERSION = rd('VERSION').strip()
fonts = "<style>" + f"@font-face{{font-family:'Lilita One';font-weight:400;font-display:block;src:url(data:font/woff2;base64,{b64('vendor','lilita-one-latin-400-normal.woff2')}) format('woff2')}}"
for w in (700, 800, 900):
    fonts += f"@font-face{{font-family:'Nunito';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64('vendor',f'nunito-latin-{w}-normal.woff2')}) format('woff2')}}"
fonts += "</style>"
head = rd('src', 'head.html').replace('<!--FONTS-->', fonts)
sb = rd('vendor', 'supabase.js').replace('</script', '<\\/script')
head = head.replace('<script id="core">', '<script>' + sb + '</script>\n<script id="core">', 1)
GEN = json.load(open(P('src', 'tracks_gen.json')))
NTR = 2 + len(GEN['tracks'])
def tpaths(ti):
    out = {}
    for k in 'AMC':
        L = [json.load(open(P('src', 'paths', f'path_{ti}_{k}{s}.json'))) for s in (1, 2, 3) if os.path.exists(P('src', 'paths', f'path_{ti}_{k}{s}.json'))]
        if not L and os.environ.get('SR_FAKE_PATHS'): L = [json.load(open(P('src', 'paths', f'path_0_{k}{s}.json'))) for s in (1, 2, 3)]
        if not L: raise SystemExit(f'mancano i percorsi dei bot per lo schema {ti} stile {k}: node src/solve.js {ti} 1 3 250 0 A ...')
        out[k] = L
    return out
paths = [tpaths(ti) for ti in range(NTR)]
core = 'var SR_GEN=' + json.dumps(GEN, separators=(',', ':')) + ';\n' + rd('src', 'core.js').replace("if(typeof module!=='undefined')module.exports={Core,TRACKS};\n", "")
ui = rd('src', 'ui.js')

TARGETS = {
    'web': {'portal': 'web.js', 'head': ''},
    'gamepix': {'portal': 'gamepix.js',
                'head': '<script>window.GamePixConfig={lifecycle:"manual"};</script>\n<script src="https://integration.gamepix.com/sdk/v3/gamepix.sdk.js"></script>'},
    'android': {'portal': 'android.js', 'head': ''},
}

def page(t):
    cfg = TARGETS[t]
    pre = f'<script>window.SR_VERSION="{VERSION}";window.SR_TARGET="{t}";'
    if t == 'android':
        ac = json.load(open(P('android-config.json')))
        pre += 'window.SR_ANDROID=' + json.dumps({'admob': ac['admob'], 'playGames': ac['playGames'], 'storeURL': ac['storeURL']}) + ';'
    pre += '</script>\n' + cfg['head']
    u = ui.replace('/*PORTAL*/', rd('portali', cfg['portal']), 1)
    body = core + "var BOT_PATHS=" + json.dumps(paths, separators=(',', ':')) + ";\n</script>\n<script>\n" + u + "</script>\n</body>\n</html>\n"
    return head.replace('<!--PORTAL_SDK-->', pre) + body

want = sys.argv[1:] or list(TARGETS)
for t in want:
    d = P('dist', t); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(t))
    print(t, os.path.getsize(os.path.join(d, 'index.html')) // 1024, 'KB')
if 'web' in want:   # il sito (Cloudflare) usa index.html nella radice del repository
    open(P('index.html'), 'w', encoding='utf-8').write(page('web'))
if 'gamepix' in want:
    open(P('dist', 'gamepix', 'FONTS-LICENSE.txt'), 'w').write(rd('vendor', 'FONTS-LICENSE.txt'))
    z = P('dist', f'jelly-slime-rush-gamepix-{VERSION}.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        zf.write(P('dist', 'gamepix', 'index.html'), 'index.html'); zf.write(P('dist', 'gamepix', 'FONTS-LICENSE.txt'), 'FONTS-LICENSE.txt')
    print('zip', os.path.basename(z), os.path.getsize(z) // 1024, 'KB')
print('versione', VERSION)

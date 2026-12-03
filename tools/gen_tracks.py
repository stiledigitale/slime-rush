#!/usr/bin/env python3
"""Generatore degli schemi a tema (dal 3° in poi).
Ogni schema è un anello: corsia bassa verso destra -> pozzo a destra (rimbalzi) -> corsia alta verso sinistra -> caduta a sinistra.
Le caratteristiche (buche, colline, blocchi, passaggi bassi, piattaforme, pedane) si descrivono a mano qui sotto.
Scrive src/tracks_gen.json (fisica + dati grafici). Poi: node src/solve.js <indice> ... per i percorsi dei bot.
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H = 27
FB, CB = 2.0, 10.0      # corsia bassa: pavimento, soffitto
FT = 15.0               # corsia alta: pavimento (tetto = H)

def make(tid, name, w, theme, bottom, top, lowLen=8, g=1.0, hazard='spike', extra=None):
    R = w - 4.5
    islands, spikes, pads, decor, boxes = [], [], [], [], []
    # --- lastra centrale con il blocco basso prima del pozzo
    islands.append([[7, CB], [R - lowLen, CB], [R - lowLen, 4], [R, 4], [R, FT], [7, FT]])
    # --- pavimento basso con buche e colline
    pits = sorted([f for f in bottom if f[0] == 'pit'], key=lambda f: f[1])
    hills = sorted([f for f in bottom if f[0] == 'hill'], key=lambda f: f[1])
    cuts = [(-1, None)] + [(f[1], f[2]) for f in pits] + [(w + 1, None)]
    segs = []
    x = -1
    for f in pits: segs.append((x, f[1])); x = f[2]
    segs.append((x, w + 1))
    for a, b in segs:
        P = [[a, -1], [a, FB]]
        for hl in hills:
            _, x0, x1, hg = hl[:4]; r = min(2.5, (x1 - x0) / 3)
            if x0 >= a and x1 <= b: P += [[x0, FB], [x0 + r, FB + hg], [x1 - r, FB + hg], [x1, FB]]
        P += [[b, FB], [b, -1]]
        islands.append(P)
    line = [[10, 3]]
    for f in sorted(bottom, key=lambda f: f[1]):
        k = f[0]
        if k == 'pit':
            _, x0, x1 = f[:3]; spikes.append([x0, x1, 0, .75])
            line += [[x0, 3], [(x0 + x1) / 2, 5 if x1 - x0 < 5 else 6], [x1, 3]]
            if x1 - x0 >= 4: decor.append({'t': 'sign', 'x': (x0 + x1) / 2, 'y': 7.2, 'w': 4.6, 'h': 2.1, 'l': ['DONDOLA', 'QUI!'], 'ic': 'rope'})
        elif k == 'hill':
            _, x0, x1, hg = f[:4]; r = min(2.5, (x1 - x0) / 3)
            line += [[x0, 3], [x0 + r, 3 + hg], [x1 - r, 3 + hg], [x1, 3]]
        elif k == 'block':
            _, x0, x1, hh = f[:4]; islands.append([[x0, FB], [x1, FB], [x1, FB + hh], [x0, FB + hh]])
            line += [[x0 - 1, 3], [(x0 + x1) / 2, 3 + hh + .5], [x1 + 1, 3]]
        elif k == 'spk':
            _, x0, x1 = f[:3]; spikes.append([x0, x1, FB, FB + .75]); line += [[(x0 + x1) / 2, 4.2]]
        elif k == 'low':
            _, x0, x1, ly = f[:4]; islands.append([[x0, ly], [x1, ly], [x1, CB + .01], [x0, CB + .01]])
            decor.append({'t': 'sign', 'x': x0 - 2.6, 'y': 6.9, 'w': 4.8, 'h': 2.1, 'l': ['PASSAGGIO', 'BASSO']})
        elif k == 'float':
            _, x0, x1, fy = f[:4]; islands.append([[x0, fy], [x1, fy], [x1, fy + .8], [x0, fy + .8]])
        elif k == 'pads':
            _, x0, x1 = f[:3]; pads.append({'t': 's', 'x0': x0, 'x1': x1, 'y': FB, 'd': 1})
        elif k == 'padb':
            _, x0, x1 = f[:3]; pads.append({'t': 'b', 'x0': x0, 'x1': x1, 'y': FB})
        elif k == 'box':
            boxes.append([f[1], f[2] if len(f) > 2 else 3.3])
    line += [[R + 2.25, 3], [R + 2.25, 14], [R + 2.25, 17], [R - 4, 16.5]]
    # --- corsia alta (verso sinistra)
    for f in sorted(top, key=lambda f: -f[1]):
        k = f[0]
        if k == 'spk':
            _, x0, x1 = f[:3]; spikes.append([x0, x1, FT, FT + .75])
            fl = any(g[0] == 'float' and g[1] < x1 and g[2] > x0 for g in top)
            if x1 - x0 > 3.2 and not fl:   # troppo larga da saltare: blocco appeso per la corda
                islands.append([[x0 - 2, 21.5], [x1 + 2, 21.5], [x1 + 2, H + 1], [x0 - 2, H + 1]])
                decor.append({'t': 'sign', 'x': (x0 + x1) / 2, 'y': 19.4, 'w': 4.6, 'h': 2, 'l': ['DONDOLA', 'QUI!'], 'ic': 'rope'})
                line += [[x1, 16.5], [(x0 + x1) / 2, 18.5], [x0, 16.5]]
            else: line += [[(x0 + x1) / 2, 18]]
        elif k == 'hill':
            _, x0, x1, hg = f[:4]; r = min(2.5, (x1 - x0) / 3)
            islands.append([[x0, FT], [x0 + r, FT + hg], [x1 - r, FT + hg], [x1, FT]])
            line += [[x1, 16.5], [x1 - r, 16.5 + hg], [x0 + r, 16.5 + hg], [x0, 16.5]]
        elif k == 'block':
            _, x0, x1, hh = f[:4]; islands.append([[x0, FT], [x1, FT], [x1, FT + hh], [x0, FT + hh]])
            line += [[x1 + 1, 16.5], [(x0 + x1) / 2, 16.5 + hh + .5], [x0 - 1, 16.5]]
        elif k == 'low':
            _, x0, x1, ly = f[:4]; islands.append([[x0, ly], [x1, ly], [x1, H + 1], [x0, H + 1]])
            decor.append({'t': 'sign', 'x': x1 + 2.8, 'y': ly - 1.6, 'w': 4.6, 'h': 2, 'l': ['PASSAGGIO', 'BASSO']})
        elif k == 'hang':   # blocco appeso (appiglio per la corda)
            _, x0, x1, ly = f[:4]; islands.append([[x0, ly], [x1, ly], [x1, H + 1], [x0, H + 1]])
        elif k == 'float':
            _, x0, x1, fy = f[:4]; islands.append([[x0, fy], [x1, fy], [x1, fy + .8], [x0, fy + .8]])
        elif k == 'pads':
            _, x0, x1 = f[:3]; pads.append({'t': 's', 'x0': x0, 'x1': x1, 'y': FT, 'd': -1})
        elif k == 'padb':
            _, x0, x1 = f[:3]; pads.append({'t': 'b', 'x0': x0, 'x1': x1, 'y': FT})
        elif k == 'box':
            boxes.append([f[1], f[2] if len(f) > 2 else 16.3])
    line += [[7, 16.5], [3.5, 15], [3.5, 3]]
    decor += [{'t': 'sign', 'x': R + 2.25, 'y': 11, 'w': 3.6, 'h': 2.2, 'l': ['TOCCA E', 'RIMBALZA'], 'ic': 'wall'},
              {'t': 'arrow', 'x': R + 2.25, 'y': 7, 'd': 1}, {'t': 'arrow', 'x': R + 2.25, 'y': 15.5, 'd': 1},
              {'t': 'arrow', 'x': 3.5, 'y': 9, 'd': -1}, {'t': 'arrow', 'x': 3.5, 'y': 21, 'd': -1}]
    # oggetti a tema sul pavimento (solo dove non c'è nulla)
    kinds = PROPS.get(theme.get('bg'), [])
    def free(x, feats):
        for f in feats:
            if f[0] in ('box',): continue
            if f[1] - 1.8 < x < f[2] + 1.8: return False
        return True
    if kinds:
        k = 0
        for xx in [x * 1.0 for x in range(17, int(R - lowLen - 2), 7)]:
            if free(xx, bottom): decor.append({'t': 'prop', 'k': kinds[k % len(kinds)], 'x': xx + .5, 'y': FB}); k += 1
        for xx in [x * 1.0 for x in range(10, int(R - 2), 8)]:
            if free(xx, top): decor.append({'t': 'prop', 'k': kinds[k % len(kinds)], 'x': xx + .5, 'y': FT}); k += 1
    if extra: decor += extra
    tr = {'id': tid, 'name': name, 'w': w, 'h': H, 'start': [12, 2.46], 'g': g, 'hazard': hazard,
          'zones': {'low': [[R - lowLen, R, 0, 4.3]] + [[f[1], f[2], 0, f[3] + .3] for f in bottom if f[0] == 'low'] + [[f[1], f[2], FT, f[3] + .3] for f in top if f[0] == 'low'],
                    'shaft': [R, w, 3, 15]},
          'islands': islands, 'spikes': spikes, 'pads': pads, 'line': line}
    ui = {'theme': theme, 'decor': decor, 'boxes': boxes or [[17, 3.3], [R - 10, 2.9], [40, 16.3]]}
    return tr, ui

# ---------------- temi (colori + sfondo) ----------------
TH = {
 'beach':  dict(rock='#c98a4a', rockDot='#d99c5a', edge='#fff3c4', glow='rgba(255,240,170,.38)', bgTop='#5ed0ff', bgBot='#fff0c8', far='rgba(80,170,220,.40)', mid='rgba(40,150,200,.35)', panel='', bg='beach', haz='#2fb7ff'),
 'lake':   dict(rock='#3b5d3a', rockDot='#4a7247', edge='#c8ffb0', glow='rgba(160,255,140,.32)', bgTop='#8fd6ff', bgBot='#eafff2', far='rgba(110,160,200,.40)', mid='rgba(70,140,110,.35)', panel='', bg='lake', haz='#2fa6ff'),
 'forest': dict(rock='#4b3423', rockDot='#5c412c', edge='#b6ff7a', glow='rgba(160,255,90,.30)', bgTop='#9ee6a8', bgBot='#f3ffe0', far='rgba(60,140,80,.40)', mid='rgba(40,110,60,.38)', panel='', bg='forest', haz='#ff4d6d'),
 'snow':   dict(rock='#5a6b8f', rockDot='#6b7ea6', edge='#ffffff', glow='rgba(220,240,255,.45)', bgTop='#a9c9ff', bgBot='#f4f8ff', far='rgba(150,175,220,.45)', mid='rgba(120,150,205,.40)', panel='', bg='snow', haz='#bfe9ff'),
 'city':   dict(rock='#2b2f45', rockDot='#363b57', edge='#ff5fd2', glow='rgba(255,95,210,.35)', bgTop='#3a1f6b', bgBot='#ff9a8b', far='rgba(60,30,110,.55)', mid='rgba(30,20,70,.60)', panel='', bg='city', haz='#ff4d6d'),
 'volcano':dict(rock='#3a1d1a', rockDot='#4a2622', edge='#ffb347', glow='rgba(255,120,40,.40)', bgTop='#5c1f2e', bgBot='#ffb070', far='rgba(90,30,30,.55)', mid='rgba(60,20,20,.55)', panel='', bg='volcano', haz='#ff6a00'),
 'moon':   dict(rock='#4d4f63', rockDot='#5d6078', edge='#d6dcff', glow='rgba(200,210,255,.35)', bgTop='#0b0f2e', bgBot='#3b3f7a', far='rgba(120,125,170,.45)', mid='rgba(90,95,140,.50)', panel='', bg='moon', haz='#9ef0ff'),
 'sky':    dict(rock='#ffffff', rockDot='#e8f2ff', edge='#ff8fd0', glow='rgba(255,170,230,.40)', bgTop='#7fd4ff', bgBot='#ffe7f6', far='rgba(255,255,255,.55)', mid='rgba(255,255,255,.75)', panel='', bg='sky', haz='#ffe14d'),
}

PROPS = {'beach': ['palm', 'shell'], 'lake': ['reed', 'lily', 'reed'], 'forest': ['mushroom', 'bush'], 'snow': ['pine', 'snowman', 'pine'], 'city': ['lamp', 'hydrant'], 'volcano': ['rock', 'vent'], 'moon': ['flag', 'antenna', 'flag'], 'sky': ['star', 'balloon']}
TR = []
# 3. Spiaggia Tropicale: facile, colline di sabbia e pozze d'acqua
TR.append(make('beach', 'Spiaggia Tropicale', 86, TH['beach'],
  bottom=[('hill', 18, 27, 1.3), ('pit', 33, 37), ('box', 30), ('pads', 41, 43.6), ('spk', 50, 51.2), ('pit', 57, 62), ('hill', 65, 72, 1.0), ('box', 66.5, 4.6)],
  top=[('hill', 64, 72, 1.2), ('spk', 57, 58.2), ('padb', 51, 52.6), ('spk', 38, 44), ('box', 47), ('low', 15, 24, 18.6), ('box', 29), ('box', 11)],
  lowLen=7, hazard='water'))
# 4. Lago Incantato: ninfee galleggianti (doppia via) e acqua
TR.append(make('lake', 'Lago Incantato', 90, TH['lake'],
  bottom=[('pit', 20, 25), ('float', 21, 24, 5.5), ('box', 28), ('hill', 30, 37, 1.5), ('pit', 42, 49), ('float', 44.5, 46.5, 6), ('pads', 52, 54.6), ('spk', 60, 61.2), ('pit', 64, 68), ('box', 56)],
  top=[('spk', 74, 75.2), ('float', 62, 68, 19.5), ('spk', 60, 66), ('box', 57), ('hill', 46, 54, 1.4), ('padb', 40, 41.6), ('spk', 25, 31), ('box', 21), ('low', 10, 17, 18.4)],
  lowLen=9, hazard='water'))
# 5. Bosco Gommoso: funghi che fanno rimbalzare, tronchi da saltare
TR.append(make('forest', 'Bosco Gommoso', 92, TH['forest'],
  bottom=[('block', 19, 21, 1.4), ('padb', 25, 26.6), ('pit', 30, 35), ('hill', 38, 47, 2.0), ('box', 42.5, 5.3), ('block', 51, 53, 1.5), ('pit', 57, 63), ('low', 66, 74, 4.6), ('box', 64)],
  top=[('padb', 79, 80.6), ('block', 72, 74, 1.4), ('spk', 63, 69), ('box', 60), ('hill', 48, 56, 1.6), ('spk', 40, 41.2), ('pads', 34, 36.6), ('spk', 22, 28), ('box', 18)],
  lowLen=6, hazard='thorn'))
# 6. Vetta Innevata: discese, ghiaccio e corde lunghe
TR.append(make('snow', 'Vetta Innevata', 94, TH['snow'],
  bottom=[('hill', 17, 29, 2.4), ('pit', 33, 39), ('box', 31), ('spk', 44, 45.2), ('pit', 49, 55), ('float', 50.5, 53.5, 6.2), ('hill', 59, 68, 1.8), ('pit', 71, 76)],
  top=[('hill', 74, 84, 2.0), ('spk', 64, 70), ('box', 61), ('spk', 55, 56.2), ('low', 41, 51, 18.6), ('spk', 30, 36), ('box', 26), ('hill', 13, 22, 1.5)],
  lowLen=8, hazard='ice'))
# 7. Città Neon: tetti, cantieri, pedane turbo e passaggi bassi
TR.append(make('city', 'Città Neon', 96, TH['city'],
  bottom=[('pads', 17, 19.6), ('block', 24, 27, 1.5), ('pit', 31, 37), ('low', 40, 48, 4.5), ('box', 38.5), ('block', 52, 55, 1.2), ('pit', 59, 64), ('pads', 67, 69.6), ('spk', 74, 75.2), ('box', 71)],
  top=[('pads', 82, 84.6), ('spk', 73, 79), ('block', 64, 67, 1.4), ('box', 60), ('low', 47, 56, 18.4), ('spk', 37, 43), ('padb', 31, 32.6), ('float', 18, 26, 19.6), ('spk', 18, 24), ('box', 14)],
  lowLen=10, hazard='spike'))
# 8. Vulcano Caramellato: lava dappertutto, servono tante corde
TR.append(make('volcano', 'Vulcano Caramellato', 96, TH['volcano'],
  bottom=[('pit', 18, 23), ('hill', 26, 32, 1.6), ('pit', 36, 43), ('box', 34), ('pit', 47, 53), ('float', 48.5, 51.5, 6.2), ('spk', 57, 58.2), ('pit', 62, 69), ('box', 72)],
  top=[('spk', 80, 86), ('box', 77), ('spk', 66, 72), ('hill', 55, 62, 1.6), ('spk', 44, 50), ('box', 41), ('spk', 30, 36), ('low', 12, 22, 18.4)],
  lowLen=7, hazard='lava'))
# 9. Base Lunare: gravità bassa, salti lunghissimi
TR.append(make('moon', 'Base Lunare', 100, TH['moon'],
  bottom=[('pit', 19, 26), ('hill', 29, 38, 2.2), ('pit', 42, 50), ('box', 40), ('block', 54, 56, 2.0), ('pit', 60, 68), ('padb', 71, 72.6), ('pit', 76, 80)],
  top=[('spk', 82, 89), ('hill', 70, 78, 2.0), ('spk', 59, 66), ('box', 56), ('padb', 50, 51.6), ('spk', 36, 44), ('box', 32), ('spk', 18, 25), ('box', 13)],
  lowLen=7, g=.62, hazard='crystal'))
# 10. Nuvole Arcobaleno: piattaforme sospese, il più difficile
TR.append(make('sky', 'Nuvole Arcobaleno', 100, TH['sky'],
  bottom=[('pit', 17, 23), ('float', 18.5, 21.5, 5.8), ('pit', 27, 34), ('padb', 37, 38.6), ('pit', 42, 50), ('float', 44.5, 47.5, 6.4), ('spk', 54, 55.2), ('pit', 59, 66), ('box', 57), ('pit', 70, 75)],
  top=[('spk', 83, 89), ('float', 74, 80, 19.4), ('spk', 72, 80), ('box', 69), ('padb', 64, 65.6), ('spk', 50, 57), ('low', 38, 46, 18.4), ('spk', 25, 32), ('float', 12, 18, 19.6), ('spk', 12, 17)],
  lowLen=6, hazard='bolt'))

out = {'tracks': [t for t, u in TR], 'ui': [u for t, u in TR]}
json.dump(out, open(os.path.join(ROOT, 'src', 'tracks_gen.json'), 'w'), separators=(',', ':'))
print(len(TR), 'schemi:', ', '.join(t['id'] for t, u in TR))

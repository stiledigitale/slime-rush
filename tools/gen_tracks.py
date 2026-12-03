#!/usr/bin/env python3
"""Generatore degli schemi a tema (dal 3° in poi), ognuno con una forma diversa.
La roccia si costruisce con forme che si aggiungono (add) o si scavano (carve) - serve shapely.
Scrive src/tracks_gen.json. Poi i percorsi dei bot: node src/solve.js <indice> <seme> 3 250 <penalità> <A|M|C>
"""
import json, os, math
from shapely.geometry import LineString, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
KEEP = ['beach']   # schemi pubblicati (gli altri sono bozze da sistemare)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def R(x0, y0, x1, y1): return box(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1))
def P(*pts): return Polygon(pts)
def ground(x0, x1, prof, base=-2, step=.5):
    pts = [(x0, base)]
    x = x0
    while x < x1: pts.append((x, prof(x))); x += step
    pts += [(x1, prof(x1)), (x1, base)]
    return Polygon(pts)
def hump(c, w, h):
    return lambda x: h * (math.cos(min(1, abs(x - c) / w) * math.pi) + 1) / 2
def blob(cx, cy, rx, ry, seed=1, n=18, wob=.18):
    pts = []
    for i in range(n):
        a = i / n * 2 * math.pi; k = 1 + wob * math.sin(a * 3 + seed) * math.cos(a * 2 + seed * 1.7)
        pts.append((cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k))
    return Polygon(pts)

class Track:
    def __init__(s, tid, name, w, h, theme, mode='add', g=1.0, hazard='spike'):
        s.tid, s.name, s.w, s.h, s.theme, s.g, s.hazard = tid, name, w, h, theme, g, hazard
        s.rock = box(0, 0, w, h) if mode == 'carve' else Polygon()
        s.spikes, s.pads, s.decor, s.boxes, s.line, s.lanes = [], [], [], [], [], []
        s.low, s.shaft, s.start, s.gate, s.ow = [], None, (12, 2.46), None, []
    def add(s, *g):
        for x in g: s.rock = unary_union([s.rock, x])
        return s
    def carve(s, *g):
        for x in g: s.rock = s.rock.difference(x)
        return s
    def hz(s, x0, x1, y, h=.75): s.spikes.append([x0, x1, y, y + h]); return s
    def pad(s, t, x0, x1, y, d=1):
        s.pads.append({'t': t, 'x0': x0, 'x1': x1, 'y': y, **({'d': d} if t == 's' else {})}); return s
    def sign(s, x, y, l, ic=None, w=4.6):
        d = {'t': 'sign', 'x': x, 'y': y, 'w': w, 'h': 2.1, 'l': l}
        if ic: d['ic'] = ic
        s.decor.append(d); return s
    def rope(s, x, y): return s.sign(x, y, ['DONDOLA', 'QUI!'], 'rope')
    def arrow(s, x, y, d): s.decor.append({'t': 'arrow', 'x': x, 'y': y, 'd': d}); return s
    def build(s):
        r = s.rock.intersection(box(-2, -2, s.w + 2, s.h + 2)).simplify(.02)
        polys = [r] if isinstance(r, Polygon) else list(getattr(r, 'geoms', []))
        isl = []
        for p in polys:
            if not isinstance(p, Polygon) or p.area < .05: continue
            p = orient(p, 1.0)
            o = [[round(x, 2), round(y, 2)] for x, y in list(p.exterior.coords)[:-1]]
            hs = [[[round(x, 2), round(y, 2)] for x, y in list(i.coords)[:-1]] for i in p.interiors if Polygon(i).area > .05]
            isl.append({'o': o, 'h': hs} if hs else o)
        kinds = PROPS.get(s.theme['bg'], [])
        k = 0
        busy = [(z[0] - 2, z[1] + 2, z[2]) for z in s.spikes] + [(p['x0'] - 2, p['x1'] + 2, p['y']) for p in s.pads]
        for (x0, x1, y) in s.lanes:
            x = x0 + 3
            while x < x1 - 2:
                spot = Polygon([(x - .3, y + .15), (x + .3, y + .15), (x + .3, y + 1.5), (x - .3, y + 1.5)])
                below = Polygon([(x - .2, y - .3), (x + .2, y - .3), (x + .2, y - .05), (x - .2, y - .05)])
                if kinds and not any(a < x < b and abs(yy - y) < 3 for a, b, yy in busy) and not s.rock.intersects(spot) and s.rock.intersects(below):
                    s.decor.append({'t': 'prop', 'k': kinds[k % len(kinds)], 'x': round(x, 2), 'y': y}); k += 1
                x += 7.5
        def floor_at(x, ytop):
            g = s.rock.intersection(LineString([(x, -3), (x, ytop)]))
            return None if g.is_empty else g.bounds[3]
        y0 = s.line[0][1] + .5
        fy = floor_at(12, y0)
        if fy is not None: s.start = (12, round(fy + .46, 3))
        if s.gate:
            gy = floor_at(s.gate[0], y0)
            if gy is not None: s.gate = [s.gate[0], round(gy, 2), s.gate[2]]
        sh = s.shaft or [s.w - 4.5, s.w, 3, 15]
        tr = {'id': s.tid, 'name': s.name, 'w': s.w, 'h': s.h, 'start': list(s.start), 'g': s.g, 'hazard': s.hazard,
              'gate': s.gate or [s.line[0][0], 2, 10], 'floors': sorted({l[2] for l in s.lanes})[:2] or [2, 15],
              'zones': {'low': s.low, 'shaft': sh}, 'islands': isl, 'spikes': s.spikes, 'pads': s.pads,
              'line': [[round(x, 2), round(y, 2)] for x, y in s.line]}
        if s.ow: tr['ow'] = s.ow
        ui = {'theme': s.theme, 'decor': s.decor, 'boxes': [[round(a, 2), round(b, 2)] for a, b in s.boxes]}
        return tr, ui

TH = {
 'beach':  dict(rock='#c98a4a', rockDot='#d99c5a', edge='#fff3c4', glow='rgba(255,240,170,.38)', bgTop='#5ed0ff', bgBot='#fff0c8', far='rgba(80,170,220,.40)', mid='rgba(40,150,200,.35)', panel='', bg='beach'),
 'lake':   dict(rock='#3b5d3a', rockDot='#4a7247', edge='#c8ffb0', glow='rgba(160,255,140,.32)', bgTop='#8fd6ff', bgBot='#eafff2', far='rgba(110,160,200,.40)', mid='rgba(70,140,110,.35)', panel='', bg='lake'),
 'forest': dict(rock='#5a3b26', rockDot='#6b4830', edge='#b6ff7a', glow='rgba(160,255,90,.30)', bgTop='#9ee6a8', bgBot='#f3ffe0', far='rgba(60,140,80,.40)', mid='rgba(40,110,60,.38)', panel='', bg='forest'),
 'snow':   dict(rock='#5a6b8f', rockDot='#6b7ea6', edge='#ffffff', glow='rgba(220,240,255,.45)', bgTop='#a9c9ff', bgBot='#f4f8ff', far='rgba(150,175,220,.45)', mid='rgba(120,150,205,.40)', panel='', bg='snow'),
 'city':   dict(rock='#2b2f45', rockDot='#363b57', edge='#ff5fd2', glow='rgba(255,95,210,.35)', bgTop='#3a1f6b', bgBot='#ff9a8b', far='rgba(60,30,110,.55)', mid='rgba(30,20,70,.60)', panel='', bg='city'),
 'volcano':dict(rock='#3a1d1a', rockDot='#4a2622', edge='#ffb347', glow='rgba(255,120,40,.40)', bgTop='#5c1f2e', bgBot='#ffb070', far='rgba(90,30,30,.55)', mid='rgba(60,20,20,.55)', panel='', bg='volcano'),
 'moon':   dict(rock='#4d4f63', rockDot='#5d6078', edge='#d6dcff', glow='rgba(200,210,255,.35)', bgTop='#0b0f2e', bgBot='#3b3f7a', far='rgba(120,125,170,.45)', mid='rgba(90,95,140,.50)', panel='', bg='moon'),
 'sky':    dict(rock='#ffffff', rockDot='#e8f2ff', edge='#ff8fd0', glow='rgba(255,170,230,.40)', bgTop='#7fd4ff', bgBot='#ffe7f6', far='rgba(255,255,255,.55)', mid='rgba(255,255,255,.75)', panel='', bg='sky'),
}
PROPS = {'beach': ['palm', 'shell'], 'lake': ['reed', 'lily', 'reed'], 'forest': ['mushroom', 'bush'], 'snow': ['pine', 'snowman', 'pine'], 'city': ['lamp', 'hydrant'], 'volcano': ['rock', 'vent'], 'moon': ['flag', 'antenna', 'flag'], 'sky': ['star', 'balloon']}
OUT = []

# ======================= SPIAGGIA: disegnata da Christian (soffitto chiuso, piani intermedi, fossa in fondo) =======================
t = Track('beach', 'Spiaggia Tropicale', 88, 30, TH['beach'], hazard='water')
dune = lambda x: 2 + hump(26, 4.5, 1.3)(x) + hump(57, 4, 1.0)(x)
t.add(ground(-1, 74.1, dune), ground(84.5, 89, lambda x: 2), R(74, -2, 84.6, .6))   # sabbia + fossa in fondo a destra
t.carve(R(37.3, 0, 42.4, 2.6)).hz(37.3, 42.4, 0, 1.45)                              # pozza d'acqua
t.add(R(48, 2, 49.4, 3.4), R(61, 2, 62.8, 3.5), R(69.4, 2, 71.5, 2.9)).pad('s', 63.8, 66.2, 2)
t.pad('b', 15.5, 17.1, 2).pad('b', 50.2, 51.8, 2)                                  # trampolini per salire sulle mensole
t.add(R(0, 27.6, 88, 30))                                                           # soffitto
t.add(R(12, 25, 23.7, 27.7), R(40, 22.7, 54.7, 27.7), R(72, 23.2, 81.7, 27.7))      # rocce dal soffitto
t.add(R(12, 23, 23.6, 23.5), R(16, 18.6, 17.5, 23.1))                               # T sospesa
t.add(R(27.8, 19.8, 34.7, 21.8))                                                    # blocco sospeso
t.add(R(7.1, 13.6, 83.8, 15))                                                       # passerella
t.add(R(7.1, 5.9, 9.4, 13.7), R(7.1, 5.9, 12.7, 7.6))                               # muro a L a sinistra
t.add(R(9.2, 15, 10.6, 16.4))                                                       # paletto in fondo alla passerella
t.add(R(60.1, 17.7, 61.6, 21.8), R(60.1, 11.2, 61.6, 13.7))                                                    # palo che attraversa la passerella
t.add(R(34.8, 12.1, 36.7, 13.7), R(77.4, 10.6, 79.3, 13.7))                         # blocchetti sotto la passerella
t.carve(R(43.6, 14.05, 51.1, 15.1)).hz(43.6, 51.1, 14.05, .8)                       # vasca grande
t.carve(R(19.6, 14.05, 23, 15.1)).hz(19.6, 23, 14.05, .8)                           # vasca piccola
t.add(P((66, 15), (68.5, 16.6), (71.5, 16.6), (74, 15)), R(31, 15, 32.6, 16.4)).pad('s', 56, 58.6, 15, -1)
t.add(R(19.6, 6.6, 44.5, 8), R(26.7, 7.9, 28.2, 9.4), R(31, 5, 32.6, 6.7))       # piattaforma di mezzo
t.add(R(55.2, 6, 75, 8), R(64.7, 7.9, 66.3, 9.3), R(70, 7.9, 75, 9.4))         # piattaforma di destra
t.add(R(65.4, 4.6, 83.8, 7.4), R(76.7, 2.7, 81.7, 4.7), R(81.7, 4.6, 83.8, 8.7), R(76.7, 7.3, 83.8, 8.7))
t.lanes = [(0, 14, 2), (44, 49, 2), (21, 30, 8), (34, 43, 8), (11, 19, 15), (24, 30, 15), (35, 43, 15), (75, 83, 15)]
t.line = [(10, 3), (16.3, 4.5), (22, 6.2), (27.5, 7.2), (34, 6.2), (40, 6.2), (45, 5), (51, 4.5), (56, 6.2), (65.5, 6.2), (72.5, 7), (79, 5.6), (86, 6),
          (86, 14), (86, 17), (78, 16.5), (70, 17.6), (64, 16.5), (61, 16.4), (58, 16.5), (54, 16.5), (47.3, 17.8), (41, 16.5), (31.8, 17.4), (26, 16.5),
          (21.3, 17.2), (14, 16.5), (10, 17.4), (7, 16.5), (3.5, 15), (3.5, 3)]
t.gate = [10, 2, 5.8]; t.shaft = [84, 88, 3, 15]
t.ow = [[83.8, 8.7, 13.6, 1]]   # portale: si esce verso il camino, dal camino e' un muro
t.rope(47.3, 19.6).sign(86, 9, ['TOCCA E', 'RIMBALZA'], 'wall', w=3.6).arrow(3.5, 9, -1).arrow(86, 12, 1)
t.boxes = [[16, 3.4], [52, 3.4], [56, 3.4], [76, 16.4], [36, 16.4], [13, 16.4]]
OUT.append(t.build())

# ======================= 4. LAGO: ninfee da saltare e grande collina in diagonale =======================
t = Track('lake', 'Lago Incantato', 104, 30, TH['lake'], hazard='water')
t.add(ground(-1, 18, lambda x: 3), ground(78, 105, lambda x: 3 + min(13, max(0, x - 80) * .55))).hz(18, 78, 0, 1.4)
for i, x in enumerate(range(20, 76, 5)): t.add(R(x, 2.4 + (i % 2) * .7, x + 2.6, 3.1 + (i % 2) * .7))
t.add(R(30, 12.6, 36, 15.6), R(56, 12.4, 61, 15.6))                                   # rocce appese sotto il sentiero (appigli)
t.add(P((8, 15.5), (98, 15.5), (98, 16.2), (104, 16.2), (104, 17.2), (8, 17.2)))
t.carve(R(40, 15, 47, 18), R(62, 15, 66, 18))
t.add(R(41.5, 15.6, 45.5, 16.2)).hz(41, 46, 15.2, .55).hz(62, 66, 15.2, .55)
t.add(R(24, 17.2, 26, 18.8), R(82, 17.2, 84, 19)).pad('b', 52, 53.6, 17.2)
t.add(R(28, 25, 40, 30.5), R(72, 23.5, 86, 30.5))
t.lanes = [(0, 17, 3), (9, 39, 17.2), (47, 61, 17.2), (67, 96, 17.2)]
t.line = [(10, 4), (19, 5), (24, 5.5), (34, 5.5), (44, 5.5), (54, 5.5), (64, 5.5), (74, 5.5), (80, 4.5), (94, 11.5), (101, 15), (101, 18.5), (92, 18.5),
          (83, 20.5), (70, 18.5), (64, 19.5), (55, 18.5), (47, 18.5), (43.5, 17.8), (40, 18.5), (25, 20), (10, 18.5), (4, 16), (4, 4)]
t.gate = [10, 3, 9.5]; t.shaft = [96, 104, 12, 17]
t.rope(48, 8.2).rope(64, 21).sign(60, 7.8, ['SALTA LE', 'NINFEE!'], w=4.8).arrow(4, 10, -1)
t.boxes = [[12, 4.4], [46, 5.4], [58, 5.2], [88, 9.6], [75, 18.6], [33, 18.6], [16, 18.6]]
OUT.append(t.build())

# ======================= 5. BOSCO: albero gigante da scalare dentro il tronco =======================
t = Track('forest', 'Bosco Gommoso', 84, 42, TH['forest'], hazard='thorn')
t.add(ground(-1, 85, lambda x: 2 + hump(58, 5, 1.2)(x))).hz(20, 22, 2).hz(66, 67.4, 2)
t.add(R(34, 2, 46, 40), R(14, 39, 70, 40.8))
t.carve(R(37.5, 15.5, 42.5, 34))
t.carve(R(42, 15.6, 46.5, 18.6), R(33, 33, 38, 37))
t.carve(R(36, 2, 44, 5.5))
t.add(R(76, 6, 79.5, 6.6), R(80.5, 10, 84, 10.6))
t.add(R(46, 15, 80, 15.6), R(70, 14.4, 80, 15.6)).pad('b', 27, 28.6, 2)
t.hz(58, 62, 15.6).add(R(52, 24, 66, 26))
t.add(R(6, 33, 33, 33.7)).carve(R(18, 32, 22, 34)).hz(10, 12.5, 33.7)
t.add(R(22, 33.7, 23.6, 35.2)).pad('b', 27, 28.6, 33.7)
for i, (x, y) in enumerate([(8, 26), (14, 20), (6, 13), (12, 8)]): t.add(R(x, y, x + 4.5, y + .6))
t.lanes = [(0, 33, 2), (47, 84, 2), (47, 69, 15.6), (6, 31, 33.7)]
t.line = [(10, 3), (20, 4.5), (27, 3), (33, 3), (40, 3.8), (47, 3), (58, 4.4), (66.7, 4.5), (75, 3), (78, 7.5), (82, 11.5), (80, 16.6), (66, 16.6), (60, 18.5),
          (50, 16.6), (44, 16.8), (40, 17.5), (40, 32), (35.5, 35), (28, 34.7), (20, 36), (11, 35.5), (6, 34.7), (3, 30), (10, 27.2), (16, 21.2), (8, 14.2), (13, 9.2), (6, 6), (4, 3)]
t.gate = [10, 2, 8]; t.shaft = [37.5, 42.5, 16, 34]; t.low = [[36, 44, 0, 5.8]]
t.sign(40, 30, ['TOCCA E', 'RIMBALZA'], 'wall', w=3.6).rope(60, 21.5).sign(25, 7, ['DENTRO', "L'ALBERO"], w=4.4).arrow(40, 22, 1).arrow(3, 25, -1)
t.boxes = [[16, 3.4], [52, 3.4], [72, 3.4], [55, 17], [26, 35], [14, 35]]
OUT.append(t.build())

# ======================= 6. VETTA: grotta di ghiaccio sotto, cresta della montagna sopra =======================
t = Track('snow', 'Vetta Innevata', 112, 36, TH['snow'], mode='carve', hazard='ice')
t.carve(R(0, 2, 104, 9.5))
t.carve(R(103, 2, 110, 30))
mount = lambda x: 12 + 15 * max(0, 1 - abs(x - 60) / 48) + (1.2 if 18 < x < 30 else 0)
t.carve(P(*([(0, 36), (0, 13)] + [(x, mount(x)) for x in range(0, 109, 2)] + [(108, 13.4), (110, 13.4), (110, 36)])))
t.add(R(108, 13.4, 110, 14)).carve(R(0, 9.4, 6, 14))
t.add(R(18, 2, 22, 4.2), R(52, 2, 54, 3.2)).carve(R(32, 1, 40, 2.1)).hz(32, 40, 0)
t.carve(R(66, 1, 73, 2.1)).hz(66, 73, 0).hz(84, 85.2, 2).carve(R(86, 9, 96, 12))
for x in (36, 70): t.add(R(x - 3, 8.6, x + 3, 9.6))
t.hz(74, 79, mount(76.5) - .3).hz(40, 44, mount(42) - .3).add(R(39, 32, 47, 37), R(71, 31.5, 80, 37))
t.pad('s', 30, 32.6, mount(31) - .02, -1).add(R(56, mount(56), 58.2, mount(56) + 1.4))
t.lanes = [(7, 31, 2), (41, 65, 2), (74, 103, 2), (14, 38, 13.5)]
t.line = [(10, 3), (18, 5.5), (25, 3), (36, 4.5), (45, 3), (53, 4.5), (66, 3), (69.5, 4.5), (78, 3), (90, 3), (104, 3), (107, 6), (107, 27), (104, 30),
          (96, mount(96) + 1), (80, mount(80) + 1), (76.5, mount(76.5) + 2.5), (64, mount(64) + 1), (60, mount(60) + 1), (50, mount(50) + 1), (42, mount(42) + 2.5),
          (32, mount(32) + 1), (20, mount(20) + 1), (8, 13.5), (3, 11), (3, 3)]
t.gate = [10, 2, 9.5]; t.shaft = [104, 110, 4, 28]
t.sign(107, 12, ['TOCCA E', 'RIMBALZA'], 'wall', w=3.6).rope(36, 6.8).rope(70, 6.8).arrow(107, 20, 1).arrow(3, 6, -1).sign(60, 30.5, ['VETTA!'], w=3)
t.boxes = [[12, 3.4], [46, 3.4], [92, 3.4], [88, mount(88) + 1.3], [62, mount(62) + 1.3], [24, mount(24) + 1.3]]
OUT.append(t.build())

# ======================= 7. CITTÀ: grattacielo di 4 piani =======================
t = Track('city', 'Città Neon', 62, 50, TH['city'], mode='carve', hazard='spike')
F = [2, 13.5, 25, 36.5]; HT = 9.5
for i, y in enumerate(F): t.carve(R(6 if i else 0, y, 56, y + HT))
t.carve(R(56, 2, 61, 24), R(56, 25, 61, 46))
t.carve(R(6, 13.5, 10.5, 34.5))
t.carve(R(0, 2, 5, 48))
t.carve(R(5, 36.5, 7, 46))
t.add(R(56, 23.2, 61, 24)).carve(R(56, 11.5, 59, 13.5), R(56, 34.5, 59, 36.5))
t.add(R(16, 2, 19, 3.4), R(30, 2, 34, 3), R(44, 2, 46, 4)).pad('s', 22, 24.6, 2).hz(38, 40, 2)
t.add(R(44, 13.5, 47, 14.9), R(20, 13.5, 22, 15)).hz(30, 36, 13.5).add(R(28, 19.5, 38, 23.1)).pad('s', 50, 52.6, 13.5, -1)
t.add(R(18, 25, 20, 26.4), R(40, 25, 42, 26.6)).hz(28, 33, 25).add(R(26, 30.5, 35, 34.6)).pad('b', 48, 49.6, 25)
t.add(R(14, 36.5, 24, 40.5), R(30, 43, 38, 46.2)).hz(42, 47, 36.5).pad('s', 50, 52.6, 36.5, -1)
t.lanes = [(6, 55, 2), (11, 55, 13.5), (11, 55, 25), (8, 55, 36.5)]
t.line = [(10, 3), (17.5, 4.8), (23, 3), (32, 4.5), (39, 4.6), (45, 5.4), (54, 3), (58.5, 4), (58.5, 13), (54, 14.5), (45.5, 16.4), (33, 16.4), (21, 16.4), (12, 14.5),
          (8.2, 16), (8.2, 25), (12, 26), (19, 27.5), (30.5, 27.4), (41, 27.8), (54, 26), (58.5, 27), (58.5, 36), (54, 37.5), (44.5, 39), (34, 37.5), (19, 37.5), (8, 37.5), (2.5, 38), (2.5, 3)]
t.gate = [10, 2, 11.5]; t.shaft = [56, 61, 3, 23]; t.low = [[14, 24, 36, 40.8]]
t.sign(58.5, 8, ['TOCCA E', 'RIMBALZA'], 'wall', w=3.6).sign(8.2, 20, ['SU!'], w=2.4).rope(33, 19).rope(30.5, 30.2).sign(26, 40.2, ['PASSAGGIO', 'BASSO'])
t.arrow(2.5, 30, -1).arrow(2.5, 14, -1).arrow(58.5, 30, 1)
t.boxes = [[27, 3.4], [40, 14.9], [15, 14.9], [24, 26.4], [46, 26.4], [28, 37.9]]
OUT.append(t.build())

# ======================= 8. VULCANO: gallerie storte e cratere =======================
t = Track('volcano', 'Vulcano Caramellato', 104, 34, TH['volcano'], mode='carve', hazard='lava')
cave = lambda x: 2 + 1.6 * math.sin(x * .13) - (2 if 40 < x < 70 else 0)
t.carve(P(*([(x, cave(x)) for x in range(0, 101, 2)] + [(100, 12), (60, 11.5), (30, 12.5), (0, 11)])))
t.carve(R(96, 3, 102, 24))
cone = lambda x: 14 + 14 * max(0, 1 - abs(x - 52) / 40)
t.carve(P(*([(0, 34), (0, 18)] + [(x, cone(x) + (0 if abs(x - 52) > 5 else -4 + abs(x - 52) * .8)) for x in range(0, 103, 2)] + [(102, 24), (102, 34)])))
t.add(R(96, 18, 99, 18.8)).carve(R(0, 11, 6, 19))
t.hz(41, 69, -1, 1.7)
for x in (44, 51, 58, 64): t.add(blob(x + 1.2, 1.2, 1.4, .55, x))
t.add(blob(48, 10.6, 5, 1.5, 3), blob(60, 10.4, 4, 1.4, 5))
t.hz(49.5, 54.5, cone(52) - 4.2, .9).add(blob(52, 32, 6, 2.5, 7)).hz(25, 27, cone(26) - .15).hz(77, 79, cone(78) - .15)
t.add(R(34, 26, 40, 34.5), R(64, 26.5, 72, 34.5))
t.lanes = [(7, 36, 2.5), (72, 94, 2.5), (8, 22, 18.5), (82, 95, 18.5)]
t.line = [(10, cave(10) + 1), (25, cave(25) + 1), (38, cave(38) + 1), (44, 3.4), (51, 3.4), (58, 3.4), (64, 3.4), (72, cave(72) + 1), (88, cave(88) + 1), (99, 4), (99, 20),
          (94, 20.5), (82, cone(82) + 1), (78, cone(78) + 2.6), (66, cone(66) + 1), (57, cone(57) + 1), (52, cone(52) - 1.5), (47, cone(47) + 1), (38, cone(38) + 1), (26, cone(26) + 2.6),
          (12, cone(12) + 1), (3, 17), (3, 4)]
t.gate = [10, 2, 10]; t.shaft = [96, 102, 4, 18]
t.sign(99, 10, ['TOCCA E', 'RIMBALZA'], 'wall', w=3.6).rope(54, 7.6).sign(52, 30.8, ['CRATERE!'], w=3.6).arrow(3, 10, -1)
t.boxes = [[18, cave(18) + 1.3], [80, cave(80) + 1.3], [88, 20], [62, cone(62) + 1.3], [42, cone(42) + 1.3], [16, cone(16) + 1.3]]
OUT.append(t.build())

# ======================= 9. LUNA: crateri enormi, asteroidi, gravità bassa =======================
t = Track('moon', 'Base Lunare', 112, 32, TH['moon'], g=.62, hazard='crystal')
crat = lambda x: 3 - 2.6 * max(0, 1 - ((x - 32) / 6) ** 2) - 2.6 * max(0, 1 - ((x - 70) / 7) ** 2) + hump(52, 5, 1.5)(x)
t.add(ground(-1, 113, crat)).hz(29, 35, .4).hz(66, 74, .4)
t.add(R(44, 3, 47, 5.5), R(86, 3, 90, 6), P((92, 3), (97, 7), (97, 3)))
t.add(R(100, 9, 104, 9.7), R(104, 14, 108.5, 14.7), R(97, 19, 102, 19.7))
for i, (x, y, rx) in enumerate([(92, 18.5, 3), (80, 20.5, 2.6), (68, 18.5, 3.4), (55, 21, 2.4), (43, 19, 3), (30, 21, 2.6), (18, 19, 3)]):
    t.add(blob(x, y, rx, .9, i * 2))
for i, (x, y) in enumerate([(74, 29), (48, 30), (24, 29)]): t.add(blob(x, y, 4, 1.6, i + 4))
t.hz(66.5, 69.5, 19.2, .6)
t.lanes = [(0, 26, 3), (38, 64, 3), (76, 99, 3)]
t.line = [(10, 4), (26, 4), (32, 6.5), (38, 4), (45.5, 7), (52, 5.5), (62, 4), (70, 7), (78, 4), (88, 7.5), (94.5, 7), (102, 11), (106, 16), (99.5, 21), (92, 20.5),
          (80, 22.5), (68, 21.5), (55, 23), (43, 21), (30, 23), (18, 21), (8, 18), (4, 10), (4, 4)]
t.gate = [10, 3, 12]; t.shaft = [97, 110, 8, 20]
t.sign(32, 9, ['SALTO', 'LUNARE!'], w=4.2).sign(70, 9.5, ['SALTO', 'LUNARE!'], w=4.2).rope(62, 25).arrow(4, 12, -1)
t.boxes = [[16, 4.4], [52, 6], [82, 4.4], [80, 22], [43, 20.6], [18, 20.6]]
OUT.append(t.build())

# ======================= 10. NUVOLE: isole sospese, nessun pavimento =======================
t = Track('sky', 'Nuvole Arcobaleno', 112, 34, TH['sky'], hazard='bolt')
t.hz(-1, 113, -.5, 1.2)
isl = [(4, 22, 3), (26, 32, 4.5), (36, 41, 2.5), (45, 52, 5.5), (57, 62, 3.5), (67, 74, 6), (79, 85, 4), (90, 97, 2.5), (100, 111.9, 3)]
for a, b, y in isl: t.add(blob((a + b) / 2, y - .9, (b - a) / 2, 1, a))
t.pad('b', 103, 104.6, 3.4).pad('b', 41.5, 43, 0.5)
t.add(blob(107, 13, 3.2, .9, 9), blob(98, 18.5, 3.5, 1, 2))
top = [(84, 92, 20), (70, 77, 22), (56, 63, 20.5), (42, 49, 22.5), (28, 35, 21), (14, 21, 22.5), (2, 9, 20)]
for a, b, y in top: t.add(blob((a + b) / 2, y - .9, (b - a) / 2, 1, a + 1))
for x, y in [(80, 30.5), (56, 31), (31, 30.5)]: t.add(blob(x, y, 5, 1.6, x))
t.pad('s', 58, 60.6, 21.2, -1).hz(72, 74, 22.6, .6).hz(17, 19, 23.1, .6)
t.lanes = [(5, 21, 3), (100, 110, 3)]
t.line = [(10, 4), (20, 4), (29, 5.6), (38.5, 3.6), (48.5, 6.6), (59.5, 4.6), (70.5, 7.1), (82, 5.1), (93.5, 3.6), (103, 4), (107, 14.5), (98, 20), (88, 21.2),
          (73.5, 23.2), (59.5, 21.7), (45.5, 23.7), (31.5, 22.2), (17.5, 23.7), (5.5, 21.2), (4, 12), (8, 4)]
t.gate = [10, 3, 14]; t.shaft = [97, 112, 4, 20]
t.sign(103.8, 7, ['SALTA', 'SU!'], w=3.4).rope(31, 26).rope(56, 26.5).arrow(4, 15, -1)
t.boxes = [[14, 4.3], [48.5, 6.5], [82, 5], [88, 21.3], [59.5, 21.8], [31.5, 22.3]]
OUT.append(t.build())

OUT = [o for o in OUT if o[0]['id'] in KEEP]
out = {'tracks': [a for a, b in OUT], 'ui': [b for a, b in OUT]}
json.dump(out, open(os.path.join(ROOT, 'src', 'tracks_gen.json'), 'w'), separators=(',', ':'))
print(len(OUT), 'schemi:', ', '.join(a['id'] for a, b in OUT))

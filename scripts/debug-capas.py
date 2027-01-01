"""Uso: pip install numpy scipy pillow && python3 scripts/debug-capas.py

Debug en gris, por capas para animarlo: cuerpo, cola, oreja y ojos (máscaras + medidas de las pupilas)."""
import json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

import os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'img', 'debug') + os.sep
src = Image.open(os.path.join(ROOT, 'img', 'hero.png')).convert('RGBA')
ink_rgba = np.array(src).astype(float)
H, W = ink_rgba.shape[:2]
a = ink_rgba[..., 3] / 255
ink = a > 0.35
yy, xx = np.mgrid[0:H, 0:W]

# ── relleno gris (como la imagen de referencia) ──
closed = nd.binary_closing(ink, structure=np.ones((3, 3)), iterations=9)
sil = nd.binary_fill_holes(closed)
sil = nd.binary_opening(sil, iterations=6)
lab, n = nd.label(sil); sil = lab == (np.argmax(nd.sum(sil, lab, range(1, n + 1))) + 1)
sil = nd.binary_erosion(sil, iterations=3)
y = (yy / (H - 1))[..., None]; x = (xx / (W - 1))[..., None]
top, mid, bot = np.array([222, 226, 229.]), np.array([196, 200, 204.]), np.array([150, 155, 162.])
col = np.where(y < .5, top + (mid - top) * (y / .5), mid + (bot - mid) * ((y - .5) / .5))
col = np.clip(col + (np.exp(-((x * .55 + y - .62) / .07) ** 2) * 14), 0, 255)
fa = np.array(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))) / 255

# ── ojos: forma del blanco (con el hueco de la pupila cerrado) y la pupila ──
eyes = {}
disk = lambda r: (np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r)
for name, seed, box in (('l', (283, 362), (330, 230, 430, 310)), ('r', (285, 528), (500, 235, 585, 312))):
    x0, y0, x1, y1 = box
    free = ~ink & sil
    free[:y0] = False; free[y1:] = False; free[:, :x0] = False; free[:, x1:] = False
    lab, _ = nd.label(free)
    comp = lab == lab[seed]
    shape = nd.binary_closing(np.pad(comp, 20), structure=disk(14))[20:-20, 20:-20]
    pupil = shape & ~comp & ink
    pl, _ = nd.label(pupil); sizes = nd.sum(pupil, pl, range(1, pl.max() + 1)); pupil = pl == (np.argmax(sizes) + 1)
    sy, sx = np.where(shape); py, px = np.where(pupil)
    eyes[name] = dict(shape=shape, box=(int(sx.min()), int(sy.min()), int(sx.max()) + 1, int(sy.max()) + 1),
                      pupil=(int(px.min()), int(py.min()), int(px.max()) + 1, int(py.max()) + 1))

eye_all = eyes['l']['shape'] | eyes['r']['shape']
eye_soft = nd.binary_dilation(eye_all, iterations=1)

# ── capa completa en gris (sin pupilas: las pone la web para que miren) ──
ink_a = a.copy()
ink_a[eye_soft] = 0                               # quitamos la tinta de las pupilas dentro del ojo
eye_col = np.array([232, 235, 238.])
fill_rgb = np.where(eye_all[..., None], eye_col, col)
fill_a = np.maximum(fa, eye_all.astype(float))

def compose(mask):
    """tinta sobre relleno, multiplicado por la máscara (0..1)"""
    fA = fill_a * mask; iA = ink_a * mask
    outA = iA + fA * (1 - iA)
    rgb = (ink_rgba[..., :3] * iA[..., None] + fill_rgb * (fA * (1 - iA))[..., None]) / np.maximum(outA, 1e-6)[..., None]
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), outA * 255]).astype(np.uint8), 'RGBA')

def band(dist, width):
    """0 por encima del corte, sube a 1 a lo largo de width px por debajo"""
    return np.clip(dist / width, 0, 1)

# cola: la parte de arriba (por encima de y≈600, x<265) se mueve; banda suave de 50 px
tail_region = (xx < 266) & (yy >= 338) & ~((xx >= 212) & (yy < 402))
d_tail = yy - 585.0                              # >0 por debajo del corte
tail_w = np.where(tail_region, 1 - band(d_tail - 22, 40), 0)   # opaca hasta 22 px bajo el corte, luego se funde
# oreja derecha: por encima de la línea (548,78)→(695,146)
line_y = 78 + (xx - 548) * (68 / 147)
ear_region = (xx > 530)
d_ear = yy - line_y
ear_w = np.where(ear_region & (yy < 190), 1 - band(d_ear + 6, 26), 0)

body_keep = np.ones((H, W))
body_keep[tail_region] = np.clip(d_tail / 22, 0, 1)[tail_region]   # el cuerpo entra suave bajo la cola
body_keep[ear_region & (d_ear < -6) & (yy < 190)] = 0
body_keep = np.array(Image.fromarray((body_keep * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))) / 255

os.makedirs(OUT, exist_ok=True)
layers = {'cuerpo': body_keep, 'cola': tail_w, 'oreja': ear_w}
for k, m in layers.items():
    im = compose(m)
    im.save(OUT + k + '.webp', quality=88, method=6, alpha_quality=95)

# máscaras de los ojos (recortadas a su caja)
meta = {'w': W, 'h': H, 'eyes': {}}
for k, e in eyes.items():
    x0, y0, x1, y1 = e['box']
    m = e['shape'][y0:y1, x0:x1]
    al = Image.fromarray((m * 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(.6))
    mk = Image.new('RGBA', al.size, (0, 0, 0, 0)); mk.putalpha(al); mk.save(OUT + f'ojo-{k}.png', optimize=True)
    meta['eyes'][k] = {'box': e['box'], 'pupil': e['pupil']}
print(json.dumps(meta))

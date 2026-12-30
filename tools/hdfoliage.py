# Builds assets/hd/foliage.png: a 2x2 atlas of leaf cards for the HD look, composed from single leaves and blades
# photographed by ambientCG (CC0): tile 0 summer leaves (LeafSet024), tile 1 autumn leaves (LeafSet030), tile 2 a pine
# branch (PineNeedles001), tile 3 a grass tuft (Foliage001). Alpha comes from the sets' opacity maps.
# Usage: python -I tools/hdfoliage.py <folder holding LeafSet024/, LeafSet030/, PineNeedles001/, Foliage001/ (the 1K-PNG zips unpacked)>
import sys, os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'hd', 'foliage.png')
TS = 512
random.seed(7)

def parts(name, min_px=600):
    c = Image.open(os.path.join(src, name, name + '_1K-PNG_Color.png')).convert('RGB')
    a = Image.open(os.path.join(src, name, name + '_1K-PNG_Opacity.png')).convert('L')
    A = np.array(a) > 40
    lab, n = ndimage.label(A)
    out = []
    for s in ndimage.find_objects(lab):
        h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
        if h * w < min_px: continue
        box = (s[1].start, s[0].start, s[1].stop, s[0].stop)
        im = c.crop(box).convert('RGBA'); im.putalpha(a.crop(box)); out.append(im)
    return out

def put(tile, im, x, y, scale, ang, dark=1.0, sat=1.0, hue=None):
    im = im.resize((max(2, int(im.width * scale)), max(2, int(im.height * scale))), Image.LANCZOS)
    if dark != 1.0 or sat != 1.0:
        al = im.getchannel('A'); rgb = im.convert('RGB')
        rgb = ImageEnhance.Brightness(rgb).enhance(dark); rgb = ImageEnhance.Color(rgb).enhance(sat)
        if hue is not None:
            arr = np.array(rgb).astype(np.float32); arr *= np.array(hue, np.float32); rgb = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        im = rgb.convert('RGBA'); im.putalpha(al)
    im = im.rotate(ang, resample=Image.BICUBIC, expand=True)
    tile.alpha_composite(im, (int(x - im.width / 2), int(y - im.height / 2)))

def leaf_cluster(leaves, n, size, tints):
    t = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    # twigs first
    d = ImageDraw.Draw(t)
    for k in range(5):
        a = random.uniform(0, 2 * math.pi); r = random.uniform(120, 200)
        d.line([(TS / 2, TS / 2), (TS / 2 + math.cos(a) * r, TS / 2 + math.sin(a) * r)], fill=(70, 52, 36, 255), width=5)
    for i in range(n):
        f = i / n  # later leaves are on top and lit
        r = (1 - f * .55) * 200 * math.sqrt(random.random())
        a = random.uniform(0, 2 * math.pi); x = TS / 2 + math.cos(a) * r; y = TS / 2 + math.sin(a) * r
        lf = random.choice(leaves); sc = size / max(lf.width, lf.height) * random.uniform(.75, 1.2)
        tint = random.choice(tints)
        put(t, lf, x, y, sc, math.degrees(-a) - 90 + random.uniform(-35, 35), dark=.55 + .55 * f, sat=random.uniform(.85, 1.1), hue=tint)
    return t

def pine_branch(strands):
    t = Image.new('RGBA', (TS, TS), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    x0, y0, x1, y1 = TS / 2, TS - 20, TS / 2, 30
    d.line([(x0, y0), (x1, y1)], fill=(78, 58, 40, 255), width=7)
    for side in (0, 1):
        for i in range(44):
            f = i / 44; y = y0 + (y1 - y0) * f; w = 1 - f * .7
            for s in (-1, 1):
                st = random.choice(strands); sc = 150 * w / max(st.width, st.height) * random.uniform(.8, 1.1)
                ang = 90 + s * random.uniform(35, 60) if st.width < st.height else (0 if s > 0 else 180) + s * random.uniform(20, 40)
                put(t, st, x0 + s * 52 * w, y, sc, ang, dark=.75 + .6 * f * random.uniform(.8, 1.1) + side * .15, sat=.5, hue=(.45, .95, .5))
    return t

def grass_tuft(blades):
    t = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    for i in range(60):
        bl = random.choice(blades)
        if bl.width > bl.height: bl = bl.rotate(90, expand=True)
        h = random.uniform(150, 330); sc = h / bl.height
        lean = random.uniform(-40, 40); f = i / 60
        im = bl.resize((max(2, int(bl.width * sc)), int(h)), Image.LANCZOS)
        rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(.6 + .6 * f); al = im.getchannel('A'); im = rgb.convert('RGBA'); im.putalpha(al)
        im = im.rotate(lean, resample=Image.BICUBIC, expand=True)
        x = TS / 2 + random.uniform(-90, 90) + math.sin(math.radians(lean)) * h / 2
        t.alpha_composite(im, (int(x - im.width / 2), int(TS - 6 - im.height)))
    return t

leaves = parts('LeafSet024'); oak = parts('LeafSet030'); pine = parts('PineNeedles001', 200); blades = parts('Foliage001', 300)
print('pieces', len(leaves), len(oak), len(pine), len(blades))
A = Image.new('RGBA', (TS * 2, TS * 2), (0, 0, 0, 0))
A.alpha_composite(leaf_cluster(leaves, 230, 72, [None, (1, 1, 1), (.95, 1.05, .85), (1.08, 1.04, .8)]), (0, 0))
A.alpha_composite(leaf_cluster(oak + oak + leaves, 240, 72, [(1, 1, 1), (1.35, .85, .4), (1.4, 1.0, .35), (1.2, .6, .4)]), (TS, 0))
A.alpha_composite(pine_branch(pine), (0, TS))
A.alpha_composite(grass_tuft(blades), (TS, TS))
# fill transparent texels with nearby colour so mip levels do not darken the edges
arr = np.array(A).astype(np.float32); al = arr[..., 3:4] / 255.
rgb = arr[..., :3] * al; wsum = al.copy()
for _ in range(5):
    rgb = ndimage.uniform_filter(rgb, size=(9, 9, 1)); wsum = ndimage.uniform_filter(wsum, size=(9, 9, 1))
fill = rgb / np.maximum(wsum, 1e-4)
arr[..., :3] = np.where(al > .02, arr[..., :3], fill)
Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(out, optimize=True)
print(out, os.path.getsize(out) // 1024, 'kB')

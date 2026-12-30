# Packs the Poly Haven (CC0) photo textures into the atlases the HD renderer uses (assets/hd/).
#   python tools/hdatlas.py <folder with the downloaded textures>
# Colour atlas: the photos. Normal atlas: R,G = normal x,y; B = roughness.
import os, sys, glob
from PIL import Image
src = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'hd')
def find(name, kind):
    for p in glob.glob(os.path.join(src, name, 'textures', '*')):
        b = os.path.basename(p)
        if kind == 'diff' and ('_diff_' in b or '_diffuse_' in b): return p
        if kind in b and kind != 'diff': return p
def tile(name, size):
    c = Image.open(find(name, 'diff')).convert('RGB').resize((size, size), Image.LANCZOS)
    n = Image.open(find(name, '_nor_gl_')).convert('RGB').resize((size, size), Image.LANCZOS)
    r = find(name, '_rough_'); a = find(name, '_arm_')
    rough = Image.open(r).convert('L') if r else Image.open(a).convert('RGB').split()[1]
    rough = rough.resize((size, size), Image.LANCZOS)
    nr, ng, _ = n.split()
    return c, Image.merge('RGB', (nr, ng, rough))
def atlas(names, cols, size, fn):
    rows = (len(names) + cols - 1) // cols
    C = Image.new('RGB', (cols * size, rows * size)); N = Image.new('RGB', (cols * size, rows * size))
    for i, nm in enumerate(names):
        c, n = tile(nm, size); C.paste(c, ((i % cols) * size, (i // cols) * size)); N.paste(n, ((i % cols) * size, (i // cols) * size))
    C.save(os.path.join(out, fn + '_c.jpg'), quality=86); N.save(os.path.join(out, fn + '_n.jpg'), quality=90)
os.makedirs(out, exist_ok=True)
atlas(['sparse_grass', 'asphalt_02', 'stony_dirt_path', 'concrete_pavement', 'wood_floor_worn', 'forest_floor'], 4, 512, 'ground')
atlas(['painted_plaster_wall', 'red_brick_03', 'weathered_plank_siding', 'clay_roof_tiles', 'bark_brown_02', 'forest_leaves_02', 'rusty_metal_02', 'concrete_wall_008'], 4, 512, 'world')
print('ok')

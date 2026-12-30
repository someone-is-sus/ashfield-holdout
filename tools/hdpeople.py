# Packs the HD people model into assets/hd/people.glb: the Quaternius Universal Base Characters body (CC0) with
# a few clips from the Universal Animation Library (CC0). Hair and eye meshes are dropped (the game paints hair, clothes
# and zombie skin in the shader), textures are cut to the normal map at 512 px.
# Usage: python tools/hdpeople.py <folder with Superhero_Male_FullBody.gltf/.bin and T_*.png> <anims.glb>
import json, struct, sys, io, os
from PIL import Image

CLIPS = ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sword_Attack', 'Pistol_Idle_Loop', 'Pistol_Shoot', 'Death01', 'Hit_Chest', 'Punch_Cross', 'Driving_Loop']
src, anim_path = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'hd', 'people.glb')

g = json.load(open(os.path.join(src, 'Superhero_Male_FullBody.gltf')))
binb = open(os.path.join(src, g['buffers'][0]['uri']), 'rb').read()
f = open(anim_path, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; a = json.loads(f[20:20 + jl]); abin = f[20 + jl + 8:]

data = bytearray(); views = []; accs = []
def add_bytes(b, target=None):
    while len(data) % 4: data.append(0)
    off = len(data); data.extend(b); v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(b)}
    if target: v['target'] = target
    views.append(v); return len(views) - 1
def copy_acc(src_g, src_bin, i, target=None):
    A = dict(src_g['accessors'][i]); V = src_g['bufferViews'][A['bufferView']]
    comp = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}[A['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[A['type']]
    stride = V.get('byteStride', comp * n); start = V.get('byteOffset', 0) + A.get('byteOffset', 0)
    raw = b''.join(src_bin[start + k * stride: start + k * stride + comp * n] for k in range(A['count'])) if stride != comp * n else src_bin[start:start + A['count'] * comp * n]
    A['bufferView'] = add_bytes(raw, target); A.pop('byteOffset', None); accs.append(A); return len(accs) - 1

# body mesh only
body = next(i for i, m in enumerate(g['meshes']) if m['name'].startswith('Sphere'))
prim = g['meshes'][body]['primitives'][0]
attrs = {k: copy_acc(g, binb, v, 34962) for k, v in prim['attributes'].items() if k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0', 'TANGENT')}
idx = copy_acc(g, binb, prim['indices'], 34963)
# normal map 512
img = Image.open(os.path.join(src, 'T_Superhero_Male_Normal.png')).convert('RGB').resize((512, 512), Image.LANCZOS)
bio = io.BytesIO(); img.save(bio, 'JPEG', quality=88); iv = add_bytes(bio.getvalue())
mesh = {'name': 'Body', 'primitives': [{'attributes': attrs, 'indices': idx, 'material': 0}]}
mat = {'name': 'Body', 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': .8}, 'normalTexture': {'index': 0}}
# nodes: keep all, point the body mesh node at the new mesh, drop the others
nodes = []
for n in g['nodes']:
    n = dict(n)
    if 'mesh' in n:
        if n['mesh'] == body: n['mesh'] = 0
        else: n.pop('mesh'); n.pop('skin', None)
    nodes.append(n)
skins = []
for s in g['skins']:
    s = dict(s); s['inverseBindMatrices'] = copy_acc(g, binb, s['inverseBindMatrices']); skins.append(s)
for n in nodes:
    if 'skin' in n: n['skin'] = 0
# animations: retarget by node name onto our nodes
byname = {n.get('name'): i for i, n in enumerate(nodes)}
anims = []
for an in a['animations']:
    if an['name'] not in CLIPS: continue
    samplers = []; chans = []; cache = {}
    for ch in an['channels']:
        tn = a['nodes'][ch['target']['node']].get('name')
        if tn not in byname: continue
        if ch['target']['path'] == 'scale': continue
        s = an['samplers'][ch['sampler']]
        key = (s['input'],)
        if key not in cache: cache[key] = copy_acc(a, abin, s['input'])
        samplers.append({'input': cache[key], 'output': copy_acc(a, abin, s['output']), 'interpolation': s.get('interpolation', 'LINEAR')})
        chans.append({'sampler': len(samplers) - 1, 'target': {'node': byname[tn], 'path': ch['target']['path']}})
    anims.append({'name': an['name'], 'samplers': samplers, 'channels': chans})
print('clips', [x['name'] for x in anims])
while len(data) % 4: data.append(0)
G = {'asset': {'version': '2.0', 'generator': 'hdpeople.py'}, 'scene': 0, 'scenes': g['scenes'], 'nodes': nodes, 'meshes': [mesh], 'skins': skins,
     'materials': [mat], 'textures': [{'source': 0}], 'images': [{'bufferView': iv, 'mimeType': 'image/jpeg'}],
     'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(data)}], 'animations': anims}
js = json.dumps(G, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(data)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(data)) + b'BIN\x00' + bytes(data)
open(out, 'wb').write(glb); print('wrote', out, len(glb))

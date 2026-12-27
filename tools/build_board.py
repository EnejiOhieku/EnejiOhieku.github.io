#!/usr/bin/env python3
"""Turn the Tarsus main board's fabrication files into a GLB and layer pictures for the website's board viewer.

usage: python3 tools/build_board.py <path to a Tarsus checkout> <out folder>      (needs cascadio, trimesh, gerbonara, cairosvg, pillow)

Parts come from the STEP file, one mesh per functional group. Copper, mask and silkscreen are the Gerber files themselves.
"""
import csv, json, pathlib, re, sys, tempfile, warnings
import numpy as np, trimesh, cascadio, cairosvg
from PIL import Image, ImageChops
warnings.filterwarnings('ignore')
from gerbonara import LayerStack
from gerbonara.utils import MM

ROOT, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
FAB = ROOT / 'electronics/tarsus_main_board/fabrication'
W, H, PX = 86, 68, 24       # board in mm, pixels per mm
GROUPS = [   # first match wins
    ('vision', r'^(U8|U_CAM|C_CAM|R_CAM|J_CAM|J_TOF|C_U8|C_VIS|R_VIS|SW_RST_VIS|SW_VIS|R_XCLK|FB1)'),
    ('servo_power', r'(10A|SERVO_BULK|^R_EN|^R_MODE|^C_FF|^LED_5V5|^R_LED_5V5)'),
    ('logic_power', r'(3V3|TOF)'),
    ('battery', r'^(U3|J_BAT|J4|J1$|F1|F2|D_TVS|C_BAT|C_VBAT|C_VBUS|L2|R_CHG|LED_CHG|LED_FULL|TH1|R_CC|U_ESD|U_USB_SW|C_USB_SW|SW_USB|J_SW_EXT|R_SEL)'),
    ('servo_out', r'^(U5|U6|J_L\d|C_PCA|R_OE)'),
    ('sensing', r'^(U7|C_MPU|J_FSR|C_FSR|R_FSR|R_DIV|C_DIV)'),
    ('main', r'.')]


def group(ref): return next(g for g, rx in GROUPS if re.search(rx, ref))


# --- parts ---
with tempfile.TemporaryDirectory() as d:
    glb = f'{d}/board.glb'
    cascadio.step_to_glb(str(FAB / 'tarsus_main_board.step'), glb, tol_linear=0.06, tol_angular=0.6, merge_primitives=True)
    b = open(glb, 'rb').read(); nodes = json.loads(b[20:20 + int.from_bytes(b[12:16], 'little')])['nodes']
    src = trimesh.load(glb)
value = {r['Refs']: r['Value'] for r in csv.DictReader(open(FAB / 'tarsus_main_board-bom.csv'))}
parent = {c: i for i, n in enumerate(nodes) for c in n.get('children', ())}
tf = src.graph.transforms
meshes, info = {}, {}
for node in src.graph.nodes_geometry:
    # climb to the reference designator that KiCad wrote into the STEP file
    ref, n = None, node
    while n is not None:
        if n in value: ref = n; break
        n = tf.parents.get(n)
    T, g = src.graph[node]
    if ref is None:
        print('skipped', node, g); continue
    if ref in ('U1', 'U8') and not re.search(r'uid__|ShieldBox|IPEX\.STEP', g): continue     # hidden under the metal shield
    m = src.geometry[g].copy(); m.apply_transform(T)
    m.apply_transform([[1e3, 0, 0, -W / 2], [0, 0, 1e3, 0], [0, -1e3, 0, -H / 2], [0, 0, 0, 1]])       # mm, centred, Y up
    mat = getattr(m.visual, 'material', None); c = getattr(mat, 'baseColorFactor', None)
    c = [200, 200, 195, 255] if c is None else [int(x) for x in np.r_[np.asarray(c, float)[:3], 255]]
    m.visual = trimesh.visual.ColorVisuals(m, vertex_colors=np.tile(np.uint8(c), (len(m.vertices), 1)))
    meshes.setdefault(group(ref), []).append(m)
    lo, hi = m.bounds
    e = info.setdefault(ref, [ref, value[ref], group(ref), lo, hi]); e[3] = np.minimum(e[3], lo); e[4] = np.maximum(e[4], hi)
scene = trimesh.Scene()
for g, ms in meshes.items():
    m = trimesh.util.concatenate(ms); scene.add_geometry(m, node_name=g); print(g, len(m.faces), len([i for i in info.values() if i[2] == g]))
missing = set(value) - set(info); print('no 3D model:', sorted(missing))
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'board.glb').write_bytes(scene.export(file_type='glb', include_normals=True))

# --- layers ---
stack = LayerStack.open(str(FAB / 'tarsus_main_board-gerbers.zip'))
box = ((0, -H), (W, 0))


def picture(layer):
    png = cairosvg.svg2png(bytestring=str(layer.to_svg(force_bounds=box, arg_unit=MM, fg='#fff', bg='#000')).encode(), output_width=W * PX, output_height=H * PX)
    import io
    im = Image.open(io.BytesIO(png)).convert('RGBA'); bg = Image.new('RGBA', im.size, '#000'); bg.alpha_composite(im)
    return bg.convert('L')


outline = Image.new('L', (W * PX, H * PX), 255)
drills = [picture(d) for d in stack.drill_layers]
solid = outline
for d in drills: solid = ImageChops.multiply(solid, ImageChops.invert(d))
for (side, use), name in {('top', 'copper'): 'f_cu', ('inner_1', 'copper'): 'in1', ('inner_2', 'copper'): 'in2', ('bottom', 'copper'): 'b_cu',
                          ('top', 'mask'): 'f_mask', ('bottom', 'mask'): 'b_mask', ('top', 'silk'): 'f_silk', ('bottom', 'silk'): 'b_silk'}.items():
    im = picture(stack.graphic_layers[side, use])
    if use == 'mask' and np.asarray(im).mean() < 128: im = ImageChops.invert(im)        # white where there is mask
    ImageChops.multiply(im, solid).save(OUT / f'{name}.webp', quality=70, method=6)
holes = []
for d in stack.drill_layers:
    for o in d.objects:
        try: r = o.tool.diameter; x, y = o.x, o.y
        except AttributeError: continue
        if r >= 0.75: holes.append([round(float(x) - W / 2, 3), round(-float(y) - H / 2, 3), round(float(r) / 2, 3)])
(OUT / 'board.json').write_text(json.dumps({'size': [W, H, 1.6], 'holes': holes, 'parts': [
    [r, v, g, *np.round(lo, 2).tolist(), *np.round(hi, 2).tolist()] for r, v, g, lo, hi in info.values()]}, separators=(',', ':')))
print(len(info), 'parts,', len(holes), 'large holes')

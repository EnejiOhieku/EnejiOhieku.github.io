#!/usr/bin/env python3
"""Turn the Tarsus CAD exports into one GLB for the website's robot viewer.

usage: python3 tools/build_robot.py <path to a Tarsus checkout> <out.glb>      (needs numpy, trimesh, scipy, networkx)

Placement comes from cad/spider_assembly.sc, shapes from cad/exports/*.stl and colours from each part's own .sc file, so
the viewer shows the same robot as the CAD. Each different part is stored once. robot.json lists where every copy goes,
in millimetres, in the frame of the link it moves with, at the zero pose (femur level, shin vertical).
"""
import json, pathlib, sys, zipfile
import numpy as np, trimesh

ROOT, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
CAD = ROOT / 'cad'
LEGS = {'fr': 'rf', 'mr': 'rm', 'rr': 'rr', 'fl': 'lf', 'ml': 'lm', 'rl': 'lr'}      # CAD name -> name in the software
FRAME = {'coxa': 'coxa', 'horn_yaw': 'coxa', 'horn_femur': 'coxa', 'femur': 'femur', 'servo_femur': 'femur', 'servo_knee': 'femur',
         'bush_femur': 'femur', 'bush_knee': 'femur', 'tibia': 'tibia', 'horn_knee': 'tibia', 'foot': 'foot'}


def look(part):
    """[(body name, colour)] of a part, one entry if the whole part has one colour"""
    bodies = json.loads(zipfile.ZipFile(CAD / f'{part}.sc').read('document.json'))['appearances']['bodies']
    if len({tuple(b['color']) for b in bodies.values()}) == 1: return [(None, next(iter(bodies.values()))['color'])]
    return [(n, b['color']) for n, b in bodies.items()]


def mesh(part, body, rgb):
    m = trimesh.load(CAD / 'exports' / (f'{part}.stl' if body is None else f'{part}_{body}.stl'))
    m.merge_vertices(); m.update_faces(m.nondegenerate_faces())
    m = trimesh.graph.smooth_shade(m, angle=np.radians(32), facet_minarea=None)       # round parts smooth, printed edges sharp
    m.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(
        name=f'{part}_{body or "all"}', baseColorFactor=[*rgb[:3], 255], metallicFactor=0.0, roughnessFactor=0.6))
    return m


doc = json.loads(zipfile.ZipFile(CAD / 'spider_assembly.sc').read('document.json'))
part_of = {int(k): v['path'][:-3] for k, v in doc['links'].items()}
occ = {o['name'].split(':')[0]: (part_of[o['component']], np.array(o['transform'], float).T) for o in doc['occurrences']}

scene, items = trimesh.Scene(), []
for part in sorted({p for p, _ in occ.values()} - {'main_board_ref'}):
    for body, rgb in look(part): scene.add_geometry(mesh(part, body, rgb), node_name=f'{part}__{body or "all"}')
for name, (part, T) in occ.items():
    leg, _, rest = name.partition('_')
    link, frame = 'base', np.eye(4)
    if leg in LEGS and rest in FRAME:
        link = f'{FRAME[rest]}_{LEGS[leg]}'; frame = occ[f'{leg}_{FRAME[rest]}'][1]
    items.append({'name': name, 'part': part, 'link': link, 'matrix': np.round(np.linalg.inv(frame) @ T, 5).T.ravel().tolist()})
OUT.write_bytes(scene.export(file_type='glb', include_normals=True))
OUT.with_suffix('.json').write_text(json.dumps(items, separators=(',', ':')))
print(len(scene.geometry), 'shapes,', len(items), 'parts,', sum(len(g.faces) for g in scene.geometry.values()), 'triangles stored')

"""Reopen the four models, verify their rigs and import all twelve GLBs."""
import bpy, json, hashlib
from pathlib import Path
src=Path(__file__).resolve().parent
assets=src.parents[1]/'docs/assets/models/exhibits3'
rigs={'anyao':'Timer Caddy TravelCover Flap1 Flap2 Flap3 Flap4','yuanmo':'Dynasties','dafeiyu':'Chronograph Memories','observatory':'Solar Habitat'}
report=[]
def check(p):
    required=rigs[p.name.split('-')[0].split('.')[0]].split()
    assert all(bpy.data.objects.get(k) for k in required),p.name
    assert len(bpy.data.actions)>0,p.name
    triangles=sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH')
    report.append(dict(file=p.name,sha256=hashlib.sha256(p.read_bytes()).hexdigest(),triangles=triangles,rigs=required))
    return triangles
if not bpy.app.background:raise RuntimeError('Use a new background process')
for name in rigs:
    p=src/(name+'.blend')
    assert 'FINISHED' in bpy.ops.wm.open_mainfile(filepath=str(p),load_ui=False)
    check(p)
    img=bpy.data.images.load(str(assets/(name+'.webp')))
    assert img.size[0]>500 and img.pixels[3]<.001
for r in json.loads((src/'manifest.json').read_text()):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p=assets/r['file']
    assert r['bytes']==p.stat().st_size and r['bytes']<1000000
    assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(p))
    assert check(p)==r['triangles']
assert len(report)==16
(src/'verification.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print('PASS: 4 studios, 4 RGBA stills, 12 GLB rigs & triangle counts')

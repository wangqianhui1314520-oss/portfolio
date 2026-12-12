"""Reopen instrument files in a clean Blender instance; compare geometry & digests.
Use: blender -b --factory-startup --python-exit-code 1 -P blender/tem3-core/verify.py
"""
from pathlib import Path
from hashlib import sha256
import bpy, json, struct

source=Path(__file__).resolve().parent
assets=source.parents[1]/'docs/assets/models/tem3'
items=[]
def open_glb(path,reference):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    binary=path.read_bytes()
    end=20+struct.unpack_from('<I',binary,12)[0]
    assert len(binary)==struct.unpack_from('<I',binary,8)[0]
    assert binary[end+4:end+8]==b'BIN\0'
    doc=json.loads(binary[20:end])
    assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(path))
    roots=sorted(o.name for o in bpy.context.scene.objects if not o.parent)
    objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
    triangles=sum(len(o.data.loop_triangles) for o in objects)
    points=[o.matrix_world@v.co for o in objects for v in o.data.vertices]
    data=dict(file=path.name,bytes=len(binary),sha256=sha256(binary).hexdigest(),
        triangles=triangles,materials=len(doc['materials']),primitives=sum(len(m['primitives']) for m in doc['meshes']),
        clips=len(doc['animations']),roots=roots,extentsXYZ=[round(max(p[i] for p in points)-min(p[i] for p in points),3) for i in [0,2,1]])
    if path.name=='badge.glb':
        assert roots==['T_IDENTITY_V19']
        assert sorted(c.name for c in bpy.data.objects['T_IDENTITY_V19'].children)==sorted('T_IDENTITY_V19_'+s for s in reference['roots'])
        assert (assets/'core-low.glb').read_bytes().endswith(binary[end:])
    else:
        assert roots==sorted(reference['roots'])
        assert data['sha256']==reference['sha256']
    assert triangles==reference['triangles']
    assert data['primitives']==reference['primitives']
    items.append(data)

if not bpy.app.background:raise RuntimeError('Background only')
for key in ['core','helix','lab']:
    blend=source/(key+'.blend')
    assert 'FINISHED' in bpy.ops.wm.open_mainfile(filepath=str(blend),load_ui=False)
    assert bpy.context.scene.camera and bpy.data.actions
    data=dict(file=blend.name,bytes=blend.stat().st_size,sha256=sha256(blend.read_bytes()).hexdigest(),
        objects=len(bpy.context.scene.objects),actions=len(bpy.data.actions),images=[])
    for path in (assets/(key+'.webp'),source/(key+'-quarter.webp'),source/(key+'-back.webp')):
        image=bpy.data.images.load(str(path))
        assert image.size[0]>256 and image.channels==4
        assert image.pixels[3]<.01
        data['images'].append(dict(file=path.name,bytes=path.stat().st_size,sha256=sha256(path.read_bytes()).hexdigest(),size=list(image.size)))
    items.append(data)
    refs=json.loads((source/(key+'.json')).read_text(encoding='utf-8'))
    for ref in refs:open_glb(assets/ref['name'],ref)
    if key=='core':open_glb(assets/'badge.glb',refs[0])
(source/'verification.json').write_text(json.dumps(items,indent=2),encoding='utf-8')
for item in items:print(item['file'],item.get('triangles','editable'),item.get('extentsXYZ',''),item.get('roots',''))
print('PASS: 3 editable studios, 9 RGBA stills, 9 web models and the gallery badge')

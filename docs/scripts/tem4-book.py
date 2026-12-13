"""TEM 4 · 星笺 / Qianyuan: original digital binding. Run with Blender 5.3 --background."""
import importlib.util, bpy, sys, json, struct
from math import sin, cos, pi, tau
from collections import defaultdict
from pathlib import Path
from mathutils import Vector
sys.dont_write_bytecode=True
here=Path(__file__).resolve().parent
root=here.parents[1]
src=root/'blender/tem4-book'
src.mkdir(parents=True,exist_ok=True)
out=root/'docs/assets/models/exhibits3'
spec=importlib.util.spec_from_file_location('atelier',here/'tem4-pcb.py')
studio=importlib.util.module_from_spec(spec); spec.loader.exec_module(studio)
o=studio.o
from math import hypot
box,pivot,mat,decal,disc,ring,stroke=o.box,o.pivot,o.material,o.decal,o.disc,o.ring,studio.stroke

def letters(parent,m,s,center,height,font,axis=-1):
    typ=bpy.data.curves.new(s,'FONT')
    typ.body='\n'.join(s)
    typ.size=height
    typ.font=font
    typ.space_line=1.18
    typ.align_x='CENTER';typ.align_y='CENTER'
    typ.resolution_u=1
    typ.materials.append(m)
    ob=bpy.data.objects.new(s,typ)
    bpy.context.collection.objects.link(ob)
    ob.location=center
    ob.parent=parent
    if axis>0:ob.rotation_euler[1]=pi
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    bpy.ops.object.convert(target='MESH')

def make(level):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    o.batch=defaultdict(lambda:([],[]));o.level=level
    s=bpy.context.scene;s.frame_end=144;s.render.fps=24
    base=pivot('Qianyuan')
    cover=pivot('FrontLeaf',(-1.20,0,.19),base)
    leaf=pivot('PoemLeaf',(-1.18,0,.139),base)
    navy=mat('深蓝缎面','102444',.19,.32)
    edge=mat('靛青书脊','071630',.22,.38)
    ink=mat('墨','272441',.08,.67)
    teal=mat('蓝丝线','306188',.38,.4)
    cyan=mat('月白','9be9ed',.26,.28,.18)
    paper=mat('象牙纸','eddfbb',.025,.63)
    gold=mat('金箔','ffca7b',.59,.29,.12)
    brass=mat('铜丝','a4743d',.52,.37)
    red=mat('朱砂','b7361e',.13,.4)
    font=bpy.data.fonts.load('C:/Windows/Fonts/simkai.ttf')
    box(base,navy,(0,0,-.205),(2.5,3.54,.09),rad=.042,b=.02)
    box(base,edge,(-1.225,0,-.014),(.12,3.535,.43),rad=.051,b=.03)
    n=[6,11,19][level]
    for i in range(n):
        box(base,paper,(0,0,-.16+.279*(i+.5)/n),(2.355+.005*sin(i*3.1),3.403+.011*sin(i*2),.279/n),rad=.022,b=.003)
    for y in [-1.52,-1.41,1.41,1.52]:
        box(base,gold,(-1.225,y,-.014),(.125,.037,.435),rad=.012,b=.01)
    box(base,red,(.59,-1.69,-.06),(.103,.5,.014))
    box(leaf,paper,(1.18,0,0),(2.35,3.4,.018),rad=.022,b=.003)
    box(cover,navy,(1.209,0,.024),(2.48,3.54,.087),rad=.039,b=.014)
    for k in range(2+level):
        inset=.1+k*.034
        for sign in [-1,1]:
            decal(cover,gold if k==0 else brass,(1.21+sign*(1.24-inset),0,.069),.012 if k==0 else .006,3.54-inset*2)
            decal(cover,gold if k==0 else brass,(1.21,sign*(1.77-inset),.069),2.48-inset*2,.012 if k==0 else .006)
    for h in [-1,1]:
        for v in [-1,1]:
            x=1.21+h*.94;y=v*1.48
            for i in range(1+level):
                ring(cover,gold,.09+i*.052,.071,.012,.003,24,x=x,y=y)
            decal(cover,gold,(x,y,.074),.067,.067,pi/4)
    # A celestial astrolabe embossed in the binding.
    for i,r in enumerate([.706,.757,.867,.912]):
        ring(cover,teal if i%2==0 else gold,r,.073,.011,.004,[56,80,96][level],x=1.21,y=.25)
    for i in range(48+24*level):
        a=i*tau/(48+24*level)
        decal(cover,cyan if i%3==0 else brass,(1.21+.813*cos(a),.25+.813*sin(a),.075),.091 if i%3==0 else .041,.009,a)
    for h in [-1,1]:
        for j in range(1+level):
            a=.24+j*.035
            path=[(1.21+h*(.49+a*cos(tau*i/42)),.25+.626*sin(tau*i/42)) for i in range(43)]
            stroke(cover,teal,.073,.012,*path)
            for i in (0,7,33):
                x,y=path[i]
                decal(cover,gold,(x,y,.078),.04,.04,pi/4)
    # Folded mountain ridges with metallic highlights.
    for i in range(3+level):
        line=[(.26+j*.038,-1.27+.051*i+.08*sin(.4*j+i)+.07*sin(.19*j)) for j in range(51)]
        stroke(cover,teal if i%2 else gold,.076,.012,*line)
    for sign in [-1,1]:
        for y in [-.57,1.08]:
            decal(cover,gold,(1.21,y,.078),.09,.09,pi/4)
            decal(cover,gold,(1.21,y,.079),.018,.235)
    letters(cover,gold,'乾元诗集',(1.21,.25,.082),.286,font)
    # Inside liner, a short excerpt supplied by the portfolio itself.
    for p,x,z in [(base,0,.122),(leaf,1.18,.011)]:
        for side in (-1,1):
            decal(p,brass,(x+side*1.02,0,z),.009,3.07)
            decal(p,brass,(x,side*1.533,z),2.05,.009)
        decal(p,red,(x+.76,-1.23,z),.154,.154)
    letters(leaf,ink,'梦君令',(1.18,.35,.014),.236,font)
    letters(base,ink,'明月皎',(.22,.32,.125),.261,font)
    letters(base,ink,'清风拂',(-.225,-.14,.125),.261,font)
    # Delicate inlay on the verso of the plate.
    for x in [.44,1.93]:
        box(leaf,brass,(x,0,-.01),(.009,2.8,.005))
    letters(leaf,ink,'梦君令',(1.17,.08,-.016),.229,font,1)
    o.animate(cover,'rotation_euler',1,[(1,0),(40,-2.65),(114,-2.65),(144,0)])
    o.animate(leaf,'rotation_euler',1,[(1,0),(43,0),(71,-2.42),(84,-2.42),(110,0),(144,0)])
    o.build_panels();s.frame_set(1)
    return s

if __name__=='__main__':
    assert bpy.app.background
    records=[]
    names={'Qianyuan','FrontLeaf','PoemLeaf'}
    for level,key in enumerate(('low','mid','high')):
        s=make(level)
        path=out/('poetry-'+key+'.glb')
        bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=True,export_animation_mode='SCENE',export_frame_step=4,export_lights=False,export_cameras=False,export_texcoords=False,export_tangents=False,export_skins=False)
        payload=path.read_bytes()
        doc=json.loads(payload[20:20+struct.unpack_from('<I',payload,12)[0]])
        assert names <= {i['name'] for i in doc['nodes']}
        parts=[p for mesh in doc['meshes'] for p in mesh['primitives']]
        records.append(dict(model=path.name,bytes=len(payload),triangles=sum(doc['accessors'][p['indices']]['count']//3 for p in parts),draws=len(parts)))
    studio.studio(s);bpy.context.preferences.filepaths.save_version=0
    s.camera.location=(2.55,-4,11.4)
    s.camera.rotation_euler=(-s.camera.location).to_track_quat('-Z','Y').to_euler()
    s.camera.data.ortho_scale=6.15
    blend=src/'poetry.blend';s.render.filepath=str(out/'poetry.webp')
    bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
    bpy.ops.render.render(write_still=True)
    s.frame_set(78);s.render.filepath=str(src/'verse.webp')
    s.camera.data.ortho_scale=8.4
    s.camera.location.x-=1.1
    bpy.ops.render.render(write_still=True)
    bpy.ops.wm.open_mainfile(filepath=str(blend))
    assert names<=set(bpy.data.objects.keys())
    for rec in records:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(out/rec['model']))
        assert names<=set(bpy.data.objects.keys())
        total=sum(len(f.vertices)-2 for o1 in bpy.data.objects if o1.type=='MESH' for f in o1.data.polygons)
        assert total==rec['triangles']
        rec['reimport']=True
    poster=bpy.data.images.load(str(out/'poetry.webp'))
    assert poster.channels==4 and tuple(poster.size)==(940,738)
    (src/'verification.json').write_text(json.dumps(records,indent=2),encoding='utf8')
    print('PASS: Qianyuan / 1 editable studio, 3 GLBs / 2 renders',records)

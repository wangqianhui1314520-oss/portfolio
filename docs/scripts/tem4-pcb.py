"""TEM 4 — AIRWAVE / stylised teaching board. Visual metaphor, not a schematic.
Run from repo root: blender -b --factory-startup --python-exit-code 1 -P docs/scripts/tem4-pcb.py
"""
from pathlib import Path
from collections import defaultdict
from math import sin,cos,atan2,hypot,pi
import json,struct,sys,importlib.util
import bpy
from mathutils import Vector
sys.dont_write_bytecode=True
folder=Path(__file__).resolve().parent
root=folder.parents[1]
out=root/'docs/assets/models/exhibits3'
src=root/'blender/tem4-pcb'
src.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('objects',folder/'tem3-objects.py')
o=importlib.util.module_from_spec(spec)
spec.loader.exec_module(o)
box,disc,ring,decal,mat,pivot=o.box,o.disc,o.ring,o.decal,o.material,o.pivot

def stroke(p,m,z,w,*points):
    for (x,y),(X,Y) in zip(points,points[1:]):
        decal(p,m,((x+X)*.5,(y+Y)*.5,z),hypot(X-x,Y-y)+w*.4,w,atan2(Y-y,X-x))

def label(p,m,text,x,y,z,size):
    chars={'E':['012','034','345','678','036'],'S':['210345876'],'P':['63012543'],'3':['0125876','345'],'2':['012543678'],'T':['012','147'],'M':['6304258'],'4':['0345','258'],'A':['6301258','345'],'L':['03678'],'B':['63012543876','58'],'I':['012','147','678'],'R':['63012543','48'],'V':['03752'],'0':['012587630'],'1':['147']}
    for j,c in enumerate(text):
        for segment in chars.get(c,[]):
            xy=[(x+size*(j*1.08+int(v)%3*.36),y-size*(int(v)//3)*.50) for v in segment]
            stroke(p,m,z,size*.115,*xy)

def make(level):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    o.batch=defaultdict(lambda:([],[]));o.level=level
    s=bpy.context.scene;s.frame_end=144;s.render.fps=24
    base=pivot('TEM_Airwave')
    carrier=pivot('Carrier',parent=base)
    cap=pivot('ChipShield',parent=base)
    leds=pivot('PulseLights',parent=base)
    mask=mat('Deep ocean lacquer','0c6d69',.17,.33)
    edge=mat('Edge laminate','073434',.28,.42)
    fine=mat('Subsurface routes','2eb6a3',.42,.29)
    gold=mat('Champagne traces','f4bc64',.65,.29)
    steel=mat('Machined nickel','b8c6ce',.72,.33)
    black=mat('Graphite','151e2b',.24,.36)
    pearl=mat('Screen ink','d5eae4',.15,.36)
    glass=mat('Signal glass','031826',.25,.19)
    amber=mat('Sunrise','ff9a3d',.15,.3,.22)
    lit=mat('Pulse','4dffff',.06,.33,1.7)
    dim=mat('Pixel matrix','196575',.14,.4,.18)
    # Three-layer bevels. All positions are abstract.
    box(base,mask,(0,0,-.099),(5.25,2.92,.16),rad=.18,b=.025)
    box(base,gold,(0,0,-.115),(5.256,2.926,.019),rad=.181)
    box(base,edge,(0,0,-.199),(5.24,2.91,.058),rad=.185,b=.019)
    for x in (-2.395,2.395):
      for y in (-1.232,1.232):
        disc(base,edge,(x,y,-.295),.141,.14,12,.023)
        disc(base,gold,(x,y,.001),.142,.043,14,.01)
        disc(base,steel,(x,y,.04),.105,.058,12,.014)
        disc(base,black,(x,y,.07),.049,.007,6,0)
        if level:ring(base,pearl,.177,-.014,.008,.009,n=20,x=x,y=y)
    # Pin rails and radial paired traces.
    for sign in (-1,1):
      box(base,black,(-.02,sign*1.246,.068),(4.135,.201,.16),rad=.043,b=.023)
      for i in range(20):
        x=(i-9.5)*.2-.02
        box(base,gold,(x,sign*1.246,.186),(.073,.076,.17),b=.014 if level else 0)
        box(base,steel,(x,sign*1.246,-.251),(.072,.071,.06))
        if level:
          box(base,edge,(x,sign*1.246,.155),(.137,.145,.022))
          decal(base,pearl,(x,sign*1.023,-.012),.016,.088 if i%5==0 else .042)
        stroke(base,gold if i%4==0 else fine,-.013,.016,(x,sign*1.128),(x,sign*.939),(x-.11,sign*.829),(x-.11,sign*.352))
        stroke(base,fine,-.231,.016,(x,sign*1.128),(x,sign*.897),(x*.68,sign*.522))
        if level==2:disc(base,gold,(x*.68,sign*.522,-.235),.021,.008,8,0)
    box(base,edge,(0,0,-.249),(2.96,.86,.037),rad=.18,b=.01)
    if level:
      for i in range(6):
        ring(base,gold,.17+i*.06,-.274,.012,.015,n=24)
    # Mini module carrier, protective shield and exposed die for the split view.
    box(carrier,edge,(-.89,0,.036),(2.30,1.63,.113),rad=.077,b=.021)
    box(carrier,black,(-.654,0,.128),(1.604,1.382,.076),rad=.11,b=.023)
    box(carrier,gold,(-.654,0,.169),(.89,.89,.037),rad=.046)
    box(carrier,glass,(-.654,0,.193),(.83,.83,.038),rad=.042)
    for j in range(-2,3):
      decal(carrier,fine,(-.654+j*.132,0,.214),.066,.64)
    for sign in (-1,1):
      for j in range(11):
        x=-1.446+j*.152
        box(carrier,gold,(x,sign*.774,.099),(.083,.186,.056))
        if level:decal(carrier,steel,(x,sign*.844,.128),.067,.042)
    for j in range(7):
      x=-1.976+(j%2)*.269
      stroke(carrier,gold,.098,.036,(x,-.656+j*.187),(x,-.469+j*.187),(-3.683-x,-.469+j*.187))
    box(cap,gold,(-.654,0,.246),(1.667,1.402,.132),rad=.127,b=.036)
    box(cap,steel,(-.654,0,.326),(1.645,1.378,.218),rad=.118,b=.056)
    box(cap,black,(-.654,0,.437),(1.40,.895,.015),rad=.089,b=.006)
    label(cap,pearl,'ESP32',-1.252,.208,.448,.235)
    label(cap,gold,'TEM 4',-1.248,-.175,.448,.096)
    for i in range(5):
        decal(cap,lit if i==4 else gold,(-.686+i*.108,-.23,.449),.048,.085+i*.019)
    if level:
      for i in range(10):
        decal(cap,edge,(-1.244+i*.13,.53,.438),.036,.058)
      disc(cap,edge,(-1.244,-.537,.44),.04,.014,12,0)
    # Amber mechanical buttons on the left edge.
    for j,y in enumerate((-.62,0,.62)):
      box(base,steel,(-2.342,y,.059),(.37,.371,.153),rad=.056,b=.02)
      disc(base,black,(-2.342,y,.169),.149,.081,12,.017)
      disc(base,amber if j==2 else mask,(-2.342,y,.238),.117,.08,12,.018)
      if level:
        decal(base,pearl,(-2.342,y,.28),.132,.018)
        if j==2:decal(base,pearl,(-2.342,y,.28),.018,.13)
    # Scope and tactile data strip.
    box(base,black,(1.36,.323,.083),(1.878,1.156,.207),rad=.098,b=.041)
    box(base,steel,(1.36,.323,.189),(1.794,1.056,.036),rad=.079,b=.016)
    box(base,glass,(1.36,.323,.209),(1.74,1,.044),rad=.068,b=.014)
    if level:
      for i in range(-6,7):decal(base,dim,(1.36+i*.123,.324,.232),.005,.844)
      for i in range(-3,4):decal(base,dim,(1.36,.324+i*.123,.232),1.62,.005)
    for j in range(3):
      decal(base,amber if j==0 else pearl,(.638+j*.102,.693,.235),.074,.032)
    n=(26,54,92)[level]
    for k in range(2):
      wave=[(.58+1.56*i/n,.323+(.182 if k else .242)*sin(4*pi*i/n+k*.86)+.054*sin(10*pi*i/n)) for i in range(n+1)]
      stroke(base if not k else leds,lit if not k else amber,.237+k*.005,.019,*wave)
    for j in range(8):
      x=.542+j*.18
      box(base,black,(x,-.629,.048),(.148,.358,.107),rad=.018)
      box(base,dim,(x,-.629,.119),(.092,.269,.045))
      box(leds,lit,(x,-.629,.146),(.092,.269,.015))
      if level:
        box(base,steel,(x,-.832,.001),(.094,.061,.031))
        box(base,steel,(x,-.428,.001),(.094,.061,.031))
    disc(base,black,(2.21,-.624,.064),.263,.163,0,.022)
    disc(base,steel,(2.21,-.624,.19),.222,.209,0,.021)
    disc(base,black,(2.21,-.624,.29),.177,.05,0,.012)
    decal(base,amber,(2.21,-.52,.317),.022,.113)
    if level:
      for i in range(16):
        t=i*pi/8
        decal(base,gold,(2.21+.309*cos(t),-.624+.309*sin(t),-.015),.057 if i%4==0 else .032,.011,t)
    if level==2:
      for q in range(7):
        y=.083+q*.106
        box(base,steel,(2.443,y,.009),(.153,.058,.046))
        box(base,black,(2.443,y,.023),(.096,.066,.051))
    o.animate(cap,'location',2,[(1,0),(52,.68),(98,.68),(144,0)])
    o.animate(carrier,'location',2,[(1,0),(52,.26),(98,.26),(144,0)])
    o.build_panels()
    s.frame_set(1)
    return s

def studio(scene):
    def fixture(name,asset,pos):
        n=bpy.data.objects.new(name,asset);bpy.context.collection.objects.link(n)
        n.location=pos;n.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
        return n
    scene.camera=fixture('Airwave hero',bpy.data.cameras.new('Camera'),(3.1,-7,9.6))
    scene.camera.data.type='ORTHO';scene.camera.data.ortho_scale=6.68
    for name,pos,color,size,energy in [
        ('Opal',(-2,-3,6),(.77,.93,1),4,560),
        ('Gold',(2,3,5),(1,.78,.55),5,445),
        ('Ice',(-5,3,1),(.36,.73,1),2,340),
        ('Edge',(3,-1,-2),(.42,.58,1),3,170)]:
        light=bpy.data.lights.new(name,'AREA');light.size=size;light.color=color;light.energy=energy
        fixture(name,light,pos)
    scene.world=bpy.data.worlds.new('Gallery')
    scene.world.color=(.18,.21,.26)
    render=scene.render;render.engine='CYCLES';scene.cycles.samples=10
    scene.cycles.use_denoising=True;scene.cycles.max_bounces=4
    render.resolution_x=940;render.resolution_y=738;render.resolution_percentage=100
    render.film_transparent=True;render.image_settings.file_format='WEBP'
    render.image_settings.color_mode='RGBA';render.image_settings.quality=93
    scene.view_settings.look='AgX - Medium High Contrast'

if __name__=='__main__':
    assert bpy.app.background
    records=[]
    names={'TEM_Airwave','ChipShield','Carrier','PulseLights'}
    for level,key in enumerate(('low','mid','high')):
        s=make(level)
        path=out/('esp32-learn-'+key+'.glb')
        bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=True,export_animation_mode='SCENE',export_frame_step=4,export_lights=False,export_cameras=False,export_texcoords=False,export_tangents=False,export_skins=False)
        payload=path.read_bytes()
        doc=json.loads(payload[20:20+struct.unpack_from('<I',payload,12)[0]])
        assert names <= {i['name'] for i in doc['nodes']}
        parts=[p for mesh in doc['meshes'] for p in mesh['primitives']]
        records.append(dict(model=path.name,bytes=len(payload),triangles=sum(doc['accessors'][p['indices']]['count']//3 for p in parts),draws=len(parts)))
    studio(s);bpy.context.preferences.filepaths.save_version=0
    blend=src/'esp32-learn.blend';s.render.filepath=str(out/'esp32-learn.webp')
    bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
    bpy.ops.render.render(write_still=True)
    s.frame_set(78);s.render.filepath=str(src/'exploded.webp')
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
    poster=bpy.data.images.load(str(out/'esp32-learn.webp'))
    assert poster.channels==4 and tuple(poster.size)==(940,738)
    (src/'verification.json').write_text(json.dumps(records,indent=2),encoding='utf8')
    print('PASS: Airwave / 1 editable studio, 3 GLBs / 2 renders',records)

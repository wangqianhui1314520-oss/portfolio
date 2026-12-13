"""TEM / Arc Instruments — original dimensional identity & kinetic exhibits.

Run in a private Blender process, never in a working scene:
    blender -b --factory-startup --python-exit-code 1 -P scripts/tem3-core.py
    Supply -- --only core or -- --no-render to iterate.

Points below use GL coordinates (Z toward the viewer), rotated into Blender at
mesh commit. Every rigid assembly is batched by alloy to keep draw calls small;
its local origin remains on the bearing, never at an individual part's centroid.
"""
import argparse, hashlib, json, math, random, struct, sys
from collections import defaultdict
from pathlib import Path
from math import sin,cos,tau,pi,radians
import bpy,bmesh
from mathutils import Vector as V, Matrix

DOCS = Path(__file__).resolve().parents[1]
WEB = DOCS/'assets/models/tem3'
SOURCE = DOCS.parent/'blender/tem3-core'
for folder in (WEB,SOURCE):
    folder.mkdir(parents=True,exist_ok=True)

def blender(p):
    return (p[0],-p[2],p[1])

def lacquer(name, color, metal, rough, emission=None, power=1):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    node=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for key,val in [('Base Color',(*color,1)),('Metallic',metal),('Roughness',rough)]:
        node.inputs[key].default_value=val
    if emission:
        node.inputs['Emission Color'].default_value=(*emission,1)
        node.inputs['Emission Strength'].default_value=power
    return m

def palette():
    global alloy,carbon,foil,ice,signal,glass,pearl,pink,ruby
    alloy=lacquer('Titanium',(.31,.39,.53),.85,.24)
    carbon=lacquer('Graphite',(.021,.035,.062),.73,.31)
    foil=lacquer('Champagne',(.88,.46,.18),.84,.2)
    ice=lacquer('FluxIce',(.095,.71,1),.2,.24,(.026,.68,1),3)
    signal=lacquer('FluxSolar',(1,.46,.07),.1,.18,(1,.29,.037),4)
    glass=lacquer('Sapphire',(.04,.27,.62),.57,.124,(.01,.055,.12),.95)
    pearl=lacquer('Platinum',(.67,.82,.99),.81,.145,(.09,.16,.24),.42)
    pink=lacquer('FluxRose',(1,.025,.066),.12,.21,(1,.001,.038),3.4)
    ruby=lacquer('Garnet',(.54,.009,.017),.67,.16,(.34,.001,.008),.53)

def move(outline,k=1,x=0,y=0):
    return [(a*k+x,b*k+y) for a,b in outline]

def inset(path,d):
    pts=[V(p) for p in path]
    positive=sum(a.cross(b) for a,b in zip(pts[-1:]+pts[:-1],pts))>0
    def offset(a,b,c):
        u,v=(b-a).normalized(),(c-b).normalized()
        norm=u+v
        return tuple(b + V((-norm.y,norm.x))*(d if positive else -d)/max(.22,1+u.dot(v)))
    return [offset(pts[i-1],p,pts[(i+1)%len(pts)]) for i,p in enumerate(pts)]

def link(name,data=None):
    o=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(o)
    return o

class Batch:
    def __init__(self,name):
        self.root=link(name)
        self.buffers=defaultdict(lambda:([],[],[]))
        self.matrix=Matrix.Identity(3)
    def push(self,mat,points,faces,smooth=False):
        vertices,polys,smoothing=self.buffers[mat]
        base=len(vertices)
        vertices.extend(blender(self.matrix@V(p)) for p in points)
        for face in faces:
            polys.append(tuple(base+i for i in face))
            smoothing.append(smooth)
    def sweep(self,mat,rows,capped=True,smooth=False):
        n=len(rows[0])
        pts=[pt for row in rows for pt in row]
        faces=[]
        for i in range(len(rows)-1):
            for j in range(n):
                a=i*n+j;b=i*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
        if capped:
            faces.extend([tuple(reversed(range(n))),tuple(range(len(pts)-n,len(pts)))])
        self.push(mat,pts,faces,smooth)
    def plate(self,mat,path,z,thick,bevel=0):
        low,high=z-thick*.5,z+thick*.5
        if not bevel:
            run=[(path,low),(path,high)]
        else:
            b=min(bevel,thick*.49)
            inner=inset(path,b)
            run=[(inner,low),(path,low+b),(path,high-b),(inner,high)]
        self.sweep(mat,[[(x,y,z) for x,y in section] for section,z in run])
    def arc(self,mat,r,w,z,d,start=0,end=360,bevel=False,origin=(0,0)):
        # Edges are profiled in the radial plane, then revolved.
        detail=([16,24,36,66] if r<.3 else
                [46,66,94,176] if r<1 else
                [68,106,145,256])
        if bpy.context.scene.name=='lab' and LOD<3:
            detail=[42,60,88]
        n=max(1,round(abs(end-start)*detail[LOD]/360))
        a,b=w*.5,d*.5
        if bevel and LOD>0:
            c=min(a,b)*.34
            xy=[(-a,-b+c),(-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c)]
        else:
            xy=[(-a,-b),(a,-b),(a,b),(-a,b)]
        rows=[]
        for i in range(n+1):
            t=radians(start+(end-start)*i/n)
            rows.append([(origin[0]+(r+u)*cos(t),origin[1]+(r+u)*sin(t),z+v) for u,v in xy])
        self.sweep(mat,rows,smooth=n>1)
    def rod(self,mat,path,r,sides=4):
        pts=[V(p) for p in path]
        rows=[]
        for j,p in enumerate(pts):
            t=(pts[min(len(pts)-1,j+1)]-pts[max(0,j-1)]).normalized()
            u=t.cross(V((0,0,1)) if abs(t.z)<.97 else V((0,1,0))).normalized()
            v=t.cross(u)
            rows.append([p+(cos(tau*k/sides)*u+sin(tau*k/sides)*v)*r for k in range(sides)])
        self.sweep(mat,rows,smooth=True)
    def commit(self):
        for mat,(verts,faces,smoothing) in self.buffers.items():
            name=self.root.name+'_'+mat.name
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata(verts,[],faces)
            for p,s in zip(mesh.polygons,smoothing):
                p.use_smooth=s
            mesh.validate()
            bm=bmesh.new()
            bm.from_mesh(mesh)
            bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
            bm.normal_update()
            for edge in bm.edges:
                if edge.is_manifold and edge.calc_face_angle()>.5:
                    edge.smooth=False
            bm.to_mesh(mesh)
            bm.free()
            mesh.update()
            mesh.materials.append(mat)
            obj=link(name,mesh)
            obj.parent=self.root
        return self.root

def engrave(batch,rad,z,n,lit,datum=0):
    for i in range(n):
        t=i*360/n+datum
        width=(.085 if not i%6 else .048 if i%3==0 else .025)
        scale=.35 if i%6 else .78
        batch.arc(lit if i%6==0 else alloy,rad,width,z,.014,t-scale*.5,t+scale*.5)

def overlay(batch,mat,path,z):
    # Machine marks are flush inlays, not geometry with six invisible faces.
    # Winding is fixed explicitly; back walls belong to the host plate.
    if sum(x*v-y*u for (x,y),(u,v) in zip(path,path[1:]+path[:1])) < 0:
        path=path[::-1]
    batch.push(mat,[(x,y,z) for x,y in path],[tuple(range(len(path)))])

def polar(a,r,x=0,y=0):
    return x+r*cos(radians(a)),y+r*sin(radians(a))

def socket(batch,point,z,r):
    # Captive hexagonal well with six turned facets and a recessed cap.
    x,y=point
    n=6 if LOD<3 else 18
    def disk(rad):return [polar(30+i*360/n,rad,x,y) for i in range(n)]
    batch.plate(carbon,disk(r),z,.008)
    batch.plate(alloy,disk(.75*r),z+.006,.009,.002 if LOD==3 else 0)
    overlay(batch,carbon,[polar(i*60,.42*r,x,y) for i in range(6)],z+.011)

def instrument(r):
    # Six island caps interlock around a recessed inner race.
    # Repeat the asymmetric cuts of the initial on the radial bearings.
    out=Batch('RotorA')
    out.arc(carbon,r-.026,.156,-.014,.138,bevel=LOD==3)
    out.arc(alloy,r-.107,.022,.014,.079)
    if LOD:out.arc(foil,r+.052,.013,.019,.029)
    for i in range(6):
        a=i*60+8
        out.arc(alloy,r-.022,.131,.065,.043,a+1,a+44,True)
        out.arc(carbon,r-.018,.101,.082,.034,a+2,a+43)
        out.arc(ice,r-.042,.014,.098,.009,a+3,a+42)
        out.arc(foil,r+.011,.011,.102,.009,a+3,a+15)
        if LOD:
            out.arc(glass,r+.01,.022,.102,.008,a+16,a+40)
            for j in range(8 if LOD>=2 else 4):
                t=a+18+j*2.65
                overlay(out,alloy if j%4 else ice,[polar(t,r-.003),polar(t+1,r-.003),
                        polar(t+1.32,r+.027),polar(t+.32,r+.027)],.108)
        # Crown-cut keystones. Wider than the race, black chrome stepped shoulder.
        out.matrix=Matrix.Rotation(radians(a+52),3,'Z')
        profile=[(-.159,-.155),(-.102,-.244),(.026,-.244),(.082,-.16),
                 (.082,.152),(.022,.232),(-.093,.232),(-.159,.17)]
        key=move(profile,1 if i%2==0 else .86,r,0)
        out.plate(foil,key,.043,.188,.017 if LOD else 0)
        out.plate(carbon,inset(key,.023),.136,.018,.005 if LOD>1 else 0)
        out.plate(alloy,inset(key,.038),.145,.018)
        if i%2==0:
            # luminous split aperture follows the star of the monogram
            diamond=[(-.114,0),(-.038,-.117),(.043,0),(-.038,.117)]
            out.plate(carbon,move(diamond,1,r),.154,.016)
            out.plate(signal,move(diamond,.55,r-.018),.163,.01)
            if LOD:
                for side in (-1,1):socket(out,(r-.038,side*.157),.155,.029)
        else:
            overlay(out,carbon,move([(-.092,-.104),(.018,-.084),(.018,.104),(-.092,.084)],1,r),.155)
            overlay(out,ice,move([(-.056,-.071),(-.021,-.064),(-.021,.071),(-.056,.064)],1,r),.156)
        out.matrix=Matrix.Identity(3)
    # Inboard calibration flange: warm major indices and narrow silver ticks.
    if LOD:
        out.arc(carbon,r-.153,.061,.012,.044)
        n=(0,72,120,180)[LOD]
        per=n//12
        for i in range(n):
            t=i*360/n
            major=i%per==0
            lower=r-(.216 if major else .179 if i%2 else .16)
            half=.42 if major else .134
            overlay(out,signal if major else alloy,[polar(t-half,lower),polar(t+half,lower),
                        polar(t+half,r-.121),polar(t-half,r-.121)],.036)
            if major and LOD>1:
                out.arc(foil,r-.176,.101,.019,.021,t-.8,t+.8)
                overlay(out,signal,[polar(t-.7,r-.218),polar(t+.7,r-.218),polar(t,r-.245)],.037)
    # Return springs, thermal breaks and a secondary datum for the reverse view.
    if LOD:
        for i in range(6):
            a=i*60+8
            out.arc(alloy,r-.027,.105,-.086,.025,a+2,a+42,LOD==3)
            out.arc(carbon,r-.027,.069,-.10,.014,a+3,a+41)
            out.arc(ice if i%2 else signal,r-.027,.019,-.108,.009,a+4,a+17)
            if LOD>=2:
                for dx in range(6):
                    t=a+23+dx*2.78
                    out.arc(foil,r-.027,.049,-.110,.009,t,t+1)
    out.commit()
    # A second, oblique sapphire bearing, with a dark-backed optical filament.
    inner=Batch('RotorB')
    inner.matrix=Matrix.Rotation(radians(30),3,'Y')@Matrix.Rotation(radians(13),3,'X')
    h=r-.33
    inner.arc(carbon,h,.073,0,.086)
    inner.arc(foil,h-.039,.012,.011,.045)
    inner.arc(ice,h-.069,.01,.014,.014)
    for k in range(3):
        a=120*k+11
        inner.arc(alloy,h,.082,.046,.041,a,a+87,LOD>1)
        inner.arc(foil,h+.013,.015,.071,.011,a+3,a+71)
        inner.arc(signal,h,.036,.048,.018,a+92,a+107)
        if LOD:
            for j in range(3):inner.arc(alloy,h,.095,.047,.06,a+111+j*3,a+112+j*3)
        if LOD>1:
            inner.arc(glass,h-.014,.014,.069,.009,a+3,a+71)
    if LOD>=1:
        inner.matrix=Matrix.Rotation(radians(21),3,'Z')@Matrix.Rotation(radians(-39),3,'X')
        inner.arc(foil,h+.081,.012,-.016,.015,0,360)
        for k in range(4):
            inner.arc(signal,h+.081,.022,-.016,.022,k*90+3,k*90+29)
    inner.commit()

def core():
    # TEM 4.0: a restrained blue-violet alloy under a platinum facade.
    global glass,foil
    glass=lacquer('Indigo',(.037,.079,.29),.52,.176,(.018,.029,.185),.91)
    foil=lacquer('SatinGold',(.92,.565,.245),.81,.228)
    instrument(2.21)
    sigil=Batch('Sigil')
    # The two asymmetric cuts reproduce the proportions of TEM's own wordmark.
    head=[(-1.45,.925),(-1.4,1.02),(1.395,1.02),(1.47,.954),(.963,.437),(-1.305,.437)]
    leg=[(-.838,.325),(-.027,.325),(.115,.425),(.86,.425),(.13,-1.363),(-.205,-1.363),(-.247,-.04)]
    for outline in (head,leg):
        sigil.plate(carbon,outline,-.075,.349,.04)
        sigil.plate(foil,inset(outline,.02),.111,.055,.015)
        sigil.plate(glass,inset(outline,.04),.172,.115,.025)
        sigil.plate(ice,inset(outline,.063),.216,.036,.011)
        sigil.plate(alloy,inset(outline,.073),.258,.071,.014)
        sigil.plate(pearl,inset(outline,.083),.309,.078,.035)
        sigil.plate(glass,inset(outline,.12),.35,.025,.009)
        # Back of the instrument is visible during passage.
        if LOD:
            sigil.plate(alloy,inset(outline,.055),-.252,.043,.012)
            sigil.plate(carbon,inset(outline,.088),-.277,.025,.01)
    # Hand cut facets, distinct contact sheets beneath a polished optical shell.
    wedges=[
        [(-1.238,.848),(-.262,.848),(.144,.603),(-1.168,.603)],
        [(-.207,.848),(1.148,.848),(.95,.641),(.246,.609)],
        [(-.37,.157),(.288,.157),(-.051,-.907),(-.091,-.025)],
        [(.31,.174),(.492,.252),(.596,.252),(.039,-1.124),(-.02,-1.124)]
    ]
    for i,outline in enumerate(wedges):
        sigil.plate(pearl if i in (0,3) else alloy,outline,.367,.023,.008)
    sigil.plate(ice,[(-1.27,.894),(1.206,.894),(1.186,.873),(-1.265,.873)],.361,.014)
    sigil.plate(ice,[(-.033,-.811),(.262,.19),(.264,.11),(-.035,-.941)],.381,.012)
    sigil.plate(foil,[(-1.322,.463),(-.497,.463),(-.555,.426),(-1.275,.426)],.171,.145,.011)
    sigil.plate(foil,[(-.202,-1.28),(.15,-1.28),(.114,-1.39),(-.198,-1.39)],.077,.32,.019)
    sigil.plate(carbon,[(-.13,-1.293),(.084,-1.293),(.051,-1.373),(-.113,-1.373)],.254,.052,.01)
    sigil.plate(signal,[(-.075,-1.31),(.04,-1.31),(.031,-1.348),(-.083,-1.348)],.293,.025)
    if LOD:
        # Split return channel on the rear of the stem; dark ceramic inlay.
        sigil.plate(foil,[(-.155,.22),(.66,.22),(.063,-1.214),(-.098,-1.214)],-.298,.028,.008)
        sigil.plate(carbon,[(-.122,.183),(.603,.183),(.039,-1.168),(-.071,-1.168)],-.310,.020,.007)
        sigil.plate(ice,[(-.063,.135),(.483,.135),(.469,.099),(-.062,.099)],-.321,.009)
        for i in range(5):
            sigil.plate(alloy,move([(0,0),(.091,0),(.128,.099),(.039,.099)],x=.013+.058*i,y=-.64+.143*i),-.323,.028,.008)
    # Shoulder jewel. Polished platinum iris, alternating violet facets,
    # asymmetric specular field and emissive central stone.
    anchor=(-.013,.35)
    for i,(r,m,w) in enumerate([(.191,carbon,.057),(.172,foil,.022),(.143,alloy,.038),(.119,ice,.01)]):
        sigil.arc(m,r,w,.354+i*.013,.078,0,360,False,anchor)
    n=(12,16,24,32)[LOD]
    for j in range(n):
        t0,t1=j*360/n,(j+1)*360/n
        def ring(t,r,z):return (*polar(t,r,*anchor),z)
        sigil.push(glass if j%3 else alloy,[ring(t0,.117,.421),ring(t1,.117,.421),
                ring(t1+6,.069,.482),ring(t0+6,.069,.482)],[(0,1,2,3)])
    sigil.plate(ice,[polar(6+360*i/n,.069,*anchor) for i in range(n)],.476,.018)
    if LOD:
        for j in range(12):
            t=j*30
            overlay(sigil,signal if j%3==0 else carbon,
                    [polar(t-2,.131,*anchor),polar(t+2,.131,*anchor),polar(t+2,.151,*anchor),polar(t-2,.151,*anchor)],.421)
        for j in range(3):
            sigil.plate(carbon,move([(0,0),(.028,0),(.076,.097),(.047,.097)],x=-1.1+j*.077,y=.659),.381,.012)
        # TEM micro-engraving, custom monoline geometry (no fonts to download).
        def stroke(x,y,u,v,w=.014):
            d=math.hypot(u-x,v-y);nx,ny=(v-y)*w/d/2,(x-u)*w/d/2
            overlay(sigil,carbon,[(x-nx,y-ny),(x+nx,y+ny),(u+nx,v+ny),(u-nx,v-ny)],.382)
        for a,b,c,d in [(0,1,1,1),(.5,1,.5,0),(1.3,1,1.3,0),(1.3,1,2.2,1),(1.3,.5,2,.5),(1.3,0,2.2,0),
                          (2.58,0,2.58,1),(2.58,1,3.14,.42),(3.14,.42,3.7,1),(3.7,1,3.7,0)]:
            stroke(.49+.091*a,.7+.087*b,.49+.091*c,.7+.087*d)
        for j in range(5):
            sigil.plate(foil if j else signal,move([(0,0),(.036,0),(.056,.035),(.02,.035)],x=.197+j*.071,y=.515),.346,.03)
        for j in range(7):
            sigil.plate(alloy,move([(0,0),(.055,0),(.125,.25),(.068,.25)],x=-.755+j*.24,y=.6),-.299,.037)
        # Reinforced edge and alternating optical vents run down the stem.
        for j in range(4):
            q=-.21-j*.167
            x=.212+(q+.21)*.415
            overlay(sigil,foil,[(x,q),(x+.037,q),(x+.089,q+.124),(x+.052,q+.124)],.38)
        if LOD>1:
            for x,y in [(-.502,.725),(.344,.753),(-.075,.043),(.422,.082)]:
                socket(sigil,(x,y),.383,.024)
    # A faceted four-point cut (no flat sticker on the star).
    star=[(0,.327),(.079,.069),(.328,0),(.073,-.061),(0,-.342),(-.072,-.075),(-.333,0),(-.072,.059)]
    sigil.plate(foil,move(star,1,1.236,.922),.417,.073,.011)
    crown=move(star,.83,1.236,.922)
    for i,v in enumerate(crown):
        sigil.push(signal if i%2==0 else foil,[(*crown[i-1],.455),(*v,.455),(1.236,.922,.571)],[(0,2,1)])
    sigil.commit()

def aim(obj):
    obj.rotation_euler=(-obj.location).to_track_quat('-Z','Y').to_euler()

def set_studio(scene,name):
    cam=link('Camera',bpy.data.cameras.new('Instrument studies'))
    cam.location=({'core':(-2.7,-11,.84),'helix':(1,-10,.5),'lab':(1.65,-12,2.52)})[name]
    aim(cam)
    cam.data.type='ORTHO'
    cam.data.ortho_scale={'core':4.86,'helix':6.87,'lab':5.2}[name]
    scene.camera=cam
    red=name=='lab'
    panels=[
        ('silk',(-3.1,-3.4,5.8),(.74,.91,1),830,5,.91),
        ('cobalt',(-4.21,-1.26,.14),(.13,.45,1) if not red else (1,.025,.055),573,4,.4),
        ('opal',(-.5,-5,-1.3),(.65,.82,1) if not red else (1,.17,.15),173,3.6,.57),
        ('silver leaf',(4,-3.5,1.66),(1,.69,.37) if not red else (1,.27,.17),520,3.7,.76),
        ('horizon',(2.3,1.5,-.38),(.62,.23,1) if not red else (1,.02,.17),640,4.7,.88),
        ('rim',(-1.5,1.6,1),(.08,.8,1) if not red else (.67,.06,1),700,3,1),
        ('foot',(-1,-1,-4),(.23,.62,1) if not red else (1,.02,.17),352,3,1.5)
    ]
    for label,pos,rgb,power,w,h in panels:
        l=bpy.data.lights.new(label,'AREA')
        l.shape='RECTANGLE';l.size=w;l.size_y=h;l.color=rgb;l.energy=power
        o=link(label,l);o.location=pos;aim(o)
    world=bpy.data.worlds.new('Midnight')
    world.use_nodes=True
    bg=next(node for node in world.node_tree.nodes if node.type=='BACKGROUND')
    bg.inputs['Color'].default_value=(.07,.107,.18,1)
    bg.inputs['Strength'].default_value=.45
    scene.world=world
    scene.render.engine='CYCLES'
    scene.cycles.samples=20
    scene.cycles.max_bounces=6
    scene.cycles.use_denoising=True
    scene.cycles.seed=293
    prefs=bpy.context.preferences.addons['cycles'].preferences
    try:
        if any(d.type=='OPTIX' for d in prefs.get_devices_for_type('OPTIX')):
            prefs.compute_device_type='OPTIX'
            for d in prefs.devices:d.use=d.type=='OPTIX'
            scene.cycles.device='GPU'
    except (AttributeError,TypeError):
        pass
    scene.render.resolution_percentage=100
    scene.render.film_transparent=True
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=93
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure={'core':-.33,'lab':-.85,'helix':-.85}[name]
    scene.render.resolution_x=960 if name!='helix' else 512
    scene.render.resolution_y=960 if name!='helix' else 1200
    scene.render.filepath=str(WEB/(name+'.webp'))

def animate(scene,name):
    scene.frame_start=1
    scene.frame_end=181
    scene.render.fps=30
    axis=2 if name=='helix' else 1
    for node in [x for x in scene.objects if x.type=='EMPTY']:
        key=node.name
        if key.startswith('Rotor') or key.startswith('Strand'):
            spin=(1 if key.endswith('A') else -1)
            if name=='helix':spin=1
            for i,frame in enumerate([1,46,91,136,181]):
                node.rotation_euler[axis]=spin*tau*i/4
                node.keyframe_insert(data_path='rotation_euler',index=axis,frame=frame)
        elif key in ['Sigil','Nucleus']:
            for f,a in [(1,0),(46,.067),(91,0),(136,-.067),(181,0)]:
                node.location.z=a
                node.keyframe_insert(data_path='location',index=2,frame=f)
    scene.frame_set(1)

def badge():
    """Wrap the compact identity for the archive reader without repacking meshes."""
    source=(WEB/'core-low.glb').read_bytes()
    assert source[:4]==b'glTF' and source[16:20]==b'JSON'
    end=20+struct.unpack_from('<I',source,12)[0]
    doc=json.loads(source[20:end])
    scene=doc['scenes'][doc.get('scene',0)]
    assert [doc['nodes'][i]['name'] for i in scene['nodes']]==['RotorA','RotorB','Sigil']
    for node in doc['nodes']:
        node['name']='T_IDENTITY_V19_'+node['name']
    doc['nodes'].append(dict(name='T_IDENTITY_V19',children=scene['nodes']))
    scene['nodes']=[len(doc['nodes'])-1]
    payload=json.dumps(doc,separators=(',',':')).encode('utf-8')
    payload+=b' '*(-len(payload)%4)
    size=20+len(payload)+len(source)-end
    path=WEB/'badge.glb'
    path.write_bytes(source[:8]+struct.pack('<II4s',size,len(payload),b'JSON')+payload+source[end:])
    assert size==path.stat().st_size
    print('Archive identity:',path,size)

def export(model,lod):
    path=WEB/f'{model}-{lod}.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_texcoords=False,
        export_animations=True,export_force_sampling=False,export_frame_range=True,
        export_yup=True,export_cameras=False,export_lights=False,export_apply=False)
    if model=='core' and lod=='low':badge()
    data=path.read_bytes()
    header=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    primitives=[pr for mesh in header['meshes'] for pr in mesh['primitives']]
    count=sum(header['accessors'][p['indices']]['count']//3 for p in primitives)
    statistic=dict(name=path.name,sha256=hashlib.sha256(data).hexdigest(),bytes=len(data),
        triangles=count,primitives=len(primitives),animations=len(header.get('animations',[])),
        materials=[m['name'] for m in header['materials']],
        roots=[header['nodes'][i]['name'] for i in header['scenes'][0]['nodes']])
    print(statistic,flush=True)
    return statistic

def run(model,preview):
    global LOD
    stats=[]
    for LOD,lod in enumerate(['low','mid','high',None]):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version=0
        scene=bpy.context.scene
        scene.name=model
        palette()
        globals()[model]()
        animate(scene,model)
        if lod:
            stats.append(export(model,lod))
            continue
        set_studio(scene,model)
        for m in (glass,ruby):
            n=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
            n.inputs['Coat Weight'].default_value=.45
            n.inputs['Coat Roughness'].default_value=.088
            n.inputs['Transmission Weight'].default_value=.28
            if 'Thin Film Thickness' in n.inputs:n.inputs['Thin Film Thickness'].default_value=395
        bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/(model+'.blend')),compress=True,relative_remap=False)
        (SOURCE/f'{model}.json').write_text(json.dumps(stats,indent=2),encoding='utf-8')
        if preview:
            bpy.ops.render.render(write_still=True)
            if model=='core':
                scene.render.resolution_percentage=54
                scene.render.image_settings.quality=82
                scene.render.filepath=str(WEB/'core-mobile.webp')
                bpy.ops.render.render(write_still=True)
            scene.render.resolution_percentage=63
            for label,pos in [('quarter',(-6,-8,3.35)),('back',(3,10,-1))]:
                scene.camera.location=pos;aim(scene.camera)
                scene.render.filepath=str(SOURCE/f'{model}-{label}.webp')
                bpy.ops.render.render(write_still=True)

def shard(batch,mat,p,axis,r,l,phase=0,steps=5):
    """Tapered birefringent crystal with asymmetric double termination."""
    n=V(axis).normalized()
    u=n.cross(V((0,1,0)) if abs(n.y)<.94 else V((1,0,0))).normalized()
    v=n.cross(u)
    prism=[r*(u*cos(phase+tau*i/steps)+.7*v*sin(phase+tau*i/steps)) for i in range(steps)]
    body=[V(p)-n*l*.28+.84*q for q in prism]+[V(p)+n*l*.21+q for q in prism]
    body.extend((V(p)-n*l*.51-u*.22*r,V(p)+n*l*.49+v*.24*r))
    faces=[]
    for i in range(steps):
        j=(i+1)%steps
        faces.extend(((i,j,j+steps,i+steps),(2*steps,j,i),(2*steps+1,i+steps,j+steps)))
    batch.push(mat,body,faces)

def helix():
    sapphire=glass
    lilac=lacquer('Tanzanite',(.32,.088,.63),.55,.085,(.14,.03,.3),.91)
    violet=lacquer('FluxOrchid',(.53,.15,.85),.13,.19,(.47,.09,.88),2.6)
    shell=lacquer('Opal',(.29,.63,.76),.68,.12,(.066,.19,.33),.4)
    for which,tone in enumerate((ice,violet)):
        stem=Batch('Strand'+'AB'[which])
        rnd=random.Random(137+which)
        def sample(t,harmonic=0,r=.541):
            a=tau*1.86*t+pi*which+harmonic
            radius=r+.067*sin(t*tau*3.35+.06)
            return V((radius*cos(a),t*6-3,radius*sin(a)))
        n=(72,100,139,220)[LOD]
        for k in range(3 if LOD else 2):
            delta=(.04,.18,-.23)[k]
            path=[sample(t/n,delta+.18*sin(t*15.9/n+which+2*k),(.59,.37,.74)[k]) for t in range(n+1)]
            stem.rod(tone if k<2 else pearl,path,[.019,.009,.006][k],5)
        crystals=(48,90,150,300)[LOD]
        for i in range(crystals):
            t=(i+.5)/crystals
            fragment=i%4!=0
            dist=rnd.uniform(.3,.83) if fragment else rnd.uniform(.46,.65)
            p=sample(t,rnd.uniform(-.45,.45),dist)
            vec=(sample(t+.01)-sample(t-.01)).normalized()
            axis=vec+V([rnd.uniform(-.68,.68) for _ in range(3)])
            k=rnd.uniform(.42,.94) if fragment else rnd.uniform(.98,1.58)
            mat=rnd.choices([sapphire,lilac,shell,pearl,tone],weights=[4,3,5,2,.83])[0]
            shard(stem,mat,p,axis,.121*k,.387*k,rnd.random()*tau,4+(i%3))
        for i in range((18,48,79,174)[LOD]):
            t=rnd.random();p=sample(t,rnd.uniform(-.6,.6),rnd.uniform(.51,1.02))
            s=rnd.uniform(.012,.042)
            shard(stem,tone if i%4==0 else shell,p,[rnd.random()-.5,.8,rnd.random()-.5],s,s*3.3,0,3)
        stem.commit()

def lab():
    rnd=random.Random(712)
    # Main inner jewel and suspended aggregate. Assemble an independent, scarlet
    # particle chamber rather than loading the entire observatory to show it.
    nucleus=Batch('Nucleus')
    for i in range((56,97,170,312)[LOD]):
        h=rnd.uniform(-1,1);a=tau*rnd.random()
        p=V((cos(a)*(1-h*h)**.5,h,sin(a)*(1-h*h)**.5))
        c=rnd.uniform(.47,.73)
        m=rnd.choices([carbon,ruby,pink,alloy],weights=[2,6,1.3,1])[0]
        shard(nucleus,m,p*c,p+V((.19,.25,-.21)),rnd.uniform(.09,.197),rnd.uniform(.41,.63),a,5)
    for k in range(9):
        shard(nucleus,pink,(0,0,0),(cos(k*1.97),rnd.uniform(-1,1),sin(k*1.97)),.147,.978,k,5)
    nucleus.commit()
    for which in range(2):
        g=Batch('Rotor'+'AB'[which])
        g.matrix=Matrix.Rotation(radians(45 if which else -61),3,'Z') @ Matrix.Rotation(radians(54 if which else -23),3,'Y')
        r=1.43 if which else 1.17
        g.arc(carbon,r,.051,0,.054)
        g.arc(pink,r-.038,.009,.008,.028)
        if LOD>=2:g.arc(ruby,r+.053,.022,.02,.028)
        for i in range(4):
            start=i*90+3
            g.arc(alloy,r,.064,.043,.032,start,start+64,LOD>=2)
            g.arc(ruby,r,.046,.057,.019,start+2,start+61)
            g.arc(pink,r,.025,.051,.024,start+70,start+82)
            if LOD>=2:
                for j in range(5):
                    g.arc(alloy,r,.027,.073,.011,start+4+2*j,start+5+2*j)
        g.commit()
    # Two cryostat stages joined by four ribbed pylons, with fine optical return lines.
    housing=Batch('Cryostat')
    for face in [-1,1]:
        housing.matrix=Matrix.Rotation(pi*.5*face,3,'X')
        for rad,w,y,d,m in [
            (1.536,1.127,1.88,.19,carbon),(1.22,.506,1.776,.062,alloy),
            (1.88,.313,1.741,.138,carbon),(1.975,.058,1.701,.072,ruby),
            (1.832,.033,1.669,.031,pink),(1.515,.05,1.709,.053,alloy),
            (1.246,.096,1.698,.104,carbon),(.957,.058,1.675,.125,ruby),
            (.925,.019,1.634,.031,pink),(.727,.026,1.878,.055,pink),
            (.866,.22,1.823,.106,carbon)]:
            if LOD<2 and rad in (1.515,1.246,.727,.866):continue
            if not LOD and rad in (1.22,1.975):continue
            housing.arc(m,rad,w,y,d,bevel=LOD>=2 and rad in (1.536,1.88))
        for i in range(12):
            t=30*i+8
            housing.arc(alloy,1.712,.19,1.67,.126,t,t+13,LOD>=2)
            if LOD:housing.arc(carbon,1.712,.146,1.592,.048,t+2,t+11)
            housing.arc(pink,1.712,.036,1.572,.014,t+4,t+9)
            if LOD>=2:
                housing.arc(ruby,2.103,.029,1.866,.158,t,t+21)
                housing.arc(alloy,2.126,.026,1.885,.034,t,t+23)
            if LOD==3:
                housing.arc(alloy,1.97,.042,1.972,.018,t,t+25)
                housing.arc(ruby,1.55,.164,1.98,.016,t+2,t+6)
                housing.arc(pink,1.55,.022,1.996,.015,t+3,t+5)
        if LOD>=2:
            engrave(housing,1.35,1.722,48,pink)
        if LOD==3:
            housing.arc(alloy,1.19,.021,1.99,.02)
            housing.arc(pink,1.22,.008,1.991,.011)
    for i,a in enumerate([-16,34,146,196]):
        housing.matrix=Matrix.Rotation(radians(a),3,'Y')
        def post(m,x,y0,y1,z,r):
            housing.rod(m,[(x,y0,z),(x,y1,z)],r,8 if LOD else 5)
        post(carbon,1.807,-1.8,1.8,0,.135)
        post(alloy,1.942,-1.78,1.78,.094,.036)
        post(pink,1.85,-1.67,1.67,.139,.012)
        for side in [-1,1]:
            post(alloy,1.806,side*1.27,side*1.71,0,.175)
            post(ruby,1.806,side*1.24,side*1.39,0,.194)
            post(pink,1.806,side*1.228,side*1.25,0,.187)
            for j in range(1+LOD):
                length=1.18+.15*j
                n=(6,10,14,46)[LOD]
                path=[]
                for q in range(n+1):
                    t=q/n
                    x=.85+t*1.04
                    y=side*(1.83-length*t*t+.068*sin(t*tau))
                    z=.13*j+.16*cos(t*tau*.5)
                    path.append((x,y,z))
                housing.rod(pink if j==0 else carbon,path,.008 if j==0 else .018)
    housing.commit()
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--only',nargs='+',choices=['core','helix','lab'],default=['core','helix','lab'])
    parser.add_argument('--no-render',action='store_true')
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    if not bpy.app.background:raise RuntimeError('Start a new background Blender process')
    for model in args.only:run(model,not args.no_render)

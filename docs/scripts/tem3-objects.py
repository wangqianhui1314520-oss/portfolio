"""TEM • Sculptures for the project archive
blender --background --factory-startup --python docs/scripts/tem3-objects.py
All measurements are artistic proportions, never manufacturing data.
"""
from collections import defaultdict
from pathlib import Path
from math import sin, cos, pi, tau, radians, sqrt, exp
from random import Random
import json
import struct
import sys
import bpy
from mathutils import Vector, Matrix

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'blender' / 'tem3-exhibits'
OUT = ROOT / 'docs/assets/models/exhibits3'
for directory in SRC, OUT:
    directory.mkdir(parents=True, exist_ok=True)

def material(name, hexcode, metal=.35, rough=.32, glow=0):
    def lin(v):
        v = int(v, 16) / 255
        return ((v + .055) / 1.055)**2.4 if v > .04045 else v/12.92
    col = [lin(hexcode[i:i+2]) for i in range(0, 6, 2)] + [1.]
    m = bpy.data.materials.new(name)
    m.diffuse_color = col
    m.use_nodes = True
    m.use_backface_culling = True
    sh = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    sh.inputs['Base Color'].default_value = col
    sh.inputs['Metallic'].default_value = metal
    sh.inputs['Roughness'].default_value = rough
    if glow:
        sh.inputs['Emission Color'].default_value = col
        sh.inputs['Emission Strength'].default_value = glow
    return m

def pivot(name, pos=(0,0,0), parent=None):
    n = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(n)
    n.empty_display_type='PLAIN_AXES'
    n.empty_display_size=.1
    n.parent=parent
    n.location = pos
    return n

def animate(node, channel, axis, values):
    for frame, val in values:
        getattr(node,channel)[axis]=val
        node.keyframe_insert(data_path=channel,index=axis,frame=frame)
    getattr(node,channel)[axis]=values[0][1]

def build_panels():
    """One geometric batch per material per moving assembly; disconnected
       shells remain selectable via Select Linked in the .blend file."""
    for (node,mat), (verts, faces) in batch.items():
        name = node.name + ' · ' + mat.name
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts, [], faces)
        mesh.validate()
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(name,mesh)
        obj.parent=node
        bpy.context.collection.objects.link(obj)

def add(node,mat,verts,faces):
    V,F=batch[(node,mat)]
    n=len(V)
    V.extend(verts)
    F.extend(tuple(i+n for i in f) for f in faces)

def loft(node,mat,rings,caps=True,closed=False,invert=False):
    n=len(rings[0])
    end=n*(len(rings)-1)
    faces=[(j*n+i,j*n+(i+1)%n,((j+1)%len(rings))*n+(i+1)%n,((j+1)%len(rings))*n+i)
           for j in range(len(rings)-1+closed) for i in range(n)]
    if caps and not closed:
        faces += [tuple(reversed(range(n))),tuple(range(end,end+n))]
    if invert:
        faces = [tuple(reversed(face)) for face in faces]
    add(node,mat,[p for ring in rings for p in ring],faces)

def profile(node,mat,pos,points,n,rot=0,closed=False):
    x,y,z=pos
    loft(node,mat,[[(x+r*cos(rot+tau*i/n),y+r*sin(rot+tau*i/n),z+d) for i in range(n)]
                   for r,d in points],closed=closed)

def disc(node,mat,pos,r,h,n=0,b=.015,rot=0,top=None):
    n=n or (10,16,24)[level]
    b=min(h*.41,b,r*.37)
    h*=.5
    rt=r if top is None else top
    sections=[(r-b,-h),(r,-h+b),(rt,h-b),(rt-b,h)] if b else [(r,-h),(rt,h)]
    profile(node,mat,pos,sections,n,rot)

def ring(node,mat,r,z,width=.025,height=.022,n=0,x=0,y=0):
    n=n or (36,64,96)[level]
    a=r-width*.5; b=r+width*.5; h=height*.5
    profile(node,mat,(x,y,z),[(a,-h),(b,-h),(b,h),(a,h)],n,closed=True)

def box(node,mat,pos,dims,a=0,rad=0,b=0):
    x,y,z=pos; w,d,h=(i*.5 for i in dims)
    c,s=cos(a),sin(a)
    r=min(rad,w*.96,d*.96)
    bevel=min(b,h*.7,w*.45,d*.45)
    div=(2,3,5)[level] if r>.035 else 1
    def loop(inset,Z):
        q=max(r-inset,.0005)
        arr=[]
        for j,(X,Y) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for i in range((div+1) if r else 1):
                phi=(j+i/div)*pi*.5
                u=(w-inset-q)*X+q*cos(phi) if r else (w-inset)*X
                v=(d-inset-q)*Y+q*sin(phi) if r else (d-inset)*Y
                arr.append((x+u*c-v*s,y+u*s+v*c,z+Z))
        return arr
    rings=[loop(0,-h),loop(0,h)]
    if bevel:
        rings=[loop(bevel,-h),loop(0,-h+bevel),loop(0,h-bevel),loop(bevel,h)]
    loft(node,mat,rings)

def beam(node,mat,p0,p1,r=.012,n=5):
    base,tip=Vector(p0),Vector(p1)
    v=(tip-base).normalized()
    X=v.orthogonal().normalized()*r;Y=v.cross(X)
    loft(node,mat,[[p+X*cos(i*tau/n)+Y*sin(i*tau/n) for i in range(n)]
                    for p in (base,tip)])

def crystal(node,mat,pos,r,n=5,height=1):
    x,y,z=pos
    verts=[(x,y,z-r*height),(x,y,z+r*height)]+[(x+cos(i*tau/n)*r,y+sin(i*tau/n)*r,z) for i in range(n)]
    faces=[((i+1)%n+2,i+2,0) for i in range(n)] + [(i+2,(i+1)%n+2,1) for i in range(n)]
    add(node,mat,verts,faces)

def at(r,a,z=0):
    return (r*cos(a),r*sin(a),z)

def digit(node,mat,num,x,y,z,size=.15):
    """Thin engraved seven-segment labels and clock display."""
    for name,u,v,w,h in [
        ('a',0,1,.92,.15),('b',.49,.5,.15,.86),('c',.49,-.5,.15,.86),('d',0,-1,.92,.15),
        ('e',-.49,-.5,.15,.86),('f',-.49,.5,.15,.86),('g',0,0,.92,.15)]:
        if name in ['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][num]:
            box(node,mat,(x+u*size,y+v*size,z),(w*size,h*size,.005))

def decal(node,mat,pos,w,d,a=0):
    # Thin inlay on a flat, upward-facing panel. No hidden prism faces.
    x,y,z=pos
    c,s=cos(a),sin(a)
    add(node,mat,[(x+w*u*c-d*v*s,y+w*u*s+d*v*c,z)
        for u,v in ((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))],[(0,1,2,3)])

def anyao(base):
    ivory=material('Ceramic · pearl','eeeae1',.04,.34)
    mint=material('Inset · celadon','c9d9cb',.13)
    pearl=material('Hinge · warm silver','a3aca5',.49,.27)
    dark=material('Screen · obsidian','090f15',.08,.13)
    graphite=material('Legends','535b56',.09)
    white=material('LCD','e4feff',0,.24,1.05)
    green=material('Charge','71f5b6',0,.23,1.2)
    beige=material('Contents','ffd6b4',.06,.35)
    tray=pivot('Caddy',(0,0,0),base)
    control=pivot('Timer',(-2.02,0,0),base)
    lid=pivot('TravelCover',(.66,.945,.438),tray)
    box(base,pearl,(0,0,-.343),(5.34,2.08,.22),rad=.25,b=.055)
    box(base,ivory,(0,0,-.253),(5.33,2.06,.205),rad=.26,b=.036)
    box(base,mint,(0,0,-.43),(5.13,1.92,.055),rad=.21,b=.021)
    box(control,ivory,(0,0,.083),(1.28,2.03,.8),rad=.235,b=.052)
    box(control,pearl,(0,0,.333),(1.304,2.05,.074),rad=.23,b=.013)
    box(control,graphite,(0,.225,.493),(.965,1.174,.035),rad=.117,b=.014)
    box(control,dark,(0,.225,.51),(.922,1.135,.028),rad=.088,b=.012)
    for i,N in enumerate([0,8,2,6]):
        digit(control,white,N,[-.3,-.125,.12,.295][i],.216,.527,.112)
    for yy in [.165,.269]:
        disc(control,white,(0,yy,.528),.016,.004,8,0)
    for i in range(4):
        box(control,green,(.169+.039*i,.65,.527),(.029,.062,.005))
        box(control,white,(-.36+.035*i,.65,.527),(.021,.012*(i+1),.005))
        box(control,graphite,(-.09+i*.06,-1.018,.047),(.028,.016,.028),b=.004)
    box(control,graphite,(0,-.65,.493),(.453,.223,.03),rad=.099)
    box(control,ivory,(0,-.65,.518),(.415,.2,.055),rad=.093,b=.016)
    box(control,dark,(-.645,0,-.019),(.022,.25,.096),b=.009)
    box(control,pearl,(-.657,0,-.019),(.012,.152,.019))
    # Flush dark glass, crisp battery indicator, discharge key, charging socket.
    for sign in (-1,1):
        beam(control,pearl,(-.655,sign*.123,-.054),(-.655,sign*.123,.016),.022,8)
        decal(control,white,(.228,.65+sign*.046,.531),.196,.01)
        decal(control,white,(.228+sign*.096,.65,.531),.009,.096)
    decal(control,white,(.338,.65,.531),.015,.041)
    if level:
        # Dual-durometer corner caps and the four underside pads.
        for corner in (-1,1):
            for side in (-1,1):
                x=corner*2.39; y=side*.785
                box(base,pearl,(x,y,-.469),(.281,.196,.037),rad=.064,b=.009)
                box(base,pearl,(x,side*1.032,-.331),(.268,.047,.232),rad=.021,b=.009)
                if level==2:
                    disc(base,mint,(x,y,-.491),.064,.014,12,.003)
        for side in (-1,1):
            box(control,pearl,(-.634,side*.61,.366),(.077,.351,.157),rad=.028,b=.015)
            box(control,pearl,(.188,side*1.012,.356),(.298,.055,.132),rad=.02,b=.011)
        # Peripheral clearances between the detachable timer and its recess.
        box(base,pearl,(-2.02,0,-.145),(1.181,1.801,.016),rad=.18)
        for j in (-1,0,1):
            disc(base,mint,(-2.23+.213*j,0,-.13),.062,.016,10,0)
    for x in [-2.22,2.25]:
        for y in [-1,1]:
            box(base,pearl,(x,y,-.335),(.378,.101,.204),rad=.042,b=.019)
    for y in [-1,1]:
        box(control,pearl,(0,y,.396),(.372,.107,.189),rad=.038,b=.012)
    box(tray,ivory,(.66,0,-.143),(3.97,2.01,.22),rad=.157,b=.044)
    for yy in [-.945,.945]:
        box(tray,ivory,(.66,yy,.139),(3.97,.118,.557),rad=.057,b=.024)
    box(tray,pearl,(.66,-1.012,.355),(.73,.073,.111),rad=.034,b=.012)
    box(tray,ivory,(.66,-1.055,.355),(.551,.022,.05),rad=.011,b=.008)
    for i in range(5):
        xx=-1.268+.963*i
        box(tray,ivory,(xx,0,.139),(.096,1.875,.562),rad=.042,b=.016)
    for i in range(4):
        x=-.784+.963*i
        box(tray,pearl,(x,0,-.033),(.85,1.73,.01),rad=.04)
        box(tray,mint,(x,0,-.024),(.806,1.692,.017),rad=.07)
        flap=pivot('Flap'+str(i+1),(x,.869,.442),tray)
        box(flap,ivory,(0,-.892,0),(.874,1.745,.087),rad=.087,b=.023)
        box(flap,pearl,(0,-1.756,-.014),(.274,.085,.08),rad=.033,b=.01)
        digit(flap,graphite,i+1, -.044 if i==0 else 0,-.886,.045,.108)
        inner=pivot('InnerLabel'+str(i+1),(0,-.886,-.045),flap)
        inner.rotation_euler.x=pi
        digit(inner,graphite,i+1,-.044 if i==0 else 0,0,0,.108)
        beam(tray,pearl,(x-.318,.866,.417),(x+.318,.866,.417),.03,10)
        for side in (-1,1):
            hx=x+side*.312
            beam(tray,ivory,(hx-.077,.864,.437),(hx+.077,.864,.437),.049,8)
        if level:
            # Recess beneath the catch, thin pressure lip and gasket reveal.
            box(tray,pearl,(x,-1.007,.374),(.314,.02,.05),rad=.009)
            box(tray,ivory,(x,-1.018,.351),(.232,.015,.026))
            box(flap,pearl,(0,-.893,-.044),(.796,1.625,.009),rad=.081)
            box(flap,ivory,(0,-.893,-.05),(.756,1.585,.01),rad=.067)
            inner.location.z=-.056
        if i==1:
            for xx,yy in [(x-.112,.289),(x+.093,-.21)]:
                disc(tray,beige,(xx,yy,.038),.128,.104,0,.023)
                box(tray,ivory,(xx,yy,.09),(.197,.008,.004),a=.64)
        animate(flap,'rotation_euler',0,[(1,0),(41,0),(78,-1.56 if i==1 else -.33),(106,-1.56 if i==1 else -.33),(148,0)])
    box(lid,pearl,(0,-.937,.156),(4.014,2.011,.168),rad=.198,b=.046)
    box(lid,ivory,(0,-.939,.089),(3.95,1.976,.101),rad=.178,b=.021)
    box(lid,pearl,(0,-.94,.041),(3.81,1.804,.047),rad=.125,b=.014)
    box(lid,ivory,(0,-.94,.024),(3.728,1.731,.065),rad=.114,b=.023)
    box(lid,pearl,(0,-1.929,.109),(.657,.137,.151),rad=.036,b=.021)
    for x in [-1.59,1.59]:
        beam(lid,pearl,(x-.168,0,0),(x+.168,0,0),.056,12)
        box(lid,pearl,(x,-1.932,.152),(.36,.115,.193),rad=.037,b=.021)
    for i in (-1,0,1):
        box(lid,pearl,(i*.971,-1.812,.011),(.034,.093,.087),rad=.012,b=.006)
    if level:
        for side in (-1,1):
            for j in (-1,1):
                box(lid,pearl,(side*1.996,-.94+j*.685,.136),(.066,.263,.167),rad=.017,b=.017)
        # Ceramic face on the reverse of the travel cover as seen when closed.
        box(lid,ivory,(0,-.937,.238),(3.929,1.918,.064),rad=.16,b=.02)
    animate(lid,'rotation_euler',0,[(1,0),(40,-1.935),(150,-1.935),(190,0)])
    animate(control,'location',0,[(1,-2.02),(80,-2.02),(104,-2.64),(139,-2.02)])
    animate(tray,'location',2,[(1,0),(80,0),(104,.485),(139,0)])
    animate(base,'rotation_euler',2,[(1,0),(90,pi*.25),(190,0)])



def yuanmo(base):
    slate=material('Patina','20333a',.38)
    jade=material('River jade','326458',.28)
    brass=material('Brass','d7a75e',.57)
    gold=material('Inlay','ffcb79',.48,.3,.31)
    water=material('Water','194253',.37,.22)
    red=material('Vermilion','d23c27')
    blue=material('Indigo','406aaf')
    wood=material('Lacquer','642a1c')
    flame=material('Lanterns','ff8d36',.1,.2,2.)
    rng=Random(3)
    deck=pivot('Dynasties',(0,0,0),base)
    box(base,slate,(0,0,-.33),(5.6,3.9,.36),rad=.21,b=.082)
    box(base,brass,(0,0,-.235),(5.64,3.94,.038),rad=.18,b=.015)
    box(base,wood,(0,0,-.174),(5.6,3.9,.11),rad=.15,b=.03)
    box(base,brass,(0,0,-.108),(5.49,3.8,.076),rad=.14,b=.017)
    box(base,water,(0,0,-.075),(5.37,3.69,.055),rad=.13,b=.014)
    # Pierced corner guards, inset medallions and board-edge subdivisions.
    for x in (-2.495,2.495):
        for y in (-1.631,1.631):
            disc(base,wood,(x,y,-.02),.143,.068,8,.012,pi/8)
            disc(base,brass,(x,y,.022),.119,.024,8,.008,pi/8)
            disc(base,slate,(x,y,.043),.077,.02,8,.006,pi/8)
            crystal(base,flame,(x,y,.064),.039,4,.82)
    for side in (-1,1):
        for i in range(-15,16):
            decal(base,gold if i%3==0 else brass,(i*.143,side*1.751,-.04),.022,.128 if i%3==0 else .045)
        if level:
            for i in range(-9,10):
                decal(base,brass,(side*2.59,i*.145,-.04),.119 if i%3==0 else .052,.018)
    for i in range(-7,8):
        box(base,brass,(.322*i,0,-.044),(.008,3.49,.005))
    for j in range(-5,6):
        box(base,brass,(0,.304*j,-.044),(5.21,.008,.005))
    for i in range(-5,6):
        for j in range(-3,4):
            x=.432*i;y=.487*j+.235*(abs(i)%2)
            if y>1.54 or abs(y-.55*sin(x*3))<.3:continue
            h=.105+rng.random()**2*.285
            disc(base,slate,(x,y,h*.5-.042),.277,h,6,.019)
            disc(base,jade if (i+j)%3 else brass,(x,y,h-.035),.257,.029,6,.013)
            if level and h<.226 and (i-j)%3==1:
                # Luminous settlements nested in the terraced river valley.
                for sock in (-1,1):
                    sx=x+sock*.091
                    box(base,wood,(sx,y,h+.04),(.119,.157,.121))
                    disc(base,slate,(sx,y,h+.133),.134,.076,4,0,pi*.25,.064)
                    box(base,flame,(sx,y-.079,h+.034),(.051,.01,.053))
            if h>.303 and level:
                crystal(base,slate,(x,y,h),.125,6,1.5)
                crystal(base,brass,(x,y,h+.136),.051,6,1.46)
    # A stepped, eaved watchtower marking the shared central objective.
    disc(deck,slate,(0,0,.171),.74,.46,8,.042,pi/8)
    for i in range(3):
        disc(deck,brass if i%2==0 else wood,(0,0,.437+.075*i),.65-i*.072,.08,8,.02,pi/8)
    for k in range(3):
        z=.695+.32*k; r=.48-.069*k
        box(deck,wood,(0,0,z),(r*1.35,r*1.35,.24),b=.029)
        for sign in (-1,1):
            for t in (-.34,0,.34):
                box(deck,flame,(sign*r*.68,t*r,z),(.02,.062,.105))
                box(deck,flame,(t*r,sign*r*.68,z),(.062,.02,.105))
        disc(deck,gold,(0,0,z+.13),r*1.38,.05,4,0,pi*.25,r*1.31)
        disc(deck,slate,(0,0,z+.222),r*1.32,.16,4,0,pi*.25,r*.58)
        disc(deck,brass,(0,0,z+.302),r*.62,.022,4,0,pi*.25)
        if level:
            for sign in (-1,1):
                for sign2 in (-1,1):
                    beam(deck,gold,(r*.5*sign,r*.5*sign2,z+.296),(r*.98*sign,r*.98*sign2,z+.161),.018,5)
                    beam(deck,brass,(r*.6*sign,r*.6*sign2,z-.117),(r*.6*sign,r*.6*sign2,z+.14),.032,6)
        # Upturned corners: a continuous four-sided eave with a narrow gilt lip.
        div=(3,5,9)[level]
        for side in range(4):
            a=side*pi/2
            def eave(rad,t,high):
                q=rad*(1+.07*t*t)
                return (q*cos(a)-q*t*sin(a),q*sin(a)+q*t*cos(a),z+high+.091*t**4)
            for j in range(div):
                t=j*2/div-1; u=t+2/div
                faces=[(0,1,2,3),(3,2,1,0)]
                add(deck,slate,[eave(.999*r,t,.146),eave(.999*r,u,.146),eave(.70*r,u,.229),eave(.70*r,t,.229)],faces)
                add(deck,gold,[eave(.999*r,t,.146),eave(.999*r,u,.146),eave(.999*r,u,.116),eave(.999*r,t,.116)],faces)
            if level:
                tip=Vector(eave(.996*r,1,.146))
                crystal(deck,flame,tip+Vector((0,0,-.089)),.036,5,1.43)
    disc(deck,brass,(0,0,1.73),.084,.23,8,0,0,.022)
    crystal(deck,flame,(0,0,1.874),.056)
    for i,(x,y,flag) in enumerate([(-1.92,-.71,red),(-1.31,1.16,blue),(1.71,.71,gold),(1.21,-1.15,jade)]):
        disc(deck,wood,(x,y,.18),.279,.46,8,.025)
        disc(deck,brass,(x,y,.4),.272,.108,8,.021)
        disc(deck,flag,(x,y,.49),.168,.13,8,.026)
        disc(deck,gold,(x,y,.89),.022,.976,6,0)
        crystal(deck,brass,(x,y,1.408),.058,5,1.56)
        # Two fabric faces with a rippled, trailing hem.
        for j in range(6):
            def pt(k,l):
                return (x+.093*k,y+.062*sin(k*1.25),1.32-l*.36+.039*sin(k)-.033*(k==6))
            v=[pt(j,1),pt(j+1,1),pt(j+1,0),pt(j,0)]
            add(deck,flag,v,[(0,1,2,3),(3,2,1,0)])
            beam(deck,gold,v[3],v[2],.008,4)
            if level==2:
                beam(deck,gold,v[0],v[1],.006,4)
                if j in [2,3]:
                    a=Vector(v[3])*.47+Vector(v[0])*.53
                    b=Vector(v[2])*.47+Vector(v[1])*.53
                    for s in (-1,1):
                        beam(deck,gold,a+Vector((0,0,s*(j-2)*.07)),b+Vector((0,0,s*(3-j)*.07)),.014,5)
        if level:
            for j in range(1,7):
                t=.3+j*.07
                crystal(base,gold,(x*t,y*t,.408+.15*sin(t*pi)),.036)
    animate(deck,'location',2,[(1,0),(96,.62),(192,0)])
    animate(base,'rotation_euler',2,[(1,0),(96,-.36),(192,0)])

def dafeiyu(base):
    dark=material('Graphite blue','1d375a')
    gem=material('Polar light','b0ffff',.18,.18,1.4)
    gold=material('Key','ffa473',.16,.24,.85)
    ice=material('Tracing','528bc6',.34,.24,.28)
    colors=[material('Memory '+str(i+1),c,.24,.28,.63) for i,c in enumerate(
        ['71deff','9584ff','ff86bc','ffb359','47e7a7','628fff','a0c3ff'])]
    layer=pivot('Memories',(0,0,0),base)
    gimbal=pivot('Chronograph',(0,0,0),base)
    rng=Random(38)
    for i in range(3):
        ring(gimbal,ice if i==0 else dark,2.08+i*.155,0,.016 if i!=1 else .096,.025)
    count=(48,96,144)[level]
    for i in range(count):
        a=tau*i/count
        box(gimbal,(gem if i%8==0 else ice),at(2.23,a,.028),(.125 if i%8==0 else .055,.019,.019),a)
        if not i%8:
            crystal(gimbal,gold,at(2.394,a),.045)
    for r in (.288,.49,.636):
        ring(layer,ice if r>.3 else gem,r,0,.018,.014)
    crystal(layer,gem,(0,0,0),.217,8,1.6)
    for i in range(7):
        a=tau*i/7
        center=Vector(at(1.348,a,sin(a*3)*.54))
        group=colors[i]
        crystal(layer,group,center,.119,7,1.39)
        beam(layer,ice,(0,0,0),center,.012)
        cloud=[center]
        for j in range((9,19,37)[level]):
            b=rng.random()*tau;r=.201+.416*rng.random()
            v=center+Vector(at(r,b,.69*(rng.random()-.5)))
            parent=min(cloud,key=lambda w:(w-v).length)
            beam(layer,dark if j%4 else group,parent,v,.0054,3)
            crystal(layer,group if j%9 else gem,v,.055 if j%4==0 else .028,4,1.27)
            cloud.append(v)
            if j%6==0:
                beam(layer,ice,v,at(2.084,a+j*.008),.004,3)
        # A stream from each luminous hub to its neighbour. Construct strips
        # rather than individual struts; preserve each node and its spin axis.
        n=(10,18,28)[level]
        rail=[]
        for j in range(n+1):
            t=j/n; phi=a+tau*t/7
            radius=1.348-.391*sin(pi*t)
            h=.54*sin(phi*3)+.28*sin(t*tau)
            rail.append([at(radius+d,phi,h) for d in (-.009,.009)])
        for j in range(n):
            add(layer,group,rail[j]+rail[j+1],[(0,1,3,2),(2,3,1,0)])
        if level:
            ring(layer,group,.198,center.z,.011,.016,(0,12,18)[level],center.x,center.y)
            crystal(layer,gem,center+Vector((0,0,.159)),.034)
        if level==2:
            # Small branching facets that are visible as the layer unfolds.
            for sign in (-1,1):
                point=Vector(at(1.48,a+sign*.079,center.z-.112))
                beam(layer,group,center,point,.008,3)
                crystal(layer,group,point,.048)
    # Mobile-friendly lathed gimbal keys, alternating optical index marks.
    for i in range(7):
        a=tau*(i+.5)/7
        box(gimbal,dark,at(2.244,a,.015),(.219,.097,.095),a,b=.018)
        box(gimbal,gold,at(2.248,a,.065),(.157,.033,.013),a)
        if level:
            for side in (-1,1):
                box(gimbal,gem,at(2.159,a+side*.038,.027),(.107,.017,.018),a)
    animate(gimbal,'rotation_euler',2,[(1,0),(192,-tau)])
    animate(layer,'rotation_euler',2,[(1,0),(192,tau)])
    animate(layer,'scale',2,[(1,1),(96,1.82),(192,1)])

def observatory(base):
    ti=material('Titanium','637a95',.68)
    paint=material('Hull','d0ddd9',.31,.31)
    dark=material('Carbon','202e44',.35)
    gold=material('Anodized gold','dd9447',.55)
    blue=material('Solar array','274795',.38,.19)
    black=material('Optics','0d1c39',.44,.16)
    glass=material('Windows','69dfef',.23,.26,.92)
    warm=material('Docking lamps','ffa64a',.16,.33,1.18)
    halo=pivot('Habitat',(0,0,0),base)
    solar=pivot('Solar',(0,0,0),base)
    ring(halo,dark,1.765,0,.337,.274)
    ring(halo,ti,1.775,0,.425,.108)
    ring(halo,glass,1.996,0,.013,.027)
    ring(halo,gold,1.552,0,.025,.194)
    for i in range(32):
        a=tau*i/32
        box(halo,paint if i%4 else gold,at(1.765,a,.167),(.362,.319,.149),a,b=.027)
        box(halo,glass if i%5 else warm,at(1.957,a,.113),(.024,.217,.061),a)
        if level:
            box(halo,ti,at(1.768,a,.242),(.227,.169,.019),a)
            box(halo,dark,at(1.768,a,.254),(.112,.175,.009),a)
            if level==2:
                for f in (-1,1):
                    box(halo,paint,at(1.768,a+.055*f,.252),(.217,.018,.023),a)
        if i%4==0:
            box(halo,ti,at(.97,a,0),(1.405,.166,.158),a,b=.031)
            box(halo,glass if i%8 else warm,at(1.04,a,.079),(1.032,.039,.016),a)
            for s in (-1,1):
                beam(halo,gold,at(.461,a+s*.197,.24),at(1.576,a+.15*s,.012),.026,5)
    for i in range(4):
        a=tau*i/4+pi/4
        box(halo,dark,at(1.94,a,.031),(.527,.39,.458),a,b=.069)
        box(halo,paint,at(2.04,a,.041),(.234,.391,.46),a,b=.041)
        box(halo,warm,at(2.208,a,.031),(.012,.236,.095),a)
        # Four radial observatory heads: gold annulus, polarising glass,
        # split overhangs and running lights on the dock trim.
        box(halo,ti,at(2.05,a,.279),(.338,.286,.081),a,b=.015)
        box(halo,dark,at(2.05,a,.322),(.244,.197,.024),a)
        box(halo,glass,at(2.05,a,.336),(.174,.038,.01),a)
        for sign in (-1,1):
            box(halo,gold,at(2.05,a+.085*sign,.289),(.298,.031,.048),a)
    # Staggered beacon towers sit just below the radial wing pivots.
    for i in range(8):
        a=tau*i/8+.19
        p=at(1.75,a,.249)
        disc(halo,ti,p,.103,.086,8,.012)
        disc(halo,dark,at(1.75,a,.309),.082,.057,8,0,0,.062)
        disc(halo,glass if i%2 else warm,at(1.75,a,.347),.052,.033,8,0)
        if level:
            # Two diagonal trusses close the triangular load bay.
            for sign in (-1,1):
                beam(halo,ti,at(.574,a-.19,.036),at(1.574,a-.19+sign*.18,-.062),.023,5)
    if level:
        for i in range(32):
            a=tau*i/32
            if i%4==0:continue
            for sign in (-1,1):
                decal(halo,glass if i%4==2 else warm,at(1.768,a+sign*.024,.26),.081,.025,a)
            if level==2:
                # The outer windows carry slim sill plates and handrails.
                box(halo,dark,at(1.962,a,.173),(.049,.251,.022),a)
                beam(halo,ti,at(1.913,a-.042,.283),at(1.913,a+.042,.283),.011,4)
    # Articulated photovoltaic wings above the spin deck.
    for s in (-1,1):
        box(solar,ti,(s*1.558,0,.443),(2.739,.096,.118),b=.021)
        for t in (-1,1):
            x=s*2.803;y=t*.714
            box(solar,gold,(x,y,.447),(1.13,1.26,.068),b=.019)
            box(solar,blue,(x,y,.488),(1.061,1.189,.033))
            for j in range(-2,3):
                box(solar,ti,(x+j*.185,y,.509),(.011,1.196,.013))
            for j in range(-3,4):
                box(solar,paint,(x,y+j*.161,.511),(1.059,.009,.013))
            # Alternating dielectric strips make the cell matrix read as
            # photovoltaic glass even in the static front elevation.
            for j in range(-2,3):
                for k in range(-3,3):
                    if (j+k)%2==0:
                        decal(solar,dark,(x+j*.185+.091,y+k*.161+.08,.506),.16,.141)
            if level:
                for sign in (-1,1):
                    box(solar,ti,(x+sign*.487,y+t*.614,.478),(.129,.078,.109),b=.014)
                    box(solar,paint,(x+sign*.487,y+t*.614,.539),(.087,.04,.017))
                    beam(solar,dark,(x+sign*.486,y-t*.538,.402),(x-sign*.486,y+t*.538,.402),.027,4)
            for ox in [-.51,.51]:
                beam(solar,gold,(x+ox,0,.467),(x+ox,y,.467),.038,6)
    for i,(z,r,h,m) in enumerate([(-.44,.25,.44,ti),(-.24,.436,.211,gold),(-.08,.568,.197,paint),(.039,.544,.068,dark),(.138,.634,.091,ti),(.218,.606,.05,glass),(.317,.552,.13,paint),(.488,.388,.339,ti),(.603,.427,.074,gold),(.713,.291,.14,dark),(.839,.483,.112,paint)]):
        disc(base,m,(0,0,z),r,h,0,.022)
    profile(base,paint,(0,0,0),[(.135,.839),(.49,1.043),(.552,1.16),(.486,1.16),(.287,1.016),(.135,.98)],(12,18,36)[level],closed=True)
    ring(base,gold,.529,1.162,.046,.043)
    disc(base,black,(0,0,.975),.218,.054)
    crystal(base,glass,(0,0,1.114),.106,8,1.33)
    for i in range(3):
        beam(base,ti,at(.49,tau*i/3,1.151),(0,0,1.423),.019,5)
    disc(base,paint,(0,0,1.413),.098,.11)
    # Feed optics, alignment pins and a segmented carbon plinth.
    disc(base,dark,(0,0,1.489),.071,.058,8,.008)
    disc(base,warm,(0,0,1.528),.042,.035,8,.008)
    if level:
        ring(base,glass,.453,1.139,.019,.01,n=36)
        ring(base,gold,.399,.516,.025,.033,n=36)
        for i in range(12):
            a=tau*i/12
            box(base,dark,at(.554,a,.316),(.016,.196,.092),a)
            box(base,glass if i%3 else warm,at(.564,a,.316),(.016,.123,.039),a)
            if level==2:
                beam(base,ti,at(.224,a,.907),at(.502,a,1.096),.018,4)
                box(base,ti,at(.4,a,.673),(.068,.138,.081),a,b=.009)
    animate(halo,'rotation_euler',2,[(1,0),(192,tau)])
    animate(solar,'rotation_euler',0,[(1,0),(96,.57),(192,0)])

def build(make,quality):
    global batch,level
    batch=defaultdict(lambda:([],[]))
    level=['low','mid','high'].index(quality)
    name=make.__name__
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.frame_end=192
    base=pivot('TEM_'+name)
    make(base)
    build_panels()
    scene.frame_set(1)
    dst=OUT / (name+'-'+quality+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(dst), export_format='GLB', export_animations=True,
        export_animation_mode='SCENE', export_frame_step=4, export_lights=False,
        export_cameras=False,export_texcoords=False,export_tangents=False,export_skins=False)
    if level==2:
        scene.frame_set(79 if name=='anyao' else 1)
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(SRC/(name+'.blend')),compress=True)
    f=dst.read_bytes()
    j=json.loads(f[20:20+struct.unpack('<I',f[12:16])[0]])
    pr=[p for mesh in j['meshes'] for p in mesh['primitives']]
    return dict(file=dst.name,bytes=len(f), primitives=len(pr),triangles=sum(j['accessors'][p['indices']]['count']//3 for p in pr), materials=len(j['materials']), clips=len(j.get('animations',[])))

if __name__ == '__main__':
    if not bpy.app.background:raise RuntimeError('Start in an independent Blender background process')
    report=[build(make,q) for q in ('mid','low','high') for make in (anyao,yuanmo,dafeiyu,observatory)]
    (SRC/'manifest.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print('Completed:',report)

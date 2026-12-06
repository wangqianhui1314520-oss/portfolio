"""Author the Tem orbital identity GLB and its matching transparent poster.

From docs: blender -b -t 4 --factory-startup --python-exit-code 1 \
    --python scripts/build-orbital-identity.py
Pass -- --skip-render when only the GLB is needed, or -- --save-blend for a .blend.
"""

from argparse import ArgumentParser
from math import cos, pi, radians, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector


DOCS = Path(__file__).resolve().parents[1]
LIGHT_BLUE = (0.105, 0.68, 1.0)
AMBER = (1.0, 0.31, 0.057)


def material(name, rgb, metallic, roughness, emission=None, strength=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (*rgb, 1)
    shader = next(node for node in mat.node_tree.nodes if node.type == 'BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value = (*rgb, 1)
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    if emission:
        shader.inputs['Emission Color'].default_value = (*emission, 1)
        shader.inputs['Emission Strength'].default_value = strength
    return mat


def mesh(name, vertices, faces, mat):
    import bmesh

    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.validate()
    data.update()
    builder = bmesh.new()
    builder.from_mesh(data)
    bmesh.ops.recalc_face_normals(builder, faces=builder.faces[:])
    builder.to_mesh(data)
    builder.free()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(mat)
    return obj


def prism(name, contour, mid, depth, mat, bevel=0):
    """Extrude an X,Z outline; the visible front is in the -Y direction."""
    n = len(contour)
    vertices = [(x, y, z) for y in (mid - depth * .5, mid + depth * .5) for x, z in contour]
    faces = [tuple(range(n)), tuple(reversed(range(n, n * 2)))]
    faces += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    obj = mesh(name, vertices, faces, mat)
    # The chamfered outline is already present. Don’t bevel small surface
    # markings again: they are sub-pixel in the live badge and would only grow the GLB.
    if bevel >= .010:
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new('Two-segment milled edge', 'BEVEL')
        mod.width = bevel
        mod.segments = 2 if bevel >= .029 else 1
        mod.harden_normals = True
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj


def contour_rect(x, z, w, h, corner, turn=0):
    a, b = w * .5, h * .5
    c = min(corner, a, b) * .999
    outline = [
        (-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c),
        (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c),
    ]
    theta = radians(turn)
    return [(x + u * cos(theta) - v * sin(theta), z + u * sin(theta) + v * cos(theta)) for u, v in outline]


def box(name, x, z, w, h, y, depth, mat, corner=.02, bevel=.006, turn=0):
    return prism(name, contour_rect(x, z, w, h, corner, turn), y, depth, mat, bevel)


def arc(name, start, end, width, y, depth, mat, rx=2.14, rz=1.88, turn=-21):
    """Build a low-segment solid ribbon, rotated across the T as orbital hardware."""
    theta = radians(turn)
    segments = max(2, round(abs(end - start) / 5))
    vertices = []
    for i in range(segments + 1):
        t = radians(start + (end - start) * i / segments)
        for side, offset_y in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
            x, z = (rx + side * width * .5) * cos(t), (rz + side * width * .5) * sin(t)
            vertices.append((x * cos(theta) - z * sin(theta), y + offset_y * depth * .5,
                             x * sin(theta) + z * cos(theta)))
    faces = [(0, 3, 2, 1)]
    for i in range(segments):
        p = 4 * i
        faces += [(p + j, p + (j + 1) % 4, p + (j + 1) % 4 + 4, p + j + 4) for j in range(4)]
    faces.append(tuple(range(4 * segments, 4 * segments + 4)))
    return mesh(name, vertices, faces, mat)


def batch(root):
    """One static mesh per material; compatible with an unmodified GLTFLoader."""
    groups = {}
    for obj in list(bpy.context.scene.objects):
        if obj.type == 'MESH':
            groups.setdefault(obj.data.materials[0].name, []).append(obj)
    for name, objects in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        if len(objects) > 1:
            bpy.ops.object.join()
        merged = bpy.context.view_layer.objects.active
        merged.name = 'Orbital ' + name
        # Joining may leave repeated material slots. Normalize them to one primitive.
        for poly in merged.data.polygons:
            poly.material_index = 0
        merged.data.materials.clear()
        merged.data.materials.append(bpy.data.materials[name])
        merged.parent = root


def build_identity():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root = bpy.data.objects.new('T_IDENTITY_V19', None)
    bpy.context.collection.objects.link(root)
    root['identity_revision'] = 'tem-orbital-identity-01'
    casing = material('Obsidian chassis', (.025, .046, .068), .74, .39)
    brackets = material('Milled titanium', (.14, .23, .33), .69, .34)
    groove = material('Carbon recess', (.011, .021, .037), .08, .66)
    optic = material('Polarized blue enamel', (.025, .145, .278), .42, .29, (.012, .085, .13), .32)
    facet = material('Sapphire facets', (.063, .26, .47), .21, .32, (.018, .12, .25), .31)
    blue = material('Ion-blue guide', (.085, .49, .80), .12, .35, LIGHT_BLUE, .79)
    amber = material('Amber locator', (.91, .29, .057), .06, .42, AMBER, .94)

    silhouette = [
        (-1.69, 1.48), (-1.54, 1.64), (1.54, 1.64), (1.69, 1.48),
        (1.69, .95), (1.53, .80), (.61, .80), (.51, .70),
        (.51, -1.40), (.36, -1.60), (-.36, -1.60), (-.51, -1.40),
        (-.51, .70), (-.61, .80), (-1.53, .80), (-1.69, .95),
    ]
    prism('Pressure chassis', silhouette, -.005, .41, casing, .052)
    prism('Rear conductive shield', [(x * .962, z * .966) for x, z in silhouette], .226, .13, brackets, .029)
    prism('Optic gasket', [(x * .923, z * .925) for x, z in silhouette], -.232, .088, groove, .029)
    prism('Protected optical face', [(x * .870, z * .875) for x, z in silhouette], -.279, .094, optic, .031)

    for side in (-1, 1):
        p = 'Port ' if side < 0 else 'Starboard '
        prism(p + 'optical array', [(side * x, z) for x, z in ((.17, 1.37), (1.30, 1.37), (1.40, 1.27),
                                                                             (1.40, 1.02), (1.30, .94), (.53, .94))],
              -.337, .035, facet, .013)
        box(p + 'milled arm guard', side * 1.53, 1.22, .15, .48, -.333, .126, brackets, .045, .018)
        box(p + 'outer rail', side * .82, 1.57, 1.22, .072, -.259, .084, brackets, .035, .014)
        box(p + 'falloff optic', side * .83, 1.424, 1.04, .026, -.362, .027, blue, .012, .005)
        box(p + 'amber beacon', side * 1.535, 1.338, .072, .108, -.405, .021, amber, .010, .004)
        box(p + 'inner conductor', side * .384, -.35, .047, 1.87, -.352, .056, brackets, .02, .008)
        box(p + 'vertical ion guide', side * .31, -.32, .029, 1.50, -.392, .032, blue, .013, .005)
        box(p + 'base bracket', side * .31, -1.411, .16, .23, -.362, .12, brackets, .043, .018, -side * 12)
        for j in range(3):
            box(p + f'etched vane {j}', side * (1.065 + j * .085), 1.08 + j * .026,
                .065, .014, -.371, .011, groove, .006, 0, side * 32)
        for j in range(4):
            box(p + f'rear heat sink {j}', side * (.67 + .18 * j), 1.25, .07, .40,
                .325, .09, casing, .022, .011, -side * 23)
    prism('Vertical chipped sapphire', [(-.19, .62), (.20, .79), (.20, -.89), (.114, -1.25),
                                         (-.18, -1.20), (-.23, -.80)], -.352, .064, facet, .017)
    prism('Dark optic termination', [(-.20, -.74), (-.05, -.51), (.20, -.77), (.20, -1.15), (.08, -1.27), (-.20, -1.12)],
          -.387, .032, optic, .008)
    box('Narrow central meter', 0, .59, .42, .067, -.408, .068, groove, .026, .012)
    for j in range(4):
        box(f'Telemetry LED {j}', -.128 + j * .085, .59, .035, .023, -.447, .015,
            amber if j == 3 else blue, .010, .003)

    for lo, hi in [(3, 78), (98, 171), (191, 252), (273, 345)]:
        arc('Segmented instrument rail', lo, hi, .024, .17, .056, brackets)
    for lo, hi in [(3, 17), (61, 77), (154, 171), (280, 296), (332, 345)]:
        arc('Cold radial trace', lo, hi, .014, .133, .015, blue, rx=2.08, rz=1.82)
    for lo, hi in [(100, 107), (193, 202), (264, 272)]:
        arc('Amber key mark', lo, hi, .034, .126, .025, amber, rx=2.14, rz=1.88)
    for j in range(9):
        t = radians(294 + j * 4)
        theta = radians(-21)
        x, z = 2.04 * cos(t), 1.77 * sin(t)
        x, z = x * cos(theta) - z * sin(theta), x * sin(theta) + z * cos(theta)
        box(f'Bearing scale {j}', x, z, .016, .055 if j % 4 else .078,
            .125, .018, brackets, .006, 0, 294 + j * 4 - 90 - 21)

    batch(root)
    return root


def aim(obj, target=(0, 0, .05)):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


def panel(name, position, color, power, size):
    light = bpy.data.lights.new(name, 'AREA')
    light.energy = power
    light.color = color
    light.shape = 'DISK'
    light.size = size
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = position
    aim(obj)


def studio(scene):
    camera = bpy.data.objects.new('Poster camera', bpy.data.cameras.new('Poster camera'))
    bpy.context.collection.objects.link(camera)
    camera.location = (2.55, -12, 1.85)
    aim(camera)
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 4.92
    scene.camera = camera
    panel('Cool studio key', (-4, -5, 6), (.67, .83, 1), 660, 4.6)
    panel('Blue edge', (4, -2, 3), (.32, .65, 1), 490, 3.8)
    panel('Soft frontal fill', (.1, -6, -.6), (.73, .85, 1), 240, 4.2)
    panel('Warm rear kick', (2, 2, 3), (1, .54, .28), 340, 3.5)
    panel('Base bounce', (-2, -1, -3), (.15, .52, 1), 110, 2.6)
    world = bpy.data.worlds.new('Low blue ambient')
    world.use_nodes = True
    background = next(node for node in world.node_tree.nodes if node.type == 'BACKGROUND')
    background.inputs['Color'].default_value = (.14, .20, .30, 1)
    background.inputs['Strength'].default_value = .38
    scene.world = world
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.cycles.seed = 12
    scene.render.resolution_x = 690
    scene.render.resolution_y = 600
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = 88


def main():
    parser = ArgumentParser()
    parser.add_argument('--skip-render', action='store_true')
    parser.add_argument('--save-blend', action='store_true')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
    root = build_identity()
    for child in root.children:
        child.name = f'T_IDENTITY_V19_{child.name}'
    target = DOCS / 'assets' / 'models' / 'tem-orbital-identity.glb'
    poster = DOCS / 'assets' / 'images' / 'tem-orbital-identity.webp'
    bpy.ops.object.select_all(action='DESELECT')
    for obj in [root, *root.children]:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', use_selection=True,
                             export_texcoords=False, export_normals=True, export_extras=True,
                             export_cameras=False, export_lights=False, export_animations=False)
    scene = bpy.context.scene
    studio(scene)
    scene.render.filepath = str(poster)
    if args.save_blend:
        source = DOCS / 'blender' / 'orbital-identity' / 'tem-orbital-identity.blend'
        source.parent.mkdir(exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(source))
    if not args.skip_render:
        bpy.ops.render.render(write_still=True)
    print(f'TEM orbital: {len(root.children)} material batches, {target.stat().st_size} GLB bytes')
    if not args.skip_render:
        print(f'TEM orbital: {poster.stat().st_size} WebP bytes')


main()

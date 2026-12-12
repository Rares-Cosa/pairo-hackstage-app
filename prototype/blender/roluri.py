# 3D role icons for Collably login (Tudor's palette): creator (phone), brand (bag), videograf (camera).
# Usage: blender -b --factory-startup -P roluri.py -- <out_dir> <size>
import bpy, math, sys

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, S = argv[0], int(argv[1]) if len(argv) > 1 else 640
VIOLET, CORAL, CREAM, INK = "#7C5CFF", "#FF6B4A", "#F4F1EA", "#14121C"

def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

def mat(name, hexc, rough=0.25, coat=0.6, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    if emit:
        b.inputs["Emission Color"].default_value = lin(hexc); b.inputs["Emission Strength"].default_value = emit
    return m

def smooth_bevel(o, w, seg=6):
    m = o.modifiers.new("bev", "BEVEL"); m.width = w; m.segments = seg; m.limit_method = "ANGLE"
    o.modifiers.new("wn", "WEIGHTED_NORMAL")
    bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth()

def cube(name, size, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True); return o

def cyl(name, r, d, loc=(0, 0, 0), rot=(0, 0, 0), v=96):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; return o

def parent_all(objs, rot):
    bpy.ops.object.empty_add(location=(0, 0, 0)); e = bpy.context.object
    for o in objs: o.parent = e
    e.rotation_euler = rot; return e

def scene_setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    bpy.ops.object.empty_add(location=(0, 0, 0)); tgt = bpy.context.object
    bpy.ops.object.camera_add(location=(0, -9, 1.2)); cam = bpy.context.object; sc.camera = cam
    cam.data.lens = 85
    c = cam.constraints.new("TRACK_TO"); c.target = tgt; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
    for loc, e, s, col in [((-3, -4, 5), 500, 4, (1, 1, 1)), ((4, -2, 1), 200, 3, (1, .85, .8)),
                           ((-4, 2, .5), 160, 3, (.8, .8, 1)), ((0, 1, 6), 120, 6, (1, 1, 1))]:
        bpy.ops.object.light_add(type="AREA", location=loc); l = bpy.context.object
        l.data.energy, l.data.size, l.data.color = e, s, col
        t = l.constraints.new("TRACK_TO"); t.target = tgt; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.02, 0.02, 0.03, 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 80; sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = S
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    return sc

def render(sc, name):
    sc.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True); print("SAVED", name)

# 1. Creator: phone with a coral screen and a cream play button
sc = scene_setup()
body = cube("body", (1.15, 0.16, 2.2)); body.data.materials.append(mat("ink", INK, 0.3, 0.8)); smooth_bevel(body, 0.18, 8)
scr = cube("screen", (1.0, 0.02, 2.0), (0, -0.085, 0)); scr.data.materials.append(mat("coral", CORAL, 0.2, 0.5, emit=0.6)); smooth_bevel(scr, 0.12, 6)
bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.32, depth=0.06, location=(0.04, -0.12, 0.05), rotation=(math.pi/2, math.pi/2, 0))
play = bpy.context.object; play.data.materials.append(mat("cream", CREAM, 0.3, 0.4)); smooth_bevel(play, 0.03, 3)
parent_all([body, scr, play], (math.radians(8), math.radians(-14), math.radians(-18)))
render(sc, "rol-creator")

# 2. Brand: violet shopping bag with a cream handle
sc = scene_setup()
bag = cube("bag", (1.5, 0.75, 1.95), (0, 0, -0.3)); bag.data.materials.append(mat("violet", VIOLET)); smooth_bevel(bag, 0.1, 8)
band = cube("band", (1.52, 0.77, 0.3), (0, 0, 0.55)); band.data.materials.append(mat("coral", CORAL)); smooth_bevel(band, 0.06, 6)
bpy.ops.mesh.primitive_torus_add(major_radius=0.36, minor_radius=0.045, location=(0, 0, 0.72), rotation=(math.pi/2, 0, 0))
handle = bpy.context.object; handle.data.materials.append(mat("cream", CREAM, 0.3, 0.4)); bpy.ops.object.shade_smooth()
dot = cyl("dot", 0.001, 0.001)
parent_all([bag, band, handle, dot], (math.radians(6), 0, math.radians(24)))
render(sc, "rol-brand")

# 3. Videograf: camera body (ink) + coral lens + violet viewfinder
sc = scene_setup()
cam_body = cube("cbody", (2.0, 1.0, 1.25)); cam_body.data.materials.append(mat("ink", INK, 0.3, 0.8)); smooth_bevel(cam_body, 0.14, 8)
lens = cyl("lens", 0.48, 0.7, (0, -0.8, -0.02), (math.pi/2, 0, 0)); lens.data.materials.append(mat("coral", CORAL)); smooth_bevel(lens, 0.05, 4)
glass = cyl("glass", 0.34, 0.04, (0, -1.16, -0.02), (math.pi/2, 0, 0)); glass.data.materials.append(mat("glass", "#1B1530", 0.05, 1.0)); bpy.ops.object.shade_smooth()
vf = cube("vf", (0.6, 0.5, 0.36), (-0.55, 0.05, 0.78)); vf.data.materials.append(mat("violet", VIOLET)); smooth_bevel(vf, 0.08, 6)
rec = cyl("rec", 0.08, 0.05, (0.7, -0.52, 0.4), (math.pi/2, 0, 0)); rec.data.materials.append(mat("rec", CORAL, 0.2, 0.3, emit=2.0)); bpy.ops.object.shade_smooth()
parent_all([cam_body, lens, glass, vf, rec], (math.radians(6), 0, math.radians(-28)))
render(sc, "rol-videograf")

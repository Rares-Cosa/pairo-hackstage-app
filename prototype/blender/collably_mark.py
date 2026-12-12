# Collably mark in 3D: two glossy spheres (violet + coral) whose intersection lens is cream,
# as in Tudor's logo (brand/collably-mark.svg). Transparent background, PNG.
import bpy, math, sys

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = argv[0] if argv else "/tmp/collably-mark-3d.png"
W, H = (int(argv[1]), int(argv[2])) if len(argv) > 2 else (1600, 1100)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def hex2lin(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

def mat(name, hexc, rough=0.22, coat=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hex2lin(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    return m

def disc(name, x, depth, r=1.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=192, radius=r, depth=depth, location=(x, 0, 0), rotation=(math.pi/2, 0, 0))
    o = bpy.context.object; o.name = name
    return o

def bevel(o, w):
    bm = o.modifiers.new("bev", "BEVEL"); bm.width = w; bm.segments = 8; bm.limit_method = "ANGLE"
    o.modifiers.new("wn", "WEIGHTED_NORMAL")
    bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth()

a = disc("Violet", -0.5, 0.36); a.data.materials.append(mat("violet", "#7C5CFF")); bevel(a, 0.06)
b = disc("Coral", 0.5, 0.36); b.data.materials.append(mat("coral", "#FF6B4A")); bevel(b, 0.06)
# Lens: the overlap of the two circles, standing a little proud of the front face.
lens = disc("Lens", -0.5, 0.48)
helper = disc("Helper", 0.5, 0.48)
mod = lens.modifiers.new("int", "BOOLEAN"); mod.operation = "INTERSECT"; mod.solver = "EXACT"; mod.object = helper
bpy.context.view_layer.objects.active = lens; bpy.ops.object.modifier_apply(modifier="int")
bpy.data.objects.remove(helper, do_unlink=True)
lens.data.materials.append(mat("cream", "#F4F1EA", rough=0.28, coat=0.5)); bevel(lens, 0.05)
bpy.ops.object.empty_add(location=(0, 0, 0)); target = bpy.context.object

# Camera: slight angle from above-left, so the spheres read as volume.
bpy.ops.object.camera_add(location=(-2.2, -8.0, 2.6))
cam = bpy.context.object; sc.camera = cam
cam.data.lens = 62
c = cam.constraints.new("TRACK_TO"); c.target = target; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"

def area(loc, energy, size, color=(1, 1, 1)):
    bpy.ops.object.light_add(type="AREA", location=loc)
    l = bpy.context.object; l.data.energy = energy; l.data.size = size; l.data.color = color
    t = l.constraints.new("TRACK_TO"); t.target = target; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"

area((-3, -4, 5), 500, 4)                       # key, from above (light from above = premium)
area((4, -2, 1), 180, 3, (1.0, 0.85, 0.8))      # warm rim on the coral side
area((-4, 2, 0.5), 150, 3, (0.8, 0.8, 1.0))     # cool rim on the violet side
area((0, 1, 6), 120, 6)                          # top fill

world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.02, 0.02, 0.03, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4

sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = 96
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "Standard"
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("SAVED", out)

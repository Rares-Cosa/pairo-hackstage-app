"""Collably loader — two clear glass discs (violet + coral), light from above, one light sweep, rims that breathe.
Seamless 3 s loop (90 frames @ 30 fps), rendered on black for `mix-blend-mode: screen` in the app.
Run: blender -b -P loader.py -- <out_dir> <size> <samples> [frame]
"""
import math
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, SIZE, SAMPLES = argv[0], int(argv[1]), int(argv[2])
ONE_FRAME = int(argv[3]) if len(argv) > 3 else None
FRAMES = 90
VIOLET = (0x72 / 255, 0x53 / 255, 0xF5 / 255)
CORAL = (0xFF / 255, 0x6B / 255, 0x4A / 255)


def srgb_to_linear(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, FRAMES
scene.render.fps = 30
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.cycles.transmission_bounces = 8
scene.render.resolution_x = scene.render.resolution_y = SIZE
scene.render.film_transparent = False
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"

world = bpy.data.worlds.new("black")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
scene.world = world


def phase(frame):  # 0..1 over the loop
    return (frame - 1) / FRAMES


def smoother(t):
    t = max(0.0, min(1.0, t))
    return t * t * t * (t * (6 * t - 15) + 10)


# The story, 3 s: apart (just touching) → glide together into the Collably mark → "click" (overlap lights up, glint
# passes) → hold → part a little → loop. Velocity is zero at the seam, so the loop has no jump.
JOIN_END, PART_START = 0.36, 0.80
APART, TOGETHER = 0.5, 0.3


def gap(p):  # 1 = apart, 0 = the mark
    if p < JOIN_END:
        return 1 - smoother(p / JOIN_END)
    if p < PART_START:
        return 0.0
    return smoother((p - PART_START) / (1 - PART_START))


def pulse(p):  # the click at contact
    return math.exp(-(((p - JOIN_END - 0.01) / 0.055) ** 2))


def glass_material(name, color, breathe_offset):
    lin = srgb_to_linear(color)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    glass = nt.nodes.new("ShaderNodeBsdfPrincipled")
    glass.inputs["Base Color"].default_value = (*[0.75 + 0.25 * c for c in lin], 1)
    glass.inputs["Transmission Weight"].default_value = 1.0
    glass.inputs["Roughness"].default_value = 0.04
    glass.inputs["IOR"].default_value = 1.45
    # Rim light: emission stronger where the surface turns away (glass edge catching light), tinted.
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.22
    ramp = nt.nodes.new("ShaderNodeMapRange")
    ramp.inputs["From Min"].default_value = 0.0
    ramp.inputs["From Max"].default_value = 1.0
    ramp.inputs["To Min"].default_value = 0.09  # the body glows a little
    ramp.inputs["To Max"].default_value = 0.75
    nt.links.new(lw.outputs["Facing"], ramp.inputs["Value"])
    strength = nt.nodes.new("ShaderNodeMath")
    strength.operation = "MULTIPLY"
    nt.links.new(ramp.outputs["Result"], strength.inputs[0])
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (*lin, 1)
    nt.links.new(strength.outputs["Value"], emit.inputs["Strength"])
    add = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(glass.outputs["BSDF"], add.inputs[0])
    nt.links.new(emit.outputs["Emission"], add.inputs[1])
    nt.links.new(add.outputs["Shader"], out.inputs["Surface"])
    # Rims glow 1.3, flare to 2.3 at the click, settle (offset kept for a slight difference between discs).
    inp = strength.inputs[1]
    for f in range(1, FRAMES + 2):
        p = phase(f)
        inp.default_value = 1.3 + 1.0 * pulse(p) + 0.08 * math.sin(2 * math.pi * (p + breathe_offset))
        inp.keyframe_insert("default_value", frame=f)
    return m


def disc(name, x, z, color, offset):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=0.5, depth=0.24, location=(x, 0, z))
    ob = bpy.context.object
    ob.name = name
    bev = ob.modifiers.new("bevel", "BEVEL")
    bev.width = 0.11
    bev.segments = 16
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(glass_material(name, color, offset))
    side = 1 if x > 0 else -1
    for f in range(1, FRAMES + 2):
        p = phase(f)
        g = gap(p)
        speed = (gap(min(1, p + 0.01)) - gap(max(0, p - 0.01))) / 0.02
        ob.location = (side * (TOGETHER + (APART - TOGETHER) * g), 0, z)
        # Leans into the move (leading edge dips), a soft wobble while held.
        ob.rotation_euler = (math.radians(2.5 * math.sin(2 * math.pi * (p + offset))), math.radians(side * 1.4 * speed), 0)
        k = 1 + 0.035 * pulse(p)
        ob.scale = (k, k, 1)
        ob.keyframe_insert("location", frame=f)
        ob.keyframe_insert("rotation_euler", frame=f)
        ob.keyframe_insert("scale", frame=f)
    return ob


disc("violet", -TOGETHER, 0.0, VIOLET, 0.0)
disc("coral", TOGETHER, 0.09, CORAL, 0.25)

bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -1.2))
plate = bpy.context.object
pm = bpy.data.materials.new("plate")
pm.use_nodes = True
pb = pm.node_tree.nodes["Principled BSDF"]
pb.inputs["Base Color"].default_value = (0.004, 0.003, 0.006, 1)
pb.inputs["Roughness"].default_value = 0.35
plate.data.materials.append(pm)
plate.visible_camera = False  # black background for screen blend; glass still refracts it

# Camera above, looking down: image "up" = +Y.
bpy.ops.object.camera_add(location=(0, 0, 6), rotation=(0, 0, 0))
cam = bpy.context.object
cam.data.type = "ORTHO"
cam.data.ortho_scale = 2.6
scene.camera = cam

# Key light from above (image top), large and soft → bright top edges.
bpy.ops.object.light_add(type="AREA", location=(0, 2.2, 2.6))
key = bpy.context.object
key.data.energy = 520
key.data.size = 2.2
key.rotation_euler = (math.radians(-40), 0, 0)

bpy.ops.object.light_add(type="AREA", location=(0, -2.4, 1.2))
fill = bpy.context.object
fill.data.energy = 60
fill.data.size = 3
fill.rotation_euler = (math.radians(55), 0, 0)

# Sweep: a thin strip light crossing left → right right after the click, off-frame for the rest.
bpy.ops.object.light_add(type="AREA", location=(-3, 0, 1.4))
sweep = bpy.context.object
sweep.data.shape = "RECTANGLE"
sweep.data.size, sweep.data.size_y = 0.22, 4
sweep.data.energy = 32
sweep.rotation_euler = (0, math.radians(-25), math.radians(-18))
for f in range(1, FRAMES + 2):
    p = phase(f)
    t = (p - JOIN_END) / 0.34
    sweep.location.x = -3 + 6 * smoother(t)
    sweep.keyframe_insert("location", index=0, frame=f)

# Linear interpolation everywhere (keys are dense) so the loop has no ease at the seam.
for ob in bpy.data.objects:
    ad = ob.animation_data
    if ad and ad.action:
        for fc in getattr(ad.action, "fcurves", []):
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"
for m in bpy.data.materials:
    ad = m.node_tree.animation_data
    if ad and ad.action:
        for fc in getattr(ad.action, "fcurves", []):
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"

# A soft glow, not neon: Fog Glow with a high threshold, mixed low.
scene.use_nodes = True
ct = scene.node_tree
rl = ct.nodes["Render Layers"]
comp = ct.nodes["Composite"]
glare = ct.nodes.new("CompositorNodeGlare")
glare.glare_type = "FOG_GLOW"
glare.quality = "HIGH"
if hasattr(glare, "threshold"):
    glare.threshold = 0.9
    glare.mix = -0.55
    glare.size = 8
ct.links.new(rl.outputs["Image"], glare.inputs["Image"])
ct.links.new(glare.outputs["Image"], comp.inputs["Image"])

scene.render.filepath = f"{OUT}/f_"
if ONE_FRAME:
    scene.frame_set(ONE_FRAME)
    scene.render.filepath = f"{OUT}/test_{ONE_FRAME:03d}.png"
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)

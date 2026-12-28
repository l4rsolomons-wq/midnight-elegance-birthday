"""Photographic moon for Scene 1: cratered heightfield disc on a shallow
spherical cap, lit by a single sun for a natural terminator.
Usage: python3 render_moon.py [samples] [outfile]
"""
import bpy, math, os, sys
import numpy as np
from PIL import Image
from mathutils import Vector

SAMPLES = int(sys.argv[1]) if len(sys.argv) > 1 else 128
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/audit/extracted/moon.png"
N = 1024
rng = np.random.RandomState(11)

def value_noise(cells, seed):
    r = np.random.RandomState(seed)
    small = Image.fromarray((r.rand(cells, cells) * 255).astype(np.uint8), "L")
    big = small.resize((N, N), Image.BICUBIC)
    return np.asarray(big, dtype=float) / 255.0 - 0.5

# ---------------- heightfield ----------------
yy, xx = np.mgrid[0:N, 0:N]
x = (xx / (N - 1)) * 2 - 1
y = (yy / (N - 1)) * 2 - 1
r2 = x * x + y * y

terrain = np.zeros((N, N))
for cells, amp in [(5, 1.0), (11, 0.55), (23, 0.32), (47, 0.19), (97, 0.11), (193, 0.07), (385, 0.04)]:
    terrain += amp * value_noise(cells, 100 + cells)

# maria: broad smooth darker plains, slightly depressed
maria_raw = value_noise(6, 7) + 0.55 * value_noise(13, 8)
maria = np.clip((maria_raw - 0.08) * 3.2, 0, 1)
maria = np.asarray(Image.fromarray((maria * 255).astype(np.uint8)).filter(__import__("PIL.ImageFilter", fromlist=["GaussianBlur"]).GaussianBlur(6)), dtype=float) / 255.0

H = 0.42 * np.sqrt(np.clip(1 - r2, 0, None)) + terrain * 0.014 - maria * 0.006

# albedo (linear-ish grey values, stored sRGB in texture)
alb = 0.69 + terrain * 0.10
alb -= maria * 0.24

craters = []
for i in range(175):
    ang = rng.rand() * 2 * math.pi
    rad = math.sqrt(rng.rand()) * 0.93
    cx, cy = rad * math.cos(ang), rad * math.sin(ang)
    cr = float(np.exp(rng.normal(math.log(0.022), 0.8)))
    cr = min(max(cr, 0.006), 0.082)
    harm = [(k, rng.rand() * 6.283, rng.uniform(0.02, 0.06)) for k in (2, 3, 4, 5)]
    craters.append((cx, cy, cr, harm))
craters.sort(key=lambda c: -c[2])  # big first, small later overprint

for (cx, cy, cr, harm) in craters:
    depth = cr * (0.16 if cr > 0.04 else 0.22)
    rimh = cr * 0.055
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    th = np.arctan2(y - cy, x - cx)
    rmod = 1.0 + sum(a * np.sin(k * th + ph) for k, ph, a in harm)
    q = d / (cr * rmod)
    bowl = np.where(q < 1.0, -depth * (1 - q ** 2) ** 0.7, 0.0)
    rim = rimh * np.exp(-((q - 1.0) / 0.27) ** 2)
    peak = (cr * 0.09) * np.exp(-(q / 0.30) ** 2) if cr > 0.045 else 0.0
    H += bowl + rim + peak
    if cr > 0.03:  # bright ejecta apron
        alb += 0.04 * cr * 10 * np.exp(-((q - 1.35) / 0.6) ** 2)

# rays from the largest crater (Tycho-like), subtle
tx, ty, tr = craters[0][:3]
d = np.sqrt((x - tx) ** 2 + (y - ty) ** 2)
angmap = np.arctan2(y - ty, x - tx)
for k in range(9):
    a0 = rng.rand() * 2 * math.pi
    da = np.abs((angmap - a0 + math.pi) % (2 * math.pi) - math.pi)
    alb += 0.05 * np.exp(-(da / 0.045) ** 2) * np.exp(-np.clip(d - tr, 0, None) * 2.2) * (d > tr)

alb = np.clip(alb, 0.30, 0.86)
# height texture normalized
hmin, hmax = np.percentile(H[r2 < 1.0], [0.5, 99.5])
Himg = np.clip((H - hmin) / (hmax - hmin), 0, 1)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
albedo_path = "/tmp/audit/extracted/moon_albedo.png"
height_path = "/tmp/audit/extracted/moon_height.png"
alb_rgb = np.stack([alb, alb * 0.995, alb * 0.965], axis=-1)
Image.fromarray((alb_rgb * 255).astype(np.uint8)).save(albedo_path)
Image.fromarray((Himg * 255).astype(np.uint8)).save(height_path)
np.save("/tmp/audit/extracted/moon_H.npy", H)
print("HEIGHTFIELD_OK craters:", len(craters), "largest_r:", craters[0][2])

# ---------------- Blender scene ----------------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
c = sc.cycles
c.samples = SAMPLES
c.use_adaptive_sampling = True
c.adaptive_threshold = 0.01
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "Standard"

w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.35, 0.45, 0.68, 1)
bg.inputs[1].default_value = 0.035  # faint earthshine fill

# mesh grid sampled from heightfield
G = 384
verts = []
uvs = []
Hflat = H
for j in range(G + 1):
    v = j / G * 2 - 1
    for i in range(G + 1):
        u = i / G * 2 - 1
        tx = int(round((u * 0.5 + 0.5) * (N - 1)))
        ty = int(round((v * 0.5 + 0.5) * (N - 1)))
        verts.append((u, v, float(Hflat[ty, tx])))
faces = []
for j in range(G):
    for i in range(G):
        a = j * (G + 1) + i; b = a + 1; cc = a + G + 1; d = cc + 1
        faces.append((a, b, d, cc))
mesh = bpy.data.meshes.new("moon")
mesh.from_pydata(verts, [], faces)
mesh.update()
for pgn in mesh.polygons: pgn.use_smooth = True
obj = bpy.data.objects.new("moon", mesh)
sc.collection.objects.link(obj)
uvl = mesh.uv_layers.new(name="uv")
for loop in mesh.loops:
    vi = loop.vertex_index
    i, j = vi % (G + 1), vi // (G + 1)
    uvl.data[loop.index].uv = (i / G, j / G)

mat = bpy.data.materials.new("lunar")
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Roughness"].default_value = 0.94

tex_alb = nt.nodes.new("ShaderNodeTexImage"); tex_alb.image = bpy.data.images.load(albedo_path); tex_alb.image.colorspace_settings.name = "sRGB"
nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

tex_h = nt.nodes.new("ShaderNodeTexImage"); tex_h.image = bpy.data.images.load(height_path); tex_h.image.colorspace_settings.name = "Non-Color"
bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.4; bump.inputs["Distance"].default_value = 0.015
nt.links.new(tex_h.outputs["Color"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

# smooth radial alpha mask (1 inside r<0.985, 0 outside r>1.0)
texcoord = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
nt.links.new(texcoord.outputs["UV"], sep.inputs["Vector"])
subx = nt.nodes.new("ShaderNodeMath"); subx.operation = "SUBTRACT"; subx.inputs[1].default_value = 0.5
suby = nt.nodes.new("ShaderNodeMath"); suby.operation = "SUBTRACT"; suby.inputs[1].default_value = 0.5
nt.links.new(sep.outputs["X"], subx.inputs[0]); nt.links.new(sep.outputs["Y"], suby.inputs[0])
sqx = nt.nodes.new("ShaderNodeMath"); sqx.operation = "MULTIPLY"
sqy = nt.nodes.new("ShaderNodeMath"); sqy.operation = "MULTIPLY"
nt.links.new(subx.outputs[0], sqx.inputs[0]); nt.links.new(subx.outputs[0], sqx.inputs[1])
nt.links.new(suby.outputs[0], sqy.inputs[0]); nt.links.new(suby.outputs[0], sqy.inputs[1])
addr = nt.nodes.new("ShaderNodeMath"); addr.operation = "ADD"
nt.links.new(sqx.outputs[0], addr.inputs[0]); nt.links.new(sqy.outputs[0], addr.inputs[1])
mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 4.0
nt.links.new(addr.outputs[0], mul.inputs[0])  # r^2 in disc units (x2)
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.962
ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
ramp.color_ramp.elements[1].position = 0.995
ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
nt.links.new(mul.outputs[0], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bsdf.inputs["Alpha"])
mat.surface_render_method = "BLENDED" if hasattr(mat, "surface_render_method") else mat.blend_method
try:
    mat.blend_method = "BLEND"
except Exception:
    pass
obj.data.materials.append(mat)

# sun from upper-left front -> terminator on the right limb
sun_data = bpy.data.lights.new("sun", "SUN")
sun_data.energy = 2.5
sun_data.color = (1.0, 0.985, 0.95)
try:
    sun_data.angle = 0.02
except Exception:
    pass
sun = bpy.data.objects.new("sun", sun_data)
sc.collection.objects.link(sun)
L = Vector((-0.72, 0.30, 0.45)).normalized()  # toward the sun
sun.rotation_euler = (-L).to_track_quat("-Z", "Y").to_euler()

cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.ortho_scale = 2.18
cam = bpy.data.objects.new("cam", cam_data)
cam.location = (0, 0, 10)
sc.collection.objects.link(cam)
sc.camera = cam

sc.render.resolution_x = 1024
sc.render.resolution_y = 1024
sc.render.resolution_percentage = 100
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("MOON_DONE", OUT)

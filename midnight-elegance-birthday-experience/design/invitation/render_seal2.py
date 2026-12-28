import bpy, sys, math, time
import numpy as np
from mathutils import Matrix, Vector

ARGS = sys.argv[1:]
SAMPLES = 96
for a in ARGS:
    if a.isdigit(): SAMPLES = int(a)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
cy = sc.cycles
cy.device = 'CPU'; cy.samples = SAMPLES
cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.04
cy.use_denoising = True
try: cy.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
cy.max_bounces = 5; cy.transparent_max_bounces = 6
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Filmic'
try: sc.view_settings.look = 'Medium Contrast'
except Exception: pass
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.02, 0.03, 0.08, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.45

def principled(mat):
    mat.use_nodes = True
    return mat.node_tree.nodes['Principled BSDF']

wax_mat = bpy.data.materials.new('wax'); bs = principled(wax_mat); nt = wax_mat.node_tree; lk = nt.links
bs.inputs['Base Color'].default_value = (0.16, 0.008, 0.022, 1)
bs.inputs['Roughness'].default_value = 0.36
for nm, v in [('Coat Weight', 0.35), ('Coat Roughness', 0.35), ('Specular IOR Level', 0.5),
              ('Subsurface Weight', 0.18), ('Subsurface Scale', 0.6)]:
    if nm in bs.inputs: bs.inputs[nm].default_value = v
if 'Subsurface Radius' in bs.inputs: bs.inputs['Subsurface Radius'].default_value = (0.10, 0.02, 0.035)
noise = nt.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 26; noise.inputs['Detail'].default_value = 4
bmp = nt.nodes.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.22; bmp.inputs['Distance'].default_value = 0.004
lk.new(noise.outputs['Fac'], bmp.inputs['Height']); lk.new(bmp.outputs['Normal'], bs.inputs['Normal'])

gold_mat = bpy.data.materials.new('gold'); gs = principled(gold_mat)
gs.inputs['Base Color'].default_value = (0.72, 0.47, 0.17, 1)
gs.inputs['Metallic'].default_value = 1.0
gs.inputs['Roughness'].default_value = 0.24

def smooth(mesh):
    for p in mesh.polygons: p.use_smooth = True
    return mesh

def basis_matrix(xv, yv, zv, tv):
    m = Matrix.Identity(4)
    m.col[0] = (xv.x, xv.y, xv.z, 0.0); m.col[1] = (yv.x, yv.y, yv.z, 0.0)
    m.col[2] = (zv.x, zv.y, zv.z, 0.0); m.col[3] = (tv.x, tv.y, tv.z, 1.0)
    return m

def link(name, mesh, matrix=None):
    ob = bpy.data.objects.new(name, mesh)
    if matrix is not None: ob.matrix_world = matrix
    sc.collection.objects.link(ob)
    return ob

def tube(points, r0, r1, mat, sides=8):
    P = [Vector(p) for p in points]; verts = []; faces = []
    for idx, p in enumerate(P):
        t = idx / max(1, len(P) - 1)
        tan = (P[min(idx + 1, len(P) - 1)] - P[max(idx - 1, 0)]).normalized()
        ref = Vector((0, 0, 1)) if abs(tan.z) < 0.9 else Vector((0, 1, 0))
        side = tan.cross(ref).normalized(); up = side.cross(tan).normalized()
        rad = r0 + (r1 - r0) * t
        for k in range(sides):
            a = 2 * math.pi * k / sides
            verts.append(tuple(p + (side * math.cos(a) + up * math.sin(a)) * rad))
    for idx in range(len(P) - 1):
        for k in range(sides):
            a = idx * sides + k; b = idx * sides + (k + 1) % sides; c = a + sides; d = b + sides
            faces.append((a, c, d, b))
    me = bpy.data.meshes.new('tube'); me.from_pydata(verts, [], faces); me.update(); smooth(me)
    me.materials.append(mat)
    return link('tube', me)

def dome_z(r):
    return 0.16 * (max(0.0, math.cos(min(r, 1.0) * math.pi / 2)) ** 0.7)

# wax disc: irregular hand-poured rim, gentle dome
NR, NS = 15, 56
verts = []
for i in range(NR):
    ri = i / (NR - 1)
    for j in range(NS):
        th = 2 * math.pi * j / NS
        wob = 1 + (ri ** 2) * (0.045 * math.sin(3 * th + 1.3) + 0.03 * math.sin(7 * th + 0.5) + 0.018 * math.sin(13 * th + 2.2))
        r = max(0.001, ri * wob)
        z = dome_z(ri) + 0.006 * math.sin(5 * th + ri * 9) * ri
        verts.append((r * math.cos(th), r * math.sin(th), z))
faces = []
for i in range(NR - 1):
    for j in range(NS):
        a = i * NS + j; b = i * NS + (j + 1) % NS; c = a + NS; d = i * NS + (j + 1) % NS + NS
        faces.append((a, b, d, c))
disc = bpy.data.meshes.new('disc'); disc.from_pydata(verts, [], faces); disc.update(); smooth(disc)
disc.materials.append(wax_mat)
dob = link('disc', disc)
sol = dob.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.07; sol.offset = -1

# gold ring following the dome
ring_pts = []
for j in range(49):
    th = 2 * math.pi * j / 48
    ring_pts.append(Vector((0.80 * math.cos(th), 0.80 * math.sin(th), dome_z(0.80) + 0.045)))
tube(ring_pts, 0.036, 0.036, gold_mat)

# gold rose relief: spiral of small petals
def petal_mesh(seed):
    r = np.random.RandomState(seed)
    a = r.uniform(0.34, 0.44); b = r.uniform(0.5, 0.62)
    NU, NV = 9, 13
    vmax = a / (a + b); wmax = (vmax ** a) * ((1 - vmax) ** b)
    verts = []
    for jj in range(NV):
        v = jj / (NV - 1)
        prof = 0.0 if (v <= 0 or v >= 1) else ((v ** a) * ((1 - v) ** b)) / wmax
        for ii in range(NU):
            u = ii / (NU - 1)
            x = (u - 0.5) * prof
            z = 0.03 * math.sin(math.pi * v) - 0.38 * (max(0.0, (v - 0.35) / 0.65) ** 2) + 0.03 * ((2 * u - 1) ** 2) * math.sin(math.pi * v)
            verts.append((float(x), float(v), float(z)))
    faces = []
    for jj in range(NV - 1):
        for ii in range(NU - 1):
            aa = jj * NU + ii; bb = aa + 1; cc = aa + NU; dd = cc + 1
            faces.append((aa, bb, dd, cc))
    me = bpy.data.meshes.new('petal'); me.from_pydata(verts, [], faces); me.update(); smooth(me)
    me.materials.append(gold_mat)
    return me

C = Vector((0, -0.07, 0))
A = Vector((0, 0, 1))
layers = [(8, 0.50, 0.34, 70), (6, 0.36, 0.26, 52), (5, 0.24, 0.20, 34)]
idx = 0
for n, L, Wd, tilt in layers:
    for i in range(n):
        th = i / n * 2 * math.pi + idx * 0.7
        radial = Vector((math.cos(th), math.sin(th), 0))
        tangent = Vector((-math.sin(th), math.cos(th), 0))
        alpha = math.radians(tilt)
        D = (radial * math.sin(alpha) + A * math.cos(alpha)).normalized()
        n0 = D.cross(tangent).normalized()
        base = C + radial * (0.02 * L) + Vector((0, 0, dome_z(0.08) - 0.025))
        me = petal_mesh(300 + idx * 17)
        ob = link('rose_petal', me, basis_matrix(tangent * Wd, D * L, n0 * L, base))
        sm = ob.modifiers.new('s', 'SOLIDIFY'); sm.thickness = 0.012; sm.offset = 0.0
        idx += 1
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.06, location=C + Vector((0, 0, dome_z(0.08) + 0.01)))
ctr = bpy.context.active_object; ctr.name = 'rose_heart'; ctr.scale = (1, 1, 0.6); ctr.data.materials.append(gold_mat)

# gold crescent above the rose
cres = []
for k in range(25):
    th = math.radians(55 + (305 - 55) * k / 24)
    cres.append(Vector((0.17 * math.cos(th), 0.44 + 0.17 * math.sin(th), dome_z(0.45) + 0.05)))
tube(cres, 0.034, 0.034, gold_mat)

def look_at(ob, target):
    f = (Vector(target) - ob.location).normalized(); b = -f
    up_ref = Vector((0, 1, 0)) if abs(b.y) < 0.95 else Vector((0, 0, 1))
    x = up_ref.cross(b).normalized(); y = b.cross(x).normalized()
    m = Matrix.Identity(3); m.col[0] = x; m.col[1] = y; m.col[2] = b
    ob.rotation_euler = m.to_quaternion().to_euler()

def add_area(name, loc, energy, size, color):
    li = bpy.data.lights.new(name, 'AREA'); li.energy = energy; li.shape = 'SQUARE'; li.size = size; li.color = color
    ob = bpy.data.objects.new(name, li); ob.location = loc; sc.collection.objects.link(ob); look_at(ob, (0, 0, 0))

add_area('key', (-3, 3, 6), 190, 2.0, (1.0, 0.93, 0.80))
add_area('fill', (3.5, -1, 5), 60, 3.0, (0.55, 0.65, 1.0))
add_area('top', (0, 4, 3.5), 120, 1.6, (1.0, 0.95, 0.85))
add_area('front', (0, 0, 7), 110, 3.0, (1.0, 0.94, 0.84))

cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 2.3
cob = bpy.data.objects.new('cam', cam); cob.location = (0, 0, 10); sc.collection.objects.link(cob)
sc.camera = cob
sc.render.resolution_x = 760; sc.render.resolution_y = 760
sc.render.filepath = '/tmp/audit/extracted/env2/seal.png'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.compression = 15
t = time.time(); bpy.ops.render.render(write_still=True)
print('SEAL_DONE %.0fs' % (time.time() - t))

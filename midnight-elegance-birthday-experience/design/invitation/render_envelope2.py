"""
Path-traced artwork for the Scene 1 invitation (src/assets/invitation/*.webp).

The envelope is modelled as real folded paper: separate panels with thickness,
rounded folds, slight warp and cotton grain, foil debossed into the surface.
Each moving piece is rendered as its own transparent layer.

    pip install bpy==4.2.23 pillow numpy scipy      (Python 3.11)
    python render_envelope.py OUT_DIR [samples] [layer ...]

Units: 100 = 1 Blender unit; the envelope is 500 x 340. Light falls from the
upper right, where the moon sits in the scene.
"""
import math, os, sys
import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.abspath(sys.argv[1])
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 160
ONLY = sys.argv[3:]
PX = 250  # pixels per Blender unit
os.makedirs(OUT, exist_ok=True)
rnd = np.random.default_rng(11)

# ------------------------------------------------------------------ outlines
# Hyperbolic profiles: near-straight cut edges running into a softly rounded tip.
# Tips sit a hair off-centre, as hand-folded paper does.

def profile(tip, far, r, reach=2.485):
    s = (far - tip) / (math.sqrt(reach**2 + r * r) - r)
    y_at = lambda d: tip + s * (np.sqrt(d * d + r * r) - r)
    d_at = lambda y: np.sqrt(np.maximum(((y - tip) / s + r) ** 2 - r * r, 0))
    return y_at, d_at

FLAP_X, BASE_X = 2.506, 2.493
flap_y, flap_d = profile(2.025, 0.012, 0.15)
base_y, base_d = profile(1.60, 3.385, 0.20)

# ------------------------------------------------------------------ foil masks
SS = 1000  # mask pixels per unit

def canvas(w, h):
    im = Image.new("L", (int(w * SS), int(h * SS)), 0)
    return im, ImageDraw.Draw(im)

def stroke(d, pts, w):
    """Line of slightly varying weight, like a hand-engraved die."""
    pts = np.asarray(pts, float)
    n = len(pts)
    wob = np.interp(np.arange(n), np.linspace(0, n, 14), 1 + rnd.normal(0, 0.09, 14))
    for i in range(n - 1):
        ww = w * wob[i] * SS
        d.line([tuple(pts[i] * SS), tuple(pts[i + 1] * SS)], fill=255, width=max(1, int(ww)))
        x, y = pts[i] * SS
        d.ellipse([x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2], fill=255)

def star(d, x, y, r, rot=0.0):
    p = []
    for i in range(48):
        a = i / 48 * 2 * math.pi
        k = r * (0.17 + 0.83 * abs(math.cos(2 * a)) ** 5)
        p.append(((x + math.cos(a + rot) * k) * SS, (y + math.sin(a + rot) * k) * SS))
    d.polygon(p, fill=255)

def bez(p0, p1, p2, p3, n=90):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return (1 - t) ** 3 * p0 + 3 * t * (1 - t) ** 2 * p1 + 3 * t * t * (1 - t) * p2 + t**3 * p3

def leaf(d, x, y, ang, L, fat=0.2, vein=True):
    t = np.linspace(0, 1, 26)
    w = np.sin(np.pi * t**0.8) * fat * L
    bend = 0.12 * L * np.sin(np.pi * t)
    c, s = math.cos(ang), math.sin(ang)
    P = lambda u, v: ((x + u * c - v * s) * SS, (y + u * s + v * c) * SS)
    d.polygon([P(a * L, b + k) for a, b, k in zip(t, w, bend)] + [P(a * L, -b + k) for a, b, k in zip(t[::-1], w[::-1], bend[::-1])], fill=255)
    if vein:
        d.line([P(a * L, k) for a, k in zip(t[2:-4], bend[2:-4])], fill=0, width=int(0.0035 * SS))

def bough(d, pts, count, size, skip=0.08):
    """A botanical stem whose leaves vary in length, angle and spacing."""
    stroke(d, pts, 0.0085)
    n = len(pts)
    for i in range(count):
        t = skip + (1 - skip) * (i + rnd.uniform(-0.25, 0.25)) / count
        k = int(np.clip(t * n, 1, n - 2))
        ang = math.atan2(*(pts[k + 1] - pts[k - 1])[::-1])
        side = 1 if i % 2 else -1
        L = size * (1.05 - 0.55 * t) * rnd.uniform(0.82, 1.15)
        leaf(d, *pts[k], ang + side * rnd.uniform(0.5, 0.85), L, rnd.uniform(0.17, 0.23))
    e = pts[-1]
    ang = math.atan2(*(pts[-1] - pts[-3])[::-1])
    leaf(d, *e, ang, size * 0.5)

def save_mask(im, name, blur=0.6):
    im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))
    p = os.path.join(OUT, f"_mask_{name}.png")
    im.save(p)
    im.filter(ImageFilter.GaussianBlur(2.2)).save(p.replace(".png", "_h.png"))

def edge_pts(y_at, cx, inset, y0, y1, n=260):
    """Outline offset inwards by `inset`."""
    dd = np.linspace(-2.6, 2.6, 1600)
    P = np.stack([cx + dd, y_at(np.abs(dd))], 1)
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    N = np.stack([-T[:, 1], T[:, 0]], 1)
    if (N[800, 1] > 0) != (inset_dir(y_at) > 0): N = -N
    P = P + N * inset
    return P[(P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 0] > 0.004) & (P[:, 0] < 4.996)]

def inset_dir(y_at):
    return -1 if y_at(np.array(1.0)) < y_at(np.array(0.0)) else 1

def make_masks():
    # Flap: gilt edge, inner hairline, a bough on one side and a constellation on the other
    im, d = canvas(5, 2.04)
    stroke(d, edge_pts(flap_y, FLAP_X, 0.011, 0.0, 2.04), 0.021)
    inner = edge_pts(flap_y, FLAP_X, 0.085, 0.085, 2.0)
    stroke(d, np.vstack([inner, inner[:1]]), 0.0095)
    # Royal redesign: a gilt rose emblem centred on the flap, flanked by
    # symmetric vine scrolls and a few small stars above
    def rose(d, cx, cy, R):
        def petal(a, rr, ln, wd):
            c, s = math.cos(a), math.sin(a)
            px, py = cx + c * rr * 0.5, cy + s * rr * 0.5
            pts = []
            for t in np.linspace(0, 1, 24):
                u = (t - 0.5) * ln; w = math.sin(math.pi * t) * wd
                pts.append(((px + u * c + w * -s) * SS, (py + u * s + w * c) * SS))
            for t in np.linspace(1, 0, 24):
                u = (t - 0.5) * ln; w = math.sin(math.pi * t) * wd
                pts.append(((px + u * c - w * -s) * SS, (py + u * s - w * c) * SS))
            d.line(pts + [pts[0]], fill=255, width=max(2, int(0.0095 * SS)))
        for rr, n, off, lnk, wdk in [(R, 8, 0.0, 0.82, 0.44), (R * 0.72, 7, 0.45, 0.8, 0.42), (R * 0.5, 6, 0.95, 0.78, 0.4)]:
            for i in range(n):
                petal(off + i / n * 2 * math.pi + rnd.uniform(-0.05, 0.05), rr, rr * 1.28 * lnk, rr * wdk)
        sp = []
        for t in np.linspace(0, 1, 130):
            a = t * 2.0 * math.pi; r = R * 0.15 * (1 - t * 0.75)
            sp.append(((cx + math.cos(a) * r) * SS, (cy + math.sin(a) * r) * SS))
        d.line(sp, fill=255, width=max(2, int(0.008 * SS)))
        d.ellipse([(cx - 0.012) * SS, (cy - 0.012) * SS, (cx + 0.012) * SS, (cy + 0.012) * SS], fill=255)
    rose(d, 2.5, 0.66, 0.40)
    bough(d, bez((2.18, 0.60), (1.78, 0.40), (1.32, 0.30), (0.86, 0.26)), 9, 0.105)
    bough(d, bez((2.82, 0.60), (3.22, 0.40), (3.68, 0.30), (4.14, 0.26)), 9, 0.105)
    for x, y, r in [(2.5, 0.14, 0.028), (2.16, 0.21, 0.018), (2.84, 0.21, 0.018), (1.55, 0.15, 0.014), (3.45, 0.15, 0.014)]:
        star(d, x, y, r, rnd.uniform(-0.08, 0.08))
    save_mask(im, "flap")

    # Pocket panels: gilt cut edges only, plus one hairline on the base
    im, d = canvas(5, 3.4)
    t = np.linspace(0.05, 1, 160)
    L = np.stack([0.012 + 2.40 * t, 0.012 + 1.66 * t + 0.02 * np.sin(np.pi * t)], 1)
    stroke(d, L + [0.004, 0.011], 0.014)
    stroke(d, L + [0.035, 0.075], 0.0075)
    save_mask(im, "left")
    im, d = canvas(5, 3.4)
    stroke(d, np.stack([5 - L[:, 0] - 0.004, L[:, 1] + 0.011], 1), 0.014)
    stroke(d, np.stack([5 - L[:, 0] - 0.035, L[:, 1] + 0.075], 1), 0.0075)
    save_mask(im, "right")
    im, d = canvas(5, 3.4)
    stroke(d, edge_pts(base_y, BASE_X, 0.011, 1.5, 3.36), 0.018)
    stroke(d, edge_pts(base_y, BASE_X, 0.080, 1.5, 3.29), 0.0088)
    save_mask(im, "base")

    # Lining: fine deco scallops
    im, d = canvas(5, 3.4)
    for row in range(40, -2, -1):
        y = row * 0.098
        for col in range(-1, 26):
            x = col * 0.214 + (0.107 if row % 2 else 0)
            R = 0.107
            box = lambda r: [(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS]
            d.ellipse(box(R), fill=0, outline=255, width=int(0.0066 * SS))
            for k in (0.72, 0.44): d.ellipse(box(R * k), outline=255, width=int(0.0040 * SS))
            d.ellipse([(x - 0.007) * SS, (y - 0.036) * SS, (x + 0.007) * SS, (y - 0.022) * SS], fill=255)
    im.save(os.path.join(OUT, "_lining_full.png"))
    save_mask(im, "back")
    lin = im.crop((0, 0, 5 * SS, int(2.04 * SS)))
    keep = Image.new("L", lin.size, 0)
    flip = lambda P: [(x * SS, (2.04 - y) * SS) for x, y in P]
    inn = edge_pts(flap_y, FLAP_X, 0.105, 0.06, 2.0)
    ImageDraw.Draw(keep).polygon(flip(inn), fill=255)
    lin = Image.composite(lin, Image.new("L", lin.size, 0), keep)
    d = ImageDraw.Draw(lin)
    stroke(d, np.array(flip(np.vstack([inn, inn[:1]]))) / SS, 0.0055)
    stroke(d, np.array(flip(edge_pts(flap_y, FLAP_X, 0.010, 0.0, 2.04))) / SS, 0.016)
    save_mask(lin, "lining")

    # Card: triple gilt rule, corner scrolls, crescent above, rose below
    im, d = canvas(4.3, 3.16)
    r = lambda i, w: stroke(d, np.vstack([np.linspace(a, b, 60) for a, b in zip([(i, i), (4.3 - i, i), (4.3 - i, 3.16 - i), (i, 3.16 - i)], [(4.3 - i, i), (4.3 - i, 3.16 - i), (i, 3.16 - i), (i, i)])]), w)
    r(0.006, 0.012); r(0.085, 0.005); r(0.165, 0.0085)
    def corner(cx, cy, dx, dy):
        for R, wdt in [(0.30, 0.010), (0.215, 0.006)]:
            aa = np.linspace(0, math.pi / 2, 40)
            stroke(d, np.stack([cx + dx * R * np.sin(aa), cy + dy * R * np.cos(aa)], 1), wdt)
        mx, my = cx + dx * 0.212, cy + dy * 0.212
        sp = []
        for t in np.linspace(0, 1, 80):
            a = t * 2.8 * math.pi; rr = 0.075 * (1 - t) + 0.012
            sp.append((mx + math.cos(a) * rr, my + math.sin(a) * rr))
        stroke(d, np.array(sp), 0.0075)
        d.ellipse([(mx + dx * 0.30 - 0.030) * SS, (my + dy * 0.30 - 0.030) * SS, (mx + dx * 0.30 + 0.030) * SS, (my + dy * 0.30 + 0.030) * SS], fill=255)
        star(d, cx + dx * 0.115, cy + dy * 0.115, 0.026, rnd.uniform(-0.1, 0.1))
    corner(0.165, 0.165, 1, 1); corner(4.135, 0.165, -1, 1)
    corner(0.165, 2.995, 1, -1); corner(4.135, 2.995, -1, -1)
    # crescent at top centre, opening right, with attendant stars
    for ccx, rr, wdt in [(2.15, 0.105, 0.011), (2.185, 0.088, 0.009)]:
        aa = np.linspace(0.96, 5.32, 90)
        stroke(d, np.stack([ccx + rr * np.cos(aa), 0.40 + rr * np.sin(aa)], 1), wdt)
    star(d, 1.82, 0.28, 0.030, 0.2); star(d, 2.48, 0.54, 0.024, -0.15); star(d, 2.42, 0.20, 0.017, 0.4)
    # rose emblem at bottom centre, flanked by dots and stars
    rose(d, 2.15, 2.58, 0.20)
    for sx in (1, -1):
        star(d, 2.15 + sx * 0.62, 2.58, 0.022, rnd.uniform(-0.1, 0.1))
        d.ellipse([((2.15 + sx * 0.42) - 0.016) * SS, (2.58 - 0.016) * SS, ((2.15 + sx * 0.42) + 0.016) * SS, (2.58 + 0.016) * SS], fill=255)
    save_mask(im, "card")
    # A sheet of foil, used to fill the live lettering
    im, d = canvas(2, 0.6); d.rectangle([0, 0, 2 * SS, SS], fill=255); save_mask(im, "foil")

# ------------------------------------------------------------------ scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = "CPU"; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.012
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.max_bounces = 5; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 3
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "16"
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.36, 0.45, 0.75, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.13

    def area(loc, size, power, col, target=(2.5, -1.7, 0)):
        l = bpy.data.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = col
        o = bpy.data.objects.new("a", l); sc.collection.objects.link(o); o.location = loc
        from mathutils import Vector
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    area((7.9, 3.4, 3.5), (1.5, 1.5), 900, (1.0, 0.965, 0.91))        # moonlit window, raking the grain
    area((-3.5, -5.5, 6.0), (4, 4), 45, (0.62, 0.72, 1.0))            # cool fill
    area((3.3, -0.7, 9.0), (1.7, 0.6), 230, (1.0, 0.93, 0.82))        # card reflector that foil catches
    area((0.9, -2.9, 9.0), (1.0, 0.5), 95, (1.0, 0.92, 0.8))

def camera(x0, y0, w, h):
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = max(w, h)
    o = bpy.data.objects.new("c", cam); sc.collection.objects.link(o); o.location = (x0 + w / 2, -(y0 + h / 2), 12)
    sc.camera = o
    sc.render.resolution_x = round(w * PX); sc.render.resolution_y = round(h * PX)

def image(name, w, h, nt, coord):
    n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(os.path.join(OUT, f"_mask_{name}.png"))
    n.image.colorspace_settings.name = "Non-Color"; n.extension = "EXTEND"
    m = nt.nodes.new("ShaderNodeMapping"); m.inputs["Scale"].default_value = (1 / w, 1 / h, 1); m.inputs["Location"].default_value = (0, 1, 0)
    nt.links.new(coord, m.inputs[0]); nt.links.new(m.outputs[0], n.inputs[0])
    return n.outputs[0]

def paper(name, colour, mask=None, size=(5, 3.4), grain=1.0, mottle=0.19, foil_rough=0.2, gold=(0.94, 0.72, 0.42)):
    """Cotton stock with foil pressed into it. Position drives everything, so grain never repeats."""
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree; N, L = nt.nodes, nt.links
    pr = N["Principled BSDF"]; out = N["Material Output"]
    pos = N.new("ShaderNodeNewGeometry").outputs["Position"]
    def noise(scale, detail=4, rough=0.6, stretch=(1, 1, 1), dist=0.0):
        m = N.new("ShaderNodeMapping"); m.inputs["Scale"].default_value = stretch; m.inputs["Rotation"].default_value = (0, 0, 0.35)
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = rough; n.inputs["Distortion"].default_value = dist
        L.new(pos, m.inputs[0]); L.new(m.outputs[0], n.inputs[0]); return n.outputs["Fac"]
    def ramp(f, a, b, c0, c1):
        r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = a, b, c0, c1
        L.new(f, r.inputs[0]); return r.outputs[0]
    def math_(op, a, b):
        m = N.new("ShaderNodeMath"); m.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: L.new(v, m.inputs[i])
        return m.outputs[0]
    # colour: broad dye mottling plus sparse pale fibres
    mott = ramp(noise(1.6, 5, 0.55), 0.3, 0.7, 1 - mottle, 1 + mottle)
    fib = ramp(noise(34, 3, 0.5, (1, 0.13, 1), 1.4), 0.665, 0.74, 0, 0.32)
    mul = N.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.inputs[0].default_value = 1
    mul.inputs[6].default_value = (*colour, 1); L.new(mott, mul.inputs[7])
    fx = N.new("ShaderNodeMix"); fx.data_type = "RGBA"; L.new(fib, fx.inputs[0]); L.new(mul.outputs[2], fx.inputs[6])
    fx.inputs[7].default_value = (*[min(1, c * 1.9 + 0.012) for c in colour], 1)
    L.new(fx.outputs[2], pr.inputs["Base Color"])
    pr.inputs["Roughness"].default_value = 0.88; pr.inputs["Specular IOR Level"].default_value = 0.28
    # velvet: a broad sheen lifts the folds at grazing angles
    pr.inputs["Sheen Weight"].default_value = 0.62; pr.inputs["Sheen Roughness"].default_value = 0.55
    _sheen = tuple(min(1.0, c * 4.0 + 0.02) for c in colour) + (1,)
    for _nm in ("Sheen Tint", "Sheen Color"):
        if _nm in pr.inputs: pr.inputs[_nm].default_value = _sheen
    # relief: tooth, felt marks from the paper machine, occasional specks
    h = math_("ADD", math_("MULTIPLY", noise(62, 5, 0.68), 0.55), math_("MULTIPLY", noise(17, 4, 0.55, (1, 0.6, 1)), 0.62))
    h = math_("ADD", h, math_("MULTIPLY", noise(30, 2, 0.5, (1, 0.16, 1), 1.2), 0.25))
    b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.5; b.inputs["Distance"].default_value = 0.0215 * grain; L.new(h, b.inputs["Height"])
    if mask is None:
        L.new(b.outputs[0], pr.inputs["Normal"]); return mat
    m, soft = image(mask, *size, nt, pos), image(mask + "_h", *size, nt, pos)
    press = N.new("ShaderNodeBump"); press.invert = True; press.inputs["Strength"].default_value = 0.9; press.inputs["Distance"].default_value = 0.016
    L.new(soft, press.inputs["Height"]); L.new(b.outputs[0], press.inputs["Normal"]); L.new(press.outputs[0], pr.inputs["Normal"])
    # foil: metal that follows the tooth a little, scuffed, missing where fibres stood proud
    f = N.new("ShaderNodeBsdfPrincipled"); f.inputs["Metallic"].default_value = 1; f.inputs["Base Color"].default_value = (*gold, 1)
    L.new(ramp(noise(9, 4), 0.3, 0.7, foil_rough, foil_rough + 0.22), f.inputs["Roughness"])
    fb = N.new("ShaderNodeBump"); fb.inputs["Strength"].default_value = 0.42; fb.inputs["Distance"].default_value = 0.010
    L.new(math_("ADD", math_("MULTIPLY", noise(46, 3), 0.35), noise(5.5, 3)), fb.inputs["Height"]); L.new(press.outputs[0], fb.inputs["Normal"]); 
    L.new(fb.outputs[0], f.inputs["Normal"])
    wear = ramp(noise(70, 3, 0.7), 0.26, 0.34, 0.6, 1)
    fac = math_("MULTIPLY", ramp(m, 0.35, 0.65, 0, 1), wear)
    mx = N.new("ShaderNodeMixShader"); L.new(fac, mx.inputs[0]); L.new(pr.outputs[0], mx.inputs[1]); L.new(f.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
    return mat

def warp(x, y, seed, amp):
    r = np.random.default_rng(seed); z = 0
    for _ in range(5):
        a = r.uniform(0, 6.28); k = r.uniform(1.0, 3.2)
        z = z + np.sin(k * (x * math.cos(a) + y * math.sin(a)) + r.uniform(0, 6.28)) / k
    return amp * z

def fold(d, r=0.055):
    """Drop of a rounded fold at distance d from the crease."""
    q = np.clip(d, 0, r)
    return r - np.sqrt(np.maximum(r * r - (r - q) ** 2, 0))

def sheet(name, X, Y, Z, mat, thick=0.016, bevel=0.006):
    r, c = X.shape
    v = np.stack([X, -Y, Z], -1).reshape(-1, 3)
    i = np.arange(r * c).reshape(r, c)
    f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat)
    if me.polygons[len(me.polygons) // 2].normal.z < 0: me.flip_normals()
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = thick; s.offset = -1
    b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = 0.9
    for p in me.polygons: p.use_smooth = True
    return o

NAVY = (0.005, 0.0085, 0.034)

def span(y, lo, hi, n):
    u = np.linspace(0, 1, n)[None]
    return lo[:, None] + (hi - lo)[:, None] * u, np.repeat(y[:, None], n, 1)

def flap(mat):
    y = np.linspace(0.006, 2.0245, 220); y = 2.0245 - (2.0245 - y) * (0.35 + 0.65 * (2.0245 - y) / 2.02) ; y[0] = 0.006
    d = flap_d(y)
    X, Y = span(y, FLAP_X - d, FLAP_X + d, 240)
    t = Y / 2.02
    Z = 0.135 + 0.060 * np.sin(np.pi * np.clip(t, 0, 1)) + 0.02 * t**4 + warp(X, Y, 3, 0.007) - 1.3 * fold(Y, 0.07)
    return sheet("flap", X, Y, Z, mat)

def pocket():
    L = paper("left", NAVY, "left"); R = paper("right", NAVY, "right"); B = paper("base", NAVY, "base")
    x = np.linspace(0.005, 2.44, 200); t = (x - 0.012) / 2.40
    top = 0.012 + 1.66 * t + 0.02 * np.sin(np.pi * np.clip(t, 0, 1)); bot = 3.392 - 1.62 * np.clip(t, 0, 1)
    u = np.linspace(0, 1, 200)[None]
    Y = top[:, None] + (bot - top)[:, None] * u; X = np.repeat(x[:, None], 200, 1)
    Z = 0.028 + 0.022 * np.sin(np.pi * X / 2.5) + warp(X, Y, 5, 0.006) - fold(X)
    sheet("l", X, Y, Z, L)
    Z2 = 0.030 + 0.024 * np.sin(np.pi * X / 2.5) + warp(X, Y, 8, 0.006) - fold(X)
    sheet("r", 5 - X, Y, Z2, R)
    y = 1.6005 + (3.394 - 1.6005) * np.linspace(0, 1, 230) ** 1.5
    d = np.minimum(base_d(y), 2.487)
    X, Y = span(y, BASE_X - d, BASE_X + d, 260)
    Z = 0.085 + 0.040 * np.sin(np.pi * np.clip((Y - 1.6) / 1.8, 0, 1)) + warp(X, Y, 13, 0.007) - 1.2 * fold(3.396 - Y, 0.06)
    sheet("b", X, Y, Z, B)

def plane(x0, y0, w, h, mat, z=0.0, seed=2, amp=0.005, shape=None, n=200):
    X, Y = np.meshgrid(np.linspace(x0, x0 + w, n), np.linspace(y0, y0 + h, n))
    Z = z + warp(X, Y, seed, amp) + (shape(X, Y) if shape else 0)
    return sheet("p", X, Y, Z, mat, 0.02, 0.008)

def shoot(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name + ".png")
    bpy.ops.render.render(write_still=True); print("rendered", name, flush=True)

def layer(name):
    reset()
    if name == "front":
        pocket(); camera(0, 0, 5, 3.4); shoot(name)
    elif name == "front_shaded":            # same view, with the unseen flap casting its shadow
        pocket(); flap(paper("f", NAVY)).visible_camera = False; camera(0, 0, 5, 3.4); shoot(name)
    elif name == "flap":
        flap(paper("f", NAVY, "flap", (5, 2.04))); camera(0, 0, 5, 2.04); shoot(name)
    elif name == "lining":
        y = np.linspace(0.006, 2.0245, 200); d = flap_d(y); X, Y = span(y, FLAP_X - d, FLAP_X + d, 220)
        Y = 2.04 - Y
        sheet("lin", X, Y, 0.05 + 0.05 * np.sin(np.pi * Y / 2.04) + warp(X, Y, 21, 0.009) - fold(2.034 - Y, 0.05), paper("lin", (0.032, 0.007, 0.018), "lining", (5, 2.04), 0.6, 0.14, 0.24))
        camera(0, 0, 5, 2.04); shoot(name)
    elif name == "back":
        plane(0.01, 0.01, 4.98, 3.38, paper("bk", (0.004, 0.007, 0.026), "back", (5, 3.4), 0.6, 0.14, 0.26), amp=0.008)
        camera(0, 0, 5, 3.4); shoot(name)
    elif name == "card":
        def plate(X, Y):  # plate sink: the panel is pressed into thick stock
            e = np.minimum.reduce([X - 0.105, 4.195 - X, Y - 0.105, 3.055 - Y]); return -0.014 / (1 + np.exp(-e / 0.008))
        plane(0.004, 0.004, 4.292, 3.152, paper("c", (0.005, 0.0085, 0.034), "card", (4.3, 3.16), 0.42, 0.025, 0.22, (0.74, 0.50, 0.23)), amp=0.006, shape=plate, n=520)
        for l in bpy.data.lights: l.energy *= 0.56; l.color = (1, 0.95, 0.87)
        bg = bpy.data.worlds[0].node_tree.nodes["Background"].inputs
        bg[0].default_value = (1, 0.95, 0.88, 1); bg[1].default_value = 0.30
        camera(0, 0, 4.3, 3.16); shoot(name)
    elif name == "foil":
        plane(-0.1, -0.1, 2.2, 0.8, paper("g", NAVY, "foil", (2, 0.6), 1, 0.14, 0.2), amp=0.02); camera(0, 0, 2, 0.6); shoot(name)

make_masks()
for n in ONLY or ["front", "front_shaded", "flap", "lining", "back", "card", "foil"]:
    layer(n)

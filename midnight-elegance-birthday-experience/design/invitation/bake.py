"""
Grades the renders from render_envelope.py and writes src/assets/invitation/*.webp.
Also generates the soft light shafts used by the sky.

    python bake.py RENDER_DIR
"""
import os, sys
import numpy as np
from PIL import Image

SRC = sys.argv[1]
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../src/assets/invitation")
QUALITY = {"back": 64, "lining": 76, "card": 82, "foil": 70}

for name in ["back", "front", "front_shaded", "flap", "lining", "card", "foil"]:
    path = os.path.join(SRC, name + ".png")
    if not os.path.exists(path):
        continue
    im = Image.open(path).convert("RGBA")
    if name != "card":  # deepen the navy, warm the foil
        x = np.asarray(im).astype(float) / 255
        c = x[..., :3]
        foil = np.clip((c[..., 0] - c[..., 2] + 0.03) / 0.10, 0, 1)[..., None]
        c = c * (1 - foil) * [0.62, 0.72, 0.84] + c * foil * [1.03, 0.96, 0.86]
        im = Image.fromarray((np.dstack([np.clip(c, 0, 1), x[..., 3]]) * 255).astype("uint8"), "RGBA")
    if name == "back":
        im = im.resize((750, 510), Image.LANCZOS)
    if name == "foil":
        im = im.convert("RGB").resize((300, 90), Image.LANCZOS)
    im.save(os.path.join(DST, name.replace("_", "-") + ".webp"), quality=QUALITY.get(name, 84), alpha_quality=95, method=6)

# Light shafts: uneven widths and strengths, fanning down-left from the top-right corner
S = 360
y, x = np.mgrid[:S, :S] / S
x = 1 - x + 0.02
ang, r = np.degrees(np.arctan2(y, x)), np.hypot(x, y)
z = sum(a * np.exp(-(((ang - m) / w) ** 2)) for m, w, a in
        [(12, 4, 0.3), (24, 3, 0.55), (31, 6, 0.35), (43, 3.5, 0.95), (50, 7, 0.45), (62, 2.6, 0.7), (71, 5, 0.5), (79, 3.2, 0.2)])
z = z * np.clip((r - 0.04) / 0.14, 0, 1) * np.clip(1 - r / 0.98, 0, 1) ** 1.3
z = np.clip(z * 235 + np.random.default_rng(1).normal(0, 1.2, z.shape) * (z > 0.01), 0, 255)
rgb = np.ones((S, S, 3)) * [180, 200, 248]
Image.fromarray(np.dstack([rgb, z]).astype("uint8"), "RGBA").save(os.path.join(DST, "beams.webp"), quality=50, alpha_quality=75, method=6)

import math
import os
import random
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

SRC_PATH = "/home/antigravity/upload/1ea14cb3-56e6-428e-95ef-b72d2c683e02/image_2.png"
OUT_DIR = "/home/antigravity/public/assets/board"
SCRATCH_PREVIEW = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/6f18abf4-1644-464c-b709-cdaecf038adc/scratch/board_cleaned_preview.png"

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(SCRATCH_PREVIEW), exist_ok=True)

rng = random.Random(42)
im = Image.open(SRC_PATH).convert("RGB").resize((1024, 1024), Image.Resampling.LANCZOS)

# 1. Remove red and blue wooden discs at top-left Glory 0 corner cleanly (pixel-wise hue mask)
px = im.load()
for y in range(0, 42):
    for x in range(0, 92):
        r, g, b = px[x, y]
        is_red_disc = r > 120 and r > g + 35 and r > b + 35
        is_blue_disc = b > 120 and b > r + 25 and y < 38
        # Also remove circular shadow/rim between x=0..82, y=0..34
        in_disc_circle = (math.hypot(x - 21, y - 21) < 23) or (math.hypot(x - 62, y - 21) < 23)
        if is_red_disc or is_blue_disc or in_disc_circle:
            # Sample clean slate water/border pixel nearby
            sx = min(1023, 125 + (x % 48))
            sy = y if y < 22 else max(4, y - 14)
            sr, sg, sb = px[sx, sy]
            if y >= 22 and x < 72:
                # Dark rail tone
                px[x, y] = (28 + rng.randint(-4, 4), 32 + rng.randint(-4, 4), 38 + rng.randint(-4, 4))
            else:
                px[x, y] = (sr, sg, sb)

# 2. Replace the 3 photographed circular orange Ragnarok tokens with textured biome-matched stone medallions
def paint_biome_medallion(img: Image.Image, cx: int, cy: int, radius: int, palette: list[tuple[int, int, int]], rim_color: tuple[int, int, int]):
    size = radius * 2
    tex = Image.new("RGB", (size, size), palette[0])
    tpx = tex.load()
    for dy in range(size):
        for dx in range(size):
            nx = (dx - radius) / radius
            ny = (dy - radius) / radius
            n = (
                math.sin(dx * 0.14 + dy * 0.09) * 0.35
                + math.cos(dx * 0.27 - dy * 0.21) * 0.25
                + math.sin(math.hypot(dx - radius, dy - radius) * 0.19) * 0.2
                + (rng.random() - 0.5) * 0.35
            )
            t = max(0.0, min(1.0, 0.5 + n * 0.45))
            idx = t * (len(palette) - 1)
            i0 = int(idx)
            i1 = min(len(palette) - 1, i0 + 1)
            f = idx - i0
            c0, c1 = palette[i0], palette[i1]
            shade = 1.0 - max(0.0, (nx * nx + ny * ny) * 0.22)
            tpx[dx, dy] = (
                max(0, min(255, int((c0[0] * (1 - f) + c1[0] * f) * shade))),
                max(0, min(255, int((c0[1] * (1 - f) + c1[1] * f) * shade))),
                max(0, min(255, int((c0[2] * (1 - f) + c1[2] * f) * shade))),
            )

    tex = tex.filter(ImageFilter.GaussianBlur(0.8))
    d = ImageDraw.Draw(tex)
    d.ellipse([5, 5, size - 6, size - 6], outline=rim_color, width=3)
    d.ellipse([13, 13, size - 14, size - 14], outline=(rim_color[0] // 2 + 20, rim_color[1] // 2 + 20, rim_color[2] // 2 + 20), width=1)

    mask = Image.new("L", (size, size), 0)
    mpx = mask.load()
    inner = radius - 7
    for dy in range(size):
        for dx in range(size):
            dist = math.hypot(dx - radius, dy - radius)
            if dist <= inner:
                mpx[dx, dy] = 255
            elif dist < radius:
                f = (radius - dist) / (radius - inner)
                mpx[dx, dy] = int(255 * (0.5 - 0.5 * math.cos(f * math.pi)))

    img.paste(tex, (cx - radius, cy - radius), mask)

# Elvagar (Manheim warm ochre/umber)
paint_biome_medallion(
    im, 473, 185, 57,
    [(112, 62, 34), (156, 98, 48), (186, 128, 66), (86, 52, 32)],
    (216, 162, 82),
)
# Andlang (Alfheim olive/gold forest)
paint_biome_medallion(
    im, 267, 667, 57,
    [(78, 72, 36), (118, 108, 54), (144, 132, 74), (62, 54, 30)],
    (194, 178, 108),
)
# Horgr (Jotunheim glacial snow/slate)
paint_biome_medallion(
    im, 648, 731, 57,
    [(74, 86, 98), (132, 146, 158), (196, 206, 214), (92, 104, 114)],
    (148, 194, 224),
)

# 3. Draw dark weathered iron recessed sockets accurately centered over all 9 pillage token spots
PILLAGE_SOCKETS = [
    (492, 526, 29),  # yggdrasil
    (312, 294, 30),  # myrkulor
    (473, 185, 29),  # elvagar
    (698, 285, 31),  # angerboda (covers full white "5" tile)
    (776, 531, 31),  # muspelheim (covers blue axe tile)
    (648, 731, 29),  # horgr
    (430, 788, 30),  # utgard
    (267, 667, 29),  # andlang
    (224, 491, 31),  # gimle
]

overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
od = ImageDraw.Draw(overlay)
for (cx, cy, half) in PILLAGE_SOCKETS:
    od.rounded_rectangle(
        [cx - half - 2, cy - half - 2, cx + half + 2, cy + half + 2],
        radius=6,
        fill=(22, 18, 16, 245),
        outline=(168, 132, 72, 220),
        width=2,
    )
    od.rounded_rectangle(
        [cx - half + 4, cy - half + 4, cx + half - 4, cy + half - 4],
        radius=4,
        fill=(32, 27, 24, 240),
        outline=(92, 74, 48, 175),
        width=1,
    )

im = Image.alpha_composite(im.convert("RGBA"), overlay).convert("RGB")
im = ImageEnhance.Sharpness(im).enhance(1.10)
im = ImageEnhance.Contrast(im).enhance(1.04)

im.save(SCRATCH_PREVIEW, format="PNG")

tiles = [
    ("midgard-q00.webp", (0, 0, 512, 512)),
    ("midgard-q10.webp", (512, 0, 1024, 512)),
    ("midgard-q01.webp", (0, 512, 512, 1024)),
    ("midgard-q11.webp", (512, 512, 1024, 1024)),
]
for fname, box in tiles:
    tile = im.crop(box).resize((448, 448), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, fname)
    tile.save(out_path, format="WEBP", quality=68, method=6)
    sz = os.path.getsize(out_path)
    print(f"Wrote {out_path} ({sz} bytes, b64~{int(sz*4/3)} chars)")

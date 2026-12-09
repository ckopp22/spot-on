"""Draws the original Spot That app icons into assets/icons. Run: python3 tools/make-icons.py (needs Pillow)."""
import math
from PIL import Image, ImageDraw, ImageFilter

SS = 4  # supersampling for smooth edges

def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def star(d, cx, cy, r, fill, outline, w):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(pts, fill=fill, outline=outline, width=w)

def draw(size, content=1.0, rounded=True):
    S = size * SS
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    # royal blue gradient background
    bg = Image.new('RGBA', (S, S))
    px = bg.load()
    for y in range(S):
        c = lerp((0x1F, 0x63, 0xF0), (0x0A, 0x3F, 0xBF), y / S)
        for x in range(S): px[x, y] = c + (255,)
    mask = Image.new('L', (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22) if rounded else 0, fill=255)
    img.paste(bg, (0, 0), mask)
    d = ImageDraw.Draw(img)
    cx = cy = S / 2
    R = S * 0.34 * content
    # light-blue ring badge
    d.ellipse([cx - R * 1.22, cy - R * 1.22, cx + R * 1.22, cy + R * 1.22], fill=(0x5C, 0xD0, 0xF7), outline=(0x1B, 0x6F, 0xC2), width=int(S * 0.012))
    # white round card with gray rim
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(0xBD, 0xBD, 0xBD))
    d.ellipse([cx - R * 0.93, cy - R * 0.93, cx + R * 0.93, cy + R * 0.93], fill=(255, 255, 255))
    # the "spot": red bullseye
    bx, by, br = cx - R * 0.12, cy + R * 0.06, R * 0.5
    for r, col in ((br, (0xE6, 0x3B, 0x4A)), (br * 0.72, (255, 255, 255)), (br * 0.46, (0xE6, 0x3B, 0x4A)), (br * 0.2, (255, 255, 255))):
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=col)
    d.ellipse([bx - br, by - br, bx + br, by + br], outline=(0x7A, 0x14, 0x20), width=int(S * 0.012))
    # gold star and small cyan dot on the card
    star(d, cx + R * 0.52, cy - R * 0.5, R * 0.26, (0xFF, 0xC9, 0x3C), (0x8A, 0x5A, 0x00), int(S * 0.008))
    dr = R * 0.1
    d.ellipse([cx + R * 0.45 - dr, cy + R * 0.5 - dr, cx + R * 0.45 + dr, cy + R * 0.5 + dr], fill=(0x14, 0xDA, 0xFF))
    return img.resize((size, size), Image.LANCZOS)

out = 'assets/icons/'
draw(192).save(out + 'icon-192.png')
draw(512).save(out + 'icon-512.png')
draw(512, content=0.8, rounded=False).save(out + 'icon-maskable-512.png')   # content inside the maskable safe zone
draw(180, rounded=False).save(out + 'apple-touch-icon.png')
draw(32).save(out + 'favicon-32.png')
print('icons written')

"""Slices the two Gemini object sheets into one transparent WebP per object (assets/items/original).
Run: python3 tools/slice-sheets.py <sheet-5x10.jpeg> <sheet-5x6.jpeg>   (needs Pillow)
Names below are in reading order (left to right, top to bottom); they must match tools/build-items.mjs."""
import re, sys
from pathlib import Path
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFilter, ImageChops

A = ('frog|watermelon|pirate hat|magnifying glass|banana|fire truck|penguin|gold medal|rainbow|diamond|horseshoe|compass|paint palette|rocket|carrot|'
     'owl|birthday cake|binoculars|whale|hamburger|helicopter|light bulb|panda|mushroom|steam train|treasure chest|football|teddy bear|hot air balloon|pineapple|'
     'turtle|hourglass|kite|chef hat|windmill|acorn|microphone|watering can|high heel|sailboat|chameleon|telescope|teapot|pretzel|lighthouse|'
     'gift|bee|saxophone|pocket watch|magic wand').split('|')
B = ('apple|anchor|cactus|rubber duck|heart|crown|soccer ball|golden key|ice cream cone|alarm clock|ladybug|sunglasses|lightning bolt|tree|cheese|'
     'dolphin|campfire|strawberry|red balloon|pizza slice|umbrella|butterfly|skull and crossbones|bicycle|guitar|spider|cat|dog|red car|target').split('|')
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
OUT = Path(__file__).resolve().parent.parent / 'assets/items/original'
SIZE, PAD = 256, 0.06

def cut(img, box, name):
    cell = img.crop(box).convert('RGB')
    cell = ImageChops.offset(cell, 0, 0)
    padded = Image.new('RGB', (cell.width + 8, cell.height + 8), 'white'); padded.paste(cell, (4, 4))
    near_white = padded.point(lambda v: 255 if v >= 236 else 0).convert('L')
    near_white = ImageChops.darker(near_white, padded.split()[0].point(lambda v: 255 if v >= 236 else 0))
    near_white = ImageChops.darker(near_white, padded.split()[1].point(lambda v: 255 if v >= 236 else 0))
    near_white = ImageChops.darker(near_white, padded.split()[2].point(lambda v: 255 if v >= 236 else 0))
    ImageDraw.floodfill(near_white, (0, 0), 128)            # background = near-white connected to the border
    solid = np.array(near_white.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3))) > 0
    # Keep only the main object: parts within ~12px of it stay (kite tail, sparkles), slivers of neighbouring cells go.
    lab, n = ndimage.label(ndimage.binary_dilation(solid, iterations=12))
    if n > 1:
        main = np.argmax(ndimage.sum(solid, lab, range(1, n + 1))) + 1
        solid &= lab == main
    alpha = Image.fromarray((solid * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))
    rgba = padded.convert('RGBA'); rgba.putalpha(alpha)
    rgba = rgba.crop(alpha.point(lambda v: 255 if v > 24 else 0).getbbox())
    side = round(max(rgba.size) * (1 + 2 * PAD))
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(rgba, ((side - rgba.width) // 2, (side - rgba.height) // 2))
    sq = sq.resize((SIZE, SIZE), Image.LANCZOS)
    sq.save(OUT / f'original-{slug(name)}.webp', quality=88, method=6)

def grid(path, names, cols, rows):
    img = Image.open(path); w, h = img.size
    assert len(names) == cols * rows, (path, len(names))
    for i, n in enumerate(names):
        c, r = i % cols, i // cols
        m = 24  # extra margin so objects that spill past their cell are not clipped (neighbour slivers are dropped in cut)
        cut(img, (max(0, round(c * w / cols) - m), max(0, round(r * h / rows) - m), min(w, round((c + 1) * w / cols) + m), min(h, round((r + 1) * h / rows) + m)), n)

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    grid(sys.argv[1], A, 5, 10); grid(sys.argv[2], B, 5, 6)
    print(len(list(OUT.glob('*.webp'))), 'images')

"""Slices the Camping sheet (8 x 10 objects) into one transparent WebP each in assets/items/camping.
Run: python3 tools/slice-camping.py ~/Desktop/Camping.jpeg   (needs Pillow, numpy, scipy)
The whole sheet is segmented at once, so nothing is cut at a cell edge: every blob of ink goes to the cell its centre falls in.
Names are in reading order and must match tools/build-items.mjs."""
import re, sys
from pathlib import Path
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter

NAMES = 'tent|backpack|campfire|sleeping bag|flashlight|compass|lantern|smore|pocket knife|binoculars|enamel mug|marshmallow stick|canteen|hiking boot|thermos|camper van|bear|pine tree|fishing rod|kayak|camp stove|axe|trail map|first aid kit|tree stump|mosquito|bug spray|matches|camp chair|picnic basket|pine cone|trail sign|deer|squirrel|raccoon|owl|firewood|skillet|trekking pole|headlamp|guitar|cooler|paddle|bell|bedroll|rain jacket|whistle|rope|acorn|hot dog fork|coffee pot|tackle box|mosquito coil|picnic table|mountains|water bag|night moon|mushroom|shovel|bluebird|thermometer|bucket hat|paw print|bear crossing sign|trout|socks|fire starter|hammock|pie iron|gps|tripod pot|tarp|ranger hat|trail mix|fox|camp badge|magnifying glass|water filter|gas canister|marshmallows'.split('|')
COLS, ROWS, SIZE, PAD = 8, 10, 256, 0.06
HOLES = {'whistle', 'rope', 'headlamp', 'bell', 'picnic basket', 'picnic table', 'hammock'}
SHADOW, GAP = 165, 3
LIGHT = 214                         # min(r,g,b) at or above this counts as paper (also drops the soft floor shadows)
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
OUT = Path(__file__).resolve().parent.parent / 'assets/items/camping'

def main(path):
    assert len(NAMES) == COLS * ROWS
    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.open(path).convert('RGB'); W, H = img.size
    rgb = np.array(img)
    mn, mx = rgb.min(axis=2).astype(int), rgb.max(axis=2).astype(int)
    gray = (mn >= SHADOW) & (mx - mn < 22) & (mn < LIGHT)         # neutral gray: floor shadows, but also steam and motion lines
    blob = ndimage.binary_dilation(ndimage.binary_opening(gray, iterations=4), iterations=3) & gray   # only big gray areas are shadow; thin lines stay
    bgish = (mn >= LIGHT) | blob
    closed = ndimage.binary_dilation(~bgish, iterations=GAP)     # close tiny gaps in outlines so white insides cannot leak
    lab, n = ndimage.label(~closed)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    core = np.isin(lab, list(border))                            # paper = connected to the sheet edge
    paper = ndimage.binary_dilation(core, iterations=GAP) & bgish
    ink = ~paper
    comp, k = ndimage.label(ndimage.binary_dilation(ink, iterations=5))   # join pieces of one object
    owner = {}
    for c in range(1, k + 1):
        ys, xs = np.nonzero((comp == c) & ink)
        if len(ys) < 25: continue
        col, row = min(COLS - 1, int(xs.mean() * COLS / W)), min(ROWS - 1, int(ys.mean() * ROWS / H))
        owner[c] = row * COLS + col
        if xs.max() - xs.min() > W / COLS * 1.25 or ys.max() - ys.min() > H / ROWS * 1.25:
            print('WARNING large component (merged neighbours?)', NAMES[owner[c]], xs.max() - xs.min(), ys.max() - ys.min())
    for i, name in enumerate(NAMES):
        cs = [c for c, o in owner.items() if o == i]
        if not cs: print('EMPTY', name); continue
        solid = np.isin(comp, cs) & ink
        if name in HOLES:                                           # enclosed white gaps (lanyard, rope, strap, handle) should be see-through
            white = solid & (mn >= 238) & (mx - mn < 14)
            wl, wn = ndimage.label(white)
            for k2 in range(1, wn + 1):
                if (wl == k2).sum() > (40 if name in ('picnic table', 'hammock') else 400): solid &= wl != k2
        alpha = Image.fromarray((solid * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
        rgba = img.convert('RGBA'); rgba.putalpha(alpha)
        rgba = rgba.crop(alpha.point(lambda v: 255 if v > 24 else 0).getbbox())
        side = round(max(rgba.size) * (1 + 2 * PAD))
        sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(rgba, ((side - rgba.width) // 2, (side - rgba.height) // 2))
        sq.resize((SIZE, SIZE), Image.LANCZOS).save(OUT / f'camping-{slug(name)}.webp', quality=88, method=6)
        if len(cs) > 1: print(name, 'parts', len(cs))
    print(len(list(OUT.glob('*.webp'))), 'images')

if __name__ == '__main__':
    main(sys.argv[1])

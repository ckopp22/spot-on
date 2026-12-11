"""Slices the Hospital sheet (8 x 10 objects) into one transparent WebP each in assets/items/hospital.
Run: python3 tools/slice-hospital.py ~/Desktop/Hospital.jpeg   (needs Pillow, numpy, scipy)
The whole sheet is segmented at once, so nothing is cut at a cell edge: every blob of ink goes to the cell its centre falls in.
Names are in reading order and must match tools/build-items.mjs."""
import re, sys
from pathlib import Path
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter

NAMES = 'ambulance|stethoscope|first aid kit|heartbeat|thermometer|syringe|lab coat|hospital bed|hospital|checklist|bandage|rx bottle|iv stand|wheelchair|crutches|microscope|helicopter|otoscope|face mask|reflex hammer|gloves|pill bottle|pill pack|blood pressure cuff|wristband|oxygen tank|dropper|mortar and pestle|tweezers|scissors|x-ray|scrubs|stretcher|defibrillator|pulse oximeter|scale|eye chart|vial|gauze roll|biohazard bin|hospital gown|dental mirror|hot water bottle|ice pack|folder|flashlight|blood bag|medical tape|scalpel|instrument tray|doctor bag|hearing aid|walker|braces tooth|centrifuge|skull|inhaler|medicine spoon|cough syrup|cotton swabs|tissues|eye drops|hand sanitizer|pedal bin|test tubes|surgical lamp|vitals monitor|pill organizer|nurse cap|knee brace|neck brace|arm sling|crossed bandages|cotton jar|call button|nebulizer|brain clipboard|digital thermometer|scrub brush|id badge'.split('|')
COLS, ROWS, SIZE, PAD = 8, 10, 256, 0.06
SHADOW, GAP = 165, 3
LIGHT = 214                         # min(r,g,b) at or above this counts as paper (also drops the soft floor shadows)
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
OUT = Path(__file__).resolve().parent.parent / 'assets/items/hospital'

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
        alpha = Image.fromarray((solid * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
        rgba = img.convert('RGBA'); rgba.putalpha(alpha)
        rgba = rgba.crop(alpha.point(lambda v: 255 if v > 24 else 0).getbbox())
        side = round(max(rgba.size) * (1 + 2 * PAD))
        sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(rgba, ((side - rgba.width) // 2, (side - rgba.height) // 2))
        sq.resize((SIZE, SIZE), Image.LANCZOS).save(OUT / f'hospital-{slug(name)}.webp', quality=88, method=6)
        if len(cs) > 1: print(name, 'parts', len(cs))
    print(len(list(OUT.glob('*.webp'))), 'images')

if __name__ == '__main__':
    main(sys.argv[1])

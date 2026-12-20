"""Remove the gold dome from the Jerusalem skyline on the cover (spec phase 1 fix).
Fills the dome and drum with leather-sky texture taken from directly above it,
with a feathered mask so the seam is invisible. Run once from the repo root."""
import sys
from PIL import Image, ImageDraw, ImageFilter
def fix(path, out, scale):
    im = Image.open(path).convert('RGB')
    S = lambda v: int(round(v * scale))
    # dome + drum + crescent box in 840px-wide coordinates
    x0, y0, x1, y1 = S(300), S(793), S(392), S(864)
    h = y1 - y0
    patch = im.crop((x0, y0 - h - S(4), x1, y0 - S(4)))
    mask = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle((x0 + S(6), y0 + S(2), x1 - S(6), y1 - S(3)), radius=S(14), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(S(3)))
    layer = im.copy()
    layer.paste(patch, (x0, y0))
    im = Image.composite(layer, im, mask)
    if out.endswith('.webp'):
        im.save(out, 'WEBP', quality=88, method=6)
    else:
        im.save(out, 'PNG', optimize=True)
if __name__ == '__main__':
    fix('assets/cover.webp', 'assets/cover.webp', 1)
    fix('assets/Cover.png', 'assets/Cover.png', 1060 / 840)

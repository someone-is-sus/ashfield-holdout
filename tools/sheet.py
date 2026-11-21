import sys, glob
from PIL import Image, ImageDraw
pre, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(f"shots/{pre}_*.png"))
ims = [Image.open(f) for f in fs]
w, h = ims[0].size
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
rows = (len(ims) + cols - 1) // cols
S = Image.new("RGB", (cols * (w + 8), rows * (h + 26)), "white")
d = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * (w + 8), (i // cols) * (h + 26)
    S.paste(im, (x, y + 22)); d.text((x + 4, y + 4), f.split("/")[-1].split("\\")[-1], fill="black")
S.save(out)

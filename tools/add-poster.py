"""Add a cybersecurity poster to the portal (resizes it, makes the thumbnail, updates posters.js).

usage (run from the project folder):
    pip install pillow
    python tools/add-poster.py "C:\\path\\to\\New Poster.png" "Optional title"
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOLDER = os.path.join(ROOT, "assets", "images", "cybersecurity")
DATA = os.path.join(ROOT, "assets", "data", "posters.js")

if len(sys.argv) < 2:
    sys.exit(__doc__)
src = sys.argv[1]
title = sys.argv[2] if len(sys.argv) > 2 else "Cybersecurity Awareness"

with open(DATA, encoding="utf-8") as f:
    js = f.read()
head, _, rest = js.partition("window.RSG_POSTERS = ")
data = json.loads(rest.strip().rstrip(";"))
n = len(data["posters"]) + 1
name = "poster-%02d.jpg" % n
while os.path.exists(os.path.join(FOLDER, name)):
    n += 1
    name = "poster-%02d.jpg" % n

im = Image.open(src).convert("RGB")
big = im.copy()
big.thumbnail((1600, 1600))
big.save(os.path.join(FOLDER, name), "JPEG", quality=80, optimize=True, progressive=True)
th = im.copy()
th.thumbnail((240, 240))
os.makedirs(os.path.join(FOLDER, "thumbs"), exist_ok=True)
th.save(os.path.join(FOLDER, "thumbs", name), "JPEG", quality=78, optimize=True)

data["posters"].insert(0, {"image": name, "title": title})   # newest first
with open(DATA, "w", encoding="utf-8") as f:
    f.write(head + "window.RSG_POSTERS = " + json.dumps(data, indent=2, ensure_ascii=False) + ";\n")
print("Added", name, "- now commit and push.")

"""Run from the portfolio repository next to the game. Requires Pillow, numpy, opencv-python."""
import json
import runpy
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

import cv2
from PIL import Image
import numpy as np

root = Path(__file__).resolve().parents[1]
pkg = root / "src/media"
scripts = root / "scripts"
flow = runpy.run_path(str(scripts / "icon-workflow.py"))
source = Image.open(root.parent / "output/item-icons-20261213/compare-3d-vs-2d.png").convert("RGBA")
icons = root.parent / "Daihao：Leyuan/ART/ItemIcons"
assert source.size == (1340, 480)
art = Image.open(root / "public/art/aigc/lantern.webp").convert("RGB")
art.thumbnail((480, 270))
# Learn two small palettes from the cool clouds and the warm lantern, in hue groups.
rgb = np.asarray(art)
h, s, v = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
palettes = []
for mask in [(h >= 80) & (h <= 146), (h <= 32) & (s > 38)]:
    cv2.setRNGSeed(684)
    samples = rgb[mask].astype(np.float32)
    _, _, clusters = cv2.kmeans(samples, 8, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 45, 0.3), 5, cv2.KMEANS_PP_CENTERS)
    palettes.append(sorted(clusters.round().astype(int).tolist(), key=sum))
(pkg / "palettes.json").write_text(json.dumps(palettes))
print(palettes)
with tempfile.TemporaryDirectory() as folder:
    tmp = Path(folder)
    (tmp / "input").mkdir()
    models = Image.new("RGBA", (192 * 6, 192))
    edges = Image.new("L", models.size)
    final = Image.new("RGBA", (64 * 6, 64))
    for i, (name, _) in enumerate(flow["NAMES"]):
        x = i * 220 + 10
        data = np.asarray(source.crop((x, 10, x + 192, 202))).copy()
        data[np.all(data == data[0, 0], axis=2)] = 0
        model = Image.fromarray(data)
        models.paste(model, (i * 192, 0))
        luma = cv2.cvtColor(data, cv2.COLOR_RGBA2GRAY)
        edge = cv2.bitwise_or(cv2.Canny(luma, 65, 140), cv2.Canny(data[:, :, 3], 60, 120))
        edge_image = Image.fromarray(edge)
        edges.paste(edge_image, (i * 192, 0))
        edge_image.resize((768, 768), Image.Resampling.NEAREST).save(tmp / "input" / (name + "_edge.png"))
        icon = Image.open(icons / (name + ".png"))
        assert icon.size == (64, 64) and icon.mode == "RGBA" and icon.getbbox()
        final.paste(icon, (64 * i, 0))
    for image, name in [(models, "references"), (edges, "edges"), (final, "icons")]:
        image.save(pkg / (name + ".png"), optimize=True)
    flow["build"](tmp, "sd_xl_base_1.0.safetensors", "controlnet-canny-sdxl.safetensors", 0.8, 4206)
    with ZipFile(pkg / "icon-workflow.zip", "w", ZIP_DEFLATED) as archive:
        for file in sorted(tmp.glob("*/*")):
            archive.write(file, file.relative_to(tmp))
        for file in scripts.glob("icon-workflow.*"):
            archive.write(file, file.name)
import base64
import io
import json
import os
import re
import shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP_DIR = os.path.join(ROOT, "standalone-tmp")
ART_DIR = os.path.join(ROOT, "public", "art")
OUT_DIR = os.path.join(ROOT, "standalone")
os.makedirs(OUT_DIR, exist_ok=True)

with open(os.path.join(TMP_DIR, "bundle.js"), "r", encoding="utf-8") as f:
    js = f.read()
with open(os.path.join(TMP_DIR, "bundle.css"), "r", encoding="utf-8") as f:
    css = f.read()
with open(os.path.join(ROOT, "public", "favicon.svg"), "rb") as f:
    favicon_b64 = base64.b64encode(f.read()).decode("ascii")

# Encode each unique active art asset ONCE as crisp WebP data URI
art_map = {}
raw_total = 0
for fname in sorted(os.path.relpath(os.path.join(folder, name), ART_DIR).replace(os.sep, "/")
                    for folder, _, names in os.walk(ART_DIR) for name in names):
    if fname.lower().endswith(".webp"):
        with open(os.path.join(ART_DIR, fname), "rb") as src:
            raw = src.read()
        raw_total += len(raw)
        art_map[fname] = "data:image/webp;base64," + base64.b64encode(raw).decode("ascii")
        continue
    fpath = os.path.join(ART_DIR, fname)
    if not os.path.isfile(fpath):
        continue
    if fname.lower().endswith(".png"):
        im = Image.open(fpath).convert("RGBA")
        q = 90
    else:
        im = Image.open(fpath).convert("RGB")
        q = 86
    buf = io.BytesIO()
    im.save(buf, format="WEBP", quality=q, method=6)
    raw = buf.getvalue()
    raw_total += len(raw)
    art_map[fname] = "data:image/webp;base64," + base64.b64encode(raw).decode("ascii")
    print(f"  {fname:26s} {os.path.getsize(fpath)/1024:6.1f} KB -> WebP {len(raw)/1024:6.1f} KB")

print(f"Total unique WebP binary payload: {raw_total/1024:.1f} KB")

# Replace `<var>+"art/<fname>"` OR `"./art/<fname>"` OR `"art/<fname>"` with `__ART__["<fname>"]`
# Scan just once. Bound the optional identifier so inline base64 content is skipped in linear time.
asset_ref = re.compile(
    r'''(?:(?<![\w$])[A-Za-z_$][\w$]*\s*\+\s*)?["']\.?/?art/([^"']+)["']'''
)
def embed_art(match):
    name = match.group(1)
    return f'__ART__[{json.dumps(name)}]' if name in art_map else match.group(0)


js, replaced_count = asset_ref.subn(embed_art, js)

leftover_js = re.findall(r'["\']\.?/?art/[^"\']+["\']', js)
leftover_css = re.findall(r'url\([^)]*art/[^)]*\)', css)
print(f"Replaced {replaced_count} references via deduplicated __ART__ map. Leftover JS: {leftover_js}, CSS: {leftover_css}")
if leftover_js or leftover_css:
    raise SystemExit(f"Unresolved art refs: {leftover_js} {leftover_css}")

art_decl = "const __ART__=" + json.dumps(art_map, separators=(",", ":")) + ";\n"
js_safe = (art_decl + js).replace("</script>", "<\\/script>")

html = f"""<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0C0C0C" />
    <meta
      name="description"
      content="计铭一 · 游戏设计师 × 系统策划作品集：从一个想法，到一个可玩的世界。"
    />
    <title>计铭一 · 游戏系统策划作品集</title>
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{favicon_b64}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700;800;900&family=Noto+Sans+SC:wght@300;400;500;700;900&display=swap"
      rel="stylesheet"
      media="print"
      onload="this.media='all'"
    />
    <style>{css}</style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module">{js_safe}</script>
  </body>
</html>
"""

out_path = os.path.join(OUT_DIR, "index.html")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(html)
shutil.rmtree(TMP_DIR, ignore_errors=True)
print(f"Built compact standalone single-file HTML: {out_path} ({os.path.getsize(out_path)/1024/1024:.2f} MB)")

"""One-off: download real Woo product images and store background-removed copies.

Images land in public/products/{woo-image-id}.png. lib/cutout-manifest.json maps
an image id to that file. The storefront falls back to the original URL when an
id is missing. Nothing here is a generated product photo.
"""

import json
import os
import urllib.request

from PIL import Image
from rembg import new_session, remove

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "products")
MANIFEST = os.path.join(ROOT, "lib", "cutout-manifest.json")
API = "https://storeadmin.agenticside.io/wp-json/wc/store/v1/products?per_page=100"
MAX_EDGE = 960


def fetch_products():
    with urllib.request.urlopen(API, timeout=60) as response:
        return json.load(response)


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "tech-accessories-cutout"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def useful(image):
    if image.mode != "RGBA":
        return False
    alpha = image.getchannel("A")
    hist = alpha.histogram()
    total = image.size[0] * image.size[1]
    if not total:
        return False
    transparent = sum(hist[:16]) / total
    opaque = sum(hist[240:]) / total
    return transparent >= 0.04 and opaque >= 0.02


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    session = new_session("u2net")
    manifest = {}
    seen = set()
    for product in fetch_products():
        for image in product.get("images") or []:
            image_id = str(image.get("id") or "")
            src = image.get("src")
            if not image_id or not src or image_id in seen:
                continue
            seen.add(image_id)
            dest = os.path.join(OUT_DIR, f"{image_id}.png")
            try:
                raw = download(src)
                cut = remove(raw, session=session)
                picture = Image.open(__import__("io").BytesIO(cut)).convert("RGBA")
                if not useful(picture):
                    print(f"skip {image_id} {product.get('name')} (background stayed)")
                    continue
                picture.thumbnail((MAX_EDGE, MAX_EDGE))
                picture.save(dest, "PNG", optimize=True)
                manifest[image_id] = f"/products/{image_id}.png"
                print(f"ok {image_id} {product.get('name')} {picture.size}")
            except Exception as error:
                print(f"fail {image_id} {product.get('name')}: {error}")
    with open(MANIFEST, "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, indent=2, sort_keys=True)
        handle.write("\n")
    print(f"wrote {len(manifest)} cutouts")


if __name__ == "__main__":
    main()

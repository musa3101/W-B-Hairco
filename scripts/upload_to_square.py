#!/usr/bin/env python3
"""
Sube el catálogo completo de Hair Co (21 categorías, 64 productos con precios en EUR,
descripciones y fotos principales) a Square Catalog API (Producción).
"""

import json
import mimetypes
import os
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "catalogo" / "data" / "products.json"
RESULT_PATH = ROOT / "catalogo" / "data" / "square_upload_result.json"

BASE_URL = "https://connect.squareup.com"
SQUARE_VERSION = "2024-12-18"
LOCATION_ID = "L7H4VBBQZSMF8"


def get_headers():
    token = os.environ.get("SQUARE_ACCESS_TOKEN", "").strip()
    if not token:
        raise RuntimeError("Falta la variable de entorno SQUARE_ACCESS_TOKEN")
    return {
        "Square-Version": SQUARE_VERSION,
        "Authorization": f"Bearer {token}",
    }


def slug_id(prefix: str, text: str) -> str:
    clean = "".join(c if c.isalnum() else "_" for c in text.lower())
    return f"#{prefix}_{clean[:40]}"


def upsert_categories(products: list[dict], headers: dict) -> dict[str, str]:
    cats = sorted({p["primary_category"] for p in products})
    objects = []
    temp_to_name = {}
    for idx, cat_name in enumerate(cats, start=1):
        temp_id = f"#cat_{idx:02d}"
        temp_to_name[temp_id] = cat_name
        objects.append(
            {
                "type": "CATEGORY",
                "id": temp_id,
                "category_data": {
                    "name": cat_name,
                },
            }
        )

    payload = {
        "idempotency_key": str(uuid.uuid5(uuid.NAMESPACE_DNS, "hairco-cats-v2")),
        "batches": [{"objects": objects}],
    }
    resp = requests.post(
        f"{BASE_URL}/v2/catalog/batch-upsert",
        headers={**headers, "Content-Type": "application/json"},
        json=payload,
        timeout=30,
    )
    if not resp.ok:
        print("Error Square categories:", resp.status_code, resp.text)
    resp.raise_for_status()
    data = resp.json()
    mapping = {}
    for m in data.get("id_mappings", []):
        cid = m["client_object_id"]
        sid = m["object_id"]
        if cid in temp_to_name:
            mapping[temp_to_name[cid]] = sid
    return mapping


def upsert_items(products: list[dict], cat_map: dict[str, str], headers: dict) -> dict[str, str]:
    objects = []
    temp_to_code = {}
    for p in products:
        code = p["code"]
        item_temp_id = f"#item_{code}"
        var_temp_id = f"#var_{code}"
        temp_to_code[item_temp_id] = code

        price_cents = int(round((p["price"] or 0) * 100))
        desc = (p["full_description"] or "").strip()
        if len(desc) > 4096:
            desc = desc[:4093] + "..."

        cat_id = cat_map.get(p["primary_category"])
        item_data = {
            "name": p["name"][:512],
            "description": desc,
            "product_type": "REGULAR",
            "variations": [
                {
                    "type": "ITEM_VARIATION",
                    "id": var_temp_id,
                    "present_at_location_ids": [LOCATION_ID],
                    "item_variation_data": {
                        "item_id": item_temp_id,
                        "name": "Estándar",
                        "pricing_type": "FIXED_PRICING",
                        "price_money": {
                            "amount": price_cents,
                            "currency": "EUR",
                        },
                        "sku": p["sku"] or f"HAIRCO-{code}",
                    },
                }
            ],
        }
        if cat_id:
            item_data["categories"] = [{"id": cat_id}]

        objects.append(
            {
                "type": "ITEM",
                "id": item_temp_id,
                "present_at_location_ids": [LOCATION_ID],
                "item_data": item_data,
            }
        )

    payload = {
        "idempotency_key": str(uuid.uuid5(uuid.NAMESPACE_DNS, "hairco-items-v1")),
        "batches": [{"objects": objects}],
    }
    resp = requests.post(
        f"{BASE_URL}/v2/catalog/batch-upsert",
        headers={**headers, "Content-Type": "application/json"},
        json=payload,
        timeout=60,
    )
    resp.raise_for_status()
    data = resp.json()
    item_map = {}
    for m in data.get("id_mappings", []):
        cid = m["client_object_id"]
        sid = m["object_id"]
        if cid in temp_to_code:
            item_map[temp_to_code[cid]] = sid
    return item_map


def upload_image(product: dict, square_item_id: str, headers: dict) -> tuple[str, bool, str]:
    rel = product.get("local_main_image")
    if not rel:
        return product["code"], False, "Sin imagen local"
    img_path = ROOT / rel
    if not img_path.exists():
        return product["code"], False, f"No existe {rel}"

    import io
    from PIL import Image as PILImage

    mime, _ = mimetypes.guess_type(str(img_path))
    if not mime:
        mime = "image/jpeg"

    file_name = img_path.name
    if mime not in {"image/jpeg", "image/png", "image/gif"}:
        with PILImage.open(img_path) as im:
            im = im.convert("RGBA")
            bg = PILImage.new("RGBA", im.size, (255, 255, 255, 255))
            bg.paste(im, mask=im.split()[3])
            buf = io.BytesIO()
            bg.convert("RGB").save(buf, format="JPEG", quality=92)
            file_bytes = buf.getvalue()
        mime = "image/jpeg"
        file_name = img_path.stem + ".jpg"
    else:
        file_bytes = img_path.read_bytes()

    request_json = json.dumps(
        {
            "idempotency_key": str(uuid.uuid5(uuid.NAMESPACE_DNS, f"hairco-img-{product['code']}-v2")),
            "object_id": square_item_id,
            "is_primary": True,
            "image": {
                "type": "IMAGE",
                "id": f"#img_{product['code']}",
                "image_data": {
                    "name": product["name"][:255],
                    "caption": product["primary_category"],
                },
            },
        }
    )

    import time
    for attempt in range(4):
        try:
            resp = requests.post(
                f"{BASE_URL}/v2/catalog/images",
                headers=headers,
                files={
                    "request": (None, request_json, "application/json"),
                    "file": (file_name, file_bytes, mime),
                },
                timeout=30,
            )
            if resp.status_code == 429:
                time.sleep(1.5 * (attempt + 1))
                continue
            if resp.status_code in (200, 201):
                img_id = resp.json().get("image", {}).get("id", "")
                return product["code"], True, img_id
            return product["code"], False, f"HTTP {resp.status_code}: {resp.text[:200]}"
        except Exception as e:
            return product["code"], False, str(e)
    return product["code"], False, "HTTP 429 tras reintentos"


def main():
    headers = get_headers()
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        products = json.load(f)

    print(f"1/3 Creando {len({p['primary_category'] for p in products})} categorías en Square...")
    cat_map = upsert_categories(products, headers)
    print(f"    Categorías creadas: {len(cat_map)}")

    print(f"2/3 Creando {len(products)} productos en Square...")
    item_map = upsert_items(products, cat_map, headers)
    print(f"    Productos creados: {len(item_map)}")

    print(f"3/3 Subiendo {len(products)} fotos principales en paralelo...")
    img_ok = 0
    img_errors = []
    img_map = {}
    with ThreadPoolExecutor(max_workers=1) as pool:
        futures = [
            pool.submit(upload_image, p, item_map[p["code"]], headers)
            for p in products
            if p["code"] in item_map
        ]
        for fut in as_completed(futures):
            code, ok, info = fut.result()
            if ok:
                img_ok += 1
                img_map[code] = info
            else:
                img_errors.append((code, info))

    result = {
        "location_id": LOCATION_ID,
        "categories_created": len(cat_map),
        "items_created": len(item_map),
        "images_uploaded": img_ok,
        "image_errors": img_errors,
        "category_ids": cat_map,
        "item_ids": item_map,
    }
    RESULT_PATH.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Fotos subidas: {img_ok}/{len(products)}")
    if img_errors:
        print("Errores en fotos:", img_errors[:5])


if __name__ == "__main__":
    main()

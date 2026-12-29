#!/usr/bin/env python3
"""
Extrae, normaliza y descarga las fotos originales de los 64 productos de hairco.net
a partir de catalogo/data/products_raw.json.
"""

import csv
import html
import json
import os
import re
import unicodedata
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "catalogo" / "data" / "products_raw.json"
CLEAN_JSON_PATH = ROOT / "catalogo" / "data" / "products.json"
CSV_PATH = ROOT / "catalogo" / "data" / "products.csv"
PHOTOS_DIR = ROOT / "catalogo" / "fotos"


def slugify(text: str) -> str:
    text = html.unescape(text or "")
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^\w\s-]", "", text).strip().lower()
    text = re.sub(r"[-\s]+", "-", text)
    return text or "sin-nombre"


def html_to_clean_text(raw_html: str) -> str:
    if not raw_html:
        return ""
    soup = BeautifulSoup(raw_html, "html.parser")
    # Convertir listas en viñetas legibles
    for li in soup.find_all("li"):
        li_text = li.get_text(" ", strip=True)
        if li_text:
            li.replace_with(f"\n• {li_text}")
    for br in soup.find_all("br"):
        br.replace_with("\n")
    for p in soup.find_all(["p", "h1", "h2", "h3", "h4", "h5", "h6", "div"]):
        p.insert_after("\n")
    text = soup.get_text()
    text = html.unescape(text)
    # Limpiar espacios múltiples y saltos excesivos
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in text.splitlines()]
    cleaned_lines = []
    prev_empty = False
    for line in lines:
        if not line:
            if not prev_empty and cleaned_lines:
                cleaned_lines.append("")
            prev_empty = True
        else:
            cleaned_lines.append(line)
            prev_empty = False
    return "\n".join(cleaned_lines).strip()


def format_price(prices: dict, key: str = "price") -> float | None:
    val = prices.get(key)
    if val is None or val == "":
        return None
    minor = int(prices.get("currency_minor_unit", 2))
    try:
        return round(int(val) / (10**minor), minor)
    except (ValueError, TypeError):
        return None


def get_ext(url: str) -> str:
    path = urlparse(url).path
    ext = Path(path).suffix.lower()
    if ext in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}:
        return ext
    return ".jpg"


def download_file(url: str, dest: Path) -> tuple[bool, str]:
    try:
        resp = requests.get(
            url,
            timeout=25,
            headers={"User-Agent": "Mozilla/5.0 (compatible; HairCoCatalogBot/1.0)"},
        )
        resp.raise_for_status()
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(resp.content)
        return True, str(dest.relative_to(ROOT))
    except Exception as e:
        return False, f"ERROR {url}: {e}"


def main():
    with open(RAW_PATH, "r", encoding="utf-8") as f:
        raw_products = json.load(f)

    # Preparar lista normalizada
    products = []
    for p in raw_products:
        name = html.unescape(p.get("name", "")).strip()
        cats = [html.unescape(c.get("name", "")).strip() for c in p.get("categories", [])]
        primary_cat = cats[0] if cats else "Sin categoría"
        prices = p.get("prices", {})
        price = format_price(prices, "price")
        regular_price = format_price(prices, "regular_price")
        sale_price = format_price(prices, "sale_price")
        short_desc = html_to_clean_text(p.get("short_description", ""))
        long_desc = html_to_clean_text(p.get("description", ""))
        # Descripción completa combinada si ambas existen y son distintas
        if short_desc and long_desc and short_desc != long_desc:
            full_desc = f"{short_desc}\n\n{long_desc}"
        else:
            full_desc = long_desc or short_desc

        images = [img.get("src") for img in p.get("images", []) if img.get("src")]
        stock_text = html.unescape(
            (p.get("stock_availability") or {}).get("text", "")
        ).strip()
        if not stock_text:
            stock_text = "En stock" if p.get("is_in_stock") else "Agotado"

        products.append(
            {
                "id": p.get("id"),
                "name": name,
                "slug": p.get("slug") or slugify(name),
                "sku": (p.get("sku") or "").strip(),
                "primary_category": primary_cat,
                "categories": cats,
                "price": price,
                "regular_price": regular_price,
                "sale_price": sale_price if p.get("on_sale") else None,
                "on_sale": bool(p.get("on_sale")),
                "currency": prices.get("currency_symbol", "€"),
                "in_stock": bool(p.get("is_in_stock")),
                "stock_status": stock_text,
                "short_description": short_desc,
                "description": long_desc,
                "full_description": full_desc,
                "permalink": p.get("permalink", ""),
                "image_urls": images,
                "main_image_url": images[0] if images else "",
                "local_main_image": "",
                "local_extra_images": [],
                "local_txt_file": "",
            }
        )

    # Ordenar por categoría principal y luego por nombre
    products.sort(key=lambda x: (slugify(x["primary_category"]), slugify(x["name"])))

    # Asignar numeración 01..64 y preparar descargas
    download_tasks = []
    for idx, prod in enumerate(products, start=1):
        prod["number"] = idx
        prod["code"] = f"{idx:02d}"
        cat_folder = slugify(prod["primary_category"])
        base_name = f"{idx:02d}_{slugify(prod['name'])[:60]}"
        cat_dir = PHOTOS_DIR / cat_folder

        for img_idx, url in enumerate(prod["image_urls"], start=1):
            ext = get_ext(url)
            if img_idx == 1:
                dest = cat_dir / f"{base_name}{ext}"
                prod["local_main_image"] = str(dest.relative_to(ROOT))
            else:
                dest = cat_dir / "galeria" / f"{base_name}_foto{img_idx}{ext}"
                prod["local_extra_images"].append(str(dest.relative_to(ROOT)))
            download_tasks.append((url, dest))

        # Escribir ficha .txt junto a la foto principal
        txt_path = cat_dir / f"{base_name}.txt"
        cat_dir.mkdir(parents=True, exist_ok=True)
        price_str = f"{prod['price']:.2f} {prod['currency']}" if prod["price"] is not None else "Sin precio"
        txt_content = (
            f"Nº: {prod['code']}\n"
            f"Producto: {prod['name']}\n"
            f"Categoría: {', '.join(prod['categories'])}\n"
            f"Precio: {price_str}\n"
            f"Stock: {prod['stock_status']}\n"
            f"SKU: {prod['sku'] or 'N/A'}\n"
            f"URL: {prod['permalink']}\n"
            f"Foto principal: {prod['main_image_url']}\n"
            f"Total fotos: {len(prod['image_urls'])}\n"
            f"\n--- DESCRIPCIÓN CORTA ---\n{prod['short_description'] or '(Sin descripción corta)'}\n"
            f"\n--- DESCRIPCIÓN COMPLETA ---\n{prod['description'] or '(Sin descripción larga)'}\n"
        )
        txt_path.write_text(txt_content, encoding="utf-8")
        prod["local_txt_file"] = str(txt_path.relative_to(ROOT))

    # Descargar todas las imágenes en paralelo
    ok_count = 0
    errors = []
    with ThreadPoolExecutor(max_workers=12) as pool:
        futures = [pool.submit(download_file, url, dest) for url, dest in download_tasks]
        for fut in as_completed(futures):
            ok, msg = fut.result()
            if ok:
                ok_count += 1
            else:
                errors.append(msg)

    # Guardar JSON limpio
    with open(CLEAN_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(products, f, ensure_ascii=False, indent=2)

    # Guardar CSV
    fieldnames = [
        "code",
        "primary_category",
        "categories",
        "name",
        "price",
        "regular_price",
        "on_sale",
        "stock_status",
        "sku",
        "short_description",
        "description",
        "permalink",
        "main_image_url",
        "local_main_image",
        "total_images",
    ]
    with open(CSV_PATH, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for prod in products:
            writer.writerow(
                {
                    "code": prod["code"],
                    "primary_category": prod["primary_category"],
                    "categories": " | ".join(prod["categories"]),
                    "name": prod["name"],
                    "price": prod["price"],
                    "regular_price": prod["regular_price"],
                    "on_sale": "Sí" if prod["on_sale"] else "No",
                    "stock_status": prod["stock_status"],
                    "sku": prod["sku"],
                    "short_description": prod["short_description"],
                    "description": prod["description"],
                    "permalink": prod["permalink"],
                    "main_image_url": prod["main_image_url"],
                    "local_main_image": prod["local_main_image"],
                    "total_images": len(prod["image_urls"]),
                }
            )

    print(f"Productos procesados: {len(products)}")
    print(f"Imágenes descargadas: {ok_count}/{len(download_tasks)}")
    if errors:
        print("Errores de descarga:")
        for e in errors[:10]:
            print(" ", e)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Prepara los datos enriquecidos y las imágenes de los 64 productos de Hair Co
para la demo Astro + React + Tailwind CSS v4 (remix Zenaro × Milagros Beauty).
"""

import json
import re
import shutil
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_PRODUCTS = ROOT / "catalogo" / "data" / "products.json"
OUT_PRODUCTS = ROOT / "src" / "data" / "products.json"
OUT_TAXONOMY = ROOT / "src" / "data" / "taxonomy.json"
PUBLIC_PRODUCTS = ROOT / "public" / "images" / "products"


def norm(text: str) -> str:
    text = unicodedata.normalize("NFKD", text or "").encode("ascii", "ignore").decode("ascii")
    return re.sub(r"\s+", " ", text).strip().lower()


def fix_category(p: dict) -> str:
    code = p.get("code", "")
    fixes = {
        "50": "Duo capilar",
        "51": "Shampoo",
        "52": "Shampoo",
        "53": "Shampoo",
    }
    if code in fixes:
        return fixes[code]
    cat = (p.get("primary_category") or "").strip()
    if not cat or cat.lower() == "sin categoría":
        return "Tratamiento"
    # Normalizar mayúsculas limpias
    cat_map = {
        "crema reductora": "Crema reductora",
        "kit alisado": "Kit alisado",
        "kit anticaida de romero": "Kit anticaída de romero",
        "kit cabellos grasos": "Kit cabellos grasos",
        "mantequilla corporal": "Mantequilla corporal",
        "tratamiento": "Tratamiento",
        "miel capilar-serun": "Miel capilar / Sérum",
        "tonico anticaida": "Tónico anticaída",
        "hidratacion capilar": "Hidratación capilar",
        "duo capilar": "Dúo capilar",
    }
    return cat_map.get(cat.lower(), cat)


def infer_brand(p: dict) -> str:
    hay = norm(p.get("name", ""))
    desc = norm(p.get("full_description", ""))

    # Primero por nombre (mayor precisión)
    rules = [
        ("Anyeluz", ["anyeluz"]),
        ("Milagros", ["milagros"]),
        ("Click Hair", ["click hair", "clickhair"]),
        ("Origen Botánico", ["origen botanico", "plex"]),
        ("Ritual Botánico", ["ritual botanico"]),
        ("Kaba", ["kaba"]),
        ("Lluvia de Estrellas", ["lluvia de estrellas"]),
        ("Candela", ["candela"]),
    ]
    for brand, tokens in rules:
        if any(t in hay for t in tokens):
            return brand
    for brand, tokens in rules:
        if any(t in desc for t in tokens):
            return brand
    return "Otras marcas"


def infer_needs(p: dict, cat: str) -> list[str]:
    hay = norm(f"{p.get('name', '')} {cat} {p.get('short_description', '')}")
    full = norm(p.get("full_description", ""))
    needs = []

    if any(k in hay for k in ["cebolla", "romero", "crecimiento", "anticaida", "caida", "tonico", "aji", "biotina", "foliculo"]):
        needs.append("crecimiento")
    if any(k in hay for k in ["reparaci", "biorepolariz", "jalea", "mascarilla", "bomba", "plex", "ceramida", "keratina", "emergencia", "restaur", "dano"]):
        needs.append("reparacion")
    if any(k in hay for k in ["graso", "grasa", "sebo", "caspa", "detox", "romero", "purific"]):
        needs.append("control-grasa")
    if any(k in hay for k in ["alisado", "liso", "antifrizz", "frizz", "keratina", "botox", "control volumen"]):
        needs.append("alisado-antifrizz")
    if any(k in hay for k in ["miel", "argan", "aguacate", "hidratac", "nutric", "brillo", "serum", "suavidad", "seda", "acondicionador"]):
        needs.append("nutricion-brillo")
    if any(k in hay for k in ["perfume", "termoprotector", "calor", "desenredante", "aroma", "fragancia", "seduccion"]):
        needs.append("perfumes-proteccion")
    if any(k in hay for k in ["corporal", "cuerpo", "mantequilla", "reductora", "bronceador", "solar", "estrias", "celulitis"]):
        needs.append("corporal")

    # Fallback usando descripción completa si quedó vacío
    if not needs:
        if any(k in full for k in ["crecimiento", "caida", "romero", "cebolla"]):
            needs.append("crecimiento")
        if any(k in full for k in ["repar", "restaur", "maltratad"]):
            needs.append("reparacion")
        if any(k in full for k in ["brillo", "hidrat", "nutri"]):
            needs.append("nutricion-brillo")
    if not needs:
        needs.append("nutricion-brillo")

    return list(dict.fromkeys(needs))


def infer_scalp_types(p: dict, needs: list[str]) -> list[str]:
    hay = norm(f"{p.get('name', '')} {p.get('full_description', '')}")
    scalp = []
    if "control-grasa" in needs or any(k in hay for k in ["graso", "grasa", "sebo", "romero", "detox"]):
        scalp.append("graso")
    if any(k in hay for k in ["seco", "resec", "hidrat", "nutric", "miel", "argan", "aguacate", "jalea"]):
        scalp.append("seco")
    if any(k in hay for k in ["mixto", "todo tipo", "normal"]) or not scalp:
        scalp.append("mixto")
    # Permitir recomendación amplia si aplica a todo tipo
    if "todo tipo" in hay:
        scalp = ["graso", "mixto", "seco"]
    return list(dict.fromkeys(scalp))


def copy_image(rel_from_root: str) -> str:
    if not rel_from_root:
        return ""
    src = ROOT / rel_from_root
    if not src.exists():
        return ""
    # Relativo a catalogo/fotos/
    marker = "catalogo/fotos/"
    if marker in rel_from_root:
        sub = rel_from_root.split(marker, 1)[1]
    else:
        sub = src.name
    dst = PUBLIC_PRODUCTS / sub
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists() or dst.stat().st_size != src.stat().st_size:
        shutil.copy2(src, dst)
    return f"/images/products/{sub}"


def clean_display_name(name: str) -> str:
    # Mantener nombres claros sin alterar identidad; si está TODO EN MAYÚSCULAS lo suavizamos
    name = (name or "").strip()
    letters = [c for c in name if c.isalpha()]
    if letters and sum(1 for c in letters if c.isupper()) / len(letters) > 0.85:
        # Capitalización inteligente preservando conectores en minúscula
        parts = name.split(" ")
        small = {"de", "del", "con", "y", "la", "el", "en", "para", "sin", "a"}
        out = []
        for idx, word in enumerate(parts):
            if word in {"|", "-", "–", "+"}:
                out.append(word)
            elif idx > 0 and word.lower() in small and (parts[idx - 1] not in {"|", "-", "–"}):
                out.append(word.lower())
            else:
                out.append(word.capitalize())
        return " ".join(out)
    return name


def main():
    with open(SRC_PRODUCTS, "r", encoding="utf-8") as f:
        raw = json.load(f)

    # Best sellers seleccionados con productos reales destacados de hairco.net + iconos del sector
    bestseller_keywords = [
        "tratamiento jalea real",
        "combo ritual de seduccion",
        "champu con cebolla y argan",
        "tonico capilar kaba crecimiento",
        "duo biorepolarizacion intensiva",
        "kit crecimiento acelerado cebolla",
        "kit crecimiento control grasa",
        "kit shampoo romero y tratamiento plex",
    ]

    enriched = []
    bestseller_picked = set()

    for p in raw:
        cat = fix_category(p)
        brand = infer_brand(p)
        needs = infer_needs(p, cat)
        scalp = infer_scalp_types(p, needs)
        display_name = clean_display_name(p.get("name", ""))
        name_norm = norm(display_name)
        is_kit = any(k in norm(f"{display_name} {cat}") for k in ["kit", "duo", "combo"])

        # Copy images
        main_img = copy_image(p.get("local_main_image", ""))
        extras = [copy_image(x) for x in p.get("local_extra_images", [])]
        gallery = [img for img in [main_img, *extras] if img]

        is_best = False
        for kw in bestseller_keywords:
            if kw in name_norm and kw not in bestseller_picked:
                is_best = True
                bestseller_picked.add(kw)
                break

        short_desc = (p.get("short_description") or "").strip()
        full_desc = (p.get("full_description") or p.get("description") or short_desc).strip()
        if not short_desc and full_desc:
            short_desc = full_desc.split("\n")[0][:180]

        enriched.append(
            {
                "id": p.get("id"),
                "code": p.get("code"),
                "name": display_name,
                "originalName": p.get("name", ""),
                "slug": p.get("slug", ""),
                "sku": p.get("sku") or f"HAIRCO-{p.get('code')}",
                "brand": brand,
                "category": cat,
                "price": float(p["price"]) if p.get("price") is not None else 0.0,
                "regularPrice": float(p["regular_price"]) if p.get("regular_price") is not None else None,
                "onSale": bool(p.get("on_sale")),
                "inStock": bool(p.get("in_stock", True)),
                "stockStatus": p.get("stock_status") or "En stock",
                "shortDescription": short_desc,
                "fullDescription": full_desc,
                "mainImage": main_img,
                "images": gallery,
                "needs": needs,
                "scalpTypes": scalp,
                "isKit": is_kit,
                "isBestSeller": is_best,
                "permalink": p.get("permalink", ""),
            }
        )

    # Si faltó algún bestseller para llegar a 8, completar con kits/tratamientos destacados
    current_best = sum(1 for x in enriched if x["isBestSeller"])
    if current_best < 8:
        for x in enriched:
            if not x["isBestSeller"] and (x["isKit"] or "mascarilla" in norm(x["category"])):
                x["isBestSeller"] = True
                current_best += 1
                if current_best >= 8:
                    break

    # Taxonomía para filtros y UI
    brand_counts = Counter(x["brand"] for x in enriched)
    cat_counts = Counter(x["category"] for x in enriched)

    needs_meta = [
        {
            "id": "crecimiento",
            "label": "Crecimiento y Caída",
            "shortLabel": "Crecimiento",
            "description": "Cebolla, romero, ají y tónicos que estimulan el folículo desde la raíz.",
            "accent": "#264635",
        },
        {
            "id": "reparacion",
            "label": "Reparación Profunda",
            "shortLabel": "Reparación",
            "description": "Jalea real, biorepolarizadores, plex y keratina para fibra maltratada.",
            "accent": "#8C4552",
        },
        {
            "id": "control-grasa",
            "label": "Control Grasa",
            "shortLabel": "Control grasa",
            "description": "Limpieza botánica purificante para raíces grasas y sensación de frescura.",
            "accent": "#345946",
        },
        {
            "id": "alisado-antifrizz",
            "label": "Alisado y Antifrizz",
            "shortLabel": "Alisado & Antifrizz",
            "description": "Kits de alisado progresivo y fórmulas antiencrespamiento de larga duración.",
            "accent": "#5A4638",
        },
        {
            "id": "nutricion-brillo",
            "label": "Brillo y Nutrición",
            "shortLabel": "Brillo & Nutrición",
            "description": "Miel, argán y aguacate para suavidad espejo y puntas selladas.",
            "accent": "#8A6230",
        },
        {
            "id": "perfumes-proteccion",
            "label": "Perfumes y Protección",
            "shortLabel": "Perfumes & Calor",
            "description": "Brumas capilares de larga fijación, desenredantes y escudos térmicos.",
            "accent": "#6E4350",
        },
        {
            "id": "corporal",
            "label": "Cuidado Corporal",
            "shortLabel": "Corporal",
            "description": "Mantequillas, cremas reductoras y bronceadores para una piel luminosa.",
            "accent": "#7A5844",
        },
    ]
    for nm in needs_meta:
        nm["count"] = sum(1 for x in enriched if nm["id"] in x["needs"])

    brand_descriptions = {
        "Anyeluz": "Fórmulas de cebolla, romero y aguacate enfocadas en crecimiento y fuerza.",
        "Milagros": "Iconos de reparación intensiva, biorepolarización y control de grasa.",
        "Click Hair": "Nutrición de miel, brillo espejo y fragancias capilares seductoras.",
        "Origen Botánico": "Línea plex y romero para revitalizar cabellos grasos y sensibilizados.",
        "Ritual Botánico": "Tratamientos bomba y keratina de resultado profesional en casa.",
        "Kaba": "Crecimiento intensivo y ceramidas con actitud beauty colombiana.",
        "Lluvia de Estrellas": "Kits de miel rosada para suavidad y aroma envolvente.",
        "Candela": "Fórmulas corporales reductoras y cuidado de la piel.",
        "Otras marcas": "Selección curada de esenciales capilares y corporales.",
    }

    brands_order = [
        "Anyeluz",
        "Click Hair",
        "Origen Botánico",
        "Milagros",
        "Ritual Botánico",
        "Kaba",
        "Lluvia de Estrellas",
        "Candela",
        "Otras marcas",
    ]
    brands_meta = [
        {
            "name": b,
            "count": brand_counts[b],
            "description": brand_descriptions.get(b, "Cuidado capilar colombiano original."),
        }
        for b in brands_order
        if brand_counts[b] > 0
    ]

    categories_meta = [
        {"name": name, "count": count}
        for name, count in sorted(cat_counts.items(), key=lambda x: x[0].lower())
    ]

    OUT_PRODUCTS.parent.mkdir(parents=True, exist_ok=True)
    OUT_PRODUCTS.write_text(json.dumps(enriched, ensure_ascii=False, indent=2), encoding="utf-8")
    OUT_TAXONOMY.write_text(
        json.dumps(
            {
                "totalProducts": len(enriched),
                "totalKits": sum(1 for x in enriched if x["isKit"]),
                "brands": brands_meta,
                "needs": needs_meta,
                "categories": categories_meta,
                "minPrice": min(x["price"] for x in enriched if x["price"] > 0),
                "maxPrice": max(x["price"] for x in enriched),
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"Productos exportados: {len(enriched)}")
    print(f"Kits/Dúos/Combos: {sum(1 for x in enriched if x['isKit'])}")
    print(f"Best sellers: {sum(1 for x in enriched if x['isBestSeller'])}")
    print(f"Con imagen principal: {sum(1 for x in enriched if x['mainImage'])}")
    print("Marcas:", dict(brand_counts.most_common()))


if __name__ == "__main__":
    main()

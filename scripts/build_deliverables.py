#!/usr/bin/env python3
"""
Genera los entregables finales para HairCo:
1. catalogo/HairCo_Catalogo_Productos.xlsx (Excel con miniaturas incrustadas + resumen por categoría)
2. catalogo/HairCo_Fichas_Productos.md (Documento Markdown con los 64 productos numerados por categoría)
3. catalogo/HairCo_Catalogo_Visual.html (Visor interactivo HTML con buscador y filtro por categoría)
"""

import html
import io
import json
from collections import defaultdict
from pathlib import Path

from openpyxl import Workbook
from openpyxl.drawing.image import Image as XLImage
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from PIL import Image as PILImage

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "catalogo" / "data" / "products.json"
EXCEL_PATH = ROOT / "catalogo" / "HairCo_Catalogo_Productos.xlsx"
MD_PATH = ROOT / "catalogo" / "HairCo_Fichas_Productos.md"
HTML_PATH = ROOT / "catalogo" / "HairCo_Catalogo_Visual.html"
THUMBS_DIR = ROOT / "catalogo" / "data" / "_thumbs_tmp"


def make_thumbnail(src_path: Path, out_path: Path, size=(84, 84)) -> Path | None:
    if not src_path.exists():
        return None
    try:
        with PILImage.open(src_path) as im:
            im = im.convert("RGBA")
            # Fondo blanco para transparencias
            bg = PILImage.new("RGBA", im.size, (255, 255, 255, 255))
            bg.paste(im, mask=im.split()[3])
            im_rgb = bg.convert("RGB")
            im_rgb.thumbnail(size, PILImage.Resampling.LANCZOS)
            # Centrar en lienzo cuadrado blanco para alineación limpia
            canvas = PILImage.new("RGB", size, (255, 255, 255))
            x = (size[0] - im_rgb.width) // 2
            y = (size[1] - im_rgb.height) // 2
            canvas.paste(im_rgb, (x, y))
            out_path.parent.mkdir(parents=True, exist_ok=True)
            canvas.save(out_path, format="PNG", optimize=True)
            return out_path
    except Exception:
        return None


def build_excel(products: list[dict]):
    wb = Workbook()
    ws = wb.active
    ws.title = "Catálogo HairCo (64)"

    # Estilos
    header_fill = PatternFill("solid", fgColor="1C1917")
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    zebra_fill = PatternFill("solid", fgColor="F8F7F4")
    white_fill = PatternFill("solid", fgColor="FFFFFF")
    cat_font = Font(name="Calibri", size=10, bold=True, color="44403C")
    name_font = Font(name="Calibri", size=11, bold=True, color="111827")
    price_font = Font(name="Calibri", size=11, bold=True, color="166534")
    regular_font = Font(name="Calibri", size=10, color="1F2937")
    link_font = Font(name="Calibri", size=10, color="1D4ED8", underline="single")
    thin_side = Side(style="thin", color="E5E7EB")
    border = Border(left=thin_side, right=thin_side, top=thin_side, bottom=thin_side)

    headers = [
        "Nº",
        "Foto",
        "Categoría",
        "Producto",
        "Precio (€)",
        "Precio Regular (€)",
        "Oferta",
        "Stock",
        "Fotos",
        "Descripción Corta",
        "Descripción Completa",
        "URL Producto",
        "Ruta Foto Original",
    ]
    col_widths = [6, 14, 24, 34, 13, 16, 9, 13, 8, 42, 62, 36, 40]

    ws.row_dimensions[1].height = 30
    for col_idx, (title, width) in enumerate(zip(headers, col_widths), start=1):
        cell = ws.cell(row=1, column=col_idx, value=title)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border
        ws.column_dimensions[get_column_letter(col_idx)].width = width

    ws.freeze_panes = "E2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{len(products) + 1}"

    THUMBS_DIR.mkdir(parents=True, exist_ok=True)

    for row_idx, p in enumerate(products, start=2):
        ws.row_dimensions[row_idx].height = 72
        row_fill = zebra_fill if row_idx % 2 == 0 else white_fill

        values = [
            p["code"],
            "",
            p["primary_category"],
            p["name"],
            p["price"],
            p["regular_price"],
            "Sí" if p["on_sale"] else "No",
            p["stock_status"],
            len(p["image_urls"]),
            p["short_description"],
            p["description"] or p["short_description"],
            p["permalink"],
            p["local_main_image"],
        ]

        for col_idx, val in enumerate(values, start=1):
            c = ws.cell(row=row_idx, column=col_idx, value=val)
            c.fill = row_fill
            c.border = border
            if col_idx == 1:
                c.font = cat_font
                c.alignment = Alignment(horizontal="center", vertical="center")
            elif col_idx == 3:
                c.font = cat_font
                c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
            elif col_idx == 4:
                c.font = name_font
                c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
            elif col_idx in (5, 6):
                c.font = price_font if col_idx == 5 else regular_font
                c.number_format = '#,##0.00 "€"'
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif col_idx in (7, 8, 9):
                c.font = regular_font
                c.alignment = Alignment(horizontal="center", vertical="center")
            elif col_idx in (10, 11):
                c.font = regular_font
                c.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
            elif col_idx == 12:
                c.font = link_font
                if val:
                    c.hyperlink = val
                c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
            else:
                c.font = regular_font
                c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

        # Miniatura incrustada en columna B
        if p["local_main_image"]:
            src_img = ROOT / p["local_main_image"]
            thumb_path = THUMBS_DIR / f"thumb_{p['code']}.png"
            created = make_thumbnail(src_img, thumb_path, size=(84, 84))
            if created:
                xl_img = XLImage(str(created))
                xl_img.width = 84
                xl_img.height = 84
                ws.add_image(xl_img, f"B{row_idx}")

    # Hoja 2: Resumen por categoría
    ws2 = wb.create_sheet("Resumen por Categoría")
    cat_groups = defaultdict(list)
    for p in products:
        cat_groups[p["primary_category"]].append(p)

    sum_headers = ["Categoría", "Nº Productos", "Precio Mínimo (€)", "Precio Medio (€)", "Precio Máximo (€)"]
    sum_widths = [32, 16, 20, 20, 20]
    ws2.row_dimensions[1].height = 28
    for idx, (h, w) in enumerate(zip(sum_headers, sum_widths), start=1):
        c = ws2.cell(row=1, column=idx, value=h)
        c.fill = header_fill
        c.font = header_font
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border = border
        ws2.column_dimensions[get_column_letter(idx)].width = w

    r = 2
    for cat_name in sorted(cat_groups.keys(), key=lambda s: s.lower()):
        items = cat_groups[cat_name]
        prices = [x["price"] for x in items if x["price"] is not None]
        min_p = min(prices) if prices else None
        avg_p = round(sum(prices) / len(prices), 2) if prices else None
        max_p = max(prices) if prices else None
        row_vals = [cat_name, len(items), min_p, avg_p, max_p]
        ws2.row_dimensions[r].height = 22
        for idx, val in enumerate(row_vals, start=1):
            c = ws2.cell(row=r, column=idx, value=val)
            c.border = border
            c.fill = zebra_fill if r % 2 == 0 else white_fill
            if idx == 1:
                c.font = cat_font
                c.alignment = Alignment(horizontal="left", vertical="center")
            elif idx == 2:
                c.font = name_font
                c.alignment = Alignment(horizontal="center", vertical="center")
            else:
                c.font = regular_font
                c.number_format = '#,##0.00 "€"'
                c.alignment = Alignment(horizontal="right", vertical="center")
        r += 1

    # Fila total
    all_prices = [x["price"] for x in products if x["price"] is not None]
    tot_vals = [
        "TOTAL CATÁLOGO",
        len(products),
        min(all_prices) if all_prices else None,
        round(sum(all_prices) / len(all_prices), 2) if all_prices else None,
        max(all_prices) if all_prices else None,
    ]
    ws2.row_dimensions[r].height = 26
    tot_fill = PatternFill("solid", fgColor="E7E5E4")
    for idx, val in enumerate(tot_vals, start=1):
        c = ws2.cell(row=r, column=idx, value=val)
        c.fill = tot_fill
        c.font = Font(name="Calibri", size=11, bold=True, color="111827")
        c.border = border
        if idx == 1:
            c.alignment = Alignment(horizontal="left", vertical="center")
        elif idx == 2:
            c.alignment = Alignment(horizontal="center", vertical="center")
        else:
            c.number_format = '#,##0.00 "€"'
            c.alignment = Alignment(horizontal="right", vertical="center")

    wb.save(EXCEL_PATH)
    # Limpiar miniaturas temporales
    for f in THUMBS_DIR.glob("*.png"):
        f.unlink()
    if THUMBS_DIR.exists():
        THUMBS_DIR.rmdir()


def build_markdown(products: list[dict]):
    by_cat = defaultdict(list)
    for p in products:
        by_cat[p["primary_category"]].append(p)

    lines = [
        "# Catálogo Completo de Productos — Hair Co (`hairco.net`)",
        "",
        f"- **Total de productos:** {len(products)}",
        f"- **Total de categorías principales:** {len(by_cat)}",
        f"- **Total de fotografías originales descargadas:** {sum(len(p['image_urls']) for p in products)}",
        "",
        "---",
        "",
    ]

    for cat_name, items in by_cat.items():
        lines.append(f"## {cat_name} ({len(items)})")
        lines.append("")
        for p in items:
            price_str = f"{p['price']:.2f} {p['currency']}" if p["price"] is not None else "Sin precio"
            rel_from_md = p["local_main_image"].replace("catalogo/", "", 1) if p["local_main_image"] else ""
            lines.append(f"### {p['code']}. {p['name']}")
            lines.append("")
            if rel_from_md:
                lines.append(f"![{p['name']}]({rel_from_md})")
                lines.append("")
            lines.append(f"- **Precio:** {price_str}" + (" *(En oferta)*" if p["on_sale"] else ""))
            lines.append(f"- **Categorías:** {', '.join(p['categories'])}")
            lines.append(f"- **Stock:** {p['stock_status']}")
            lines.append(f"- **Fotos originales:** {len(p['image_urls'])} (`{p['local_main_image']}`)")
            lines.append(f"- **URL original:** {p['permalink']}")
            lines.append("")
            if p["short_description"]:
                lines.append("**Descripción corta:**")
                lines.append("")
                lines.append(p["short_description"])
                lines.append("")
            if p["description"] and p["description"] != p["short_description"]:
                lines.append("**Descripción completa:**")
                lines.append("")
                lines.append(p["description"])
                lines.append("")
            lines.append("---")
            lines.append("")

    MD_PATH.write_text("\n".join(lines), encoding="utf-8")


def build_html(products: list[dict]):
    categories = sorted({p["primary_category"] for p in products}, key=lambda s: s.lower())
    cards_html = []
    for p in products:
        rel_img = p["local_main_image"].replace("catalogo/", "", 1) if p["local_main_image"] else ""
        price_str = f"{p['price']:.2f} {p['currency']}" if p["price"] is not None else "Consultar"
        desc_html = html.escape(p["full_description"] or "Sin descripción").replace("\n", "<br>")
        cat_esc = html.escape(p["primary_category"])
        name_esc = html.escape(p["name"])
        search_blob = html.escape(f"{p['code']} {p['name']} {p['primary_category']} {p['full_description']}".lower())
        cards_html.append(
            f"""
            <article class="card" data-category="{cat_esc}" data-search="{search_blob}">
              <div class="card-media">
                <span class="badge-num">#{p['code']}</span>
                <span class="badge-cat">{cat_esc}</span>
                <img src="{html.escape(rel_img)}" alt="{name_esc}" loading="lazy" />
              </div>
              <div class="card-body">
                <div class="card-head">
                  <h2>{name_esc}</h2>
                  <div class="price">{price_str}</div>
                </div>
                <div class="meta">
                  <span>Stock: {html.escape(p['stock_status'])}</span>
                  <span>·</span>
                  <span>{len(p['image_urls'])} foto(s)</span>
                  <span>·</span>
                  <a href="{html.escape(p['permalink'])}" target="_blank" rel="noopener">Ver en web ↗</a>
                </div>
                <div class="desc">{desc_html}</div>
              </div>
            </article>
            """
        )

    cat_options = "\n".join(
        f'<option value="{html.escape(c)}">{html.escape(c)}</option>' for c in categories
    )

    page = f"""<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Catálogo Hair Co — 64 Productos</title>
  <style>
    :root {{
      --bg: #f6f4f0;
      --surface: #ffffff;
      --ink: #1c1917;
      --muted: #57534e;
      --border: #e7e5e4;
      --accent: #166534;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.5;
    }}
    header {{
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      padding: 16px 24px;
    }}
    .bar {{
      max-width: 1320px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      justify-content: space-between;
    }}
    h1 {{ margin: 0; font-size: 1.25rem; letter-spacing: -0.02em; }}
    .controls {{ display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }}
    input, select {{
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 0.95rem;
      background: #fff;
      color: var(--ink);
    }}
    input {{ min-width: 240px; }}
    .count {{ font-size: 0.9rem; color: var(--muted); font-weight: 600; }}
    main {{
      max-width: 1320px;
      margin: 24px auto 64px;
      padding: 0 24px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 20px;
    }}
    .card {{
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 2px 8px rgba(0,0,0,0.03);
    }}
    .card-media {{
      position: relative;
      background: #fff;
      aspect-ratio: 4 / 3;
      display: flex;
      align-items: center;
      justify-content: center;
      border-bottom: 1px solid var(--border);
      padding: 12px;
    }}
    .card-media img {{
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }}
    .badge-num {{
      position: absolute;
      top: 10px;
      left: 10px;
      background: var(--ink);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
    }}
    .badge-cat {{
      position: absolute;
      top: 10px;
      right: 10px;
      background: #f5f5f4;
      color: #44403c;
      border: 1px solid var(--border);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 999px;
    }}
    .card-body {{ padding: 16px 18px 20px; display: flex; flex-direction: column; gap: 10px; }}
    .card-head {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }}
    .card-head h2 {{ margin: 0; font-size: 1.05rem; line-height: 1.3; }}
    .price {{ font-size: 1.1rem; font-weight: 800; color: var(--accent); white-space: nowrap; }}
    .meta {{ font-size: 0.82rem; color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px; }}
    .meta a {{ color: #1d4ed8; text-decoration: none; }}
    .meta a:hover {{ text-decoration: underline; }}
    .desc {{
      font-size: 0.88rem;
      color: #292524;
      border-top: 1px solid var(--border);
      padding-top: 10px;
      max-height: 220px;
      overflow-y: auto;
    }}
    .hidden {{ display: none !important; }}
  </style>
</head>
<body>
  <header>
    <div class="bar">
      <h1>Hair Co — Catálogo Completo (64 productos)</h1>
      <div class="controls">
        <input id="q" type="search" placeholder="Buscar producto o ingrediente..." />
        <select id="cat">
          <option value="">Todas las categorías ({len(categories)})</option>
          {cat_options}
        </select>
        <span class="count" id="counter">{len(products)} productos</span>
      </div>
    </div>
  </header>
  <main id="grid">
    {''.join(cards_html)}
  </main>
  <script>
    const q = document.getElementById('q');
    const cat = document.getElementById('cat');
    const cards = Array.from(document.querySelectorAll('.card'));
    const counter = document.getElementById('counter');
    function filter() {{
      const term = q.value.trim().toLowerCase();
      const selectedCat = cat.value;
      let visible = 0;
      for (const c of cards) {{
        const okCat = !selectedCat || c.dataset.category === selectedCat;
        const okTerm = !term || c.dataset.search.includes(term);
        const show = okCat && okTerm;
        c.classList.toggle('hidden', !show);
        if (show) visible++;
      }}
      counter.textContent = visible + ' producto' + (visible === 1 ? '' : 's');
    }}
    q.addEventListener('input', filter);
    cat.addEventListener('change', filter);
  </script>
</body>
</html>
"""
    HTML_PATH.write_text(page, encoding="utf-8")


def main():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        products = json.load(f)
    build_excel(products)
    build_markdown(products)
    build_html(products)
    print(f"Excel generado: {EXCEL_PATH.relative_to(ROOT)} ({EXCEL_PATH.stat().st_size // 1024} KB)")
    print(f"Markdown generado: {MD_PATH.relative_to(ROOT)} ({MD_PATH.stat().st_size // 1024} KB)")
    print(f"HTML generado: {HTML_PATH.relative_to(ROOT)} ({HTML_PATH.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()

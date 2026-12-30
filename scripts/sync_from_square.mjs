#!/usr/bin/env node
/**
 * Sincroniza los precios actuales desde Square Catalog API hacia src/data/products.json
 * y src/data/taxonomy.json antes de compilar el sitio estático.
 *
 * Si SQUARE_ACCESS_TOKEN no está definido, mantiene los precios locales sin fallar.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PRODUCTS_PATH = path.join(ROOT, 'src', 'data', 'products.json');
const TAXONOMY_PATH = path.join(ROOT, 'src', 'data', 'taxonomy.json');

const SQUARE_API = 'https://connect.squareup.com/v2/catalog/list';
const SQUARE_VERSION = '2024-12-18';

function normalizeName(str = '') {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchAllSquareItems(token) {
  const items = [];
  let cursor = '';

  do {
    const url = new URL(SQUARE_API);
    url.searchParams.set('types', 'ITEM');
    if (cursor) url.searchParams.set('cursor', cursor);

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Square-Version': SQUARE_VERSION,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Square API HTTP ${res.status}: ${body.slice(0, 300)}`);
    }

    const data = await res.json();
    if (Array.isArray(data.objects)) {
      items.push(...data.objects);
    }
    cursor = data.cursor || '';
  } while (cursor);

  return items;
}

async function main() {
  const token = (process.env.SQUARE_ACCESS_TOKEN || '').trim();
  if (!token) {
    console.log('[sync-square] SQUARE_ACCESS_TOKEN no definido; se mantienen precios locales.');
    return;
  }

  console.log('[sync-square] Consultando catálogo en Square...');
  const squareItems = await fetchAllSquareItems(token);
  console.log(`[sync-square] ${squareItems.length} artículos recibidos desde Square.`);

  const bySku = new Map();
  const byName = new Map();

  for (const obj of squareItems) {
    if (obj.type !== 'ITEM' || obj.is_deleted || !obj.item_data) continue;
    const itemName = obj.item_data.name || '';
    const variations = obj.item_data.variations || [];

    for (const v of variations) {
      const vd = v.item_variation_data;
      if (!vd) continue;
      const amount = vd.price_money?.amount;
      const currency = vd.price_money?.currency || 'EUR';
      if (typeof amount !== 'number' || currency !== 'EUR') continue;

      const priceEUR = Number((amount / 100).toFixed(2));
      const sku = (vd.sku || '').trim().toUpperCase();

      if (sku && !bySku.has(sku)) {
        bySku.set(sku, { price: priceEUR, name: itemName });
      }
      const norm = normalizeName(itemName);
      if (norm && !byName.has(norm)) {
        byName.set(norm, { price: priceEUR, name: itemName });
      }
    }
  }

  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, 'utf8'));
  let updatedCount = 0;

  for (const p of products) {
    const skuKey = (p.sku || `HAIRCO-${p.code}`).trim().toUpperCase();
    const match =
      bySku.get(skuKey) ||
      byName.get(normalizeName(p.name)) ||
      byName.get(normalizeName(p.originalName));

    if (!match) continue;

    if (p.price !== match.price) {
      console.log(`  ↻ [${p.code}] ${p.name}: ${p.price.toFixed(2)} € → ${match.price.toFixed(2)} €`);
      p.price = match.price;
      p.regularPrice = match.price;
      p.onSale = false;
      updatedCount++;
    }
  }

  if (updatedCount > 0) {
    fs.writeFileSync(PRODUCTS_PATH, JSON.stringify(products, null, 2) + '\n', 'utf8');

    const taxonomy = JSON.parse(fs.readFileSync(TAXONOMY_PATH, 'utf8'));
    const prices = products.map((p) => p.price).filter((n) => typeof n === 'number' && n > 0);
    if (prices.length > 0) {
      taxonomy.minPrice = Math.min(...prices);
      taxonomy.maxPrice = Math.max(...prices);
      fs.writeFileSync(TAXONOMY_PATH, JSON.stringify(taxonomy, null, 2) + '\n', 'utf8');
    }
  }

  console.log(`[sync-square] Sincronización completada. Precios actualizados: ${updatedCount}.`);
}

main().catch((err) => {
  console.error('[sync-square] Error al sincronizar con Square:', err.message);
  process.exit(1);
});

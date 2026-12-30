/**
 * Cloudflare Pages Function para consultar precios vivos desde Square Catalog API.
 * En Cloudflare Pages con SQUARE_ACCESS_TOKEN configurado devuelve precios en tiempo real
 * (caché edge de 25 s). En GitHub Pages estático no se ejecuta y el cliente mantiene
 * los precios compilados.
 */

const SQUARE_API = 'https://connect.squareup.com/v2/catalog/list';
const SQUARE_VERSION = '2024-12-18';

function normalizeName(str = ''): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export async function onRequestGet(context: {
  env: { SQUARE_ACCESS_TOKEN?: string };
}) {
  const token = (context.env.SQUARE_ACCESS_TOKEN || '').trim();
  if (!token) {
    return new Response(JSON.stringify({ live: false }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  }

  const pricesBySku: Record<string, number> = {};
  const pricesByName: Record<string, number> = {};
  let cursor = '';

  try {
    do {
      const url = new URL(SQUARE_API);
      url.searchParams.set('types', 'ITEM');
      if (cursor) url.searchParams.set('cursor', cursor);

      const res = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${token}`,
          'Square-Version': SQUARE_VERSION,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        return new Response(JSON.stringify({ live: false, status: res.status }), {
          status: 502,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const data = (await res.json()) as {
        cursor?: string;
        objects?: Array<{
          type?: string;
          is_deleted?: boolean;
          item_data?: {
            name?: string;
            variations?: Array<{
              item_variation_data?: {
                sku?: string;
                price_money?: { amount?: number; currency?: string };
              };
            }>;
          };
        }>;
      };

      for (const obj of data.objects || []) {
        if (obj.type !== 'ITEM' || obj.is_deleted || !obj.item_data) continue;
        const itemName = obj.item_data.name || '';
        for (const v of obj.item_data.variations || []) {
          const vd = v.item_variation_data;
          if (!vd) continue;
          const amount = vd.price_money?.amount;
          const currency = vd.price_money?.currency || 'EUR';
          if (typeof amount !== 'number' || currency !== 'EUR') continue;

          const priceEUR = Number((amount / 100).toFixed(2));
          const sku = (vd.sku || '').trim().toUpperCase();
          if (sku && pricesBySku[sku] === undefined) pricesBySku[sku] = priceEUR;

          const norm = normalizeName(itemName);
          if (norm && pricesByName[norm] === undefined) pricesByName[norm] = priceEUR;
        }
      }

      cursor = data.cursor || '';
    } while (cursor);

    return new Response(
      JSON.stringify({
        live: true,
        updatedAt: new Date().toISOString(),
        pricesBySku,
        pricesByName,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, s-maxage=25, stale-while-revalidate=60',
        },
      }
    );
  } catch {
    return new Response(JSON.stringify({ live: false }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

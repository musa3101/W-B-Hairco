import { withBase, type Product } from '../types/store';

interface LiveCatalogPayload {
  live?: boolean;
  pricesBySku?: Record<string, number>;
  pricesByName?: Record<string, number>;
}

function normalizeName(str = ''): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

let cachedPromise: Promise<LiveCatalogPayload | null> | null = null;

async function fetchLiveCatalog(base: string): Promise<LiveCatalogPayload | null> {
  if (typeof window === 'undefined') return null;
  const host = window.location.hostname;
  if (host.endsWith('github.io') || host === 'localhost' || host === '127.0.0.1') {
    return null;
  }

  if (!cachedPromise) {
    cachedPromise = (async () => {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3500);
        const res = await fetch(withBase(base, '/api/catalog-live'), {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        window.clearTimeout(timer);
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return null;
        const data = (await res.json()) as LiveCatalogPayload;
        return data.live ? data : null;
      } catch {
        return null;
      }
    })();
  }

  return cachedPromise;
}

export async function mergeLivePrices(
  base: string,
  products: Product[]
): Promise<Product[]> {
  const payload = await fetchLiveCatalog(base);
  if (!payload || !payload.pricesBySku || !payload.pricesByName) {
    return products;
  }

  let changed = false;
  const next = products.map((p) => {
    const skuKey = (p.sku || `HAIRCO-${p.code}`).trim().toUpperCase();
    const livePrice =
      payload.pricesBySku?.[skuKey] ??
      payload.pricesByName?.[normalizeName(p.name)] ??
      payload.pricesByName?.[normalizeName(p.originalName)];

    if (typeof livePrice === 'number' && livePrice !== p.price) {
      changed = true;
      return { ...p, price: livePrice, regularPrice: livePrice, onSale: false };
    }
    return p;
  });

  return changed ? next : products;
}

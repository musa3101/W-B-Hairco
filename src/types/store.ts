export interface Product {
  id: number;
  code: string;
  name: string;
  originalName: string;
  slug: string;
  sku: string;
  brand: string;
  category: string;
  price: number;
  regularPrice: number | null;
  onSale: boolean;
  inStock: boolean;
  stockStatus: string;
  shortDescription: string;
  fullDescription: string;
  mainImage: string;
  images: string[];
  needs: string[];
  scalpTypes: string[];
  isKit: boolean;
  isBestSeller: boolean;
  permalink: string;
}

export interface BrandMeta {
  name: string;
  count: number;
  description: string;
}

export interface NeedMeta {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  count: number;
}

export interface CategoryMeta {
  name: string;
  count: number;
}

export interface Taxonomy {
  totalProducts: number;
  totalKits: number;
  brands: BrandMeta[];
  needs: NeedMeta[];
  categories: CategoryMeta[];
  minPrice: number;
  maxPrice: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export function formatEUR(value: number): string {
  return (
    value.toLocaleString('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' €'
  );
}

/**
 * Prefija rutas absolutas de assets (/images/...) con import.meta.env.BASE_URL
 * para que funcionen tanto en localhost (/) como en GitHub Pages (/W-B-Hairco/).
 */
export function withBase(base: string, path: string): string {
  if (!path) return '';
  if (/^https?:\/\//.test(path) || path.startsWith('data:')) return path;
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

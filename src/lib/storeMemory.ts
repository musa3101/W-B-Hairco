import type { CartItem, Product } from '../types/store';

export interface CatalogMemoryState {
  brand: string;
  need: string;
  category: string;
  onlyKits: boolean;
  query: string;
  sort: 'featured' | 'price-asc' | 'price-desc' | 'name';
  scrollY: number;
}

export interface CheckoutDraft {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  province: string;
  paymentMethod: 'card' | 'applepay';
}

export interface SquareOrderReceipt {
  orderId: string;
  squareTransactionId: string;
  createdAt: string;
  customerName: string;
  email: string;
  shippingAddress: string;
  items: Array<{
    id: number;
    name: string;
    brand: string;
    quantity: number;
    unitPrice: number;
    image: string;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'card' | 'applepay';
  cardLast4: string;
}

const KEYS = {
  cart: 'hairco_v3_cart',
  catalog: 'hairco_v3_catalog',
  recent: 'hairco_v3_recent',
  checkoutDraft: 'hairco_v3_checkout_draft',
  lastOrder: 'hairco_v3_last_order',
} as const;

export const STORE_EVENT = 'hairco:store-updated';

export const DEFAULT_CATALOG_STATE: CatalogMemoryState = {
  brand: 'ALL',
  need: 'ALL',
  category: 'ALL',
  onlyKits: false,
  query: '',
  sort: 'featured',
  scrollY: 0,
};

export const DEFAULT_CHECKOUT_DRAFT: CheckoutDraft = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: 'Palma de Mallorca',
  postalCode: '07001',
  province: 'Illes Balears',
  paymentMethod: 'card',
};

function safeRead<T>(storage: Storage | undefined, key: string, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(storage: Storage | undefined, key: string, value: unknown): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function emitStoreUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORE_EVENT));
  }
}

/* ---------- CART ---------- */
export function loadCart(products: Product[]): CartItem[] {
  if (typeof window === 'undefined') return [];
  const raw = safeRead<Array<{ id: number; quantity: number }>>(window.localStorage, KEYS.cart, []);
  const items: CartItem[] = [];
  for (const entry of raw) {
    const product = products.find((p) => p.id === entry.id);
    if (product && entry.quantity > 0) {
      items.push({ product, quantity: entry.quantity });
    }
  }
  return items;
}

export function saveCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  safeWrite(
    window.localStorage,
    KEYS.cart,
    items.map((i) => ({ id: i.product.id, quantity: i.quantity }))
  );
  emitStoreUpdated();
}

export function addItemToCart(products: Product[], product: Product, qty = 1): CartItem[] {
  const current = loadCart(products);
  const idx = current.findIndex((i) => i.product.id === product.id);
  const next =
    idx >= 0
      ? current.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + qty } : i))
      : [...current, { product, quantity: qty }];
  saveCart(next);
  return next;
}

export function setItemQtyInCart(products: Product[], productId: number, qty: number): CartItem[] {
  const current = loadCart(products);
  const next =
    qty <= 0
      ? current.filter((i) => i.product.id !== productId)
      : current.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i));
  saveCart(next);
  return next;
}

export function clearCart(): void {
  if (typeof window === 'undefined') return;
  safeWrite(window.localStorage, KEYS.cart, []);
  emitStoreUpdated();
}

/* ---------- CATALOG MEMORY (filters + scroll) ---------- */
export function loadCatalogState(): CatalogMemoryState {
  if (typeof window === 'undefined') return DEFAULT_CATALOG_STATE;
  const saved = safeRead<Partial<CatalogMemoryState>>(
    window.sessionStorage,
    KEYS.catalog,
    {}
  );
  return { ...DEFAULT_CATALOG_STATE, ...saved };
}

export function saveCatalogState(partial: Partial<CatalogMemoryState>): CatalogMemoryState {
  if (typeof window === 'undefined') return DEFAULT_CATALOG_STATE;
  const next = { ...loadCatalogState(), ...partial };
  safeWrite(window.sessionStorage, KEYS.catalog, next);
  return next;
}

/* ---------- RECENTLY VIEWED ---------- */
export function loadRecentProducts(products: Product[]): Product[] {
  if (typeof window === 'undefined') return [];
  const ids = safeRead<number[]>(window.localStorage, KEYS.recent, []);
  return ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
}

export function recordRecentProduct(productId: number): void {
  if (typeof window === 'undefined') return;
  const current = safeRead<number[]>(window.localStorage, KEYS.recent, []);
  const next = [productId, ...current.filter((id) => id !== productId)].slice(0, 6);
  safeWrite(window.localStorage, KEYS.recent, next);
}

/* ---------- CHECKOUT DRAFT & LAST RECEIPT ---------- */
export function loadCheckoutDraft(): CheckoutDraft {
  if (typeof window === 'undefined') return DEFAULT_CHECKOUT_DRAFT;
  const saved = safeRead<Partial<CheckoutDraft>>(window.localStorage, KEYS.checkoutDraft, {});
  return { ...DEFAULT_CHECKOUT_DRAFT, ...saved };
}

export function saveCheckoutDraft(partial: Partial<CheckoutDraft>): CheckoutDraft {
  if (typeof window === 'undefined') return DEFAULT_CHECKOUT_DRAFT;
  const next = { ...loadCheckoutDraft(), ...partial };
  safeWrite(window.localStorage, KEYS.checkoutDraft, next);
  return next;
}

export function loadLastOrder(): SquareOrderReceipt | null {
  if (typeof window === 'undefined') return null;
  return safeRead<SquareOrderReceipt | null>(window.localStorage, KEYS.lastOrder, null);
}

export function saveLastOrder(receipt: SquareOrderReceipt): void {
  if (typeof window === 'undefined') return;
  safeWrite(window.localStorage, KEYS.lastOrder, receipt);
  emitStoreUpdated();
}

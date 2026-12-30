import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { mergeLivePrices } from '../lib/livePrices';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import {
  addItemToCart,
  clearCart,
  loadCart,
  loadCatalogState,
  loadRecentProducts,
  recordRecentProduct,
  saveCatalogState,
  setItemQtyInCart,
  STORE_EVENT,
  type CatalogMemoryState,
} from '../lib/storeMemory';
import { withBase, type CartItem, type Product, type Taxonomy } from '../types/store';
import { CartDrawer } from './CartDrawer';
import { CartToast } from './CartToast';
import { ProductCard } from './ProductCard';
import { ProductSheet } from './ProductSheet';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface CatalogViewProps {
  products: Product[];
  taxonomy: Taxonomy;
  base: string;
}

export default function CatalogView({ products: initialProducts, taxonomy, base }: CatalogViewProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [hydrated, setHydrated] = useState(false);
  const [filters, setFilters] = useState<CatalogMemoryState>({
    brand: 'ALL',
    need: 'ALL',
    category: 'ALL',
    onlyKits: false,
    query: '',
    sort: 'featured',
    scrollY: 0,
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastProduct, setToastProduct] = useState<Product | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    mergeLivePrices(base, initialProducts).then(setProducts);
  }, [base, initialProducts]);

  // Hidratar memoria al entrar a /catalogo/ (URL params tienen prioridad sobre sessionStorage)
  useEffect(() => {
    const saved = loadCatalogState();
    const params = new URLSearchParams(window.location.search);
    const next: CatalogMemoryState = {
      ...saved,
      brand: params.get('brand') ?? saved.brand,
      need: params.get('need') ?? saved.need,
      category: params.get('category') ?? saved.category,
      onlyKits: params.get('kits') === '1' ? true : saved.onlyKits,
      query: params.get('q') ?? saved.query,
    };
    setFilters(next);
    saveCatalogState(next);

    setCart(loadCart(products));
    setRecentProducts(loadRecentProducts(products));
    setHydrated(true);

    if (params.get('focus') === 'search') {
      setTimeout(() => searchRef.current?.focus(), 120);
    } else if (next.scrollY > 0 && !params.toString()) {
      setTimeout(() => window.scrollTo({ top: next.scrollY, behavior: 'instant' as ScrollBehavior }), 60);
    }

    const syncCart = () => setCart(loadCart(products));
    window.addEventListener(STORE_EVENT, syncCart);
    window.addEventListener('storage', syncCart);
    return () => {
      window.removeEventListener(STORE_EVENT, syncCart);
      window.removeEventListener('storage', syncCart);
    };
  }, [products]);

  // Guardar memoria de filtros + scroll
  useEffect(() => {
    if (!hydrated) return;
    saveCatalogState(filters);
  }, [filters, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        saveCatalogState({ scrollY: window.scrollY });
      }, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [hydrated]);

  // Congelar fondo si abre el panel de filtros
  useEffect(() => {
    if (!filterOpen) return;
    lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockBodyScroll();
    };
  }, [filterOpen]);

  useEffect(() => {
    if (!toastProduct) return;
    const t = setTimeout(() => setToastProduct(null), 3200);
    return () => clearTimeout(t);
  }, [toastProduct]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cart) map.set(item.product.id, item.quantity);
    return map;
  }, [cart]);

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filters.brand !== 'ALL' && p.brand !== filters.brand) return false;
      if (filters.need !== 'ALL' && !p.needs.includes(filters.need)) return false;
      if (filters.category !== 'ALL' && p.category !== filters.category) return false;
      if (filters.onlyKits && !p.isKit) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.shortDescription} ${p.fullDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filters.sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (filters.sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (filters.sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    return [...list].sort((a, b) => {
      const sa = (a.isBestSeller ? 4 : 0) + (a.isKit ? 2 : 0);
      const sb = (b.isBestSeller ? 4 : 0) + (b.isKit ? 2 : 0);
      if (sb !== sa) return sb - sa;
      return a.code.localeCompare(b.code);
    });
  }, [products, filters]);

  const activeFilterCount =
    (filters.brand !== 'ALL' ? 1 : 0) +
    (filters.need !== 'ALL' ? 1 : 0) +
    (filters.category !== 'ALL' ? 1 : 0) +
    (filters.onlyKits ? 1 : 0);

  const resetAll = () => {
    const clean: CatalogMemoryState = {
      brand: 'ALL',
      need: 'ALL',
      category: 'ALL',
      onlyKits: false,
      query: '',
      sort: 'featured',
      scrollY: 0,
    };
    setFilters(clean);
    saveCatalogState(clean);
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleOpenProduct = (product: Product) => {
    recordRecentProduct(product.id);
    setRecentProducts(loadRecentProducts(products));
    setSelectedProduct(product);
  };

  const handleAdd = (product: Product, qty = 1) => {
    setCart(addItemToCart(products, product, qty));
    setToastProduct(product);
  };

  const handleSetQty = (productId: number, qty: number) => {
    setCart(setItemQtyInCart(products, productId, qty));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F9]">
      <SiteHeader
        base={base}
        products={products}
        activePage="catalog"
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Cabecera limpia de catálogo */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-1">
              Tienda Hair Co.
            </p>
            <h1 className="t-h1 text-[#141113]">Catálogo</h1>
          </div>
          <p className="tabular-price text-sm font-semibold text-[#5E1168]">
            {filteredProducts.length} de {products.length} productos
          </p>
        </div>

        {/* Barra única sin ruido */}
        <div className="rounded-2xl bg-white border border-[#EFE6EC] p-3.5 sm:p-4 mb-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#70666D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="catalog-search"
                ref={searchRef}
                type="search"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder="Buscar producto, marca o ingrediente"
                aria-label="Buscar productos"
                className="w-full h-11 rounded-full bg-[#FAF7F9] border border-[#EFE6EC] pl-10 pr-4 text-sm text-[#141113] placeholder:text-[#70666D] focus:outline-none focus:border-[#5E1168]"
              />
            </div>

            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className={`h-11 px-5 rounded-full border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 ${
                activeFilterCount > 0
                  ? 'bg-[#5E1168] border-[#5E1168] text-white'
                  : 'bg-white border-[#DECBD7] text-[#5E1168] hover:border-[#5E1168]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>
                Filtrar y ordenar{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>
          </div>

          {/* 1 sola fila horizontal limpia de colecciones */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={resetAll}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                activeFilterCount === 0 && !filters.query
                  ? 'bg-[#5E1168] border-[#5E1168] text-white'
                  : 'bg-[#FAF7F9] border-[#EFE6EC] text-[#4A4248]'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, onlyKits: !f.onlyKits }))}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                filters.onlyKits
                  ? 'bg-[#E91E63] border-[#E91E63] text-white'
                  : 'bg-white border-[#EFE6EC] text-[#4A4248]'
              }`}
            >
              Kits y Dúos
            </button>
            {taxonomy.needs.slice(0, 5).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, need: f.need === n.id ? 'ALL' : n.id }))
                }
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  filters.need === n.id
                    ? 'bg-[#5E1168] border-[#5E1168] text-white'
                    : 'bg-white border-[#EFE6EC] text-[#4A4248] hover:border-[#5E1168]'
                }`}
              >
                {n.shortLabel}
              </button>
            ))}
          </div>

          {(activeFilterCount > 0 || filters.query.trim() !== '') && (
            <div className="flex items-center justify-between pt-2 border-t border-[#F3ECF0] text-xs">
              <span className="text-[#70666D]">
                Memoria activa: tus filtros se conservan al navegar
              </span>
              <button
                type="button"
                onClick={resetAll}
                className="font-bold text-[#E91E63] hover:underline cursor-pointer"
              >
                Limpiar todo
              </button>
            </div>
          )}
        </div>

        {/* Grid 2-col móvil / 3-col tablet / 4-col desktop */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#EFE6EC] py-16 px-6 text-center">
            <h2 className="t-h2 text-[#141113]">No hay coincidencias</h2>
            <p className="mt-2 text-sm text-[#70666D]">
              Prueba limpiando los filtros o cambiando el término de búsqueda.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 h-11 px-6 rounded-full bg-[#5E1168] text-white text-sm font-bold hover:bg-[#E91E63] cursor-pointer"
            >
              Ver los {products.length} productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                base={base}
                cartQty={cartQtyMap.get(product.id) || 0}
                onOpenProduct={handleOpenProduct}
                onAddToCart={handleAdd}
                onSetCartQty={handleSetQty}
              />
            ))}
          </div>
        )}

        {/* Memoria de vistos recientemente */}
        {recentProducts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#EFE6EC]">
            <h2 className="t-h2 text-[#141113] mb-5">Vistos recientemente</h2>
            <div className="snap-track gap-3 sm:gap-4 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
              {recentProducts.map((product) => (
                <div key={product.id} className="snap-item w-[46vw] max-w-[200px]">
                  <ProductCard
                    product={product}
                    base={base}
                    cartQty={cartQtyMap.get(product.id) || 0}
                    onOpenProduct={handleOpenProduct}
                    onAddToCart={handleAdd}
                    onSetCartQty={handleSetQty}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <div className="colombia-divider" aria-hidden="true" />
      <SiteFooter base={base} />

      {/* Panel lateral de filtros y ordenación con fondo congelado */}
      {filterOpen && (
        <div
          className="overlay-backdrop"
          onClick={() => setFilterOpen(false)}
          role="presentation"
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-filter-title"
            className="panel-right bg-white flex flex-col shadow-2xl border-l border-[#EFE6EC]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#EFE6EC]">
              <h2 id="catalog-filter-title" className="font-display text-2xl font-bold text-[#141113]">
                Filtrar y ordenar
              </h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Cerrar filtros"
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-[#FDF2F7] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-6">
              {/* Orden */}
              <div>
                <label htmlFor="sort-select" className="block text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-2">
                  Ordenar por
                </label>
                <select
                  id="sort-select"
                  value={filters.sort}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      sort: e.target.value as CatalogMemoryState['sort'],
                    }))
                  }
                  className="w-full h-11 rounded-xl border border-[#DECBD7] bg-white px-3.5 text-sm font-medium"
                >
                  <option value="featured">Destacados</option>
                  <option value="price-asc">Precio: menor a mayor</option>
                  <option value="price-desc">Precio: mayor a menor</option>
                  <option value="name">Nombre A–Z</option>
                </select>
              </div>

              {/* Marca */}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-2.5">
                  Marca
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, brand: 'ALL' }))}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                      filters.brand === 'ALL'
                        ? 'bg-[#5E1168] border-[#5E1168] text-white'
                        : 'bg-white border-[#DECBD7] text-[#4A4248]'
                    }`}
                  >
                    Todas
                  </button>
                  {taxonomy.brands.map((b) => (
                    <button
                      key={b.name}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          brand: f.brand === b.name ? 'ALL' : b.name,
                        }))
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                        filters.brand === b.name
                          ? 'bg-[#5E1168] border-[#5E1168] text-white'
                          : 'bg-white border-[#DECBD7] text-[#4A4248]'
                      }`}
                    >
                      {b.name} ({b.count})
                    </button>
                  ))}
                </div>
              </div>

              {/* Necesidad */}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-2.5">
                  Necesidad capilar
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, need: 'ALL' }))}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                      filters.need === 'ALL'
                        ? 'bg-[#E91E63] border-[#E91E63] text-white'
                        : 'bg-white border-[#DECBD7] text-[#4A4248]'
                    }`}
                  >
                    Todas
                  </button>
                  {taxonomy.needs.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          need: f.need === n.id ? 'ALL' : n.id,
                        }))
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                        filters.need === n.id
                          ? 'bg-[#E91E63] border-[#E91E63] text-white'
                          : 'bg-white border-[#DECBD7] text-[#4A4248]'
                      }`}
                    >
                      {n.shortLabel} ({n.count})
                    </button>
                  ))}
                </div>
              </div>

              {/* Categoría */}
              <div>
                <label htmlFor="cat-select" className="block text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-2">
                  Categoría
                </label>
                <select
                  id="cat-select"
                  value={filters.category}
                  onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                  className="w-full h-11 rounded-xl border border-[#DECBD7] bg-white px-3.5 text-sm font-medium"
                >
                  <option value="ALL">Todas las categorías</option>
                  {taxonomy.categories.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-[#EFE6EC] p-4 safe-pb flex gap-3">
              <button
                type="button"
                onClick={resetAll}
                className="h-12 px-5 rounded-full border border-[#DECBD7] text-sm font-semibold text-[#5E1168] cursor-pointer"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="flex-1 h-12 rounded-full bg-[#5E1168] text-white text-sm font-bold hover:bg-[#E91E63] transition-colors cursor-pointer tabular-price"
              >
                Ver {filteredProducts.length} productos
              </button>
            </div>
          </aside>
        </div>
      )}

      <ProductSheet
        product={selectedProduct}
        allProducts={products}
        base={base}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={handleOpenProduct}
        onAddToCart={handleAdd}
      />

      <CartDrawer
        open={cartOpen}
        base={base}
        items={cart}
        suggestions={products.filter((p) => p.isBestSeller).slice(0, 3)}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(id, delta) => handleSetQty(id, (cartQtyMap.get(id) || 0) + delta)}
        onQuickAdd={(p) => handleAdd(p, 1)}
        onRemove={(id) => handleSetQty(id, 0)}
        onClear={() => {
          clearCart();
          setCart([]);
        }}
      />

      <CartToast
        product={toastProduct}
        subtotal={cartSubtotal}
        base={base}
        onOpenCart={() => {
          setToastProduct(null);
          setCartOpen(true);
        }}
        onDismiss={() => setToastProduct(null)}
      />
    </div>
  );
}

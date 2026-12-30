import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { mergeLivePrices } from '../lib/livePrices';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import { useScrollReveal } from '../lib/scrollReveal';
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
  const lang = useLang();
  const t = TRANSLATIONS[lang];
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

  useScrollReveal([hydrated, recentProducts.length]);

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
    if (filters.sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name, lang));
    return [...list].sort((a, b) => {
      const sa = (a.isBestSeller ? 4 : 0) + (a.isKit ? 2 : 0);
      const sb = (b.isBestSeller ? 4 : 0) + (b.isKit ? 2 : 0);
      if (sb !== sa) return sb - sa;
      return a.code.localeCompare(b.code);
    });
  }, [products, filters, lang]);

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
    <div className="min-h-screen flex flex-col bg-[#FFF9F5]">
      <SiteHeader
        base={base}
        products={products}
        activePage="catalog"
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Cabecera limpia de catálogo */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-1">
              {t.catalogEyebrow}
            </p>
            <h1 className="t-h1 text-[#141113]">{t.catalogTitle}</h1>
          </div>
          <p className="tabular-price text-xs sm:text-sm font-medium text-[#685E65]">
            {t.catalogCount(filteredProducts.length, products.length)}
          </p>
        </div>

        {/* Barra de búsqueda y tabs subrayados minimalistas */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-b border-[#EADAE2] pb-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#685E65] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="catalog-search"
                ref={searchRef}
                type="search"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder={t.catalogSearchPlaceholder}
                aria-label={t.navSearchAria}
                className="w-full h-10 bg-transparent pl-6 pr-2 text-sm text-[#141113] placeholder:text-[#685E65] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="btn-press h-10 px-1 text-xs sm:text-sm font-semibold text-[#141113] hover:text-[#5E1168] inline-flex items-center gap-2 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <SlidersHorizontal className="h-4 w-4 stroke-[1.7]" />
              <span>
                {t.catalogFilterBtn}{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>
          </div>

          {/* 1 sola fila horizontal de tabs subrayados */}
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-[#EADAE2]">
            <button
              type="button"
              onClick={resetAll}
              className={`btn-press shrink-0 py-2.5 text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeFilterCount === 0 && !filters.query
                  ? 'border-[#5E1168] text-[#5E1168] font-bold'
                  : 'border-transparent text-[#685E65] hover:text-[#141113] font-medium'
              }`}
            >
              {t.catalogAll}
            </button>
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, onlyKits: !f.onlyKits }))}
              className={`btn-press shrink-0 py-2.5 text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                filters.onlyKits
                  ? 'border-[#C2185B] text-[#C2185B] font-bold'
                  : 'border-transparent text-[#685E65] hover:text-[#141113] font-medium'
              }`}
            >
              {t.catalogKits}
            </button>
            {taxonomy.needs.slice(0, 5).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, need: f.need === n.id ? 'ALL' : n.id }))
                }
                className={`btn-press shrink-0 py-2.5 text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  filters.need === n.id
                    ? 'border-[#5E1168] text-[#5E1168] font-bold'
                    : 'border-transparent text-[#685E65] hover:text-[#141113] font-medium'
                }`}
              >
                {t.needsMap[n.id]?.shortLabel || n.shortLabel}
              </button>
            ))}
          </div>

          {(activeFilterCount > 0 || filters.query.trim() !== '') && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#685E65]">{t.catalogMemoryNote}</span>
              <button
                type="button"
                onClick={resetAll}
                className="btn-press font-semibold text-[#C2185B] underline underline-offset-4 cursor-pointer py-1"
              >
                {t.catalogClearAll}
              </button>
            </div>
          )}
        </div>

        {/* Grid 2-col móvil / 3-col tablet / 4-col desktop */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <h2 className="t-h2 text-[#141113]">{t.catalogNoResultsTitle}</h2>
            <p className="mt-2 text-sm text-[#685E65]">
              {t.catalogNoResultsDesc}
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="btn-press mt-6 h-11 px-6 rounded-md bg-[#5E1168] text-white text-sm font-semibold hover:bg-[#E91E63] cursor-pointer"
            >
              {t.catalogShowAll(products.length)}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-10">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                base={base}
                headingAs="h2"
                priority={idx < 4}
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
          <section className="reveal mt-16 pt-10 border-t border-[#EADAE2]">
            <h2 className="t-h2 text-[#141113] mb-6">{t.catalogRecentTitle}</h2>
            <div className="snap-track gap-4 -mx-4 px-4 sm:mx-0 sm:px-0">
              {recentProducts.map((product) => (
                <div key={product.id} className="snap-item w-[46vw] max-w-[210px]">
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

      {/* Panel lateral de filtros y ordenación minimalista */}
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
            className="panel-right bg-[#FFFDFB] flex flex-col shadow-2xl border-l border-[#EADAE2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 h-14 border-b border-[#EADAE2]">
              <h2 id="catalog-filter-title" className="font-sans text-sm font-bold tracking-wide text-[#141113]">
                {t.catalogFilterBtn}
              </h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label={t.catalogCloseFilters}
                className="btn-press h-10 w-10 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-7">
              {/* Orden */}
              <div>
                <label htmlFor="sort-select" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-2">
                  {t.catalogSortLabel}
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
                  className="w-full h-11 border-b border-[#DECBD7] bg-transparent text-sm font-medium focus:outline-none focus:border-[#5E1168]"
                >
                  <option value="featured">{t.catalogSortFeatured}</option>
                  <option value="price-asc">{t.catalogSortPriceAsc}</option>
                  <option value="price-desc">{t.catalogSortPriceDesc}</option>
                  <option value="name">{t.catalogSortName}</option>
                </select>
              </div>

              {/* Marca */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-3">
                  {t.catalogBrandLabel}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, brand: 'ALL' }))}
                    className={`btn-press text-xs py-1 border-b cursor-pointer transition-colors ${
                      filters.brand === 'ALL'
                        ? 'border-[#5E1168] text-[#5E1168] font-bold'
                        : 'border-transparent text-[#4A4248] hover:text-[#141113]'
                    }`}
                  >
                    {t.catalogAllFemale}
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
                      className={`btn-press text-xs py-1 border-b cursor-pointer transition-colors ${
                        filters.brand === b.name
                          ? 'border-[#5E1168] text-[#5E1168] font-bold'
                          : 'border-transparent text-[#4A4248] hover:text-[#141113]'
                      }`}
                    >
                      {b.name === 'Otras marcas' ? t.brandOther : b.name} ({b.count})
                    </button>
                  ))}
                </div>
              </div>

              {/* Necesidad */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-3">
                  {t.catalogNeedLabel}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, need: 'ALL' }))}
                    className={`btn-press text-xs py-1 border-b cursor-pointer transition-colors ${
                      filters.need === 'ALL'
                        ? 'border-[#C2185B] text-[#C2185B] font-bold'
                        : 'border-transparent text-[#4A4248] hover:text-[#141113]'
                    }`}
                  >
                    {t.catalogAllFemale}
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
                      className={`btn-press text-xs py-1 border-b cursor-pointer transition-colors ${
                        filters.need === n.id
                          ? 'border-[#C2185B] text-[#C2185B] font-bold'
                          : 'border-transparent text-[#4A4248] hover:text-[#141113]'
                      }`}
                    >
                      {t.needsMap[n.id]?.shortLabel || n.shortLabel} ({n.count})
                    </button>
                  ))}
                </div>
              </div>

              {/* Categoría */}
              <div>
                <label htmlFor="cat-select" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-2">
                  {t.catalogCategoryLabel}
                </label>
                <select
                  id="cat-select"
                  value={filters.category}
                  onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                  className="w-full h-11 border-b border-[#DECBD7] bg-transparent text-sm font-medium focus:outline-none focus:border-[#5E1168]"
                >
                  <option value="ALL">{t.catalogAllCategories}</option>
                  {taxonomy.categories.map((c) => (
                    <option key={c.name} value={c.name}>
                      {t.categoriesMap[c.name] || c.name} ({c.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-[#EADAE2] p-5 safe-pb flex items-center gap-4">
              <button
                type="button"
                onClick={resetAll}
                className="text-xs font-semibold text-[#685E65] hover:text-[#141113] underline underline-offset-4 cursor-pointer"
              >
                {t.catalogClear}
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="btn-press flex-1 h-12 rounded-md bg-[#5E1168] text-white text-sm font-semibold hover:bg-[#E91E63] cursor-pointer tabular-price"
              >
                {t.catalogSeeCount(filteredProducts.length)}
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
        suggestions={products.filter((p) => p.isBestSeller).slice(0, 6)}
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
        product={cartOpen ? null : toastProduct}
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

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  addItemToCart,
  loadCart,
  recordRecentProduct,
  saveCatalogState,
  setItemQtyInCart,
  STORE_EVENT,
} from '../lib/storeMemory';
import { formatEUR, withBase, type CartItem, type Product, type Taxonomy } from '../types/store';
import { CartDrawer } from './CartDrawer';
import { HeroFadeSlider } from './HeroFadeSlider';
import { ProductCard } from './ProductCard';
import { ProductSheet } from './ProductSheet';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface HomeViewProps {
  products: Product[];
  taxonomy: Taxonomy;
  base: string;
}

export default function HomeView({ products, taxonomy, base }: HomeViewProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setCart(loadCart(products));
    sync();
    window.addEventListener(STORE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [products]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cart) map.set(item.product.id, item.quantity);
    return map;
  }, [cart]);

  // 4 productos icono para la sección Quiénes Somos
  const iconicProducts = useMemo(() => {
    const targets = ['64', '58', '10', '06'];
    const picked = targets
      .map((code) => products.find((p) => p.code === code))
      .filter((p): p is Product => Boolean(p));
    return picked.length === 4 ? picked : products.slice(0, 4);
  }, [products]);

  // 8 favoritos curados
  const featured = useMemo(
    () => products.filter((p) => p.isBestSeller).slice(0, 8),
    [products]
  );

  // Necesidades con foto real
  const needs = useMemo(() => {
    const used = new Set<number>();
    return taxonomy.needs
      .filter((n) => n.id !== 'corporal')
      .slice(0, 6)
      .map((need) => {
        const sample =
          products.find((p) => p.needs.includes(need.id) && p.mainImage && !used.has(p.id) && p.isBestSeller) ||
          products.find((p) => p.needs.includes(need.id) && p.mainImage && !used.has(p.id)) ||
          products.find((p) => p.needs.includes(need.id) && p.mainImage);
        if (sample) used.add(sample.id);
        return { ...need, image: sample?.mainImage || '' };
      });
  }, [products, taxonomy.needs]);

  // Marcas principales con foto real
  const brands = useMemo(() => {
    const order = ['Anyeluz', 'Milagros', 'Click Hair', 'Origen Botánico', 'Ritual Botánico', 'Kaba'];
    return order
      .map((name) => {
        const meta = taxonomy.brands.find((b) => b.name === name);
        if (!meta) return null;
        const sample =
          products.find((p) => p.brand === name && p.isKit && p.mainImage) ||
          products.find((p) => p.brand === name && p.mainImage);
        return { ...meta, image: sample?.mainImage || '' };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [products, taxonomy.brands]);

  const handleOpenProduct = (product: Product) => {
    recordRecentProduct(product.id);
    setSelectedProduct(product);
  };

  const handleAdd = (product: Product, qty = 1) => {
    setCart(addItemToCart(products, product, qty));
    setToast(`Añadido: ${product.name}`);
  };

  const handleSetQty = (productId: number, qty: number) => {
    setCart(setItemQtyInCart(products, productId, qty));
  };

  const goCatalogWithNeed = (needId: string) => {
    saveCatalogState({ need: needId, brand: 'ALL', category: 'ALL', onlyKits: false, scrollY: 0 });
    window.location.href = withBase(base, `/catalogo/?need=${encodeURIComponent(needId)}`);
  };

  const goCatalogWithBrand = (brandName: string) => {
    saveCatalogState({ brand: brandName, need: 'ALL', category: 'ALL', onlyKits: false, scrollY: 0 });
    window.location.href = withBase(base, `/catalogo/?brand=${encodeURIComponent(brandName)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader
        base={base}
        products={products}
        activePage="home"
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {/* 1. HERO CON FADE-IN / FADE-OUT Y LOGO PRIORITARIO */}
        <HeroFadeSlider base={base} />

        {/* 2. QUIÉNES SOMOS + PRODUCTOS ICONO DEL CATÁLOGO */}
        <section
          id="quienes-somos"
          className="scroll-mt-20 py-12 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-8 lg:mb-10">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-2">
                Quiénes somos
              </p>
              <h2 className="t-h2 text-[#141113]">
                Botánica colombiana auténtica, desde Palma de Mallorca para toda España
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-sm sm:text-base leading-relaxed text-[#4A4248]">
                En <strong>Hair Co.</strong> seleccionamos únicamente marcas originales de Colombia —Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico y Kaba— formuladas con cebolla, romero, miel, ají y jalea real para fortalecer la raíz, reparar la fibra y devolver el brillo natural sin salir de casa.
              </p>
            </div>
          </div>

          {/* 4 Productos Icono en horizontal móvil / 4 col desktop */}
          <div className="snap-track gap-3 sm:gap-5 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4">
            {iconicProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => handleOpenProduct(product)}
                className="snap-item w-[64vw] max-w-[240px] lg:w-auto lg:max-w-none group hover-lift text-left rounded-2xl bg-[#FAF7F9] border border-[#EFE6EC] p-3.5 hover:border-[#5E1168] transition-all cursor-pointer flex flex-col"
              >
                <div className="aspect-square w-full rounded-xl bg-white p-3 mb-3 flex items-center justify-center border border-[#F3ECF0] overflow-hidden">
                  <img
                    src={withBase(base, product.mainImage)}
                    alt={product.name}
                    loading="lazy"
                    className="img-zoom h-full w-full object-contain"
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#E91E63]">
                  {product.brand}
                </span>
                <h3 className="t-h3 text-[#141113] line-clamp-2 mt-0.5 group-hover:text-[#5E1168]">
                  {product.name}
                </h3>
                <span className="tabular-price text-sm font-bold text-[#5E1168] mt-2">
                  {formatEUR(product.price)}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 3. EXPLORAR POR NECESIDAD Y MARCAS (Horizontal mobile-first) */}
        <section className="py-12 lg:py-20 bg-[#FDF2F7]/65 border-y border-[#EFE6EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Necesidades */}
            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5E1168] mb-1.5">
                    Rituales a medida
                  </p>
                  <h2 className="t-h2 text-[#141113]">Compra por necesidad</h2>
                </div>
                <a
                  href={withBase(base, '/catalogo/')}
                  className="text-xs sm:text-sm font-bold text-[#5E1168] hover:text-[#E91E63] inline-flex items-center gap-1 shrink-0"
                >
                  Ver todo <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="snap-track gap-3 sm:gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3">
                {needs.map((need) => (
                  <button
                    key={need.id}
                    type="button"
                    onClick={() => goCatalogWithNeed(need.id)}
                    className="snap-item w-[72vw] max-w-[280px] lg:w-auto lg:max-w-none group hover-lift flex items-center gap-3.5 rounded-2xl bg-white border border-[#EFE6EC] p-3 text-left hover:border-[#5E1168] transition-all cursor-pointer"
                  >
                    <div className="h-20 w-20 shrink-0 rounded-xl bg-[#FDF2F7] p-1.5 flex items-center justify-center overflow-hidden">
                      {need.image && (
                        <img
                          src={withBase(base, need.image)}
                          alt={need.label}
                          loading="lazy"
                          className="img-zoom h-full w-full object-contain"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#141113] group-hover:text-[#5E1168] transition-colors">
                        {need.label}
                      </h3>
                      <p className="text-xs text-[#70666D] line-clamp-2 mt-0.5">
                        {need.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Marcas */}
            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-1.5">
                    Marcas oficiales
                  </p>
                  <h2 className="t-h2 text-[#141113]">Explora por marca</h2>
                </div>
              </div>

              <div className="snap-track gap-3 sm:gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6">
                {brands.map((brand) => (
                  <button
                    key={brand.name}
                    type="button"
                    onClick={() => goCatalogWithBrand(brand.name)}
                    className="snap-item w-[38vw] max-w-[156px] lg:w-auto lg:max-w-none group hover-lift flex flex-col items-center rounded-2xl bg-white border border-[#EFE6EC] p-3 text-center hover:border-[#E91E63] transition-all cursor-pointer"
                  >
                    <div className="w-full aspect-square rounded-xl bg-[#FAF7F9] p-2 mb-2.5 flex items-center justify-center overflow-hidden">
                      {brand.image && (
                        <img
                          src={withBase(base, brand.image)}
                          alt={brand.name}
                          loading="lazy"
                          className="img-zoom h-full w-full object-contain"
                        />
                      )}
                    </div>
                    <span className="text-sm font-bold text-[#5E1168] group-hover:text-[#E91E63] leading-tight">
                      {brand.name}
                    </span>
                    <span className="text-[11px] text-[#70666D] mt-0.5">
                      {brand.count} prod.
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. SELECCIÓN DESTACADA + ACCESO DIRECTO AL CATÁLOGO COMPLETO */}
        <section className="py-12 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-1.5">
                Selección Hair Co.
              </p>
              <h2 className="t-h2 text-[#141113]">Los más buscados</h2>
            </div>
            <a
              href={withBase(base, '/catalogo/')}
              className="h-11 px-6 rounded-full bg-[#5E1168] text-white text-xs sm:text-sm font-bold hover:bg-[#E91E63] transition-colors inline-flex items-center justify-center gap-2 self-start sm:self-auto"
            >
              <span>Ver los {products.length} productos</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {featured.map((product) => (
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
        </section>
      </main>

      <SiteFooter base={base} />

      <ProductSheet
        product={selectedProduct}
        base={base}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAdd}
      />

      <CartDrawer
        open={cartOpen}
        base={base}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(id, delta) => handleSetQty(id, (cartQtyMap.get(id) || 0) + delta)}
        onRemove={(id) => handleSetQty(id, 0)}
        onClear={() => {
          setCart([]);
          saveCatalogState({});
          import('../lib/storeMemory').then((m) => m.clearCart());
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#141113] text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 max-w-[92vw]"
        >
          <Check className="h-4 w-4 text-[#F09BC2] shrink-0" />
          <span className="truncate">{toast}</span>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="ml-1 underline text-[#F09BC2] shrink-0 cursor-pointer"
          >
            Ver bolsa
          </button>
        </div>
      )}
    </div>
  );
}

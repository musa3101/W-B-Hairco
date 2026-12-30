import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { mergeLivePrices } from '../lib/livePrices';
import { useScrollReveal } from '../lib/scrollReveal';
import {
  addItemToCart,
  clearCart,
  loadCart,
  recordRecentProduct,
  saveCatalogState,
  setItemQtyInCart,
  STORE_EVENT,
} from '../lib/storeMemory';
import { withBase, type CartItem, type Product, type Taxonomy } from '../types/store';
import { BrandMarquee } from './BrandMarquee';
import { CartDrawer } from './CartDrawer';
import { CartToast } from './CartToast';
import { FaqSection } from './FaqSection';
import { HeroFadeSlider } from './HeroFadeSlider';
import { ProductCard } from './ProductCard';
import { ProductSheet } from './ProductSheet';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { TestimonialsSection } from './TestimonialsSection';
import { ShimmerButton } from './ui/shimmer-button';

interface HomeViewProps {
  products: Product[];
  taxonomy: Taxonomy;
  base: string;
}

export default function HomeView({ products: initialProducts, taxonomy, base }: HomeViewProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastProduct, setToastProduct] = useState<Product | null>(null);

  useScrollReveal([products]);

  useEffect(() => {
    mergeLivePrices(base, initialProducts).then(setProducts);
  }, [base, initialProducts]);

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
    if (!toastProduct) return;
    const timer = setTimeout(() => setToastProduct(null), 3200);
    return () => clearTimeout(timer);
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

  const handleOpenProduct = (product: Product) => {
    recordRecentProduct(product.id);
    setSelectedProduct(product);
  };

  const handleAdd = (product: Product, qty = 1) => {
    setCart(addItemToCart(products, product, qty));
    setToastProduct(product);
  };

  const handleSetQty = (productId: number, qty: number) => {
    setCart(setItemQtyInCart(products, productId, qty));
  };

  const goCatalogWithNeed = (needId: string) => {
    saveCatalogState({ need: needId, brand: 'ALL', category: 'ALL', onlyKits: false, scrollY: 0 });
    window.location.href = withBase(base, `/catalogo/?need=${encodeURIComponent(needId)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F5]">
      <SiteHeader
        base={base}
        products={products}
        activePage="home"
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {/* 1. HERO CON PRODUCTOS REALES Y SEPARADOR TRICOLOR */}
        <HeroFadeSlider base={base} />

        {/* 2. MARCAS CON LAS QUE TRABAJAMOS */}
        <BrandMarquee base={base} />

        {/* 3. QUIÉNES SOMOS */}
        <section
          id="quienes-somos"
          className="reveal scroll-mt-20 py-14 sm:py-20 lg:py-24 bg-[#FFF9F5]"
        >
          <div className="max-w-4xl mx-auto px-5 sm:px-6 lg:px-8 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-2">
              {t.aboutEyebrow}
            </p>
            <h2 className="t-h2 text-[#141113]">
              {t.aboutTitle}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4A4248]">
              {t.aboutBodyPrefix}
              <strong>Hair Co.</strong>
              {t.aboutBodySuffix}
            </p>
          </div>
        </section>

        {/* 3B. CONOCE A MARÍA (BLOQUE ROSA CON CURVAS SUAVES ESTILO BOUTIQUE) */}
        <section
          id="maria"
          className="reveal scroll-mt-20 relative overflow-hidden bg-gradient-to-br from-[#FF9ECC] via-[#FFB3CF] to-[#FFA0B8]"
        >
          {/* Curva superior hacia #FFF9F5 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 54"
            preserveAspectRatio="none"
            className="block w-full h-7 sm:h-11 text-[#FFF9F5]"
          >
            <path
              fill="currentColor"
              d="M0,0 L1440,0 L1440,18 Q720,62 0,18 Z"
            />
          </svg>

          <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="flex flex-col lg:grid lg:grid-cols-12 items-center gap-8 sm:gap-10 lg:gap-12">
              <div className="lg:col-span-7 text-center lg:text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5E1168] mb-2">
                  {t.mariaEyebrow}
                </p>
                <h3 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#3B0628] leading-[1.12]">
                  {t.mariaTitle}
                </h3>
                <p className="mt-4 text-sm sm:text-base lg:text-[17px] leading-relaxed text-[#4A1236] max-w-lg mx-auto lg:mx-0">
                  {t.mariaLead}
                </p>
                <div className="mt-6 sm:mt-7 flex justify-center lg:justify-start">
                  <ShimmerButton
                    href={withBase(base, '/maria/')}
                    text={t.mariaBtnOpen}
                    icon={<ArrowRight className="h-4 w-4" />}
                    className="h-12 px-8 text-sm font-semibold"
                  />
                </div>
              </div>

              {/* Retrato enmarcado con etiqueta flotante */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative w-56 sm:w-64 lg:w-72">
                  <div className="aspect-square rounded-[2rem] border-[6px] border-white/85 overflow-hidden bg-[#FDF2F7] shadow-[0_18px_40px_rgba(59,6,40,0.20)]">
                    <img
                      src={withBase(base, '/images/maria-portrait.webp')}
                      alt={t.mariaPhotoAlt}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="absolute -bottom-3.5 -left-3 sm:-left-4 -rotate-3 rounded-full bg-white px-5 py-2 shadow-[0_10px_24px_rgba(59,6,40,0.16)]">
                    <span className="font-display text-base sm:text-lg font-bold text-[#3B0628]">
                      María
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Curva inferior hacia #FFF9F5 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 54"
            preserveAspectRatio="none"
            className="block w-full h-7 sm:h-11 text-[#FFF9F5]"
          >
            <path
              fill="currentColor"
              d="M0,36 Q720,-8 1440,36 L1440,54 L0,54 Z"
            />
          </svg>
        </section>

        {/* 4. LO MÁS BUSCADO (SELECCIÓN DESTACADA SOBRE VAINILLA) */}
        <section
          id="mas-buscado"
          className="reveal scroll-mt-20 py-16 sm:py-20 lg:py-24 bg-[#FFF9F5] border-b border-[#EADAE2]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9 sm:mb-11">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-1.5">
                  {t.featuredEyebrow}
                </p>
                <h2 className="t-h2 text-[#141113]">{t.featuredTitle}</h2>
              </div>
              <ShimmerButton
                href={withBase(base, '/catalogo/')}
                text={t.featuredViewAll(products.length)}
                icon={<ArrowRight className="h-4 w-4" />}
                className="h-11 px-6 text-xs sm:text-sm self-start sm:self-auto"
              />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9">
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
          </div>
        </section>

        {/* 5. EXPLORAR POR NECESIDAD (sin cajas ni bordes) */}
        <section className="reveal py-16 sm:py-20 lg:py-24 bg-[#FCEAEF]/70 border-b border-[#EADAE2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-9 sm:mb-11">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5E1168] mb-1.5">
                  {t.needsEyebrow}
                </p>
                <h2 className="t-h2 text-[#141113]">{t.needsTitle}</h2>
              </div>
              <a
                href={withBase(base, '/catalogo/')}
                className="text-xs sm:text-sm font-semibold text-[#5E1168] hover:text-[#C2185B] inline-flex items-center gap-1 shrink-0 underline underline-offset-4 py-1"
              >
                {t.needsViewAll} <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="snap-track gap-5 sm:gap-6 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3 lg:gap-y-7">
              {needs.map((need) => {
                const needText = t.needsMap[need.id];
                const needLabel = needText?.label || need.label;
                const needDesc = needText?.description || need.description;
                return (
                  <button
                    key={need.id}
                    type="button"
                    onClick={() => goCatalogWithNeed(need.id)}
                    className="snap-item btn-press w-[76vw] max-w-[300px] lg:w-auto lg:max-w-none group flex items-center gap-4 pb-4 border-b border-[#EADAE2] text-left cursor-pointer hover:border-[#5E1168] transition-colors"
                  >
                    <div className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 bg-[#FFFDFB] p-2.5 flex items-center justify-center overflow-hidden">
                      {need.image && (
                        <img
                          src={withBase(base, need.image)}
                          alt={needLabel}
                          loading="lazy"
                          className="img-zoom h-full w-full object-contain"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-semibold text-[#141113] group-hover:text-[#5E1168] transition-colors">
                        {needLabel}
                      </h3>
                      <p className="text-xs text-[#685E65] line-clamp-2 mt-1">
                        {needDesc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. QUÉ DICEN DE NOSOTROS (RESEÑAS REALES) */}
        <TestimonialsSection base={base} />

        {/* 7. PREGUNTAS FRECUENTES (FAQ E-COMMERCE) */}
        <FaqSection base={base} />
      </main>

      <div className="colombia-divider" aria-hidden="true" />
      <SiteFooter base={base} />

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
        suggestions={featured}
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

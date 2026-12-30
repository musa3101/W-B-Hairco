import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, Heart, ShieldCheck, Truck } from 'lucide-react';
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
import { formatEUR, withBase, type CartItem, type Product, type Taxonomy } from '../types/store';
import { BrandMarquee } from './BrandMarquee';
import { CartDrawer } from './CartDrawer';
import { CartToast } from './CartToast';
import { FaqSection } from './FaqSection';
import { HeroFadeSlider } from './HeroFadeSlider';
import { MariaSection } from './MariaSection';
import { ProductCard } from './ProductCard';
import { ProductSheet } from './ProductSheet';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { TestimonialsSection } from './TestimonialsSection';
import { TikTokCarousel } from './TikTokCarousel';

interface HomeViewProps {
  products: Product[];
  taxonomy: Taxonomy;
  base: string;
}

const PILLAR_ICONS = [
  { icon: Award, tone: 'blue' },
  { icon: Truck, tone: 'red' },
  { icon: ShieldCheck, tone: 'blue' },
  { icon: Heart, tone: 'red' },
] as const;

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

        {/* 2. PASARELA INFINITA DE MARCAS OFICIALES */}
        <BrandMarquee base={base} />

        {/* 3. QUIÉNES SOMOS + PILARES SIN CAJAS + PRODUCTOS ICONO SIN BORDES */}
        <section
          id="quienes-somos"
          className="reveal scroll-mt-20 py-12 lg:py-20 bg-[#FDF2F7] border-b border-[#EADAE2]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-8 lg:mb-10">
              <div className="lg:col-span-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-2">
                  {t.aboutEyebrow}
                </p>
                <h2 className="t-h2 text-[#141113]">
                  {t.aboutTitle}
                </h2>
              </div>
              <div className="lg:col-span-6">
                <p className="text-sm sm:text-base leading-relaxed text-[#4A4248]">
                  {t.aboutBodyPrefix}
                  <strong>Hair Co.</strong>
                  {t.aboutBodySuffix}
                </p>
              </div>
            </div>

            {/* Tira editorial limpia de 4 garantías (sin cajas ni bordes) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 py-5 border-y border-[#EADAE2] mb-10">
              {t.pillars.map((pillar, idx) => {
                const { icon: Icon, tone } = PILLAR_ICONS[idx];
                const isBlue = tone === 'blue';
                return (
                  <div key={pillar.title} className="flex items-start gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        isBlue ? 'text-[#185AE1]' : 'text-[#DC1834]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-bold text-[#141113]">
                        {pillar.title}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-[#685E65] leading-snug mt-0.5">
                        {pillar.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4 Productos Icono minimalistas sin bordes */}
            <div className="snap-track gap-4 sm:gap-6 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4">
              {iconicProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleOpenProduct(product)}
                  className="snap-item btn-press w-[70vw] max-w-[260px] lg:w-auto lg:max-w-none group text-left cursor-pointer flex flex-col"
                >
                  <div className="aspect-square w-full bg-[#FFFDFB] p-4 mb-2.5 flex items-center justify-center overflow-hidden">
                    <img
                      src={withBase(base, product.mainImage)}
                      alt={product.name}
                      loading="lazy"
                      className="img-zoom h-full w-full object-contain"
                    />
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#C2185B]">
                    {product.brand === 'Otras marcas' ? t.brandOther : product.brand}
                  </span>
                  <h3 className="t-h3 text-[#141113] line-clamp-2 mt-0.5 group-hover:text-[#5E1168] transition-colors">
                    {product.name}
                  </h3>
                  <span className="tabular-price text-sm font-semibold text-[#5E1168] mt-1.5">
                    {formatEUR(product.price)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3B. CONOCE A MARÍA (RETRATO B&N + HISTORIA DESPLEGABLE) */}
        <MariaSection base={base} />

        {/* 4. EXPLORAR POR NECESIDAD (sin cajas ni bordes) */}
        <section className="reveal py-12 lg:py-20 bg-[#FCEAEF]/70 border-b border-[#EADAE2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-7">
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

        {/* 5. SELECCIÓN DESTACADA ESTILO MINIMALISTA SOBRE VAINILLA */}
        <section className="reveal py-12 lg:py-20 bg-[#FFF9F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-1.5">
                  {t.featuredEyebrow}
                </p>
                <h2 className="t-h2 text-[#141113]">{t.featuredTitle}</h2>
              </div>
              <a
                href={withBase(base, '/catalogo/')}
                className="btn-press h-11 px-6 rounded-md bg-[#5E1168] text-white text-xs sm:text-sm font-semibold hover:bg-[#E91E63] inline-flex items-center justify-center gap-2 self-start sm:self-auto"
              >
                <span>{t.featuredViewAll(products.length)}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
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

        {/* 6. QUÉ DICEN DE NOSOTROS (RESEÑAS REALES) */}
        <TestimonialsSection base={base} />

        {/* 7. PREGUNTAS FRECUENTES (FAQ E-COMMERCE) */}
        <FaqSection base={base} />

        {/* 8. CARRUSEL EN BUCLE CON AUTOPLAY DE VÍDEOS TIKTOK @hair.co38 */}
        <TikTokCarousel base={base} />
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

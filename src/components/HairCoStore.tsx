import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import {
  formatEUR,
  withBase,
  type CartItem,
  type Product,
  type Taxonomy,
} from '../types/store';
import { CartDrawer } from './CartDrawer';
import { FilterDrawer } from './FilterDrawer';
import { HairQuizDialog } from './HairQuizDialog';
import { NavDrawer } from './NavDrawer';
import { ProductCard } from './ProductCard';
import { ProductCarousel } from './ProductCarousel';
import { QuickViewDialog } from './QuickViewDialog';

interface HairCoStoreProps {
  products: Product[];
  taxonomy: Taxonomy;
  base: string;
}

const REAL_REVIEWS = [
  {
    name: 'Lucia Sandoval',
    product: 'Champú Ají + Mascarilla Bomba Capilar',
    text: 'Después de usar el Champú Ají y la mascarilla bomba capilar ritual botánico, mi pelo quedó esponjoso y hermoso. Incluso si no me lavo el cabello durante 5 días, permanece liso. ¡Me encantan!',
  },
  {
    name: 'Karla Maria Venegas',
    product: 'Champú Control Grasa',
    text: 'Ofrece una calidad confiable para el uso diario. Limpia el cuero cabelludo, reduciendo la caspa y manteniéndolo fresco y saludable. Es suave y deja una fragancia ligera y limpia.',
  },
  {
    name: 'Juan Gabriel Estevez',
    product: 'Cuidado Capilar Hair Co.',
    text: 'La calidad, el tamaño y el empaque cumplieron todas mis expectativas. Tiene un aroma limpio y fresco muy agradable y se puede usar en todo tipo de cabello. Lo recomiendo ampliamente.',
  },
];

const CART_STORAGE_KEY = 'hairco_demo_cart_v2';

export default function HairCoStore({ products, taxonomy, base }: HairCoStoreProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [selectedNeed, setSelectedNeed] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [onlyKits, setOnlyKits] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const catalogRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Cart persistence
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed: Array<{ id: number; quantity: number }> = JSON.parse(saved);
        const restored: CartItem[] = [];
        for (const entry of parsed) {
          const found = products.find((p) => p.id === entry.id);
          if (found && entry.quantity > 0) restored.push({ product: found, quantity: entry.quantity });
        }
        setCart(restored);
      }
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart.map((c) => ({ id: c.product.id, quantity: c.quantity })))
      );
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const addToCart = (product: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    setToast(`Añadido: ${product.name}`);
  };

  const addMultipleToCart = (itemsToAdd: Product[]) => {
    setCart((prev) => {
      const next = [...prev];
      for (const product of itemsToAdd) {
        const idx = next.findIndex((i) => i.product.id === product.id);
        if (idx >= 0) next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        else next.push({ product, quantity: 1 });
      }
      return next;
    });
    setToast(`Rutina añadida (${itemsToAdd.length} prod.)`);
    setCartOpen(true);
  };

  const updateCartQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const totalCartItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  // Representative real product images for brands & needs (visual cards, zero generic icon boxes)
  const brandShowcase = useMemo(() => {
    const preferred = ['Anyeluz', 'Milagros', 'Click Hair', 'Origen Botánico', 'Ritual Botánico', 'Kaba'];
    return preferred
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

  const needShowcase = useMemo(() => {
    const usedIds = new Set<number>();
    return taxonomy.needs
      .filter((n) => n.id !== 'corporal')
      .slice(0, 6)
      .map((need) => {
        const sample =
          products.find((p) => p.needs.includes(need.id) && p.mainImage && !usedIds.has(p.id) && p.isBestSeller) ||
          products.find((p) => p.needs.includes(need.id) && p.mainImage && !usedIds.has(p.id)) ||
          products.find((p) => p.needs.includes(need.id) && p.mainImage);
        if (sample) usedIds.add(sample.id);
        return { ...need, image: sample?.mainImage || '' };
      });
  }, [products, taxonomy.needs]);

  const bestSellers = useMemo(() => products.filter((p) => p.isBestSeller).slice(0, 8), [products]);
  const kitHighlights = useMemo(() => products.filter((p) => p.isKit).slice(0, 8), [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedBrand !== 'ALL' && p.brand !== selectedBrand) return false;
      if (selectedNeed !== 'ALL' && !p.needs.includes(selectedNeed)) return false;
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (onlyKits && !p.isKit) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.shortDescription} ${p.fullDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    return [...list].sort((a, b) => {
      const sa = (a.isBestSeller ? 4 : 0) + (a.isKit ? 2 : 0);
      const sb = (b.isBestSeller ? 4 : 0) + (b.isKit ? 2 : 0);
      if (sb !== sa) return sb - sa;
      return a.code.localeCompare(b.code);
    });
  }, [products, searchQuery, selectedBrand, selectedNeed, selectedCategory, onlyKits, sortBy]);

  const activeFilterCount =
    (selectedBrand !== 'ALL' ? 1 : 0) +
    (selectedNeed !== 'ALL' ? 1 : 0) +
    (selectedCategory !== 'ALL' ? 1 : 0) +
    (onlyKits ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0 || searchQuery.trim() !== '';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedBrand('ALL');
    setSelectedNeed('ALL');
    setSelectedCategory('ALL');
    setOnlyKits(false);
    setSortBy('featured');
  };

  const scrollToEl = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const applyBrand = (brand: string) => {
    clearFilters();
    setSelectedBrand(brand);
    scrollToEl('#catalogo');
  };

  const applyNeed = (needId: string) => {
    clearFilters();
    setSelectedNeed(needId);
    scrollToEl('#catalogo');
  };

  const applyKits = () => {
    clearFilters();
    setOnlyKits(true);
    scrollToEl('#catalogo');
  };

  const focusSearch = () => {
    scrollToEl('#catalogo');
    setTimeout(() => searchInputRef.current?.focus(), 350);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSent(true);
    setNewsletterEmail('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#121212]">
      {/* Announcement bar (Zenaro pink style) */}
      <div className="announcement-bar text-white text-[12px] sm:text-[13px] font-semibold py-2 px-4 text-center">
        Envío gratis en Península y Baleares desde 45 € <span aria-hidden="true">💜</span>
      </div>

      {/* Sticky Header (exact Zenaro mobile layout with official Hair Co. logo) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EFE6EC]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-2">
          {/* Left: Hamburger (mobile) or Logo (desktop) */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden h-11 w-11 -ml-1 inline-flex items-center justify-center rounded-full text-[#121212] hover:bg-[#FDF2F7] cursor-pointer"
            >
              <Menu className="h-6 w-6 stroke-[1.8]" />
            </button>

            <a href="#inicio" className="hidden lg:inline-flex items-center shrink-0" aria-label="Hair Co. Inicio">
              <img
                src={withBase(base, '/images/logo-hairco-light.webp')}
                alt="Hair Co."
                className="h-[58px] w-auto object-contain"
              />
            </a>
          </div>

          {/* Center: Hair Co. real logo on mobile / Nav links on desktop */}
          <a href="#inicio" className="lg:hidden inline-flex items-center justify-center" aria-label="Hair Co. Inicio">
            <img
              src={withBase(base, '/images/logo-hairco-light.webp')}
              alt="Hair Co."
              className="h-[52px] w-auto object-contain"
            />
          </a>

          <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-7 text-sm font-semibold text-[#121212]">
            <a href="#marcas" className="hover:text-[#E91E63] transition-colors">
              Marcas
            </a>
            <a href="#necesidades" className="hover:text-[#E91E63] transition-colors">
              Necesidades
            </a>
            <button type="button" onClick={applyKits} className="hover:text-[#E91E63] transition-colors cursor-pointer">
              Kits y Dúos
            </button>
            <a href="#catalogo" className="hover:text-[#E91E63] transition-colors">
              Catálogo (64)
            </a>
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F7] border border-[#F09BC2] px-3.5 py-1.5 text-[#5E1168] hover:border-[#E91E63] transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E91E63]" />
              Test Capilar
            </button>
          </nav>

          {/* Right: Search & Cart */}
          <div className="flex items-center gap-0.5 sm:gap-2">
            <button
              type="button"
              onClick={focusSearch}
              aria-label="Buscar productos"
              className="h-11 w-11 inline-flex items-center justify-center rounded-full text-[#121212] hover:bg-[#FDF2F7] hover:text-[#5E1168] transition-colors cursor-pointer"
            >
              <Search className="h-5 w-5 stroke-[1.9]" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir carrito (${totalCartItems} artículos)`}
              className="relative h-11 px-2.5 sm:px-4 rounded-full inline-flex items-center gap-2 text-[#121212] lg:bg-[#5E1168] lg:text-white lg:hover:bg-[#E91E63] transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-5 w-5 stroke-[1.9]" />
              <span className="hidden lg:inline text-xs font-bold">Carrito</span>
              <span className="tabular-price absolute top-1.5 right-0.5 lg:static inline-flex h-[18px] min-w-[18px] lg:h-5 lg:min-w-[20px] items-center justify-center rounded-full bg-[#5E1168] lg:bg-white px-1 text-[10px] lg:text-[11px] font-bold text-white lg:text-[#5E1168]">
                {totalCartItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="inicio" className="flex-1">
        {/* HERO & INTRO — Inspired directly by Musa's Zenaro mobile screenshot + Hair Co. Brand Brief */}
        <section className="overflow-hidden border-b border-[#EFE6EC]">
          <div className="grid lg:grid-cols-12 lg:min-h-[540px] xl:min-h-[600px]">
            {/* Studio Photo — crisp, zero washed-out overlay */}
            <div className="lg:col-span-6 lg:order-2 relative bg-[#EFEFEF] aspect-[4/3.6] sm:aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden">
              <img
                src={withBase(base, '/images/hero-studio.jpg')}
                alt="Mujer con cabello brillante e hidratado sosteniendo champú botánico colombiano Hair Co."
                fetchPriority="high"
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Intro Block — Blush #FDF2F7 + Ciruela #5E1168 + Colombian Tricolor */}
            <div className="lg:col-span-6 lg:order-1 hero-blush-bg flex items-center justify-center px-5 py-9 sm:px-10 sm:py-12 lg:px-14 text-center lg:text-left">
              <div className="max-w-lg mx-auto lg:mx-0">
                <p className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#5E1168] mb-2.5">
                  Palma de Mallorca · España
                </p>

                <h1 className="hero-headline font-extrabold uppercase text-[#5E1168]">
                  Cuidado capilar
                  <br />
                  <span>
                    <span className="text-[#EAB308]">COLOM</span>
                    <span className="text-[#185AE1]">BI</span>
                    <span className="text-[#DC1834]">ANO</span>
                  </span>
                </h1>

                <p className="hero-subcopy mt-3.5 text-[#5E1168]/90 font-medium max-w-md mx-auto lg:mx-0">
                  Descubre <strong>64 productos originales</strong> para hidratar, reparar y darle vida a tu cabello.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToEl('#marcas')}
                    className="h-12 px-7 rounded-xl bg-[#5E1168] text-white text-sm sm:text-[15px] font-bold tracking-wide shadow-[0_8px_20px_rgba(94,17,104,0.25)] hover:bg-[#E91E63] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Explorar marcas
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuizOpen(true)}
                    className="h-12 px-5 rounded-xl bg-white border-2 border-[#5E1168]/25 text-[#5E1168] text-sm font-bold hover:border-[#E91E63] hover:text-[#E91E63] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-[#E91E63]" />
                    Test Capilar 30s
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EXPLORA NUESTRAS MARCAS (right after hero just like Zenaro screenshot!) */}
        <section id="marcas" className="scroll-mt-20 py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8">
            <h2 className="section-heading font-extrabold text-[#121212]">
              Explora nuestras marcas
            </h2>
            <p className="mt-1.5 text-sm text-[#6C636A]">
              Encuentra tus marcas colombianas favoritas en un solo lugar.
            </p>
          </div>

          <div className="snap-track gap-3 sm:gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6">
            {brandShowcase.map((brand) => (
              <button
                key={brand.name}
                type="button"
                onClick={() => applyBrand(brand.name)}
                className="snap-item w-[39vw] max-w-[160px] lg:w-auto lg:max-w-none group hover-lift flex flex-col items-center rounded-2xl bg-[#FDF2F7]/70 border border-[#EFE6EC] p-3 text-center hover:border-[#E91E63] hover:bg-white transition-all cursor-pointer"
              >
                <div className="w-full aspect-square rounded-xl bg-white p-2 mb-2.5 flex items-center justify-center border border-[#F3ECF0] overflow-hidden">
                  {brand.image && (
                    <img
                      src={withBase(base, brand.image)}
                      alt={brand.name}
                      loading="lazy"
                      className="img-zoom h-full w-full object-contain"
                    />
                  )}
                </div>
                <span className="text-sm font-extrabold text-[#5E1168] group-hover:text-[#E91E63] transition-colors leading-tight">
                  {brand.name}
                </span>
                <span className="text-[11px] font-medium text-[#6C636A] mt-0.5">
                  {brand.count} productos
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* TRUST PILLARS (Compact 2×2 mobile / 4×1 desktop) */}
        <section className="border-y border-[#EFE6EC] bg-[#FDF2F7]/55">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-full bg-white border border-[#EFE6EC] inline-flex items-center justify-center text-[#E91E63] shrink-0">
                <Truck className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#121212] leading-tight">Envío 24–48h</p>
                <p className="text-[11px] text-[#6C636A]">Gratis desde 45 €</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-full bg-white border border-[#EFE6EC] inline-flex items-center justify-center text-[#E91E63] shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#121212] leading-tight">100% Originales</p>
                <p className="text-[11px] text-[#6C636A]">Directo de Colombia</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-full bg-white border border-[#EFE6EC] inline-flex items-center justify-center text-[#E91E63] shrink-0">
                <MessageCircle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#121212] leading-tight">Asesoría Palma</p>
                <p className="text-[11px] text-[#6C636A]">656 554 489</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-full bg-white border border-[#EFE6EC] inline-flex items-center justify-center text-[#E91E63] shrink-0">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#121212] leading-tight">Pago seguro</p>
                <p className="text-[11px] text-[#6C636A] truncate">Square & WhatsApp</p>
              </div>
            </div>
          </div>
        </section>

        {/* LOS MÁS VENDIDOS (Carousel scroll-snap on mobile) */}
        <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E91E63] mb-1">
                Favoritos Hair Co.
              </p>
              <h2 className="section-heading font-extrabold text-[#121212]">
                Los más vendidos
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                clearFilters();
                scrollToEl('#catalogo');
              }}
              className="text-xs sm:text-sm font-bold text-[#5E1168] inline-flex items-center gap-0.5 hover:text-[#E91E63] shrink-0 cursor-pointer"
            >
              Ver todo
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <ProductCarousel
            id="carousel-bestsellers"
            label="Los más vendidos"
            products={bestSellers}
            base={base}
            onQuickView={setQuickViewProduct}
            onAddToCart={addToCart}
          />
        </section>

        {/* COMPRA POR NECESIDAD (Milagros Beauty — real product photography!) */}
        <section id="necesidades" className="scroll-mt-20 py-10 sm:py-14 bg-[#FDF2F7]/70 border-y border-[#EFE6EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E91E63] mb-1">
                  Elige según tu cabello
                </p>
                <h2 className="section-heading font-extrabold text-[#121212]">
                  Compra por necesidad
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setQuizOpen(true)}
                className="text-xs sm:text-sm font-bold text-[#5E1168] inline-flex items-center gap-1 hover:text-[#E91E63] self-start sm:self-auto cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#E91E63]" />
                ¿Dudas? Haz el test
              </button>
            </div>

            <div className="snap-track gap-3 sm:gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 md:grid md:grid-cols-2 lg:grid-cols-3">
              {needShowcase.map((need) => (
                <button
                  key={need.id}
                  type="button"
                  onClick={() => applyNeed(need.id)}
                  className="snap-item w-[74vw] max-w-[280px] md:w-auto md:max-w-none group hover-lift flex items-center gap-3.5 rounded-2xl bg-white border border-[#EFE6EC] p-3 text-left hover:border-[#5E1168] transition-all cursor-pointer"
                >
                  <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-xl bg-[#FDF2F7] p-1.5 flex items-center justify-center border border-[#F3ECF0] overflow-hidden">
                    {need.image && (
                      <img
                        src={withBase(base, need.image)}
                        alt={need.label}
                        loading="lazy"
                        className="img-zoom h-full w-full object-contain"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#E91E63]">
                      {need.count} productos
                    </span>
                    <h3 className="text-base font-extrabold text-[#5E1168] group-hover:text-[#E91E63] transition-colors leading-tight mt-0.5">
                      {need.label}
                    </h3>
                    <p className="text-xs text-[#6C636A] line-clamp-2 mt-1">
                      {need.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#5E1168] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* KITS Y DÚOS DE RUTINA (Milagros + Zenaro) */}
        <section id="kits" className="scroll-mt-20 py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E91E63] mb-1">
                Rutinas completas
              </p>
              <h2 className="section-heading font-extrabold text-[#121212]">
                Kits y dúos
              </h2>
            </div>
            <button
              type="button"
              onClick={applyKits}
              className="text-xs sm:text-sm font-bold text-[#5E1168] inline-flex items-center gap-0.5 hover:text-[#E91E63] shrink-0 cursor-pointer"
            >
              Ver los {taxonomy.totalKits}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <ProductCarousel
            id="carousel-kits"
            label="Kits y dúos"
            products={kitHighlights}
            base={base}
            onQuickView={setQuickViewProduct}
            onAddToCart={addToCart}
          />
        </section>

        {/* TEST CAPILAR 30S BANNER */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#5E1168] via-[#4B0E54] to-[#E91E63] text-white p-6 sm:p-10 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_14px_34px_rgba(94,17,104,0.22)]">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] mb-3">
                <Sparkles className="h-3.5 w-3.5 text-[#FCD116]" />
                Asesoría en 30 segundos
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold leading-tight">
                ¿No sabes qué línea elegir para tu cabello?
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-white/90 leading-relaxed">
                Responde 2 preguntas rápidas y te recomendamos al instante una rutina de 3 productos reales de Hair Co.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="h-12 sm:h-13 px-7 rounded-full bg-white text-[#5E1168] text-sm font-extrabold hover:bg-[#FDF2F7] transition-colors inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <span>Hacer Test Capilar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* CATÁLOGO COMPLETO (64 PRODUCTOS) — True Mobile-First 2-col Grid */}
        <section
          id="catalogo"
          ref={catalogRef}
          className="scroll-mt-16 py-10 sm:py-14 bg-[#FAF8FA] border-t border-[#EFE6EC]"
        >
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-3 mb-4 sm:mb-6 px-0.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E91E63] mb-1">
                  Catálogo completo
                </p>
                <h2 className="section-heading font-extrabold text-[#121212]">
                  Todos los productos
                </h2>
              </div>
              <span className="tabular-price text-xs sm:text-sm font-semibold text-[#5E1168] bg-white border border-[#EFE6EC] rounded-full px-3 py-1">
                {filteredProducts.length} / {products.length}
              </span>
            </div>

            {/* Compact sticky-friendly toolbar */}
            <div className="rounded-2xl bg-white border border-[#EFE6EC] p-3 sm:p-4 mb-4 sm:mb-6 space-y-3 shadow-[0_2px_8px_rgba(94,17,104,0.03)]">
              <div className="flex flex-col md:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#6C636A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar champú, cebolla, romero, miel..."
                    aria-label="Buscar en el catálogo"
                    className="w-full h-11 rounded-full bg-[#FAF8FA] border border-[#EFE6EC] pl-10 pr-4 text-sm text-[#121212] placeholder:text-[#6C636A] focus:outline-none focus:border-[#5E1168]"
                  />
                </div>

                <div className="grid grid-cols-2 sm:flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFilterOpen(true)}
                    className={`h-11 px-4 rounded-full border text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                      activeFilterCount > 0
                        ? 'bg-[#5E1168] border-[#5E1168] text-white'
                        : 'bg-white border-[#DFCFE0] text-[#5E1168] hover:border-[#5E1168]'
                    }`}
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    <span>
                      Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                  </button>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    aria-label="Ordenar productos"
                    className="h-11 px-3.5 rounded-full border border-[#DFCFE0] bg-white text-sm font-semibold text-[#121212] focus:outline-none focus:border-[#5E1168] cursor-pointer"
                  >
                    <option value="featured">Destacados</option>
                    <option value="price-asc">Precio ↑</option>
                    <option value="price-desc">Precio ↓</option>
                    <option value="name">A – Z</option>
                  </select>
                </div>
              </div>

              {/* Compact swipeable quick filter pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={clearFilters}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                    !hasActiveFilters
                      ? 'bg-[#5E1168] border-[#5E1168] text-white'
                      : 'bg-[#FAF8FA] border-[#EFE6EC] text-[#4A4449]'
                  }`}
                >
                  Todos ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyKits((v) => !v)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                    onlyKits
                      ? 'bg-[#E91E63] border-[#E91E63] text-white'
                      : 'bg-[#FAF8FA] border-[#EFE6EC] text-[#4A4449]'
                  }`}
                >
                  Kits y Dúos ({taxonomy.totalKits})
                </button>
                {brandShowcase.map((b) => (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => setSelectedBrand((prev) => (prev === b.name ? 'ALL' : b.name))}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                      selectedBrand === b.name
                        ? 'bg-[#5E1168] border-[#5E1168] text-white'
                        : 'bg-white border-[#EFE6EC] text-[#4A4449] hover:border-[#E91E63]'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F3ECF0] text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {selectedBrand !== 'ALL' && (
                      <span className="rounded-full bg-[#FDF2F7] text-[#5E1168] font-semibold px-2.5 py-0.5">
                        {selectedBrand}
                      </span>
                    )}
                    {selectedNeed !== 'ALL' && (
                      <span className="rounded-full bg-[#FDF2F7] text-[#E91E63] font-semibold px-2.5 py-0.5">
                        {taxonomy.needs.find((n) => n.id === selectedNeed)?.shortLabel}
                      </span>
                    )}
                    {selectedCategory !== 'ALL' && (
                      <span className="rounded-full bg-[#F5EAF7] text-[#5E1168] font-semibold px-2.5 py-0.5">
                        {selectedCategory}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-bold text-[#E91E63] hover:underline cursor-pointer"
                  >
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>

            {/* 2-col Mobile / 3-col Tablet / 4-col Desktop Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#EFE6EC] py-14 px-5 text-center">
                <p className="font-editorial text-2xl font-bold text-[#5E1168]">
                  Sin resultados con esos filtros
                </p>
                <p className="mt-2 text-sm text-[#6C636A]">
                  Prueba limpiando los filtros o buscando otro ingrediente.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 h-11 px-6 rounded-full bg-[#5E1168] text-white text-sm font-bold hover:bg-[#E91E63] cursor-pointer"
                >
                  Ver los {products.length} productos
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    base={base}
                    onQuickView={setQuickViewProduct}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RESEÑAS REALES */}
        <section className="py-12 sm:py-16 bg-white border-t border-[#EFE6EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E91E63] mb-1">
                Opiniones verificadas
              </p>
              <h2 className="section-heading font-extrabold text-[#121212]">
                Lo que dicen en Hair Co.
              </h2>
            </div>

            <div className="snap-track gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 md:grid md:grid-cols-3">
              {REAL_REVIEWS.map((review) => (
                <blockquote
                  key={review.name}
                  className="snap-item w-[84vw] max-w-[340px] md:w-auto md:max-w-none rounded-2xl bg-[#FDF2F7]/70 border border-[#EFE6EC] p-5 sm:p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-0.5 text-[#E91E63] mb-3" aria-label="5 de 5 estrellas">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-[#4A4449]">
                      “{review.text}”
                    </p>
                  </div>
                  <footer className="mt-5 pt-3 border-t border-[#EFE6EC]">
                    <p className="text-sm font-extrabold text-[#5E1168]">{review.name}</p>
                    <p className="text-xs text-[#6C636A]">{review.product}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER NEGRO #000000 con Logo Oficial Hair Co. Dark (tricolor "Co.") */}
      <footer className="bg-[#000000] text-white pt-12 pb-8 safe-pb">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/15">
            <div>
              <img
                src={withBase(base, '/images/logo-hairco-dark.webp')}
                alt="Hair Co."
                className="h-24 w-auto object-contain mb-3"
              />
              <p className="text-sm text-white/75 leading-relaxed max-w-xs">
                Productos capilares colombianos originales en Palma de Mallorca, con envíos rápidos a toda España.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F09BC2] mb-3.5">
                Tienda
              </h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li><a href="#marcas" className="hover:text-[#F09BC2]">Nuestras marcas</a></li>
                <li><a href="#necesidades" className="hover:text-[#F09BC2]">Por necesidad</a></li>
                <li><a href="#kits" className="hover:text-[#F09BC2]">Kits y dúos</a></li>
                <li><a href="#catalogo" className="hover:text-[#F09BC2]">Catálogo completo (64)</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F09BC2] mb-3.5">
                Contacto
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#E91E63] shrink-0 mt-0.5" />
                  <span>Palma de Mallorca, Baleares</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#E91E63] shrink-0" />
                  <a href="tel:+34656554489" className="hover:text-white">656 554 489</a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#E91E63] shrink-0" />
                  <a href="mailto:info@hairco.net" className="hover:text-white">info@hairco.net</a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F09BC2] mb-3.5">
                Novedades 💜
              </h3>
              <p className="text-sm text-white/75 mb-3">
                Sé la primera en enterarte de nuevos kits y ofertas.
              </p>
              {newsletterSent ? (
                <p className="text-sm font-semibold text-[#F09BC2]">
                  ¡Suscrita! Te avisaremos muy pronto.
                </p>
              ) : (
                <form onSubmit={handleNewsletter} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Tu email"
                    aria-label="Correo electrónico"
                    className="flex-1 min-w-0 h-11 rounded-full bg-white/10 border border-white/20 px-4 text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-[#F09BC2]"
                  />
                  <button
                    type="submit"
                    className="h-11 px-4 rounded-full bg-[#E91E63] text-white text-xs font-bold hover:bg-[#F09BC2] hover:text-[#121212] transition-colors cursor-pointer shrink-0"
                  >
                    Enviar
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60 text-center sm:text-left">
            <p>© 2026 Hair Co. · Palma de Mallorca, España.</p>
            <p>Demo interactiva · Catálogo real (64 productos)</p>
          </div>
        </div>
      </footer>

      {/* Native <dialog> Overlays */}
      <NavDrawer
        open={navOpen}
        base={base}
        totalProducts={products.length}
        totalKits={taxonomy.totalKits}
        onClose={() => setNavOpen(false)}
        onNavigate={scrollToEl}
        onOpenQuiz={() => setQuizOpen(true)}
        onOpenKits={applyKits}
      />

      <FilterDrawer
        open={filterOpen}
        taxonomy={taxonomy}
        selectedBrand={selectedBrand}
        selectedNeed={selectedNeed}
        selectedCategory={selectedCategory}
        onlyKits={onlyKits}
        resultCount={filteredProducts.length}
        onClose={() => setFilterOpen(false)}
        onBrandChange={setSelectedBrand}
        onNeedChange={setSelectedNeed}
        onCategoryChange={setSelectedCategory}
        onOnlyKitsChange={setOnlyKits}
        onClearAll={clearFilters}
      />

      <QuickViewDialog
        product={quickViewProduct}
        base={base}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={addToCart}
      />

      <CartDrawer
        open={cartOpen}
        base={base}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClear={() => setCart([])}
      />

      <HairQuizDialog
        open={quizOpen}
        base={base}
        products={products}
        onClose={() => setQuizOpen(false)}
        onAddMultiple={addMultipleToCart}
        onQuickView={setQuickViewProduct}
      />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#121212] text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-xl border border-white/15 flex items-center gap-2 max-w-[92vw]"
        >
          <Check className="h-4 w-4 text-[#F09BC2] shrink-0" />
          <span className="truncate">{toast}</span>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="ml-1 underline text-[#F09BC2] shrink-0 cursor-pointer"
          >
            Ver
          </button>
        </div>
      )}
    </div>
  );
}

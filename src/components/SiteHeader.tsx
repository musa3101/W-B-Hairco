import { useEffect, useState } from 'react';
import { Menu, MessageCircle, Search, ShoppingBag, Truck, X } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import {
  loadCart,
  saveCatalogState,
  STORE_EVENT,
} from '../lib/storeMemory';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import { withBase, type Product } from '../types/store';

interface SiteHeaderProps {
  base: string;
  products: Product[];
  activePage: 'home' | 'catalog' | 'checkout' | 'info';
  onOpenCart: () => void;
}

export function SiteHeader({
  base,
  products,
  activePage,
  onOpenCart,
}: SiteHeaderProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [cartCount, setCartCount] = useState(0);
  const [badgePop, setBadgePop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let prev = -1;
    const sync = () => {
      const items = loadCart(products);
      const next = items.reduce((sum, i) => sum + i.quantity, 0);
      if (prev >= 0 && next > prev) {
        setBadgePop(true);
        window.setTimeout(() => setBadgePop(false), 360);
      }
      prev = next;
      setCartCount(next);
    };
    sync();
    window.addEventListener(STORE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [products]);

  useEffect(() => {
    if (!menuOpen) return;
    lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockBodyScroll();
    };
  }, [menuOpen]);

  const homeUrl = withBase(base, '/');
  const catalogUrl = withBase(base, '/catalogo/');
  const brandsUrl = withBase(base, '/#marcas');
  const reviewsUrl = withBase(base, '/#resenas');
  const faqUrl = withBase(base, '/#faq');
  const shippingUrl = withBase(base, '/envios-y-devoluciones/');

  const goSearch = () => {
    if (activePage === 'catalog') {
      const el = document.getElementById('catalog-search') as HTMLInputElement | null;
      el?.focus();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    } else {
      saveCatalogState({ scrollY: 0 });
      window.location.href = `${catalogUrl}?focus=search`;
    }
  };

  return (
    <>
      <div className="announcement-bar text-white text-[11px] sm:text-xs font-medium tracking-wide py-2 px-4 text-center flex items-center justify-center gap-2">
        <Truck className="h-3.5 w-3.5 shrink-0 hidden sm:inline" aria-hidden="true" />
        <span>{t.announcement}</span>
      </div>

      <header className="sticky top-0 z-40 bg-[#FDF2F7]/94 backdrop-blur-md border-b border-[#EADAE2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-3">
          {/* Izquierda: Menú móvil / Logo prioritario en desktop */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t.navOpenMenu}
              className="lg:hidden btn-press h-11 w-11 -ml-2 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
            >
              <Menu className="h-5 w-5 stroke-[1.7]" />
            </button>

            <a
              href={homeUrl}
              aria-label={t.navHomeAria}
              className="hidden lg:inline-flex items-center gap-3 shrink-0 group"
            >
              <img
                src={withBase(base, '/images/logo-hairco-light.webp')}
                alt="Hair Co."
                className="h-14 w-auto object-contain motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-[1.03]"
              />
            </a>
          </div>

          {/* Centro: Logo prioritario en móvil / Navegación limpia en desktop */}
          <a
            href={homeUrl}
            aria-label={t.navHomeAria}
            className="lg:hidden inline-flex items-center justify-center shrink-0"
          >
            <img
              src={withBase(base, '/images/logo-hairco-light.webp')}
              alt="Hair Co."
              className="h-[52px] sm:h-14 w-auto object-contain"
            />
          </a>

          <nav
            aria-label={t.navMainAria}
            className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#4A4248]"
          >
            <a
              href={homeUrl}
              className={`transition-colors hover:text-[#5E1168] ${
                activePage === 'home' ? 'text-[#5E1168] font-bold' : ''
              }`}
            >
              {t.navHome}
            </a>
            <a
              href={catalogUrl}
              className={`transition-colors hover:text-[#5E1168] ${
                activePage === 'catalog' ? 'text-[#5E1168] font-bold' : ''
              }`}
            >
              {t.navCatalog}
            </a>
            <a href={brandsUrl} className="transition-colors hover:text-[#5E1168]">
              {t.navBrands}
            </a>
            <a href={reviewsUrl} className="transition-colors hover:text-[#5E1168]">
              {t.navReviews}
            </a>
            <a href={faqUrl} className="transition-colors hover:text-[#5E1168]">
              {t.navFaq}
            </a>
          </nav>

          {/* Derecha: Búsqueda + Cesta minimalista */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={goSearch}
              aria-label={t.navSearchAria}
              className="btn-press h-11 w-11 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.7]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={t.navBagAria(cartCount)}
              className="btn-press relative h-11 px-2 inline-flex items-center gap-1.5 text-[#141113] hover:text-[#5E1168] cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.7]" />
              <span className="hidden lg:inline text-sm font-medium">
                {t.navBag}
              </span>
              <span
                aria-hidden="true"
                className={`tabular-price text-xs font-bold text-[#C2185B] ${
                  badgePop ? 'badge-pop' : ''
                }`}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Menú móvil deslizable limpio */}
      {menuOpen && (
        <div
          className="overlay-backdrop"
          onClick={() => setMenuOpen(false)}
          role="presentation"
        >
          <aside
            className="panel-left bg-[#FFFDFB] flex flex-col shadow-2xl border-r border-[#EADAE2]"
            onClick={(e) => e.stopPropagation()}
            aria-label="Menú móvil"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EADAE2] bg-[#FDF2F7]">
              <img
                src={withBase(base, '/images/logo-hairco-light.webp')}
                alt="Hair Co."
                className="h-12 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t.navCloseMenu}
                className="btn-press h-10 w-10 inline-flex items-center justify-center text-[#5E1168] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="colombia-divider" aria-hidden="true" />

            <nav className="flex-1 overflow-y-auto px-5 py-3 flex flex-col divide-y divide-[#F3ECF0]">
              <a
                href={homeUrl}
                onClick={() => setMenuOpen(false)}
                className={`py-3.5 text-sm font-medium transition-colors ${
                  activePage === 'home' ? 'text-[#5E1168] font-bold' : 'text-[#141113]'
                }`}
              >
                {t.navHome}
              </a>
              <a
                href={catalogUrl}
                onClick={() => setMenuOpen(false)}
                className={`py-3.5 text-sm font-medium transition-colors ${
                  activePage === 'catalog' ? 'text-[#5E1168] font-bold' : 'text-[#141113]'
                }`}
              >
                {t.navCatalog}
              </a>
              <a
                href={`${catalogUrl}?kits=1`}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-sm font-medium text-[#141113]"
              >
                {t.navKits}
              </a>
              <a
                href={brandsUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-sm font-medium text-[#141113]"
              >
                {t.navBrandsFull}
              </a>
              <a
                href={reviewsUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-sm font-medium text-[#141113]"
              >
                {t.navReviewsFull}
              </a>
              <a
                href={faqUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-sm font-medium text-[#141113]"
              >
                {t.navFaqFull}
              </a>
              <a
                href={shippingUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-sm font-medium text-[#141113]"
              >
                {t.navShipping}
              </a>
            </nav>

            <div className="border-t border-[#EADAE2] p-5 safe-pb bg-[#FDF2F7]/70 space-y-3">
              <a
                href="https://wa.me/34656554489"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#5E1168] hover:text-[#E91E63] underline underline-offset-4"
              >
                <MessageCircle className="h-4 w-4 text-[#E91E63]" />
                <span>{t.navWhatsApp}</span>
              </a>
              <div className="text-xs text-[#685E65]">
                <p className="font-semibold text-[#141113]">Hair Co. · Palma de Mallorca</p>
                <p className="mt-0.5">info@hairco.net · +34 656 554 489</p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

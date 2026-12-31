import { useEffect, useRef, useState } from 'react';
import { Search, ShoppingBag, Truck } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import {
  loadCart,
  saveCatalogState,
  STORE_EVENT,
} from '../lib/storeMemory';
import { withBase, type Product } from '../types/store';
import { ImmersiveFullscreenNav, type ImmersiveNavLink } from './ui/immersive-full-screen-nav';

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
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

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

  const homeUrl = withBase(base, '/');
  const catalogUrl = withBase(base, '/catalogo/');
  const brandsUrl = withBase(base, '/#marcas');
  const reviewsUrl = withBase(base, '/#resenas');
  const faqUrl = withBase(base, '/#faq');
  const shippingUrl = withBase(base, '/envios-y-devoluciones/');
  const mariaUrl = withBase(base, '/maria/');

  const navLinks: ImmersiveNavLink[] = [
    { label: t.navHome, href: homeUrl, active: activePage === 'home' },
    {
      label: lang === 'de' ? 'Katalog' : lang === 'en' ? 'Catalog' : 'Catálogo',
      href: catalogUrl,
      active: activePage === 'catalog',
    },
    { label: t.navKits, href: `${catalogUrl}?kits=1` },
    { label: t.navBrandsFull, href: brandsUrl },
  ];

  const secondaryLinks: ImmersiveNavLink[] = [
    {
      label: lang === 'de' ? 'Über María' : lang === 'en' ? 'About María' : 'Sobre María',
      href: withBase(base, '/#maria'),
    },
    { label: t.navReviews, href: reviewsUrl },
    { label: t.navFaqFull, href: faqUrl },
    { label: t.navShipping, href: shippingUrl },
  ];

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
      <header className="sticky top-0 z-40 bg-[#F7C6DD] border-b border-[#E8B1CC] pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] sm:h-[78px] lg:h-[82px] grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Izquierda: Botón menú inmersivo (móvil, tablet y ordenador) */}
          <div className="justify-self-start flex items-center min-w-0">
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t.navOpenMenu}
              aria-expanded={menuOpen}
              className="btn-press h-11 px-2 -ml-2 inline-flex items-center gap-2.5 text-[#141113] hover:text-[#5E1168] cursor-pointer transition-colors"
            >
              <span className="flex w-6 flex-col items-center justify-center gap-1.5" aria-hidden="true">
                <span className="block h-0.5 w-full bg-current transition-transform duration-300" />
                <span className="block h-0.5 w-full bg-current transition-opacity duration-300" />
                <span className="block h-0.5 w-full bg-current transition-transform duration-300" />
              </span>
              <span className="hidden lg:inline text-xs font-semibold uppercase tracking-[0.14em]">
                {lang === 'de' ? 'Menü' : lang === 'en' ? 'Menu' : 'Menú'}
              </span>
            </button>
          </div>

          {/* Centro: Logo siempre centrado en móvil, tablet y ordenador */}
          <a
            href={homeUrl}
            aria-label={t.navHomeAria}
            className="justify-self-center inline-flex items-center justify-center shrink-0 group"
          >
            <img
              src={withBase(base, '/images/header-logo-claro.webp')}
              alt="Hair Co."
              className="h-12 sm:h-14 lg:h-[62px] w-auto object-contain motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-[1.03]"
            />
          </a>

          {/* Derecha: Búsqueda + Cesta minimalista */}
          <div className="justify-self-end flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={goSearch}
              aria-label={t.navSearchAria}
              className="btn-press h-11 w-11 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
            >
              <Search className="h-5 w-5 stroke-[1.7]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={t.navBagAria(cartCount)}
              className="btn-press relative h-11 min-w-11 justify-center px-2 inline-flex items-center gap-1.5 text-[#141113] hover:text-[#5E1168] cursor-pointer"
            >
              <ShoppingBag className="h-5 w-5 stroke-[1.7]" />
              <span className="hidden lg:inline text-sm font-medium">
                {t.navBag}
              </span>
              <span
                aria-hidden="true"
                className={`tabular-price text-[13px] font-bold text-[#C2185B] ${
                  badgePop ? 'badge-pop' : ''
                }`}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {activePage === 'catalog' && (
        <div className="announcement-bar text-white text-xs sm:text-[13px] leading-snug font-medium tracking-wide py-2 px-3 sm:px-4 text-center flex items-center justify-center gap-2">
          <Truck className="h-3.5 w-3.5 shrink-0 hidden sm:inline" aria-hidden="true" />
          <span>{t.announcement}</span>
        </div>
      )}

      {/* Menú inmersivo full-screen (móvil, tablet y ordenador) */}
      <ImmersiveFullscreenNav
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        triggerRef={menuBtnRef}
        links={navLinks}
        secondaryLinks={secondaryLinks}
        brandTitle="Hair Co."
        brandLogoSrc={withBase(base, '/images/header-logo-negro.webp')}
        brandHref={homeUrl}
        ctaLabel={
          lang === 'de'
            ? 'Persönliche Beratung'
            : lang === 'en'
              ? 'Personal consultation'
              : 'Asesoramiento personal'
        }
        ctaHref={mariaUrl}
        closeLabel={t.navCloseMenu}
        ariaLabel={t.navMainAria}
        clipOrigin="left"
        overlayBg="#2A0830"
      />
    </>
  );
}

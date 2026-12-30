import { useEffect, useState } from 'react';
import { Menu, MessageCircle, Search, ShoppingBag, Truck, X } from 'lucide-react';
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
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      saveCatalogState({ scrollY: 0 });
      window.location.href = `${catalogUrl}?focus=search`;
    }
  };

  return (
    <>
      <div className="announcement-bar text-white text-[11px] sm:text-xs font-semibold tracking-wide py-2 px-4 text-center flex items-center justify-center gap-2">
        <Truck className="h-3.5 w-3.5 shrink-0 hidden sm:inline" aria-hidden="true" />
        <span>Envío gratis en Península y Baleares desde 45 € · Entrega urgente 24–72 h</span>
      </div>

      <header className="sticky top-0 z-40 bg-[#FDF2F7]/92 backdrop-blur-md border-b border-[#EFE6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-3">
          {/* Izquierda: Menú móvil / Logo prioritario en desktop */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden btn-press h-11 w-11 -ml-2 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white/80 cursor-pointer"
            >
              <Menu className="h-5 w-5 stroke-[1.8]" />
            </button>

            <a
              href={homeUrl}
              aria-label="Hair Co. Inicio"
              className="hidden lg:inline-flex items-center gap-3 shrink-0 group"
            >
              <img
                src={withBase(base, '/images/logo-hairco-light.webp')}
                alt="Hair Co."
                className="h-14 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </a>
          </div>

          {/* Centro: Logo prioritario en móvil / Navegación limpia en desktop */}
          <a
            href={homeUrl}
            aria-label="Hair Co. Inicio"
            className="lg:hidden inline-flex items-center justify-center shrink-0"
          >
            <img
              src={withBase(base, '/images/logo-hairco-light.webp')}
              alt="Hair Co."
              className="h-[52px] sm:h-14 w-auto object-contain"
            />
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#4A4248]"
          >
            <a
              href={homeUrl}
              className={`transition-colors hover:text-[#5E1168] ${
                activePage === 'home' ? 'text-[#5E1168] font-bold' : ''
              }`}
            >
              Inicio
            </a>
            <a
              href={catalogUrl}
              className={`transition-colors hover:text-[#5E1168] ${
                activePage === 'catalog' ? 'text-[#5E1168] font-bold' : ''
              }`}
            >
              Catálogo (64)
            </a>
            <a href={brandsUrl} className="transition-colors hover:text-[#5E1168]">
              Marcas
            </a>
            <a href={reviewsUrl} className="transition-colors hover:text-[#5E1168]">
              Reseñas
            </a>
            <a href={faqUrl} className="transition-colors hover:text-[#5E1168]">
              FAQ
            </a>
          </nav>

          {/* Derecha: Búsqueda + Bolsa */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={goSearch}
              aria-label="Buscar productos"
              className="btn-press h-11 w-11 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white/80 hover:text-[#5E1168] cursor-pointer"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir bolsa (${cartCount} productos)`}
              className="btn-press relative h-11 px-2.5 lg:px-4 rounded-full inline-flex items-center gap-2 text-[#141113] lg:bg-[#5E1168] lg:text-white lg:hover:bg-[#E91E63] cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.8]" />
              <span className="hidden lg:inline text-xs font-bold tracking-wide">
                Bolsa
              </span>
              <span
                className={`tabular-price absolute top-1.5 right-0.5 lg:static inline-flex h-[18px] min-w-[18px] lg:h-5 lg:min-w-[20px] items-center justify-center rounded-full bg-[#E91E63] lg:bg-white px-1 text-[10px] lg:text-[11px] font-bold text-white lg:text-[#5E1168] ${
                  badgePop ? 'badge-pop' : ''
                }`}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Menú móvil deslizable con fondo 100% congelado */}
      {menuOpen && (
        <div
          className="overlay-backdrop"
          onClick={() => setMenuOpen(false)}
          role="presentation"
        >
          <aside
            className="panel-left bg-white flex flex-col shadow-2xl border-r border-[#EFE6EC]"
            onClick={(e) => e.stopPropagation()}
            aria-label="Menú móvil"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE6EC] bg-[#FDF2F7]">
              <img
                src={withBase(base, '/images/logo-hairco-light.webp')}
                alt="Hair Co."
                className="h-12 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Cerrar menú"
                className="btn-press h-10 w-10 inline-flex items-center justify-center rounded-full bg-white border border-[#EFE6EC] text-[#5E1168] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="colombia-divider" aria-hidden="true" />

            <nav className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-1.5">
              <a
                href={homeUrl}
                onClick={() => setMenuOpen(false)}
                className={`py-3 px-4 rounded-xl text-base font-semibold transition-colors ${
                  activePage === 'home'
                    ? 'bg-[#FDF2F7] text-[#5E1168]'
                    : 'text-[#141113] hover:bg-[#FAF7F9]'
                }`}
              >
                Inicio
              </a>
              <a
                href={catalogUrl}
                onClick={() => setMenuOpen(false)}
                className={`py-3 px-4 rounded-xl text-base font-semibold transition-colors ${
                  activePage === 'catalog'
                    ? 'bg-[#FDF2F7] text-[#5E1168]'
                    : 'text-[#141113] hover:bg-[#FAF7F9]'
                }`}
              >
                Catálogo completo (64)
              </a>
              <a
                href={`${catalogUrl}?kits=1`}
                onClick={() => setMenuOpen(false)}
                className="py-3 px-4 rounded-xl text-base font-semibold text-[#141113] hover:bg-[#FAF7F9]"
              >
                Kits y Dúos
              </a>
              <a
                href={brandsUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3 px-4 rounded-xl text-base font-semibold text-[#141113] hover:bg-[#FAF7F9]"
              >
                Marcas oficiales
              </a>
              <a
                href={reviewsUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3 px-4 rounded-xl text-base font-semibold text-[#141113] hover:bg-[#FAF7F9]"
              >
                Qué dicen nuestras clientas
              </a>
              <a
                href={faqUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3 px-4 rounded-xl text-base font-semibold text-[#141113] hover:bg-[#FAF7F9]"
              >
                Preguntas frecuentes
              </a>
              <a
                href={shippingUrl}
                onClick={() => setMenuOpen(false)}
                className="py-3 px-4 rounded-xl text-base font-semibold text-[#141113] hover:bg-[#FAF7F9]"
              >
                Envíos y devoluciones
              </a>
            </nav>

            <div className="border-t border-[#EFE6EC] p-5 safe-pb bg-[#FDF2F7]/70 space-y-3">
              <a
                href="https://wa.me/34656554489"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press h-11 w-full rounded-full bg-[#5E1168] text-white text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#E91E63]"
              >
                <MessageCircle className="h-4 w-4 text-[#F09BC2]" />
                <span>Asesoría capilar por WhatsApp</span>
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

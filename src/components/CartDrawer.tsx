import { useEffect } from 'react';
import { ArrowRight, Lock, Minus, Plus, Trash2, X } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import { formatEUR, withBase, type CartItem, type Product } from '../types/store';
import { ShimmerButton } from './ui/shimmer-button';

const FREE_SHIPPING_GOAL = 45;

interface CartDrawerProps {
  open: boolean;
  base: string;
  items: CartItem[];
  suggestions?: Product[];
  onClose: () => void;
  onUpdateQty: (productId: number, delta: number) => void;
  onQuickAdd?: (product: Product) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  base,
  items,
  suggestions = [],
  onClose,
  onUpdateQty,
  onQuickAdd,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockBodyScroll();
    };
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const remaining = Math.max(0, FREE_SHIPPING_GOAL - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_GOAL) * 100);

  return (
    <aside
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-[70] w-full h-[100dvh] bg-[#FFFDFB] flex flex-col"
    >
      {/* Cabecera full-screen rosa con logo Hair Co. */}
      <header className="bg-[#F7C6DD] border-b border-[#E8B1CC] pt-[env(safe-area-inset-top)] shrink-0">
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <a
            href={withBase(base, '/')}
            onClick={onClose}
            aria-label={t.navHomeAria}
            className="justify-self-start inline-flex items-center shrink-0"
          >
            <img
              src={withBase(base, '/images/header-logo-claro.webp')}
              alt="Hair Co."
              className="h-10 sm:h-11 w-auto object-contain"
            />
          </a>

          <div className="justify-self-center flex items-baseline gap-1.5">
            <h2
              id="cart-drawer-title"
              className="font-sans text-sm sm:text-base font-bold tracking-wide text-[#5E1168]"
            >
              {t.cartTitle}
            </h2>
            {totalCount > 0 && (
              <span className="tabular-price text-xs sm:text-sm font-semibold text-[#C2185B]">
                ({totalCount})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.cartClose}
            className="justify-self-end btn-press h-10 w-10 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white/40 hover:text-[#5E1168] cursor-pointer"
          >
            <X className="h-5 w-5 stroke-[1.8]" />
          </button>
        </div>
      </header>

      {/* Barra de envío gratis */}
      <div className="bg-[#F8E2EA] border-b border-[#EADAE2] shrink-0">
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-xs font-medium text-[#272125] mb-2 text-center">
            {remaining > 0 ? (
              <>
                {t.cartFreeMissing}{' '}
                <strong className="tabular-price text-[#5E1168]">{formatEUR(remaining)}</strong>{' '}
                {t.cartFreeRemaining}
              </>
            ) : (
              <span className="font-semibold text-[#5E1168]">{t.cartFreeUnlocked}</span>
            )}
          </p>
          <div className="h-[3px] w-full rounded-full bg-[#EADAE2] overflow-hidden">
            <div
              className="h-full bg-[#5E1168] transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Cuerpo scrollable */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 min-h-full flex flex-col">
          {items.length === 0 ? (
            <div className="flex flex-col flex-1">
              <div className="py-10 sm:py-14 text-center flex flex-col items-center">
                <p className="font-sans text-lg sm:text-xl font-bold text-[#141113]">
                  {t.cartEmptyTitle}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-[#4A4046] max-w-sm mx-auto leading-relaxed">
                  {t.cartEmptySub}
                </p>
                <div className="mt-6">
                  <ShimmerButton
                    href={withBase(base, '/catalogo/')}
                    onClick={onClose}
                    text={t.cartExplore}
                    icon={<ArrowRight className="h-4 w-4" />}
                  />
                </div>
              </div>

              {suggestions.length > 0 && onQuickAdd && (
                <div className="pb-10 pt-2">
                  <p className="text-xs sm:text-sm font-bold text-[#141113] mb-4">
                    {t.cartRecommended}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 items-start">
                    {suggestions.slice(0, 6).map((prod) => (
                      <div
                        key={prod.id}
                        className="flex flex-col items-center text-center min-w-0 rounded-2xl border border-[#EADAE2]/70 bg-[#FFFDFB] p-3"
                      >
                        <div className="aspect-square w-full rounded-xl bg-[#F8E2EA] p-2.5 flex items-center justify-center mb-2.5 overflow-hidden">
                          <img
                            src={withBase(base, prod.mainImage)}
                            alt={prod.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <p className="text-xs font-medium text-[#141113] line-clamp-1 w-full">
                          {prod.name}
                        </p>
                        <span className="tabular-price mt-1 text-xs sm:text-sm font-semibold text-[#5E1168]">
                          {formatEUR(prod.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(prod)}
                          aria-label={t.cardAdd(prod.name)}
                          className="btn-press mt-2 h-8 w-8 inline-flex items-center justify-center rounded-full border border-[#EADAE2] text-[#141113] hover:border-[#5E1168] hover:text-[#E91E63] cursor-pointer"
                        >
                          <Plus className="h-4 w-4 stroke-[1.6]" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-3 sm:py-5 divide-y divide-[#EADAE2]">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="py-4 sm:py-5 flex gap-4 sm:gap-5">
                  <div className="h-24 w-20 sm:h-28 sm:w-24 shrink-0 rounded-xl bg-[#F8E2EA] p-2 flex items-center justify-center">
                    <img
                      src={withBase(base, product.mainImage)}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.1em] text-[#4A4046]">
                          {product.brand}
                        </p>
                        <h3 className="text-sm sm:text-base font-medium text-[#141113] line-clamp-2 leading-snug mt-0.5">
                          {product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={t.cartRemoveItem(product.name)}
                        className="text-[#4A4046] hover:text-[#DC1834] p-1.5 rounded-full hover:bg-[#FDF2F7] cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4 stroke-[1.6]" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EADAE2] px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={t.cardRemoveOne(product.name)}
                          className="btn-press h-7 w-7 inline-flex items-center justify-center rounded-full text-[#141113] hover:text-[#5E1168] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="tabular-price min-w-[22px] text-center text-xs sm:text-sm font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={t.cardAddOne(product.name)}
                          className="btn-press h-7 w-7 inline-flex items-center justify-center rounded-full text-[#141113] hover:text-[#5E1168] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="tabular-price text-sm sm:text-base font-semibold text-[#141113]">
                        {formatEUR(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resumen sticky inferior */}
      {items.length > 0 && (
        <footer className="border-t border-[#EADAE2] bg-[#FFFDFB] safe-pb shrink-0">
          <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-5 space-y-3.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs sm:text-sm text-[#272125]">{t.cartSubtotal}</span>
              <span className="tabular-price text-xl sm:text-2xl font-bold text-[#141113]">
                {formatEUR(subtotal)}
              </span>
            </div>

            <ShimmerButton
              href={withBase(base, '/checkout/')}
              onClick={onClose}
              text={t.cartCheckout}
              icon={<Lock className="h-3.5 w-3.5" />}
              className="w-full px-5"
            />

            <div className="flex items-center justify-between text-xs text-[#4A4046]">
              <span>{t.cartFreeNote}</span>
              <button
                type="button"
                onClick={onClear}
                className="font-medium underline underline-offset-2 hover:text-[#DC1834] cursor-pointer"
              >
                {t.cartClear}
              </button>
            </div>
          </div>
        </footer>
      )}
    </aside>
  );
}

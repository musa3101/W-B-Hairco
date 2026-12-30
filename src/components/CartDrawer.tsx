import { useEffect } from 'react';
import { Lock, Minus, Plus, Trash2, X } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import { formatEUR, withBase, type CartItem, type Product } from '../types/store';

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
    <div
      className="overlay-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="panel-right bg-[#FFFDFB] flex flex-col shadow-2xl border-l border-[#EADAE2]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera minimalista estilo Pull&Bear */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-[#EADAE2] bg-[#FFFDFB] shrink-0">
          <div className="flex items-baseline gap-2">
            <h2 id="cart-drawer-title" className="font-sans text-sm font-bold tracking-wide text-[#141113]">
              {t.cartTitle}
            </h2>
            {totalCount > 0 && (
              <span className="tabular-price text-xs text-[#685E65]">
                ({totalCount})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cartClose}
            className="btn-press h-9 w-9 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
          >
            <X className="h-5 w-5 stroke-[1.6]" />
          </button>
        </div>

        {/* Barra fina de envío gratis */}
        <div className="px-5 py-2.5 bg-[#F8E2EA] border-b border-[#EADAE2] shrink-0">
          <p className="text-[11px] font-medium text-[#4A4248] mb-1.5 text-center">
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
          <div className="h-[2px] w-full bg-[#EADAE2] overflow-hidden">
            <div
              className="h-full bg-[#5E1168] transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Artículos o estado vacío estilo Pull&Bear */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {items.length === 0 ? (
            <div className="flex flex-col h-full">
              <div className="py-12 px-6 text-center">
                <p className="font-sans text-base font-bold text-[#141113]">
                  {t.cartEmptyTitle}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-[#685E65] max-w-[260px] mx-auto leading-relaxed">
                  {t.cartEmptySub}
                </p>
              </div>

              {suggestions.length > 0 && onQuickAdd && (
                <div className="px-5 pb-8 pt-2">
                  <p className="text-xs font-bold text-[#141113] mb-4">
                    {t.cartRecommended}
                  </p>
                  <div className="grid grid-cols-3 gap-x-2.5 gap-y-5 items-start">
                    {suggestions.slice(0, 6).map((prod) => (
                      <div key={prod.id} className="flex flex-col items-center text-center min-w-0">
                        <div className="aspect-square w-full bg-[#F8E2EA] p-1.5 flex items-center justify-center mb-2 overflow-hidden">
                          <img
                            src={withBase(base, prod.mainImage)}
                            alt={prod.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <span className="tabular-price text-xs font-medium text-[#141113]">
                          {formatEUR(prod.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(prod)}
                          aria-label={t.cardAdd(prod.name)}
                          className="btn-press mt-1 h-8 w-8 inline-flex items-center justify-center text-[#141113] hover:text-[#E91E63] cursor-pointer"
                        >
                          <Plus className="h-4 w-4 stroke-[1.5]" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto px-5 pb-6 pt-4 text-center">
                <a
                  href={withBase(base, '/catalogo/')}
                  onClick={onClose}
                  className="text-xs font-semibold text-[#5E1168] underline underline-offset-4 hover:text-[#E91E63]"
                >
                  {t.cartExplore}
                </a>
              </div>
            </div>
          ) : (
            <div className="px-5 py-2 divide-y divide-[#EADAE2]">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="py-4 flex gap-3.5">
                  <div className="h-24 w-20 shrink-0 bg-[#F8E2EA] p-1.5 flex items-center justify-center">
                    <img
                      src={withBase(base, product.mainImage)}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#685E65]">
                          {product.brand}
                        </p>
                        <h3 className="text-xs sm:text-sm font-medium text-[#141113] line-clamp-2 leading-snug mt-0.5">
                          {product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={t.cartRemoveItem(product.name)}
                        className="text-[#685E65] hover:text-[#DC1834] p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4 stroke-[1.6]" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={t.cardRemoveOne(product.name)}
                          className="btn-press h-7 w-7 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="tabular-price min-w-[18px] text-center text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={t.cardAddOne(product.name)}
                          className="btn-press h-7 w-7 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="tabular-price text-sm font-semibold text-[#141113]">
                        {formatEUR(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer limpio sin píldoras */}
        {items.length > 0 && (
          <div className="border-t border-[#EADAE2] bg-[#FFFDFB] px-5 py-4 safe-pb space-y-3 shrink-0">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#4A4248]">{t.cartSubtotal}</span>
              <span className="tabular-price text-xl font-bold text-[#141113]">
                {formatEUR(subtotal)}
              </span>
            </div>

            <a
              href={withBase(base, '/checkout/')}
              className="btn-press h-12 w-full rounded-md bg-[#5E1168] text-white px-5 text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 hover:bg-[#E91E63]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.cartCheckout}</span>
            </a>

            <div className="flex items-center justify-between text-[11px] text-[#685E65]">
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
        )}
      </aside>
    </div>
  );
}

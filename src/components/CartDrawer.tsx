import { useEffect } from 'react';
import { Lock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import { formatEUR, withBase, type CartItem } from '../types/store';

const FREE_SHIPPING_GOAL = 45;

interface CartDrawerProps {
  open: boolean;
  base: string;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: number, delta: number) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  base,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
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
        className="panel-right bg-white flex flex-col shadow-2xl border-l border-[#EFE6EC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header limpio */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#EFE6EC] bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 id="cart-drawer-title" className="font-display text-2xl font-bold text-[#141113]">
              Tu bolsa
            </h2>
            <span className="tabular-price rounded-full bg-[#FDF2F7] px-2.5 py-0.5 text-xs font-bold text-[#5E1168]">
              {totalCount}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar bolsa"
            className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-[#FDF2F7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barra minimalista de envío gratis */}
        <div className="px-5 py-3 bg-[#FAF7F9] border-b border-[#EFE6EC] shrink-0">
          <p className="text-xs font-medium text-[#4A4248] mb-2">
            {remaining > 0 ? (
              <>
                Te faltan <strong className="tabular-price text-[#5E1168]">{formatEUR(remaining)}</strong> para envío gratis
              </>
            ) : (
              <span className="font-semibold text-[#5E1168]">Envío gratis desbloqueado</span>
            )}
          </p>
          <div className="h-1.5 w-full rounded-full bg-[#EFE6EC] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#5E1168] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Artículos */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 divide-y divide-[#F3ECF0]">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20 px-4">
              <ShoppingBag className="h-9 w-9 text-[#DECBD7] mb-4 stroke-[1.5]" />
              <p className="font-display text-2xl font-semibold text-[#141113]">
                Tu bolsa está vacía
              </p>
              <p className="mt-1.5 text-sm text-[#70666D] max-w-xs">
                Explora los 64 productos originales de Hair Co.
              </p>
              <a
                href={withBase(base, '/catalogo/')}
                onClick={onClose}
                className="mt-6 h-11 px-6 rounded-full bg-[#5E1168] text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-[#E91E63] transition-colors"
              >
                Ir al catálogo
              </a>
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div key={product.id} className="py-4 first:pt-1 flex gap-3.5">
                <div className="h-20 w-20 shrink-0 rounded-xl bg-white border border-[#EFE6EC] p-1.5 flex items-center justify-center">
                  <img
                    src={withBase(base, product.mainImage)}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#70666D]">
                        {product.brand}
                      </p>
                      <h3 className="text-sm font-semibold text-[#141113] line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Eliminar ${product.name}`}
                      className="text-[#70666D] hover:text-[#E91E63] p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#EFE6EC] bg-[#FAF7F9]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label="Restar unidad"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-price w-6 text-center text-xs font-bold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label="Sumar unidad"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="tabular-price text-sm font-bold text-[#141113]">
                      {formatEUR(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer único: Pago con Square */}
        {items.length > 0 && (
          <div className="border-t border-[#EFE6EC] bg-white px-5 py-4 safe-pb space-y-3 shrink-0">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#4A4248]">Subtotal (IVA incl.)</span>
              <span className="tabular-price text-2xl font-bold text-[#141113]">
                {formatEUR(subtotal)}
              </span>
            </div>

            <a
              href={withBase(base, '/checkout/')}
              className="h-12 w-full rounded-full bg-[#5E1168] text-white px-5 text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#E91E63] transition-colors"
            >
              <Lock className="h-4 w-4" />
              <span>Pagar con Square</span>
            </a>

            <div className="flex items-center justify-between text-[11px] text-[#70666D]">
              <span>Envío gratis desde 45 €</span>
              <button
                type="button"
                onClick={onClear}
                className="font-semibold underline hover:text-[#E91E63] cursor-pointer"
              >
                Vaciar bolsa
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

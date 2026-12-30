import { useEffect } from 'react';
import { Lock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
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
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#EFE6EC] bg-[#FDF2F7]/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 id="cart-drawer-title" className="font-display text-2xl font-bold text-[#141113]">
              Tu bolsa
            </h2>
            <span className="tabular-price rounded-full bg-white border border-[#EFE6EC] px-2.5 py-0.5 text-xs font-bold text-[#5E1168]">
              {totalCount}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar bolsa"
            className="btn-press h-9 w-9 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white cursor-pointer"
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
              className="h-full rounded-full bg-gradient-to-r from-[#E91E63] to-[#5E1168] transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Artículos */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 divide-y divide-[#F3ECF0]">
          {items.length === 0 ? (
            <div className="flex flex-col items-center text-center py-10 px-2">
              <div className="h-14 w-14 rounded-full bg-[#FDF2F7] border border-[#EFE6EC] flex items-center justify-center mb-4">
                <ShoppingBag className="h-6 w-6 text-[#E91E63] stroke-[1.7]" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#141113]">
                Tu bolsa está vacía
              </p>
              <p className="mt-1.5 text-sm text-[#685E65] max-w-xs">
                Explora los 64 productos botánicos originales o añade un favorito para empezar.
              </p>
              <a
                href={withBase(base, '/catalogo/')}
                onClick={onClose}
                className="btn-press mt-5 h-11 px-6 rounded-full bg-[#5E1168] text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-[#E91E63]"
              >
                Ir al catálogo
              </a>

              {suggestions.length > 0 && onQuickAdd && (
                <div className="mt-8 pt-6 border-t border-[#EFE6EC] w-full text-left">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-3">
                    Favoritos para empezar tu rutina
                  </p>
                  <div className="space-y-2.5">
                    {suggestions.slice(0, 3).map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center gap-3 rounded-2xl border border-[#EFE6EC] bg-[#FAF7F9] p-2.5"
                      >
                        <div className="h-12 w-12 shrink-0 rounded-xl bg-white border border-[#EFE6EC] p-1 flex items-center justify-center">
                          <img
                            src={withBase(base, prod.mainImage)}
                            alt={prod.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#141113] line-clamp-1 truncate">
                            {prod.name}
                          </p>
                          <p className="tabular-price text-xs font-bold text-[#5E1168]">
                            {formatEUR(prod.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(prod)}
                          className="btn-press h-8 px-3 rounded-full bg-[#5E1168] text-white text-[11px] font-bold hover:bg-[#E91E63] shrink-0 cursor-pointer inline-flex items-center gap-1"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Añadir</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#685E65]">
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
                      className="text-[#685E65] hover:text-[#DC1834] p-1 cursor-pointer shrink-0"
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
                        className="btn-press h-8 w-8 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white cursor-pointer"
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
                        className="btn-press h-8 w-8 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-white cursor-pointer"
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

        {/* Footer único: Pago cifrado sin menciones a terceros */}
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
              className="btn-press h-12 w-full rounded-full bg-[#5E1168] text-white px-5 text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#E91E63]"
            >
              <Lock className="h-4 w-4" />
              <span>Finalizar pedido seguro</span>
            </a>

            <div className="flex items-center justify-between text-[11px] text-[#685E65]">
              <span>Envío gratis desde 45 €</span>
              <button
                type="button"
                onClick={onClear}
                className="font-semibold underline hover:text-[#DC1834] cursor-pointer"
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

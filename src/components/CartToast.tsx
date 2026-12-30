import { Check, ShoppingBag, X } from 'lucide-react';
import { formatEUR, withBase, type Product } from '../types/store';

const FREE_SHIPPING_GOAL = 45;

interface CartToastProps {
  product: Product | null;
  subtotal: number;
  base: string;
  onOpenCart: () => void;
  onDismiss: () => void;
}

export function CartToast({
  product,
  subtotal,
  base,
  onOpenCart,
  onDismiss,
}: CartToastProps) {
  if (!product) return null;

  const remaining = Math.max(0, FREE_SHIPPING_GOAL - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_GOAL) * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-card-enter fixed top-[106px] sm:top-auto sm:bottom-6 inset-x-3 sm:inset-x-auto sm:right-6 z-50 sm:w-[370px] rounded-2xl bg-white/96 backdrop-blur-md border border-[#DECBD7] shadow-[0_18px_42px_rgba(20,17,19,0.14)] p-3.5"
    >
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 shrink-0 rounded-xl bg-[#FAF7F9] border border-[#EFE6EC] p-1 flex items-center justify-center">
          <img
            src={withBase(base, product.mainImage)}
            alt={product.name}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#5E1168]">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#E91E63] text-white shrink-0">
              <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
            </span>
            <span>Añadido a tu bolsa</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#141113] truncate mt-0.5">
            {product.name}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="btn-press shrink-0 h-9 px-3.5 rounded-full bg-[#5E1168] text-white text-xs font-bold hover:bg-[#E91E63] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ver</span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className="h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-full text-[#685E65] hover:bg-[#FDF2F7] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progreso hacia envío gratis */}
      <div className="mt-2.5 pt-2 border-t border-[#F3ECF0]">
        <div className="flex items-center justify-between text-[11px] text-[#4A4248] mb-1">
          <span>
            {remaining > 0 ? (
              <>
                Faltan <strong className="tabular-price text-[#5E1168]">{formatEUR(remaining)}</strong> para envío gratis
              </>
            ) : (
              <span className="font-semibold text-[#5E1168]">Envío gratis desbloqueado</span>
            )}
          </span>
          <span className="tabular-price font-semibold text-[#141113]">
            {formatEUR(subtotal)}
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-[#EFE6EC] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#E91E63] to-[#5E1168] transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

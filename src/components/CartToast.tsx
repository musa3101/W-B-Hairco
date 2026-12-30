import { Check, ShoppingBag, X } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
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
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  if (!product) return null;

  const remaining = Math.max(0, FREE_SHIPPING_GOAL - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_GOAL) * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-card-enter fixed top-[104px] sm:top-auto sm:bottom-6 inset-x-3 sm:inset-x-auto sm:right-6 z-50 sm:w-[370px] bg-[#FFFDFB]/97 backdrop-blur-md border border-[#DECBD7] shadow-[0_18px_42px_rgba(20,17,19,0.14)] p-3.5"
    >
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="h-12 w-12 shrink-0 bg-[#F8E2EA] p-1 flex items-center justify-center">
          <img
            src={withBase(base, product.mainImage)}
            alt={product.name}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5E1168]">
            <Check className="h-3.5 w-3.5 text-[#E91E63] stroke-[2.5] shrink-0" aria-hidden="true" />
            <span>{t.toastAdded}</span>
          </div>
          <p className="text-[13px] sm:text-sm font-medium text-[#141113] line-clamp-2 sm:truncate mt-0.5">
            {product.name}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="btn-press shrink-0 h-10 sm:h-9 px-3.5 rounded-md bg-[#5E1168] text-white text-xs font-semibold hover:bg-[#E91E63] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.toastView}</span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.toastDismiss}
          className="h-10 w-10 -mr-1.5 shrink-0 inline-flex items-center justify-center text-[#685E65] hover:text-[#141113] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progreso fino hacia envío gratis */}
      <div className="mt-2.5 pt-2 border-t border-[#F3ECF0]">
        <div className="flex items-center justify-between text-[11px] text-[#4A4248] mb-1">
          <span>
            {remaining > 0 ? (
              <>
                {t.toastMissingPrefix}{' '}
                <strong className="tabular-price text-[#5E1168]">{formatEUR(remaining)}</strong>{' '}
                {t.cartFreeRemaining}
              </>
            ) : (
              <span className="font-semibold text-[#5E1168]">{t.cartFreeUnlocked}</span>
            )}
          </span>
          <span className="tabular-price font-semibold text-[#141113]">
            {formatEUR(subtotal)}
          </span>
        </div>
        <div className="h-[2px] w-full bg-[#EADAE2] overflow-hidden">
          <div
            className="h-full bg-[#5E1168] transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

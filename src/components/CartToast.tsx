import { Check, ShoppingBag, X } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import type { Product } from '../types/store';

interface CartToastProps {
  product: Product | null;
  subtotal: number;
  base: string;
  onOpenCart: () => void;
  onDismiss: () => void;
}

export function CartToast({
  product,
  onOpenCart,
  onDismiss,
}: CartToastProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  if (!product) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-card-enter fixed bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+1rem))] inset-x-3 sm:inset-x-auto sm:right-6 sm:bottom-6 z-50 sm:w-[340px] rounded-2xl bg-[#5E1168] text-white border border-[#7E258A] shadow-[0_14px_34px_rgba(42,8,48,0.34)] px-3.5 py-2.5"
    >
      <div className="flex items-center gap-2.5">
        <Check className="h-4 w-4 text-[#F09BC2] stroke-[2.6] shrink-0" aria-hidden="true" />

        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#F9C6DE] leading-tight">
            {t.toastAdded}
          </p>
          <p className="text-xs font-medium text-white truncate mt-0.5">
            {product.name}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="btn-press shrink-0 h-8 px-3 rounded-full bg-white text-[#5E1168] hover:bg-[#FCEAEF] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.toastView}</span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.toastDismiss}
          className="h-8 w-8 -mr-1 shrink-0 inline-flex items-center justify-center text-white/75 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

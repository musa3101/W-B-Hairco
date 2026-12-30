import { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { formatEUR, withBase, type Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  base: string;
  cartQty?: number;
  headingAs?: 'h2' | 'h3';
  priority?: boolean;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
  onSetCartQty?: (productId: number, qty: number) => void;
}

export function ProductCard({
  product,
  base,
  cartQty = 0,
  headingAs = 'h3',
  priority = false,
  onOpenProduct,
  onAddToCart,
  onSetCartQty,
}: ProductCardProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [justAdded, setJustAdded] = useState(false);

  const displayBrand = product.brand === 'Otras marcas' ? t.brandOther : product.brand;
  const HeadingTag = headingAs;

  const handleQuickAdd = () => {
    onAddToCart(product, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 850);
  };

  return (
    <article className="product-card group flex h-full flex-col">
      {/* Foto 1:1 limpia sobre pedestal Pomelo suave sin bordes ni caja exterior */}
      <div className="relative aspect-square w-full bg-[#F8E2EA] overflow-hidden">
        {product.isKit && (
          <span className="absolute top-2 left-2 z-10 bg-[#FFFDFB]/90 px-2 py-0.5 text-[11px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-[#5E1168] pointer-events-none">
            {t.cardKit}
          </span>
        )}
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          aria-label={product.name}
          className="h-full w-full p-3 sm:p-4 flex items-center justify-center cursor-pointer"
        >
          <img
            src={withBase(base, product.mainImage)}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            className="img-zoom max-h-full max-w-full object-contain"
          />
        </button>
      </div>

      {/* Info minimalista: marca -> nombre -> precio izquierda / + derecha */}
      <div className="flex flex-1 flex-col pt-2.5 pb-1">
        <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.12em] text-[#685E65] truncate">
          {displayBrand}
        </span>

        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="text-left mt-0.5 cursor-pointer"
        >
          <HeadingTag className="pcard-title font-medium text-[#141113] line-clamp-2 group-hover:text-[#5E1168] transition-colors">
            {product.name}
          </HeadingTag>
        </button>

        <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0 min-w-0">
            <span className="pcard-price tabular-price font-semibold text-[#141113]">
              {formatEUR(product.price)}
            </span>
            {product.onSale && product.regularPrice && product.regularPrice > product.price && (
              <span className="tabular-price text-xs text-[#685E65] line-through">
                {formatEUR(product.regularPrice)}
              </span>
            )}
          </div>

          {cartQty > 0 && onSetCartQty ? (
            <div className="inline-flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => onSetCartQty(product.id, cartQty - 1)}
                aria-label={t.cardRemoveOne(product.name)}
                className="btn-press h-11 w-10 sm:h-9 sm:w-9 inline-flex items-center justify-center text-[#141113] hover:text-[#C2185B] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5 stroke-[1.7]" />
              </button>
              <span className="tabular-price min-w-[16px] text-center text-xs font-semibold text-[#5E1168]">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={() => onSetCartQty(product.id, cartQty + 1)}
                aria-label={t.cardAddOne(product.name)}
                className="btn-press h-11 w-10 sm:h-9 sm:w-9 inline-flex items-center justify-center text-[#141113] hover:text-[#C2185B] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 stroke-[1.7]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={t.cardAdd(product.name)}
              className={`btn-press h-11 w-11 shrink-0 inline-flex items-center justify-center cursor-pointer transition-colors ${
                justAdded
                  ? 'text-[#C2185B]'
                  : 'text-[#141113] hover:text-[#5E1168]'
              }`}
            >
              {justAdded ? (
                <Check className="h-4 w-4 stroke-[2.2]" />
              ) : (
                <Plus className="h-5 w-5 stroke-[1.6]" />
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

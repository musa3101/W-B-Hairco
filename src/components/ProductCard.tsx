import { Eye, Plus } from 'lucide-react';
import { formatEUR, withBase, type Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  base: string;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export function ProductCard({
  product,
  base,
  onQuickView,
  onAddToCart,
}: ProductCardProps) {
  const imgSrc = withBase(base, product.mainImage);

  return (
    <article className="product-card group hover-lift flex h-full flex-col rounded-2xl bg-white border border-[#EFE6EC] overflow-hidden shadow-[0_2px_10px_rgba(94,17,104,0.04)] hover:border-[#DFCFE0] hover:shadow-[0_12px_28px_rgba(94,17,104,0.09)]">
      {/* Media frame 1:1 to prevent CLS */}
      <div className="relative aspect-square w-full bg-white p-3 sm:p-4 flex items-center justify-center border-b border-[#F7F1F5] overflow-hidden">
        {/* Badges */}
        <div className="absolute top-2 left-2 z-10 flex flex-wrap gap-1 pointer-events-none">
          {product.isKit && (
            <span className="rounded-full bg-[#5E1168] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.08em] text-white">
              Kit
            </span>
          )}
          {product.isBestSeller && !product.isKit && (
            <span className="rounded-full bg-[#E91E63] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.08em] text-white">
              Top
            </span>
          )}
          {product.onSale && (
            <span className="rounded-full bg-[#000000] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.08em] text-white">
              Oferta
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Ver detalles de ${product.name}`}
          className="h-full w-full flex items-center justify-center cursor-pointer"
        >
          <img
            src={imgSrc}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="img-zoom max-h-full max-w-full object-contain"
          />
        </button>

        {/* Quick-view desktop icon */}
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Vista rápida de ${product.name}`}
          className="hidden sm:inline-flex opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity absolute bottom-2.5 right-2.5 h-8 w-8 items-center justify-center rounded-full bg-white/95 border border-[#EFE6EC] text-[#5E1168] shadow-sm hover:bg-[#FDF2F7] cursor-pointer"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>

      {/* Info region */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#E91E63] truncate">
          {product.brand}
        </span>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="text-left mt-1 cursor-pointer"
        >
          <h3 className="pcard-title font-semibold text-[#121212] line-clamp-2 group-hover:text-[#5E1168] transition-colors">
            {product.name}
          </h3>
        </button>

        <div className="mt-auto pt-2.5">
          <div className="flex items-baseline gap-1.5 mb-2">
            <span className="pcard-price tabular-price font-extrabold text-[#121212]">
              {formatEUR(product.price)}
            </span>
            {product.onSale && product.regularPrice && product.regularPrice > product.price && (
              <span className="tabular-price text-[11px] text-[#6C636A] line-through">
                {formatEUR(product.regularPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product, 1)}
            className="pcard-cta w-full rounded-full bg-[#5E1168] text-white font-semibold tracking-wide hover:bg-[#E91E63] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Añadir</span>
          </button>
        </div>
      </div>
    </article>
  );
}

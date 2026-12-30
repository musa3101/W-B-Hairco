import { Minus, Plus } from 'lucide-react';
import { formatEUR, withBase, type Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  base: string;
  cartQty?: number;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
  onSetCartQty?: (productId: number, qty: number) => void;
}

export function ProductCard({
  product,
  base,
  cartQty = 0,
  onOpenProduct,
  onAddToCart,
  onSetCartQty,
}: ProductCardProps) {
  return (
    <article className="product-card group hover-lift flex h-full flex-col rounded-2xl bg-white border border-[#EFE6EC] overflow-hidden hover:border-[#DECBD7] hover:shadow-[0_12px_28px_rgba(94,17,104,0.07)]">
      {/* Foto 1:1 limpia, máximo 1 etiqueta discreta si es Kit */}
      <div className="relative aspect-square w-full bg-white p-3.5 sm:p-4 border-b border-[#F7F1F5] overflow-hidden">
        {product.isKit && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#FDF2F7] border border-[#F09BC2]/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#5E1168] pointer-events-none">
            Kit
          </span>
        )}
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          aria-label={`Ver ${product.name}`}
          className="h-full w-full flex items-center justify-center cursor-pointer"
        >
          <img
            src={withBase(base, product.mainImage)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="img-zoom max-h-full max-w-full object-contain"
          />
        </button>
      </div>

      {/* Info limpia */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#70666D] truncate">
          {product.brand}
        </span>

        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="text-left mt-1 cursor-pointer"
        >
          <h3 className="pcard-title font-semibold text-[#141113] line-clamp-2 group-hover:text-[#5E1168] transition-colors">
            {product.name}
          </h3>
        </button>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2 mb-2.5">
            <span className="pcard-price tabular-price font-bold text-[#141113]">
              {formatEUR(product.price)}
            </span>
            {product.onSale && product.regularPrice && product.regularPrice > product.price && (
              <span className="tabular-price text-xs text-[#70666D] line-through">
                {formatEUR(product.regularPrice)}
              </span>
            )}
          </div>

          {cartQty > 0 && onSetCartQty ? (
            <div className="flex items-center justify-between h-10 rounded-full border border-[#5E1168] bg-[#FDF2F7] px-1">
              <button
                type="button"
                onClick={() => onSetCartQty(product.id, cartQty - 1)}
                aria-label={`Quitar una unidad de ${product.name}`}
                className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-white cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="tabular-price text-xs font-bold text-[#5E1168]">
                {cartQty} en bolsa
              </span>
              <button
                type="button"
                onClick={() => onSetCartQty(product.id, cartQty + 1)}
                aria-label={`Añadir otra unidad de ${product.name}`}
                className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(product, 1)}
              className="w-full h-10 rounded-full bg-[#5E1168] text-white text-xs font-semibold tracking-wide hover:bg-[#E91E63] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Añadir</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

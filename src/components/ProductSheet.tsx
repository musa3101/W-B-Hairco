import { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import { formatEUR, withBase, type Product } from '../types/store';

interface ProductSheetProps {
  product: Product | null;
  base: string;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export function ProductSheet({
  product,
  base,
  onClose,
  onAddToCart,
}: ProductSheetProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setActiveImage(0);
    setQty(1);
    lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockBodyScroll();
    };
  }, [product, onClose]);

  if (!product) return null;

  const gallery = (
    product.images.length > 0
      ? product.images
      : product.mainImage
        ? [product.mainImage]
        : []
  ).map((p) => withBase(base, p));

  return (
    <div
      className="overlay-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-sheet-title"
        className="panel-product bg-white flex flex-col shadow-2xl border-l border-[#EFE6EC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-[#EFE6EC] bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E1168] hover:text-[#E91E63] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver</span>
          </button>

          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#70666D]">
            {product.brand}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-[#FDF2F7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Gallery */}
          <div className="bg-white border-b border-[#EFE6EC]">
            <div className="aspect-[4/3.6] w-full flex items-center justify-center p-6 sm:p-8 bg-white">
              <img
                src={gallery[activeImage] || withBase(base, product.mainImage)}
                alt={product.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2.5 px-5 pb-4 overflow-x-auto no-scrollbar">
                {gallery.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`h-16 w-16 shrink-0 rounded-xl bg-white p-1.5 border-2 transition-colors cursor-pointer ${
                      activeImage === idx ? 'border-[#5E1168]' : 'border-[#EFE6EC]'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-5 sm:p-7 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#E91E63]">
                {product.brand} · {product.category}
              </p>
              <h1
                id="product-sheet-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#141113] mt-1.5 leading-tight"
              >
                {product.name}
              </h1>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="tabular-price text-2xl font-bold text-[#5E1168]">
                  {formatEUR(product.price)}
                </span>
                {product.onSale && product.regularPrice && product.regularPrice > product.price && (
                  <span className="tabular-price text-sm text-[#70666D] line-through">
                    {formatEUR(product.regularPrice)}
                  </span>
                )}
                <span className="text-xs text-[#70666D]">IVA incluido</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE6EC]">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-2.5">
                Descripción
              </h2>
              <p className="text-sm leading-relaxed text-[#4A4248] whitespace-pre-line">
                {product.fullDescription || 'Producto original Hair Co. disponible para envío en 24–48h.'}
              </p>
            </div>
          </div>
        </div>

        {/* Sticky purchase footer */}
        <div className="border-t border-[#EFE6EC] bg-white p-4 sm:px-6 safe-pb flex items-center gap-3 shrink-0">
          <div className="inline-flex items-center rounded-full border border-[#DECBD7] bg-[#FAF7F9] h-12 px-1 shrink-0">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Restar unidad"
              className="h-10 w-9 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-white cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="tabular-price w-6 text-center text-sm font-bold">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Sumar unidad"
              className="h-10 w-9 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToCart(product, qty);
              onClose();
            }}
            className="flex-1 h-12 rounded-full bg-[#5E1168] text-white px-5 text-sm font-bold hover:bg-[#E91E63] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-price">Añadir · {formatEUR(product.price * qty)}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

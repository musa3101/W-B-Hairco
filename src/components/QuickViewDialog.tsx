import { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { formatEUR, withBase, type Product } from '../types/store';
import { useDialogLightDismiss } from './dialogLightDismiss';

interface QuickViewDialogProps {
  product: Product | null;
  base: string;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
}

const NEED_LABELS: Record<string, string> = {
  crecimiento: 'Crecimiento y caída',
  reparacion: 'Reparación profunda',
  'control-grasa': 'Control grasa',
  'alisado-antifrizz': 'Alisado y antifrizz',
  'nutricion-brillo': 'Brillo y nutrición',
  'perfumes-proteccion': 'Perfumes y calor',
  corporal: 'Cuidado corporal',
};

export function QuickViewDialog({
  product,
  base,
  onClose,
  onAddToCart,
}: QuickViewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);

  useDialogLightDismiss(dialogRef, onClose);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (product) {
      setActiveImage(0);
      setQty(1);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

  const gallery = product
    ? (product.images.length > 0 ? product.images : product.mainImage ? [product.mainImage] : []).map(
        (p) => withBase(base, p)
      )
    : [];

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      className="sheet-modal"
      aria-labelledby="quickview-title"
    >
      {product && (
        <div className="relative flex flex-col md:flex-row bg-white rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl border border-[#EFE6EC] max-h-[92svh] md:max-h-[86svh]">
          {/* Drag indicator mobile */}
          <div className="md:hidden flex justify-center pt-2.5 pb-1 bg-white">
            <span className="h-1 w-10 rounded-full bg-[#DFCFE0]" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar vista rápida"
            className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#5E1168] border border-[#EFE6EC] shadow-sm hover:bg-[#FDF2F7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Scrollable content wrapper on mobile */}
          <div className="flex-1 overflow-y-auto md:overflow-visible flex flex-col md:flex-row min-h-0">
            {/* Gallery */}
            <div className="md:w-[46%] bg-white flex flex-col border-b md:border-b-0 md:border-r border-[#EFE6EC] shrink-0">
              <div className="relative aspect-[4/3.4] md:aspect-square w-full flex items-center justify-center p-5 bg-white">
                {product.isKit && (
                  <span className="absolute top-3 left-3 rounded-full bg-[#5E1168] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                    Kit de rutina
                  </span>
                )}
                <img
                  src={gallery[activeImage] || withBase(base, product.mainImage)}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              {gallery.length > 1 && (
                <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar border-t border-[#F7F1F5] bg-[#FDF2F7]/50">
                  {gallery.map((src, idx) => (
                    <button
                      key={src + idx}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      aria-label={`Ver foto ${idx + 1} de ${product.name}`}
                      className={`h-14 w-14 shrink-0 rounded-xl bg-white p-1 border-2 transition-all cursor-pointer ${
                        activeImage === idx ? 'border-[#5E1168]' : 'border-[#EFE6EC]'
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="md:w-[54%] flex flex-col md:overflow-y-auto md:max-h-[86svh]">
              <div className="p-5 sm:p-7 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E91E63]">
                    {product.brand}
                  </span>
                  <span className="text-[#DFCFE0]">•</span>
                  <span className="text-xs text-[#6C636A]">{product.category}</span>
                </div>

                <h1
                  id="quickview-title"
                  className="font-editorial text-2xl sm:text-[28px] font-bold text-[#121212] leading-tight pr-6"
                >
                  {product.name}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <span className="tabular-price text-2xl sm:text-3xl font-extrabold text-[#5E1168]">
                    {formatEUR(product.price)}
                  </span>
                  {product.onSale && product.regularPrice && product.regularPrice > product.price && (
                    <span className="tabular-price text-sm text-[#6C636A] line-through">
                      {formatEUR(product.regularPrice)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#5E1168] border border-[#F09BC2]/50">
                    <Check className="h-3.5 w-3.5 text-[#E91E63]" />
                    {product.inStock ? 'En stock · 24–48h' : 'Consultar'}
                  </span>
                </div>

                {product.needs.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {product.needs.map((n) => (
                      <span
                        key={n}
                        className="rounded-full bg-[#FAF8FA] border border-[#EFE6EC] px-2.5 py-1 text-[11px] font-semibold text-[#4A4449]"
                      >
                        {NEED_LABELS[n] || n}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#FDF2F7] border border-[#F09BC2]/40 p-3 text-[11px] font-medium text-[#5E1168]">
                  <div className="flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#E91E63] shrink-0" />
                    <span>Gratis desde 45 €</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#E91E63] shrink-0" />
                    <span>100% original</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFE6EC]">
                  <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-2">
                    Descripción y beneficios
                  </h2>
                  <div className="text-sm leading-relaxed text-[#4A4449] whitespace-pre-line">
                    {product.fullDescription || 'Consulta asesoría personalizada por WhatsApp.'}
                  </div>
                </div>
              </div>

              {/* Sticky bottom purchase bar */}
              <div className="sticky bottom-0 bg-white border-t border-[#EFE6EC] p-4 safe-pb flex items-center gap-2.5">
                <div className="inline-flex items-center justify-between rounded-full border border-[#DFCFE0] bg-[#FAF8FA] h-12 px-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Restar unidad"
                    className="h-10 w-9 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FDF2F7] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="tabular-price w-6 text-center text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Sumar unidad"
                    className="h-10 w-9 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FDF2F7] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, qty);
                    dialogRef.current?.close();
                  }}
                  className="flex-1 h-12 rounded-full bg-[#5E1168] text-white px-5 text-sm font-bold hover:bg-[#E91E63] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="tabular-price">Añadir · {formatEUR(product.price * qty)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

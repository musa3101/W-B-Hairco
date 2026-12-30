import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react';
import { parseProductDescription } from '../lib/parseProductDescription';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';
import { formatEUR, withBase, type Product } from '../types/store';

interface ProductSheetProps {
  product: Product | null;
  allProducts?: Product[];
  base: string;
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
}

const SCALP_LABELS: Record<string, string> = {
  graso: 'Graso',
  mixto: 'Mixto',
  seco: 'Seco',
};

type InfoTab = 'desc' | 'benefits' | 'usage' | 'shipping';

export function ProductSheet({
  product,
  allProducts = [],
  base,
  onClose,
  onSelectProduct,
  onAddToCart,
}: ProductSheetProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<InfoTab>('desc');
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!product) return;
    setActiveImage(0);
    setQty(1);
    setActiveTab('desc');
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'auto' });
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

  const parsed = useMemo(() => {
    if (!product) return { intro: [], benefits: [], usage: [], notes: [] };
    return parseProductDescription(product.fullDescription, product.shortDescription);
  }, [product]);

  const related = useMemo(() => {
    if (!product || allProducts.length === 0) return [];
    const scored = allProducts
      .filter((p) => p.id !== product.id && p.mainImage)
      .map((p) => {
        let score = 0;
        if (p.brand === product.brand) score += 4;
        const sharedNeeds = p.needs.filter((n) => product.needs.includes(n)).length;
        score += sharedNeeds * 2;
        if (p.category !== product.category) score += 1; // favorece complementar rutina
        if (p.isBestSeller) score += 1;
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((item) => item.product);
    return scored;
  }, [product, allProducts]);

  if (!product) return null;

  const gallery = (
    product.images.length > 0
      ? product.images
      : product.mainImage
        ? [product.mainImage]
        : []
  ).map((p) => withBase(base, p));

  const scalpText =
    product.scalpTypes && product.scalpTypes.length > 0
      ? product.scalpTypes.map((s) => SCALP_LABELS[s] || s).join(' · ')
      : 'Todo tipo de cabello';

  const tabs: Array<{ id: InfoTab; label: string }> = [
    { id: 'desc', label: 'Descripción' },
    ...(parsed.benefits.length > 0 ? [{ id: 'benefits' as const, label: 'Beneficios' }] : []),
    ...(parsed.usage.length > 0 ? [{ id: 'usage' as const, label: 'Modo de uso' }] : []),
    { id: 'shipping', label: 'Envío y garantía' },
  ];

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
        className="panel-product bg-[#FFFDFB] flex flex-col shadow-2xl border-l border-[#EADAE2]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar limpia */}
        <div className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-[#EADAE2] bg-[#FFFDFB] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="btn-press inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E1168] hover:text-[#E91E63] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver</span>
          </button>

          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#685E65]">
            {product.brand}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="btn-press h-9 w-9 inline-flex items-center justify-center rounded-full text-[#141113] hover:bg-[#FDF2F7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cuerpo scrollable */}
        <div ref={scrollBodyRef} className="flex-1 overflow-y-auto overscroll-contain">
          {/* Galería de producto */}
          <div className="bg-[#FFFDFB] border-b border-[#EADAE2]">
            <div className="relative aspect-[4/3.4] w-full flex items-center justify-center p-6 sm:p-8 bg-[#FFFDFB]">
              <img
                src={gallery[activeImage] || withBase(base, product.mainImage)}
                alt={product.name}
                className="max-h-full max-w-full object-contain transition-opacity duration-200"
              />
              {gallery.length > 1 && (
                <span className="tabular-price absolute bottom-3 right-4 text-[11px] font-semibold text-[#685E65]">
                  {activeImage + 1} / {gallery.length}
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 px-5 pb-4 overflow-x-auto no-scrollbar">
                {gallery.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`btn-press h-15 w-15 shrink-0 rounded-xl bg-[#FFFDFB] p-1.5 border transition-colors cursor-pointer ${
                      activeImage === idx ? 'border-[#5E1168] ring-1 ring-[#5E1168]' : 'border-[#EADAE2]'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cabecera limpia estilo perfumería / Druni */}
          <div className="p-5 sm:p-7 space-y-5">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E91E63]">
                {product.brand} · {product.category}
              </p>

              <h1
                id="product-sheet-title"
                className="font-sans text-xl sm:text-2xl font-semibold text-[#141113] leading-snug tracking-tight"
              >
                {product.name}
              </h1>

              <p className="text-xs text-[#685E65]">
                <span className="font-semibold text-[#4A4248]">Tipo de cabello:</span> {scalpText}
              </p>

              <div className="pt-1 flex items-baseline gap-3">
                <span className="tabular-price text-2xl font-bold text-[#5E1168]">
                  {formatEUR(product.price)}
                </span>
                {product.onSale && product.regularPrice && product.regularPrice > product.price && (
                  <span className="tabular-price text-sm text-[#685E65] line-through">
                    {formatEUR(product.regularPrice)}
                  </span>
                )}
                <span className="text-xs text-[#685E65]">IVA incluido</span>
              </div>

              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4248]">
                <Truck className="h-3.5 w-3.5 text-[#185AE1] shrink-0" aria-hidden="true" />
                <span>
                  {product.price * qty >= 45
                    ? 'Envío gratis con este pedido (24–72 h)'
                    : 'Entrega 24–72 h desde Palma · Envío gratis desde 45 €'}
                </span>
              </p>
            </div>

            {/* Navegación de pestañas limpia estilo Druni */}
            <div className="pt-2">
              <div
                role="tablist"
                aria-label="Información del producto"
                className="flex items-center gap-5 border-b border-[#EADAE2] overflow-x-auto no-scrollbar"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`pb-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#5E1168] text-[#5E1168]'
                          : 'border-transparent text-[#685E65] hover:text-[#141113]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 text-[14px] sm:text-[15px] leading-[1.68] text-[#3B3338]">
                {activeTab === 'desc' && (
                  <div className="space-y-3">
                    {parsed.intro.length > 0 ? (
                      parsed.intro.map((para, i) => <p key={i}>{para}</p>)
                    ) : (
                      <p>Producto original Hair Co. disponible para envío urgente en 24–72 h.</p>
                    )}
                    {parsed.notes.length > 0 && (
                      <div className="pt-2 border-t border-[#F3ECF0] space-y-1 text-xs text-[#685E65]">
                        {parsed.notes.map((n, i) => (
                          <p key={i}>{n}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'benefits' && (
                  <ul className="space-y-2.5">
                    {parsed.benefits.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check
                          className="h-4 w-4 text-[#E91E63] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'usage' && (
                  <div className="space-y-2.5">
                    {parsed.usage.map((step, i) => (
                      <p key={i}>{step}</p>
                    ))}
                  </div>
                )}

                {activeTab === 'shipping' && (
                  <div className="space-y-2.5 text-sm">
                    <p>
                      <strong>Envío rápido desde Palma de Mallorca:</strong> 24–48 h laborables en Baleares y 48–72 h en Península. Gratis en pedidos desde 45 € (4,90 € tarifa estándar).
                    </p>
                    <p>
                      <strong>100 % Original de Colombia:</strong> lote verificado y envase precintado de fábrica.
                    </p>
                    <p>
                      <strong>Cambios y devoluciones:</strong> 14 días naturales para productos sin desprecintar y reposición gratuita en 24 h ante daños de transporte.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mini-carrusel de Productos Relacionados */}
          {related.length > 0 && (
            <section
              aria-label="Productos relacionados"
              className="border-t border-[#EADAE2] bg-[#F8E2EA] px-5 sm:px-7 py-6"
            >
              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E91E63]">
                    Completa tu rutina
                  </p>
                  <h2 className="font-sans text-base sm:text-lg font-bold text-[#141113]">
                    Productos relacionados
                  </h2>
                </div>
                <span className="text-[11px] text-[#685E65]">Desliza →</span>
              </div>

              <div className="snap-track gap-3 -mx-5 px-5 sm:-mx-7 sm:px-7 pb-1">
                {related.map((rel) => (
                  <article
                    key={rel.id}
                    className="snap-item w-[44vw] max-w-[172px] rounded-2xl bg-[#FFFDFB] border border-[#EADAE2] p-2.5 flex flex-col justify-between hover:border-[#DECBD7] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct?.(rel)}
                      className="text-left cursor-pointer group"
                    >
                      <div className="aspect-square w-full rounded-xl bg-[#FFFDFB] p-2 mb-2 flex items-center justify-center border border-[#EADAE2] overflow-hidden">
                        <img
                          src={withBase(base, rel.mainImage)}
                          alt={rel.name}
                          loading="lazy"
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#685E65] truncate">
                        {rel.brand}
                      </p>
                      <h3 className="text-xs font-semibold text-[#141113] line-clamp-2 leading-snug mt-0.5 group-hover:text-[#5E1168]">
                        {rel.name}
                      </h3>
                    </button>

                    <div className="mt-2.5 pt-2 border-t border-[#EADAE2] flex items-center justify-between gap-1.5">
                      <span className="tabular-price text-xs font-bold text-[#5E1168]">
                        {formatEUR(rel.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCart(rel, 1)}
                        aria-label={`Añadir ${rel.name}`}
                        className="btn-press h-7 px-2.5 rounded-full bg-[#5E1168] text-white text-[11px] font-semibold hover:bg-[#E91E63] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Añadir</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky purchase footer */}
        <div className="border-t border-[#EADAE2] bg-[#FFFDFB] p-4 sm:px-6 safe-pb flex items-center gap-3 shrink-0">
          <div className="inline-flex items-center rounded-full border border-[#DECBD7] bg-[#F8E2EA] h-12 px-1 shrink-0">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Restar unidad"
              className="btn-press h-10 w-9 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FFFDFB] cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="tabular-price w-6 text-center text-sm font-bold">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Sumar unidad"
              className="btn-press h-10 w-9 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FFFDFB] cursor-pointer"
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
            className="btn-press flex-1 h-12 rounded-full bg-[#5E1168] text-white px-5 text-sm font-bold hover:bg-[#E91E63] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-price">Añadir · {formatEUR(product.price * qty)}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

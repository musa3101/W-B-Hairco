import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  id: string;
  label: string;
  products: Product[];
  base: string;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export function ProductCarousel({
  id,
  label,
  products,
  base,
  onQuickView,
  onAddToCart,
}: ProductCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(240, el.clientWidth * 0.78);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      {/* Desktop arrow controls */}
      <button
        type="button"
        onClick={() => scrollByStep(-1)}
        aria-label={`Anterior en ${label}`}
        className="hidden lg:inline-flex absolute -left-4 top-[42%] -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-white border border-[#DFCFE0] text-[#5E1168] shadow-md hover:bg-[#FDF2F7] transition-colors cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => scrollByStep(1)}
        aria-label={`Siguiente en ${label}`}
        className="hidden lg:inline-flex absolute -right-4 top-[42%] -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-white border border-[#DFCFE0] text-[#5E1168] shadow-md hover:bg-[#FDF2F7] transition-colors cursor-pointer"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Native CSS scroll-snap track (Modern Web Guidance) */}
      <div
        ref={trackRef}
        id={id}
        className="snap-track gap-3 sm:gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {products.map((product, idx) => (
          <div
            key={product.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} de ${products.length}`}
            className="snap-item w-[62vw] max-w-[235px] sm:w-[42%] md:w-[31%] lg:w-[23.8%] lg:max-w-none"
          >
            <ProductCard
              product={product}
              base={base}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

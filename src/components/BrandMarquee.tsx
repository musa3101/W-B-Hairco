import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { saveCatalogState } from '../lib/storeMemory';
import { withBase } from '../types/store';

interface BrandMarqueeProps {
  base: string;
}

const OFFICIAL_BRANDS = [
  {
    name: 'Anyeluz',
    logo: '/images/brands/anyeluz.webp',
    tagline: 'Cebolla y Romero',
  },
  {
    name: 'Milagros',
    logo: '/images/brands/milagros.webp',
    tagline: 'Biorepolarización',
  },
  {
    name: 'Origen Botánico',
    logo: '/images/brands/origen-botanico.webp',
    tagline: 'Jalea Real y S.O.S.',
  },
  {
    name: 'Click Hair',
    logo: '/images/brands/click-hair.webp',
    tagline: 'Miel y Brillo',
  },
  {
    name: 'Kaba',
    logo: '/images/brands/kaba.webp',
    tagline: 'Ceramidas y Fuerza',
  },
  {
    name: 'Lluvia de Estrellas',
    logo: '/images/brands/lluvia-de-estrellas.webp',
    tagline: 'Miel Rosada',
  },
  {
    name: 'ALL',
    label: '64 Originales',
    logo: '/images/brands/varias-marcas.webp',
    tagline: 'Catálogo completo',
  },
];

export function BrandMarquee({ base }: BrandMarqueeProps) {
  const [paused, setPaused] = useState(false);

  const goBrand = (brandName: string) => {
    saveCatalogState({ brand: brandName, need: 'ALL', category: 'ALL', onlyKits: false, scrollY: 0 });
    window.location.href =
      brandName === 'ALL'
        ? withBase(base, '/catalogo/')
        : withBase(base, `/catalogo/?brand=${encodeURIComponent(brandName)}`);
  };

  const renderItem = (item: (typeof OFFICIAL_BRANDS)[number], keyPrefix: string) => (
    <button
      key={`${keyPrefix}-${item.name}`}
      type="button"
      onClick={() => goBrand(item.name)}
      className="btn-press group shrink-0 w-36 sm:w-44 rounded-2xl bg-white border border-[#EFE6EC] hover:border-[#E91E63] p-3.5 flex flex-col items-center text-center shadow-[0_2px_10px_rgba(94,17,104,0.03)] cursor-pointer"
    >
      <div className="h-16 sm:h-20 w-full flex items-center justify-center mb-2">
        <img
          src={withBase(base, item.logo)}
          alt={item.label || item.name}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <span className="text-xs font-bold text-[#5E1168] group-hover:text-[#E91E63] truncate w-full">
        {item.label || item.name}
      </span>
      <span className="text-[11px] text-[#685E65] truncate w-full">{item.tagline}</span>
    </button>
  );

  return (
    <section
      id="marcas"
      aria-labelledby="marcas-heading"
      className="scroll-mt-20 py-10 sm:py-12 bg-white border-b border-[#EFE6EC]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-1">
            Marcas oficiales de Colombia
          </p>
          <h2 id="marcas-heading" className="t-h2 text-[#141113]">
            Nuestras casas botánicas
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Reanudar pasarela de marcas' : 'Pausar pasarela de marcas'}
          className="btn-press h-9 px-3.5 rounded-full border border-[#DECBD7] bg-[#FDF2F7] text-[#5E1168] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#5E1168] cursor-pointer shrink-0"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{paused ? 'Reanudar' : 'Pausar'}</span>
        </button>
      </div>

      <div className="marquee-viewport">
        <div className={`marquee-track py-1 ${paused ? 'is-paused' : ''}`}>
          {OFFICIAL_BRANDS.map((b) => renderItem(b, 'a'))}
          <div className="flex gap-3.5" aria-hidden="true">
            {OFFICIAL_BRANDS.map((b) => renderItem(b, 'b'))}
          </div>
        </div>
      </div>
    </section>
  );
}

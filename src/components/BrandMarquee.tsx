import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { saveCatalogState } from '../lib/storeMemory';
import { withBase } from '../types/store';

interface BrandMarqueeProps {
  base: string;
}

const OFFICIAL_BRANDS = [
  { name: 'Anyeluz', logo: '/images/brands/anyeluz.webp' },
  { name: 'Milagros', logo: '/images/brands/milagros.webp' },
  { name: 'Origen Botánico', logo: '/images/brands/origen-botanico.webp' },
  { name: 'Click Hair', logo: '/images/brands/click-hair.webp' },
  { name: 'Kaba', logo: '/images/brands/kaba.webp' },
  { name: 'Lluvia de Estrellas', logo: '/images/brands/lluvia-de-estrellas.webp' },
  { name: 'ALL', label: 'Ver todas las marcas', logo: '/images/brands/varias-marcas.webp' },
];

export function BrandMarquee({ base }: BrandMarqueeProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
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
      aria-label={item.label || item.name}
      className="btn-press group shrink-0 w-44 sm:w-56 lg:w-60 h-28 sm:h-34 lg:h-38 px-3 flex items-center justify-center cursor-pointer"
    >
      <img
        src={withBase(base, item.logo)}
        alt={item.label || item.name}
        loading="lazy"
        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </button>
  );

  return (
    <section
      id="marcas"
      aria-labelledby="marcas-heading"
      className="reveal scroll-mt-20 py-9 sm:py-11 bg-[#FFF9F5] border-b border-[#EADAE2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-1">
            {t.brandsEyebrow}
          </p>
          <h2 id="marcas-heading" className="t-h2 text-[#141113]">
            {t.brandsTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? t.brandsResume : t.brandsPause}
          className="text-xs font-semibold text-[#685E65] hover:text-[#5E1168] inline-flex items-center gap-1.5 py-1.5 px-2 cursor-pointer shrink-0 transition-colors"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{paused ? t.brandsResume : t.brandsPause}</span>
        </button>
      </div>

      <div className="marquee-viewport">
        <div className={`marquee-track gap-8 sm:gap-12 py-1 ${paused ? 'is-paused' : ''}`}>
          {OFFICIAL_BRANDS.map((b) => renderItem(b, 'a'))}
          <div className="flex gap-8 sm:gap-12" aria-hidden="true">
            {OFFICIAL_BRANDS.map((b) => renderItem(b, 'b'))}
          </div>
        </div>
      </div>
    </section>
  );
}

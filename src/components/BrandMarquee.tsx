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
  { name: 'ALL', isAll: true, logo: '/images/brands/varias-marcas.webp' },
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

  const renderItem = (item: (typeof OFFICIAL_BRANDS)[number], keyPrefix: string, decorative = false) => {
    const label = item.isAll ? t.brandAllLabel : item.name;
    return (
      <button
        key={`${keyPrefix}-${item.name}`}
        type="button"
        tabIndex={decorative ? -1 : undefined}
        onClick={() => goBrand(item.name)}
        aria-label={decorative ? undefined : label}
        className="btn-press group shrink-0 w-44 sm:w-52 lg:w-56 h-24 sm:h-28 lg:h-32 px-2 sm:px-3 flex items-center justify-center cursor-pointer"
      >
        <img
          src={withBase(base, item.logo)}
          alt={decorative ? '' : label}
          loading="lazy"
          className="max-h-full max-w-full object-contain motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105"
        />
      </button>
    );
  };

  return (
    <section
      id="marcas"
      aria-labelledby="marcas-heading"
      className="reveal scroll-mt-20 py-10 sm:py-14 lg:py-16 bg-[#FFF9F5] border-b border-[#EADAE2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8 flex items-center justify-between gap-4">
        <h2
          id="marcas-heading"
          className="font-display text-xl sm:text-2xl lg:text-[26px] font-medium text-[#141113] tracking-tight"
        >
          {lang === 'de'
            ? 'Marken, mit denen wir arbeiten'
            : lang === 'en'
              ? 'Brands we work with'
              : 'Marcas con las que trabajamos'}
        </h2>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? t.brandsResume : t.brandsPause}
          className="btn-press text-xs font-semibold text-[#685E65] hover:text-[#5E1168] inline-flex items-center justify-center gap-1.5 min-h-11 min-w-11 sm:min-w-0 sm:px-3 cursor-pointer shrink-0 transition-colors"
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          <span className="hidden sm:inline">{paused ? t.brandsResume : t.brandsPause}</span>
        </button>
      </div>

      <div className="marquee-viewport">
        <div className={`marquee-track gap-6 sm:gap-10 lg:gap-12 py-1 ${paused ? 'is-paused' : ''}`}>
          {OFFICIAL_BRANDS.map((b) => renderItem(b, 'a', false))}
          <div className="flex gap-6 sm:gap-10 lg:gap-12" aria-hidden="true">
            {OFFICIAL_BRANDS.map((b) => renderItem(b, 'b', true))}
          </div>
        </div>
      </div>
    </section>
  );
}

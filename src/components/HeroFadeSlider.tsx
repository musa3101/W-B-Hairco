import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { saveCatalogState } from '../lib/storeMemory';
import { withBase } from '../types/store';

interface HeroFadeSliderProps {
  base: string;
}

const SLIDES = [
  {
    src: '/images/hero-slide-1.webp',
    altEs: 'Línea botánica original Origen Botánico con extractos naturales colombianos',
    altEn: 'Origen Botánico original botanical line with natural Colombian extracts',
    brand: 'Origen Botánico',
    captionEs: 'Origen Botánico · Línea S.O.S.',
    captionEn: 'Origen Botánico · S.O.S. Line',
    objectPos: 'object-center',
  },
  {
    src: '/images/hero-slide-2.webp',
    altEs: 'Kit Anticaída de Romero Anyeluz con envases originales etiquetados',
    altEn: 'Anyeluz Rosemary Anti-Hair Loss Kit with original labeled bottles',
    brand: 'Anyeluz',
    captionEs: 'Anyeluz · Ritual Romero',
    captionEn: 'Anyeluz · Rosemary Ritual',
    objectPos: 'object-center',
  },
  {
    src: '/images/hero-slide-3.webp',
    altEs: 'Shampoo Bio-repolarizador Milagros con extracto natural de coco',
    altEn: 'Milagros Bio-Repolarizing Shampoo with natural coconut extract',
    brand: 'Milagros',
    captionEs: 'Milagros · Bio-Repolarización',
    captionEn: 'Milagros · Bio-Repolarization',
    objectPos: 'object-center',
  },
];

export function HeroFadeSlider({ base }: HeroFadeSliderProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentSlide = SLIDES[active];
  const caption = lang === 'en' ? currentSlide.captionEn : currentSlide.captionEs;

  const goBrand = (brand: string) => {
    saveCatalogState({ brand, need: 'ALL', category: 'ALL', onlyKits: false, scrollY: 0 });
    window.location.href = withBase(base, `/catalogo/?brand=${encodeURIComponent(brand)}`);
  };

  return (
    <section className="overflow-hidden">
      <div className="grid lg:grid-cols-12 lg:min-h-[600px] xl:min-h-[650px]">
        {/* Escena fotográfica protagonista con productos originales etiquetados */}
        <div className="lg:col-span-7 lg:order-2 relative bg-[#F9E6F0] aspect-[4/3.8] sm:aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden">
          {SLIDES.map((slide, idx) => {
            const isActive = idx === active;
            return (
              <img
                key={slide.src}
                src={withBase(base, slide.src)}
                alt={lang === 'en' ? slide.altEn : slide.altEs}
                fetchPriority={idx === 0 ? 'high' : 'low'}
                className={`hero-slide absolute inset-0 h-full w-full object-cover ${slide.objectPos} ${
                  isActive ? 'hero-slide-active z-10' : 'hero-slide-idle z-0 pointer-events-none'
                }`}
              />
            );
          })}

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/50 via-black/15 to-transparent z-10"
            aria-hidden="true"
          />

          <div className="absolute inset-x-4 bottom-3 z-20 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goBrand(currentSlide.brand)}
              className="btn-press text-left text-xs sm:text-sm font-medium text-white/95 hover:text-white underline decoration-white/40 underline-offset-4 cursor-pointer truncate py-1"
            >
              {caption}
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? t.heroPlay : t.heroPause}
                className="btn-press h-8 w-8 inline-flex items-center justify-center text-white/90 hover:text-white cursor-pointer"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
              <div className="flex items-center gap-1">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-label={lang === 'en' ? s.captionEn : s.captionEs}
                    aria-current={idx === active ? 'true' : undefined}
                    className="btn-press h-6 w-6 inline-flex items-center justify-center cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 block motion-safe:transition-[width,background-color] motion-safe:duration-200 ${
                        idx === active ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bloque Intro con Logo Oficial Hair Co. y tipografía refinada */}
        <div className="lg:col-span-5 lg:order-1 hero-blush flex items-center justify-center px-5 py-7 sm:px-10 sm:py-11 lg:px-12 text-center lg:text-left">
          <div className="hero-copy-enter max-w-lg mx-auto lg:mx-0">
            <div className="flex justify-center lg:justify-start mb-3.5 sm:mb-5">
              <img
                src={withBase(base, '/images/logo-hairco-light.webp')}
                alt="Hair Co. Palma de Mallorca"
                className="h-18 sm:h-24 lg:h-26 w-auto object-contain"
              />
            </div>

            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#5E1168] mb-2">
              {t.heroEyebrow}
            </p>

            <h1 className="t-h1 uppercase text-[#5E1168]" aria-label={t.heroTitleAria}>
              <span aria-hidden="true">
                {t.heroTitleLine1}
                <br />
                {lang === 'en' ? (
                  <span>
                    <span className="text-[#EAB308]">HA</span>
                    <span className="text-[#185AE1]">IR </span>
                    <span className="text-[#DC1834]">CARE</span>
                  </span>
                ) : (
                  <span>
                    <span className="text-[#EAB308]">COLOM</span>
                    <span className="text-[#185AE1]">BI</span>
                    <span className="text-[#DC1834]">ANO</span>
                  </span>
                )}
              </span>
            </h1>

            <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#4A4248] max-w-md mx-auto lg:mx-0">
              {t.heroDesc}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-5">
              <a
                href={withBase(base, '/catalogo/')}
                className="btn-press h-12 px-7 rounded-md bg-[#5E1168] text-white text-sm font-semibold tracking-wide hover:bg-[#E91E63] inline-flex items-center gap-2"
              >
                <span>{t.heroCta}</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#quienes-somos"
                className="text-sm font-semibold text-[#5E1168] hover:text-[#E91E63] underline underline-offset-4 py-2 transition-colors"
              >
                {t.heroSecondary}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="colombia-divider" aria-hidden="true" />
    </section>
  );
}

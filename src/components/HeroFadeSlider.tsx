import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import { saveCatalogState } from '../lib/storeMemory';
import { withBase } from '../types/store';

interface HeroFadeSliderProps {
  base: string;
}

const SLIDES = [
  {
    src: '/images/hero-slide-1.webp',
    alt: 'Línea botánica original Origen Botánico con extractos naturales colombianos',
    brand: 'Origen Botánico',
    caption: 'Línea S.O.S. · Sellos originales',
    objectPos: 'object-center',
  },
  {
    src: '/images/hero-slide-2.webp',
    alt: 'Kit Anticaída de Romero Anyeluz con envases originales etiquetados',
    brand: 'Anyeluz',
    caption: 'Ritual Romero · Crecimiento y fuerza',
    objectPos: 'object-center',
  },
  {
    src: '/images/hero-slide-3.webp',
    alt: 'Shampoo Bio-repolarizador Milagros con extracto natural de coco',
    brand: 'Milagros',
    caption: 'Bio-Repolarización · Brillo intenso',
    objectPos: 'object-center',
  },
];

export function HeroFadeSlider({ base }: HeroFadeSliderProps) {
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
                alt={slide.alt}
                fetchPriority={idx === 0 ? 'high' : 'low'}
                className={`hero-slide absolute inset-0 h-full w-full object-cover ${slide.objectPos} ${
                  isActive ? 'hero-slide-active z-10' : 'hero-slide-idle z-0 pointer-events-none'
                }`}
              />
            );
          })}

          {/* Degradado sutil inferior para legibilidad de controles y etiqueta */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 via-black/10 to-transparent z-10"
            aria-hidden="true"
          />

          {/* Píldora interactiva del producto/marca real visible */}
          <button
            type="button"
            onClick={() => goBrand(currentSlide.brand)}
            className="btn-press absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-md px-3.5 py-1.5 border border-[#EFE6EC] shadow-sm text-[11px] sm:text-xs font-semibold text-[#141113] hover:text-[#5E1168] cursor-pointer max-w-[62%]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E91E63] shrink-0" aria-hidden="true" />
            <span className="truncate">{currentSlide.caption}</span>
          </button>

          {/* Controles discretos de carrusel (WCAG Pause/Play + Dots) */}
          <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2 rounded-full bg-white/92 backdrop-blur-md px-3 py-1.5 border border-[#EFE6EC] shadow-sm">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Reanudar presentación' : 'Pausar presentación'}
              className="btn-press h-6 w-6 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FDF2F7] cursor-pointer"
            >
              {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
            <div className="flex items-center gap-1.5">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Escena ${idx + 1}: ${s.caption}`}
                  aria-current={idx === active ? 'true' : undefined}
                  className={`h-2 rounded-full transition-[width,background-color] duration-200 cursor-pointer ${
                    idx === active ? 'w-5 bg-[#5E1168]' : 'w-2 bg-[#DECBD7] hover:bg-[#E91E63]'
                  }`}
                />
              ))}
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
              Palma de Mallorca · España
            </p>

            <h1 className="t-h1 uppercase text-[#5E1168]" aria-label="Cuidado capilar colombiano">
              <span aria-hidden="true">
                Cuidado capilar
                <br />
                <span>
                  <span className="text-[#EAB308]">COLOM</span>
                  <span className="text-[#185AE1]">BI</span>
                  <span className="text-[#DC1834]">ANO</span>
                </span>
              </span>
            </h1>

            <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#4A4248] max-w-md mx-auto lg:mx-0">
              Fórmulas botánicas originales para hidratar, fortalecer y devolverle la vida a tu cabello desde el primer lavado.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a
                href={withBase(base, '/catalogo/')}
                className="btn-press h-12 px-7 rounded-full bg-[#5E1168] text-white text-sm font-bold tracking-wide shadow-[0_10px_24px_rgba(94,17,104,0.22)] hover:bg-[#E91E63] inline-flex items-center gap-2"
              >
                <span>Explorar catálogo</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#quienes-somos"
                className="btn-press h-12 px-6 rounded-full border border-[#DECBD7] bg-white text-[#5E1168] text-sm font-semibold hover:border-[#5E1168] inline-flex items-center"
              >
                Quiénes somos
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Separador editorial tricolor Colombia */}
      <div className="colombia-divider" aria-hidden="true" />
    </section>
  );
}

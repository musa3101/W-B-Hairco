import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { withBase } from '../types/store';

interface HeroFadeSliderProps {
  base: string;
}

const SLIDES = [
  {
    src: '/images/hero-studio.jpg',
    alt: 'Mujer con cabello hidratado sosteniendo fórmula botánica colombiana Hair Co.',
    caption: 'Fórmulas botánicas originales',
  },
  {
    src: '/images/hero-slide-2.jpg',
    alt: 'Cabello brillante con extracto natural de romero Hair Co.',
    caption: 'Crecimiento y fuerza desde la raíz',
  },
  {
    src: '/images/hero-slide-3.jpg',
    alt: 'Tratamiento capilar de miel y sérum reparador Hair Co.',
    caption: 'Brillo espejo y reparación profunda',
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

  return (
    <section className="overflow-hidden border-b border-[#EFE6EC]">
      <div className="grid lg:grid-cols-12 lg:min-h-[580px] xl:min-h-[640px]">
        {/* Escena fotográfica con Fade-In / Fade-Out suave */}
        <div className="lg:col-span-6 lg:order-2 relative bg-[#F2ECEE] aspect-[4/3.4] sm:aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden">
          {SLIDES.map((slide, idx) => {
            const isActive = idx === active;
            return (
              <img
                key={slide.src}
                src={withBase(base, slide.src)}
                alt={slide.alt}
                fetchPriority={idx === 0 ? 'high' : 'low'}
                className={`hero-slide absolute inset-0 h-full w-full object-cover object-top ${
                  isActive ? 'hero-slide-active z-10' : 'hero-slide-idle z-0 pointer-events-none'
                }`}
              />
            );
          })}

          {/* Controles discretos de carrusel (WCAG Pause/Play + Dots) */}
          <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2 rounded-full bg-white/88 backdrop-blur-md px-3 py-1.5 border border-[#EFE6EC] shadow-sm">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Reanudar presentación' : 'Pausar presentación'}
              className="h-6 w-6 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FDF2F7] cursor-pointer"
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
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === active ? 'w-5 bg-[#5E1168]' : 'w-2 bg-[#DECBD7] hover:bg-[#E91E63]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bloque Intro con Logo Oficial Hair Co. Prioritario */}
        <div className="lg:col-span-6 lg:order-1 hero-blush flex items-center justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-14 text-center lg:text-left">
          <div className="hero-copy-enter max-w-lg mx-auto lg:mx-0">
            {/* Logo Oficial prioritario en Hero */}
            <div className="flex justify-center lg:justify-start mb-4 sm:mb-5">
              <img
                src={withBase(base, '/images/logo-hairco-light.webp')}
                alt="Hair Co. Palma de Mallorca"
                className="h-20 sm:h-24 lg:h-28 w-auto object-contain"
              />
            </div>

            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#5E1168] mb-2">
              Palma de Mallorca · España
            </p>

            <h1 className="t-h1 uppercase text-[#5E1168]">
              Cuidado capilar
              <br />
              <span>
                <span className="text-[#EAB308]">COLOM</span>
                <span className="text-[#185AE1]">BI</span>
                <span className="text-[#DC1834]">ANO</span>
              </span>
            </h1>

            <p className="mt-3.5 text-[15px] sm:text-base leading-relaxed text-[#4A4248] max-w-md mx-auto lg:mx-0">
              Fórmulas botánicas originales para hidratar, fortalecer y devolverle la vida a tu cabello.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a
                href={withBase(base, '/catalogo/')}
                className="h-12 px-7 rounded-full bg-[#5E1168] text-white text-sm font-bold tracking-wide shadow-[0_10px_24px_rgba(94,17,104,0.22)] hover:bg-[#E91E63] transition-colors inline-flex items-center gap-2"
              >
                <span>Explorar catálogo</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#quienes-somos"
                className="h-12 px-6 rounded-full border border-[#DECBD7] bg-white text-[#5E1168] text-sm font-semibold hover:border-[#5E1168] transition-colors inline-flex items-center"
              >
                Quiénes somos
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

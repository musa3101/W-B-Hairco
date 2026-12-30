import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';

interface TikTokCarouselProps {
  base: string;
}

const TIKTOK_CLIPS = [
  {
    id: '7714359916407885078',
    url: 'https://www.tiktok.com/@hair.co38/video/7714359916407885078',
    poster: '/videos/tiktok/clip-3.webp',
    preview: '/videos/tiktok/clip-3.mp4',
    views: '8.0K',
    titleEs: 'Mascarilla Jalea Real · Nutrición y brillo',
    titleEn: 'Royal Jelly Mask · Deep shine',
  },
  {
    id: '7710209458638540054',
    url: 'https://www.tiktok.com/@hair.co38/video/7710209458638540054',
    poster: '/videos/tiktok/clip-5.webp',
    preview: '/videos/tiktok/clip-5.mp4',
    views: '3.2K',
    titleEs: 'El secreto de un cabello sano desde casa',
    titleEn: 'Healthy hair routine from Colombia',
  },
  {
    id: '7720239839102225686',
    url: 'https://www.tiktok.com/@hair.co38/video/7720239839102225686',
    poster: '/videos/tiktok/clip-2.webp',
    preview: '/videos/tiktok/clip-2.mp4',
    views: '1.0K',
    titleEs: 'Kit Rutina Capilar Kaba · Paso a paso',
    titleEn: 'Kaba Hair Routine Kit · Step by step',
  },
  {
    id: '7702597513894825238',
    url: 'https://www.tiktok.com/@hair.co38/video/7702597513894825238',
    poster: '/videos/tiktok/clip-6.webp',
    preview: '/videos/tiktok/clip-6.mp4',
    views: '869',
    titleEs: 'Termoprotector Milagros · Protección diaria',
    titleEn: 'Milagros Heat Protectant · Daily care',
  },
  {
    id: '7724499584730369303',
    url: 'https://www.tiktok.com/@hair.co38/video/7724499584730369303',
    poster: '/videos/tiktok/clip-1.webp',
    preview: '/videos/tiktok/clip-1.mp4',
    views: '606',
    titleEs: 'Keratina Ritual Botánico 120 ml',
    titleEn: 'Ritual Botánico Keratin 120 ml',
  },
  {
    id: '7713121360494480662',
    url: 'https://www.tiktok.com/@hair.co38/video/7713121360494480662',
    poster: '/videos/tiktok/clip-4.webp',
    preview: '/videos/tiktok/clip-4.mp4',
    views: '430',
    titleEs: 'Favoritos colombianos en Palma de Mallorca',
    titleEn: 'Colombian favorites shipped from Palma',
  },
];

export function TikTokCarousel({ base }: TikTokCarouselProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [paused, setPaused] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const interactingRef = useRef(false);
  const posRef = useRef(0);
  const resumeTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    setIsMobileDevice(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
  }, []);

  // Autoplay continuo en bucle sin tirones (acumulador sub-píxel para iOS Safari)
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    posRef.current = el.scrollLeft;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      if (!interactingRef.current && el.scrollWidth > el.clientWidth) {
        const half = el.scrollWidth / 2;
        posRef.current += dt * 0.045;
        if (posRef.current >= half) {
          posRef.current -= half;
        }
        el.scrollLeft = posRef.current;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  // Si el usuario toca o hace scroll fuera del carrusel, reanuda el autoplay al instante
  useEffect(() => {
    const onOutsideTouch = (e: TouchEvent | PointerEvent) => {
      const el = scrollerRef.current;
      if (!el || el.contains(e.target as Node)) return;
      if (interactingRef.current) {
        window.clearTimeout(resumeTimerRef.current);
        interactingRef.current = false;
        posRef.current = el.scrollLeft;
      }
    };
    const onPageScroll = () => {
      const el = scrollerRef.current;
      if (!el || !interactingRef.current) return;
      window.clearTimeout(resumeTimerRef.current);
      interactingRef.current = false;
      posRef.current = el.scrollLeft;
    };

    window.addEventListener('touchstart', onOutsideTouch, { passive: true });
    window.addEventListener('pointerdown', onOutsideTouch, { passive: true });
    window.addEventListener('scroll', onPageScroll, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onOutsideTouch);
      window.removeEventListener('pointerdown', onOutsideTouch);
      window.removeEventListener('scroll', onPageScroll);
    };
  }, []);

  const handleManualScrollLoop = () => {
    const el = scrollerRef.current;
    if (!el || !interactingRef.current) return;
    const half = el.scrollWidth / 2;
    if (half <= 0) return;
    if (el.scrollLeft >= half) {
      el.scrollLeft -= half;
    } else if (el.scrollLeft <= 1) {
      el.scrollLeft += half;
    }
    posRef.current = el.scrollLeft;
  };

  const pauseInteraction = () => {
    window.clearTimeout(resumeTimerRef.current);
    interactingRef.current = true;
    if (scrollerRef.current) posRef.current = scrollerRef.current.scrollLeft;
  };

  const resumeInteractionLater = () => {
    window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      if (scrollerRef.current) posRef.current = scrollerRef.current.scrollLeft;
      interactingRef.current = false;
    }, 1000);
  };

  const renderCard = (clip: (typeof TIKTOK_CLIPS)[number], keyPrefix: string, decorative = false) => {
    const title = lang === 'en' ? clip.titleEn : clip.titleEs;
    return (
      <a
        key={`${keyPrefix}-${clip.id}`}
        href={clip.url}
        target={isMobileDevice ? undefined : '_blank'}
        rel={isMobileDevice ? undefined : 'noopener noreferrer'}
        tabIndex={decorative ? -1 : undefined}
        aria-label={decorative ? undefined : `${title} — ${t.tiktokWatchCta}`}
        className="btn-press group relative shrink-0 w-[56vw] max-w-[215px] sm:w-[230px] lg:w-[245px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#141113] shadow-[0_10px_26px_rgba(20,17,19,0.12)]"
      >
        <video
          src={withBase(base, clip.preview)}
          poster={withBase(base, clip.poster)}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-[1.03]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/35"
        />

        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 text-[11px] font-semibold text-white">
          <span className="bg-black/45 backdrop-blur-xs px-2 py-0.5 rounded-md tabular-price">
            {clip.views} {t.tiktokViewsSuffix}
          </span>
          <span className="h-7 w-7 rounded-full bg-white/90 text-[#141113] inline-flex items-center justify-center motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-110">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <div className="absolute bottom-3 inset-x-3.5 text-left text-white space-y-1">
          <p className="text-xs sm:text-sm font-semibold leading-snug line-clamp-2">
            {title}
          </p>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F09BC2] inline-flex items-center gap-1">
            <span>{t.tiktokWatchCta}</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </p>
        </div>
      </a>
    );
  };

  return (
    <section
      id="tiktok"
      aria-labelledby="tiktok-heading"
      className="scroll-mt-20 py-12 lg:py-16 bg-[#FFF9F5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-1.5">
            {t.tiktokEyebrow}
          </p>
          <h2 id="tiktok-heading" className="t-h2 text-[#141113]">
            {t.tiktokTitle}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#685E65]">
            {t.tiktokSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <a
            href="https://www.tiktok.com/@hair.co38"
            target={isMobileDevice ? undefined : '_blank'}
            rel={isMobileDevice ? undefined : 'noopener noreferrer'}
            className="text-xs font-semibold text-[#5E1168] hover:text-[#C2185B] underline underline-offset-4 inline-flex items-center gap-1 py-1.5"
          >
            <span>{t.tiktokFollowCta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t.brandsResume : t.brandsPause}
            className="btn-press text-xs font-semibold text-[#685E65] hover:text-[#5E1168] inline-flex items-center gap-1.5 py-2 px-2.5 cursor-pointer transition-colors"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{paused ? t.brandsResume : t.brandsPause}</span>
          </button>
        </div>
      </div>

      {/* Contenedor táctil bidireccional con autoplay en bucle */}
      <div
        ref={scrollerRef}
        onTouchStart={pauseInteraction}
        onTouchEnd={resumeInteractionLater}
        onTouchCancel={resumeInteractionLater}
        onPointerDown={pauseInteraction}
        onPointerUp={resumeInteractionLater}
        onPointerCancel={resumeInteractionLater}
        onMouseEnter={pauseInteraction}
        onMouseLeave={resumeInteractionLater}
        onScroll={handleManualScrollLoop}
        className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar px-4 sm:px-6 lg:px-8 py-2 touch-pan-x will-change-scroll"
      >
        {TIKTOK_CLIPS.map((c) => renderCard(c, 'a', false))}
        <div className="flex gap-4 sm:gap-5 shrink-0" aria-hidden="true">
          {TIKTOK_CLIPS.map((c) => renderCard(c, 'b', true))}
        </div>
      </div>
    </section>
  );
}

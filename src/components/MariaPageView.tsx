import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import { TikTokCarousel } from './TikTokCarousel';

interface MariaPageViewProps {
  base: string;
}

export const BOOKING_MEMORY_KEY = 'hairco_booking_confirmed_v1';

export function MariaPageView({ base }: MariaPageViewProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [hasBooked, setHasBooked] = useState(false);

  useEffect(() => {
    try {
      setHasBooked(window.sessionStorage.getItem(BOOKING_MEMORY_KEY) === '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const whatsappHref = `https://wa.me/34656554489?text=${encodeURIComponent(t.mariaWhatsappMsg)}`;

  return (
    <div className="bg-[#FFF9F5]">
      {/* Retorno limpio */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <a
          href={withBase(base, '/')}
          className="btn-press inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5E1168] hover:text-[#C2185B] py-1.5"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.mariaPageBack}</span>
        </a>
      </div>

      {/* Cabecera editorial Pull&Bear: retrato B&N con logo en color + tipografía limpia */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="md:col-span-5 flex justify-center md:justify-start">
            <div className="portrait-reveal w-64 sm:w-72 md:w-full max-w-[340px] aspect-[3/4] overflow-hidden bg-[#EADAE2]">
              <img
                src={withBase(base, '/images/maria-portrait.webp')}
                alt={t.mariaPhotoAlt}
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="md:col-span-7 text-center md:text-left space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B]">
              {t.mariaEyebrow}
            </p>
            <h1 className="t-h1 text-[#141113]">
              {t.mariaTitle}
            </h1>
            <p className="font-display text-lg sm:text-xl text-[#5E1168] leading-snug italic">
              {t.mariaPageQuote}
            </p>
          </div>
        </div>
      </section>

      {/* Historia unificada editorial */}
      <section className="py-12 sm:py-16 bg-[#FDF2F7] border-y border-[#EADAE2]">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 space-y-5">
          <h2 className="t-h2 text-[#141113]">
            {t.mariaPageHeading}
          </h2>
          <div className="space-y-4 text-sm sm:text-base leading-[1.75] text-[#4A4248]">
            {t.mariaPageBio.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Carrusel de vídeos de TikTok táctil + autoplay en bucle */}
      <TikTokCarousel base={base} />

      {/* Bloque final: Reservar con María (Cal.com + icono oficial de WhatsApp) */}
      <section
        id="reservar"
        className="scroll-mt-24 py-12 sm:py-16 bg-[#FFF9F5] border-t border-[#EADAE2]"
      >
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="t-h2 text-[#141113]">
            {t.mariaPageCtaTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#4A4248] max-w-md mx-auto">
            {t.mariaPageCtaSub}
          </p>

          {hasBooked && (
            <p className="text-xs sm:text-sm font-medium text-[#5E1168] bg-[#FDF2F7] border border-[#EADAE2] rounded-md px-4 py-2.5 max-w-lg mx-auto">
              {t.mariaBookedNotice}
            </p>
          )}

          <div className="pt-3 flex items-center justify-center gap-3.5">
            <a
              href={withBase(base, '/reservar/')}
              className="btn-press min-h-12 h-12 px-8 rounded-md bg-[#5E1168] text-white text-sm font-semibold hover:bg-[#E91E63] inline-flex items-center justify-center"
            >
              {t.mariaBookBtn}
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.mariaWhatsappAria}
              className="btn-press h-12 w-12 shrink-0 rounded-md border border-[#DECBD7] bg-[#FFFDFB] hover:border-[#25D366] inline-flex items-center justify-center transition-colors"
            >
              {/* Logo oficial de WhatsApp */}
              <svg
                viewBox="0 0 32 32"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path
                  fill="#25D366"
                  d="M16.004 2.667C8.64 2.667 2.671 8.636 2.671 16c0 2.353.615 4.651 1.784 6.676L2.56 29.333l6.827-1.79A13.28 13.28 0 0 0 16.004 29.333c7.364 0 13.333-5.969 13.333-13.333 0-7.364-5.969-13.333-13.333-13.333Z"
                />
                <path
                  fill="#FFFFFF"
                  d="M23.71 21.39c-.324.91-1.883 1.737-2.615 1.848-.67.1-1.518.142-2.45-.154-.565-.18-1.29-.42-2.22-.822-3.904-1.686-6.454-5.616-6.649-5.876-.195-.26-1.588-2.113-1.588-4.031 0-1.918 1.006-2.86 1.363-3.25.357-.39.779-.487 1.039-.487.26 0 .52.002.747.014.24.012.561-.091.877.669.324.78 1.104 2.697 1.201 2.892.097.195.162.422.032.682-.13.26-.195.422-.39.65-.195.227-.41.507-.585.681-.195.195-.398.406-.171.796.227.39 1.01 1.667 2.169 2.701 1.49 1.329 2.747 1.741 3.137 1.936.39.195.617.162.844-.098.227-.26.974-1.136 1.234-1.526.26-.39.52-.325.877-.195.357.13 2.273 1.072 2.663 1.267.39.195.649.292.746.455.098.162.098.942-.226 1.852Z"
                />
              </svg>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

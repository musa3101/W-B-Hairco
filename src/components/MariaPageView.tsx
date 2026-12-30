import { ArrowLeft, Mail, MessageCircle } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import { TikTokCarousel } from './TikTokCarousel';

interface MariaPageViewProps {
  base: string;
}

export function MariaPageView({ base }: MariaPageViewProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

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

      {/* Historia unificada editorial (sin cajas, sin píldoras, sin iconos decorativos) */}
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

      {/* Llamado a la acción directo: WhatsApp y Email */}
      <section className="py-12 sm:py-16 bg-[#FFF9F5] border-t border-[#EADAE2]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="t-h2 text-[#141113]">
            {t.mariaPageCtaTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#4A4248] max-w-lg mx-auto">
            {t.mariaPageCtaSub}
          </p>
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a
              href="https://wa.me/34656554489"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press w-full sm:w-auto min-h-12 h-12 px-7 rounded-md bg-[#5E1168] text-white text-sm font-semibold hover:bg-[#E91E63] inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="h-4 w-4 text-[#F09BC2]" aria-hidden="true" />
              <span>{t.mariaWhatsApp}</span>
            </a>
            <a
              href="mailto:info@hairco.net"
              className="btn-press w-full sm:w-auto min-h-12 h-12 px-7 rounded-md border border-[#DECBD7] bg-[#FFFDFB] text-[#5E1168] text-sm font-semibold hover:border-[#5E1168] inline-flex items-center justify-center gap-2"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{t.mariaEmail}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

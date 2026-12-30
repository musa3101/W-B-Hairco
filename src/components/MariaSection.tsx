import { ArrowRight } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';

interface MariaSectionProps {
  base: string;
}

export function MariaSection({ base }: MariaSectionProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  return (
    <section
      id="maria"
      aria-labelledby="maria-heading"
      className="reveal scroll-mt-20 py-10 lg:py-14 bg-[#FFF9F5] border-b border-[#EADAE2]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center">
          {/* Retrato editorial en blanco y negro natural */}
          <div className="md:col-span-4 flex justify-center md:justify-start">
            <a
              href={withBase(base, '/maria/')}
              aria-label={t.mariaBtnOpen}
              className="group block w-44 sm:w-52 md:w-full max-w-[230px] aspect-[3/4] overflow-hidden bg-[#EADAE2]"
            >
              <img
                src={withBase(base, '/images/maria-portrait.webp')}
                alt={t.mariaPhotoAlt}
                loading="lazy"
                className="h-full w-full object-cover object-top grayscale contrast-[1.04] motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-[1.03]"
              />
            </a>
          </div>

          {/* Nombre grande + botón Conóceme que abre la página dedicada /maria/ */}
          <div className="md:col-span-8 text-center md:text-left">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-2">
              {t.mariaEyebrow}
            </p>
            <h2 id="maria-heading" className="t-h1 text-[#141113]">
              {t.mariaTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4A4248] max-w-lg mx-auto md:mx-0">
              {t.mariaLead}
            </p>

            <div className="mt-5">
              <a
                href={withBase(base, '/maria/')}
                className="btn-press h-11 px-7 rounded-md bg-[#5E1168] text-white text-xs sm:text-sm font-semibold hover:bg-[#E91E63] inline-flex items-center gap-2"
              >
                <span>{t.mariaBtnOpen}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

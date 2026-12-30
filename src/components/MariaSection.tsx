import { useState } from 'react';
import { ChevronDown, Mail, MessageCircle } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';

interface MariaSectionProps {
  base: string;
}

export function MariaSection({ base }: MariaSectionProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [open, setOpen] = useState(false);

  return (
    <section
      id="maria"
      aria-labelledby="maria-heading"
      className="reveal scroll-mt-20 py-12 lg:py-16 bg-[#FFF9F5] border-b border-[#EADAE2]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center">
          {/* Retrato editorial en blanco y negro natural */}
          <div className="md:col-span-4 flex justify-center md:justify-start">
            <figure className="w-56 sm:w-64 md:w-full max-w-[280px]">
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#EADAE2]">
                <img
                  src={withBase(base, '/images/maria-portrait.webp')}
                  alt={t.mariaPhotoAlt}
                  loading="lazy"
                  className="h-full w-full object-cover object-top grayscale contrast-[1.04]"
                />
              </div>
              <figcaption className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#685E65]">
                {t.mariaName}
              </figcaption>
            </figure>
          </div>

          {/* Presentación corta + botón Conóceme */}
          <div className="md:col-span-8 text-center md:text-left">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-2">
              {t.mariaEyebrow}
            </p>
            <h2 id="maria-heading" className="t-h2 text-[#141113]">
              {t.mariaTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4A4248] max-w-xl mx-auto md:mx-0">
              {t.mariaLead}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-4">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="maria-story-panel"
                className="btn-press h-11 px-6 rounded-md bg-[#5E1168] text-white text-xs sm:text-sm font-semibold hover:bg-[#E91E63] inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{open ? t.mariaBtnClose : t.mariaBtnOpen}</span>
                <ChevronDown
                  className={`h-4 w-4 motion-safe:transition-transform motion-safe:duration-200 ${
                    open ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <a
                href="https://wa.me/34656554489"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press text-xs sm:text-sm font-semibold text-[#5E1168] hover:text-[#C2185B] underline underline-offset-4 py-2 inline-flex items-center gap-1.5"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp 656 554 489</span>
              </a>
            </div>
          </div>
        </div>

        {/* Mini sección desplegable al pulsar Conóceme */}
        {open && (
          <div
            id="maria-story-panel"
            className="mt-8 pt-8 border-t border-[#EADAE2] toast-card-enter"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C2185B] mb-2">
                  {t.mariaWhoTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#4A4248]">
                  {t.mariaWhoBody}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-2">
                  {t.mariaWhatTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#4A4248]">
                  {t.mariaWhatBody}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C2185B] mb-2">
                  {t.mariaAdviceTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#4A4248]">
                  {t.mariaAdviceBody}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#EADAE2] flex flex-wrap items-center gap-5">
              <a
                href="https://wa.me/34656554489"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press h-10 px-5 rounded-md bg-[#5E1168] text-white text-xs font-semibold hover:bg-[#E91E63] inline-flex items-center gap-2"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#F09BC2]" aria-hidden="true" />
                <span>{t.mariaWhatsApp}</span>
              </a>
              <a
                href="mailto:info@hairco.net"
                className="text-xs font-semibold text-[#5E1168] hover:text-[#C2185B] underline underline-offset-4 inline-flex items-center gap-1.5 py-1.5"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.mariaEmail}</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

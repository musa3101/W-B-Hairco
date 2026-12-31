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
      className="reveal scroll-mt-20 py-10 lg:py-12 bg-[#FFF9F5] border-b border-[#EADAE2]"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B] mb-2">
          {t.mariaEyebrow}
        </p>
        <h2 id="maria-heading" className="t-h1 text-[#141113]">
          {t.mariaTitle}
        </h2>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#272125] max-w-xl mx-auto">
          {t.mariaLead}
        </p>
        <div className="mt-6">
          <a
            href={withBase(base, '/maria/')}
            className="btn-press h-11 px-8 rounded-md bg-[#5E1168] text-white text-xs sm:text-sm font-semibold hover:bg-[#E91E63] inline-flex items-center gap-2"
          >
            <span>{t.mariaBtnOpen}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

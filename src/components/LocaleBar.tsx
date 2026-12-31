import { useEffect, useState } from 'react';
import { Check, Globe, X } from 'lucide-react';
import {
  dismissEnglishSuggestion,
  getSuggestedLang,
  setLang,
  TRANSLATIONS,
  useLang,
  type Lang,
} from '../lib/i18n';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';

export function LocaleBar() {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [open, setOpen] = useState(false);
  const [suggestedLang, setSuggestedLang] = useState<'en' | 'de' | null>(null);

  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    setSuggestedLang(getSuggestedLang());
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolledPastHero(window.scrollY > 220);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      unlockBodyScroll();
    };
  }, [open]);

  const chooseLang = (next: Lang) => {
    setLang(next);
    setSuggestedLang(null);
    setOpen(false);
  };

  const dismissSuggest = () => {
    dismissEnglishSuggestion();
    setLang('es');
    setSuggestedLang(null);
  };

  const suggestedT = suggestedLang ? TRANSLATIONS[suggestedLang] : null;

  return (
    <>
      {/* Discreet browser-language auto-detection prompt (EN / DE) */}
      {suggestedLang && suggestedT && (
        <div
          role="region"
          aria-label="Language suggestion"
          className={`fixed bottom-4 inset-x-3 lg:inset-x-auto lg:right-6 lg:bottom-14 z-50 lg:max-w-sm bg-[#141113] text-white px-4 py-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.28)] flex flex-col gap-2.5 toast-card-enter transition-opacity duration-200 ${
            scrolledPastHero ? 'opacity-100' : 'opacity-0 pointer-events-none lg:opacity-100 lg:pointer-events-auto'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px] sm:text-sm leading-snug">
              <Globe className="h-4 w-4 text-[#F09BC2] shrink-0" aria-hidden="true" />
              <span>{suggestedT.localeBannerText}</span>
            </div>
            <button
              type="button"
              onClick={dismissSuggest}
              aria-label={suggestedT.localeClose}
              className="text-white/60 hover:text-white h-10 w-10 -mr-2 -mt-1 inline-flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-4 pl-6 text-[13px] font-semibold">
            <button
              type="button"
              onClick={() => chooseLang(suggestedLang)}
              className="underline underline-offset-4 text-[#F09BC2] hover:text-white min-h-10 py-2 cursor-pointer"
            >
              {suggestedT.localeBannerSwitch}
            </button>
            <button
              type="button"
              onClick={dismissSuggest}
              className="text-white/70 hover:text-white min-h-10 py-2 cursor-pointer"
            >
              {suggestedT.localeBannerStay}
            </button>
          </div>
        </div>
      )}

      {/* Pull&Bear-style bottom country / language bar */}
      <div className="bg-[#000000] border-t border-white/15 text-white safe-pb">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 min-h-12 flex items-center justify-between gap-4 text-[13px] sm:text-sm">
          <div className="flex items-center gap-2.5 text-white/90 min-w-0">
            <Globe className="h-4 w-4 text-white/80 shrink-0" aria-hidden="true" />
            <span className="truncate font-medium tracking-wide">{t.localeLabel}</span>
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-white font-semibold underline underline-offset-4 hover:text-[#F09BC2] transition-colors cursor-pointer shrink-0 min-h-11 px-2 -mr-2 inline-flex items-center"
          >
            {t.localeChange}
          </button>
        </div>
      </div>

      {/* Minimalist language selector drawer (no pills, no nested boxes) */}
      {open && (
        <div
          className="overlay-backdrop"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="locale-dialog-title"
            className="panel-right bg-[#FFFDFB] text-[#141113] flex flex-col shadow-2xl border-l border-[#EADAE2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-[#EADAE2] shrink-0">
              <h2 id="locale-dialog-title" className="font-sans text-base font-bold text-[#141113]">
                {t.localeModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.localeClose}
                className="btn-press h-11 w-11 inline-flex items-center justify-center text-[#141113] hover:text-[#5E1168] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 px-6 py-6">
              <p className="text-[13px] sm:text-sm leading-relaxed text-[#4A4046] mb-6">
                {t.localeModalSub}
              </p>

              <div className="divide-y divide-[#EADAE2] border-y border-[#EADAE2]">
                <button
                  type="button"
                  onClick={() => chooseLang('es')}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left hover:text-[#5E1168] transition-colors cursor-pointer"
                >
                  <div>
                    <p className={`text-sm ${lang === 'es' ? 'font-bold text-[#5E1168]' : 'font-medium text-[#141113]'}`}>
                      {t.localeSpain}
                    </p>
                    <p className="text-xs text-[#4A4046] mt-0.5">{t.localeSpainSub}</p>
                  </div>
                  {lang === 'es' && <Check className="h-4 w-4 text-[#5E1168] shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => chooseLang('en')}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left hover:text-[#5E1168] transition-colors cursor-pointer"
                >
                  <div>
                    <p className={`text-sm ${lang === 'en' ? 'font-bold text-[#5E1168]' : 'font-medium text-[#141113]'}`}>
                      {t.localeIntl}
                    </p>
                    <p className="text-xs text-[#4A4046] mt-0.5">{t.localeIntlSub}</p>
                  </div>
                  {lang === 'en' && <Check className="h-4 w-4 text-[#5E1168] shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => chooseLang('de')}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left hover:text-[#5E1168] transition-colors cursor-pointer"
                >
                  <div>
                    <p className={`text-sm ${lang === 'de' ? 'font-bold text-[#5E1168]' : 'font-medium text-[#141113]'}`}>
                      {t.localeGermany}
                    </p>
                    <p className="text-xs text-[#4A4046] mt-0.5">{t.localeGermanySub}</p>
                  </div>
                  {lang === 'de' && <Check className="h-4 w-4 text-[#5E1168] shrink-0" />}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

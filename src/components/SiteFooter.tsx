import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import { LocaleBar } from './LocaleBar';
import RallyWordmarkFooter from './ui/rally-wordmark-footer';

interface SiteFooterProps {
  base: string;
}

export function SiteFooter({ base }: SiteFooterProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  return (
    <div className="overflow-x-clip bg-[#000000] text-white">
      <RallyWordmarkFooter
        word="HairCo"
        logoSrc={withBase(base, '/images/logo-hairco-dark.webp')}
        logoAlt="Hair Co."
        headline={t.footerDesc}
        showPaymentIcons={true}
        navTitle={t.footerExplore}
        links={[
          { label: t.navHome, href: withBase(base, '/') },
          { label: t.navCatalog, href: withBase(base, '/catalogo/') },
          { label: t.navKits, href: withBase(base, '/catalogo/?kits=1') },
          { label: t.navBrandsFull, href: withBase(base, '/#marcas') },
          { label: t.navReviews, href: withBase(base, '/#resenas') },
          { label: t.navFaqFull, href: withBase(base, '/#faq') },
        ]}
        legalTitle={lang === 'de' ? 'Rechtliches' : lang === 'en' ? 'Legal' : 'Avisos legales'}
        legalLinks={[
          { label: t.footerLegalShipping, href: withBase(base, '/envios-y-devoluciones/') },
          {
            label:
              lang === 'de'
                ? 'Datenschutz & Cookies'
                : lang === 'en'
                  ? 'Privacy & cookies'
                  : 'Privacidad y cookies',
            href: withBase(base, '/legal/#privacidad'),
          },
          {
            label:
              lang === 'de'
                ? 'Impressum & AGB'
                : lang === 'en'
                  ? 'Legal notice & terms'
                  : 'Aviso legal y condiciones',
            href: withBase(base, '/legal/#aviso-legal'),
          },
        ]}
        copyright={['© 2026 Hair Co. · Palma de Mallorca']}
        hint={
          lang === 'de'
            ? 'Ball oben halten · antippen'
            : lang === 'en'
              ? 'Keep the ball up · tap it'
              : 'Toca la bola'
        }
        scoreLabel={lang === 'de' ? 'Punkte' : lang === 'en' ? 'Score' : 'Puntos'}
        bestLabel={lang === 'de' ? 'Rekord' : lang === 'en' ? 'Best' : 'Récord'}
        tapAriaLabel={lang === 'de' ? 'Ball antippen' : lang === 'en' ? 'Tap the ball' : 'Golpear la bola'}
        ballColor="#E91E63"
      />

      {/* Selector de país e idioma */}
      <LocaleBar />
    </div>
  );
}

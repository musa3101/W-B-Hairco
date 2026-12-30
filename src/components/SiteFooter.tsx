import { Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import { LocaleBar } from './LocaleBar';

interface SiteFooterProps {
  base: string;
}

export function SiteFooter({ base }: SiteFooterProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  return (
    <div className="bg-[#000000] text-white">
      <footer className="pt-14 pb-9">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 pb-10 border-b border-white/15">
            {/* Logo, esencia y datos fiscales */}
            <div className="sm:col-span-2 lg:col-span-5 space-y-4">
              <img
                src={withBase(base, '/images/logo-hairco-dark.webp')}
                alt="Hair Co."
                className="h-24 w-auto object-contain"
              />
              <p className="text-sm text-white/75 leading-relaxed max-w-sm">
                {t.footerDesc}
              </p>
              <div className="text-xs text-white/55 space-y-1 pt-1">
                <p className="text-white/80 font-semibold">
                  Hair Co. · María Luisa Rivadeneira Méndez
                </p>
                <p>NIF: 49864579G · C/ Bisbe Maura 17, 07005 Palma de Mallorca</p>
              </div>
            </div>

            {/* Enlaces esenciales */}
            <div className="lg:col-span-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F09BC2] mb-4">
                {t.footerExplore}
              </p>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <a href={withBase(base, '/')} className="hover:text-white transition-colors">
                    {t.navHome}
                  </a>
                </li>
                <li>
                  <a href={withBase(base, '/catalogo/')} className="hover:text-white transition-colors">
                    {t.navCatalog}
                  </a>
                </li>
                <li>
                  <a href={withBase(base, '/catalogo/?kits=1')} className="hover:text-white transition-colors">
                    {t.navKits}
                  </a>
                </li>
                <li>
                  <a href={withBase(base, '/#marcas')} className="hover:text-white transition-colors">
                    {t.navBrandsFull}
                  </a>
                </li>
                <li>
                  <a href={withBase(base, '/#resenas')} className="hover:text-white transition-colors">
                    {t.navReviews}
                  </a>
                </li>
                <li>
                  <a href={withBase(base, '/#faq')} className="hover:text-white transition-colors">
                    {t.navFaqFull}
                  </a>
                </li>
              </ul>
            </div>

            {/* Contacto, TikTok y métodos de pago */}
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F09BC2]">
                {t.footerContact}
              </p>
              <div className="text-sm text-white/80 space-y-2">
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#F09BC2] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Palma de Mallorca, Baleares · España</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#185AE1] shrink-0" aria-hidden="true" />
                  <a href="tel:+34656554489" className="hover:text-white">
                    +34 656 554 489
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#DC1834] shrink-0" aria-hidden="true" />
                  <a href="mailto:info@hairco.net" className="hover:text-white underline underline-offset-4">
                    info@hairco.net
                  </a>
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <a
                    href="https://wa.me/34656554489"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F09BC2] hover:text-white underline underline-offset-4 transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{t.footerWhatsApp}</span>
                  </a>
                  <a
                    href="https://www.tiktok.com/@hair.co38"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-white/80 hover:text-white underline underline-offset-4 transition-colors"
                  >
                    TikTok @hair.co38
                  </a>
                </div>
              </div>

              <div className="pt-1">
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/55 mb-1.5 flex items-center gap-1.5">
                  <Lock className="h-3 w-3 text-[#F09BC2]" aria-hidden="true" />
                  <span>{t.footerSsl}</span>
                </p>
                <p className="text-xs text-white/80">
                  Visa · Mastercard · Apple Pay · Google Pay
                </p>
              </div>
            </div>
          </div>

          {/* Enlaces legales en fila horizontal limpia estilo Pull&Bear */}
          <nav
            aria-label="Enlaces legales"
            className="pt-6 flex flex-wrap items-center gap-y-2 text-[11px] text-white/65"
          >
            <a href={withBase(base, '/envios-y-devoluciones/')} className="pr-3 mr-3 border-r border-white/25 hover:text-white transition-colors">
              {t.footerLegalShipping}
            </a>
            <a href={withBase(base, '/legal/#aviso-legal')} className="pr-3 mr-3 border-r border-white/25 hover:text-white transition-colors">
              {t.footerLegalNotice}
            </a>
            <a href={withBase(base, '/legal/#privacidad')} className="pr-3 mr-3 border-r border-white/25 hover:text-white transition-colors">
              {t.footerLegalPrivacy}
            </a>
            <a href={withBase(base, '/legal/#cookies')} className="pr-3 mr-3 border-r border-white/25 hover:text-white transition-colors">
              {t.footerLegalCookies}
            </a>
            <a href={withBase(base, '/legal/#condiciones')} className="hover:text-white transition-colors">
              {t.footerLegalTerms}
            </a>
          </nav>

          <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-white/50">
            <p>{t.footerRights}</p>
            <p>{t.footerOrigin}</p>
          </div>
        </div>
      </footer>

      {/* Selector de país e idioma estilo Pull&Bear */}
      <LocaleBar />
    </div>
  );
}

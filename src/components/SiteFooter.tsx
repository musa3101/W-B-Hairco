import { Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { withBase } from '../types/store';

interface SiteFooterProps {
  base: string;
}

export function SiteFooter({ base }: SiteFooterProps) {
  return (
    <footer className="bg-[#000000] text-white pt-14 pb-10 safe-pb">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 pb-12 border-b border-white/15">
          {/* Logo, esencia y datos fiscales */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <img
              src={withBase(base, '/images/logo-hairco-dark.webp')}
              alt="Hair Co."
              className="h-24 w-auto object-contain"
            />
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Cuidado capilar colombiano original en Palma de Mallorca. Fórmulas botánicas de alto rendimiento con envíos a toda España.
            </p>
            <div className="text-xs text-white/55 space-y-1 pt-1">
              <p className="text-white/80 font-semibold">
                Hair Co. · María Luisa Rivadeneira Méndez
              </p>
              <p>NIF: 49864579G · C/ Bisbe Maura 17, 07005 Palma de Mallorca</p>
            </div>
          </div>

          {/* Enlaces esenciales */}
          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F09BC2] mb-4">
              Explorar
            </p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <a href={withBase(base, '/')} className="hover:text-white transition-colors">
                  Inicio
                </a>
              </li>
              <li>
                <a href={withBase(base, '/catalogo/')} className="hover:text-white transition-colors">
                  Catálogo (64)
                </a>
              </li>
              <li>
                <a href={withBase(base, '/catalogo/?kits=1')} className="hover:text-white transition-colors">
                  Kits y Dúos
                </a>
              </li>
              <li>
                <a href={withBase(base, '/#marcas')} className="hover:text-white transition-colors">
                  Marcas oficiales
                </a>
              </li>
              <li>
                <a href={withBase(base, '/#resenas')} className="hover:text-white transition-colors">
                  Reseñas
                </a>
              </li>
              <li>
                <a href={withBase(base, '/#faq')} className="hover:text-white transition-colors">
                  Preguntas frecuentes
                </a>
              </li>
            </ul>
          </div>

          {/* Legal y envíos */}
          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F09BC2] mb-4">
              Información & Legal
            </p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <a
                  href={withBase(base, '/envios-y-devoluciones/')}
                  className="hover:text-white transition-colors"
                >
                  Envíos y devoluciones
                </a>
              </li>
              <li>
                <a
                  href={withBase(base, '/legal/#aviso-legal')}
                  className="hover:text-white transition-colors"
                >
                  Aviso legal (LSSI)
                </a>
              </li>
              <li>
                <a
                  href={withBase(base, '/legal/#privacidad')}
                  className="hover:text-white transition-colors"
                >
                  Política de privacidad
                </a>
              </li>
              <li>
                <a
                  href={withBase(base, '/legal/#cookies')}
                  className="hover:text-white transition-colors"
                >
                  Política de cookies
                </a>
              </li>
              <li>
                <a
                  href={withBase(base, '/legal/#condiciones')}
                  className="hover:text-white transition-colors"
                >
                  Condiciones de compra
                </a>
              </li>
            </ul>
          </div>

          {/* Contacto y métodos de pago */}
          <div className="lg:col-span-3 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F09BC2]">
              Atención & Pago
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
              <p className="pt-1">
                <a
                  href="https://wa.me/34656554489"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-[#E91E63] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp directo</span>
                </a>
              </p>
            </div>

            <div className="pt-1">
              <p className="text-[11px] uppercase tracking-[0.14em] text-white/55 mb-2 flex items-center gap-1.5">
                <Lock className="h-3 w-3 text-[#F09BC2]" aria-hidden="true" />
                <span>Pago cifrado SSL</span>
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-white/90">
                <span className="rounded-md border border-white/25 px-2.5 py-1 bg-white/5">
                  Visa
                </span>
                <span className="rounded-md border border-white/25 px-2.5 py-1 bg-white/5">
                  Mastercard
                </span>
                <span className="rounded-md border border-white/25 px-2.5 py-1 bg-white/5">
                  Apple Pay
                </span>
                <span className="rounded-md border border-white/25 px-2.5 py-1 bg-white/5">
                  Google Pay
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55 text-center sm:text-left">
          <p>© 2026 Hair Co. · Todos los derechos reservados.</p>
          <p>Palma de Mallorca · Productos capilares colombianos originales</p>
        </div>
      </div>
    </footer>
  );
}

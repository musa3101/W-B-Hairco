import { withBase } from '../types/store';

interface SiteFooterProps {
  base: string;
}

export function SiteFooter({ base }: SiteFooterProps) {
  return (
    <footer className="bg-[#000000] text-white pt-14 pb-10 safe-pb">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Logo y esencia */}
          <div className="md:col-span-5 space-y-4">
            <img
              src={withBase(base, '/images/logo-hairco-dark.webp')}
              alt="Hair Co."
              className="h-24 w-auto object-contain"
            />
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Cuidado capilar colombiano original en Palma de Mallorca. Fórmulas botánicas de alto rendimiento con envíos a toda España.
            </p>
          </div>

          {/* Enlaces esenciales */}
          <div className="md:col-span-3">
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
                  Catálogo completo
                </a>
              </li>
              <li>
                <a href={withBase(base, '/catalogo/?kits=1')} className="hover:text-white transition-colors">
                  Kits y Dúos
                </a>
              </li>
              <li>
                <a href={withBase(base, '/#quienes-somos')} className="hover:text-white transition-colors">
                  Quiénes somos
                </a>
              </li>
            </ul>
          </div>

          {/* Contacto y Square */}
          <div className="md:col-span-4 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F09BC2]">
              Atención & Pago
            </p>
            <div className="text-sm text-white/80 space-y-1.5">
              <p>Palma de Mallorca, Baleares · España</p>
              <p>
                <a href="mailto:info@hairco.net" className="hover:text-white underline underline-offset-4">
                  info@hairco.net
                </a>
              </p>
            </div>

            <div className="pt-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-white/55 mb-2">
                Pasarela oficial
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-white/90">
                <span className="rounded-md border border-white/25 px-2.5 py-1 bg-white/5">
                  Square Checkout
                </span>
                <span className="rounded-md border border-white/20 px-2.5 py-1">
                  Visa
                </span>
                <span className="rounded-md border border-white/20 px-2.5 py-1">
                  Mastercard
                </span>
                <span className="rounded-md border border-white/20 px-2.5 py-1">
                  Apple Pay
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
          <p>© 2026 Hair Co. · Palma de Mallorca, España.</p>
          <p>Catálogo oficial sincronizado con Square</p>
        </div>
      </div>
    </footer>
  );
}

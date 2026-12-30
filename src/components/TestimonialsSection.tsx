import { BadgeCheck, Star } from 'lucide-react';
import { withBase } from '../types/store';

interface TestimonialsSectionProps {
  base: string;
}

const REVIEWS = [
  {
    name: 'Lucía Sandoval',
    initials: 'LS',
    city: 'Palma de Mallorca',
    product: 'Champú Ají + Mascarilla Bomba Ritual Botánico',
    query: 'Ritual Botánico',
    text: 'Excelentes productos. Antes usaba otro champú y mi cabello se resecaba mucho. Desde que probé el Champú de Ají y la mascarilla bomba de Ritual Botánico, el pelo me queda suave, suelto y brillante varios días.',
  },
  {
    name: 'Karla María Venegas',
    initials: 'KV',
    city: 'Madrid',
    product: 'Champú Control Grasa · Romero y Eucalipto',
    query: 'Control Grasa',
    text: 'El champú control grasa ofrece una calidad increíble para el uso diario. Limpia el cuero cabelludo con suavidad, reduce la caspa y deja una sensación fresca y ligera desde el primer lavado.',
  },
  {
    name: 'Juan Gabriel Estévez',
    initials: 'JG',
    city: 'Valencia',
    product: 'Línea Botánica Anticaída',
    query: 'Anticaída',
    text: 'La calidad, el tamaño y el empaque cumplieron todas mis expectativas. Se nota que son originales colombianos; tiene un aroma limpio muy agradable y el cuero cabelludo se siente mucho más fuerte.',
  },
];

export function TestimonialsSection({ base }: TestimonialsSectionProps) {
  return (
    <section
      id="resenas"
      aria-labelledby="resenas-heading"
      className="scroll-mt-20 py-12 lg:py-20 bg-gradient-to-b from-[#FDF2F7] to-[#FCEBF3] border-y border-[#EFE6EC]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-1.5">
              Experiencias reales
            </p>
            <h2 id="resenas-heading" className="t-h2 text-[#141113]">
              Qué dicen de Hair Co.
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFE6EC] px-4 py-2 text-xs font-semibold text-[#141113] self-start sm:self-auto shadow-xs">
            <div className="flex items-center gap-0.5 text-[#E91E63]" aria-hidden="true">
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
            </div>
            <span>4,9 / 5 · Clientas en toda España</span>
          </div>
        </div>

        <div className="snap-track gap-4 sm:gap-5 -mx-4 px-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3">
          {REVIEWS.map((review) => (
            <article
              key={review.name}
              className="snap-item w-[82vw] max-w-[340px] lg:w-auto lg:max-w-none rounded-3xl bg-white border border-[#EFE6EC] p-5 sm:p-6 flex flex-col justify-between shadow-[0_6px_20px_rgba(94,17,104,0.04)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-0.5 text-[#E91E63]" aria-label="Valoración 5 de 5">
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#185AE1] bg-[#185AE1]/8 px-2.5 py-0.5 rounded-full">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verificada
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#4A4248]">
                  “{review.text}”
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F3ECF0] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    aria-hidden="true"
                    className="h-10 w-10 rounded-full bg-[#5E1168] text-white text-xs font-bold flex items-center justify-center shrink-0"
                  >
                    {review.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#141113] truncate">{review.name}</p>
                    <p className="text-[11px] text-[#685E65] truncate">{review.city}</p>
                  </div>
                </div>

                <a
                  href={withBase(base, `/catalogo/?q=${encodeURIComponent(review.query)}`)}
                  className="text-[11px] font-semibold text-[#E91E63] hover:text-[#5E1168] underline underline-offset-2 shrink-0 max-w-[120px] truncate"
                >
                  {review.product}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

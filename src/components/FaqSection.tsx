import { ChevronDown, MessageCircle } from 'lucide-react';
import { withBase } from '../types/store';

interface FaqSectionProps {
  base: string;
}

const FAQS = [
  {
    q: '¿Los productos son 100 % originales importados de Colombia?',
    a: 'Sí. Trabajamos directamente con las casas botánicas originales —Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico, Kaba y Lluvia de Estrellas— con envases precintados y lote verificado desde Palma de Mallorca.',
  },
  {
    q: '¿Cuánto tarda en llegar mi pedido y cuánto cuesta el envío?',
    a: 'Preparamos tu pedido el mismo día laborable. La entrega en Baleares es de 24–48 h y en Península de 48–72 h laborables. El envío estándar cuesta 4,90 € y es totalmente GRATIS en compras desde 45 €.',
  },
  {
    q: '¿Son aptos para cabello con keratina, alisado o cuero cabelludo sensible?',
    a: 'La gran mayoría de nuestras líneas (especialmente Anyeluz sin sal, Origen Botánico y Click Hair de miel) están formuladas sin sal añadida ni parabenos agresivos, por lo que cuidan y prolongan tratamientos de keratina y color.',
  },
  {
    q: '¿Cómo funcionan los cambios y devoluciones?',
    a: 'Dispones de 14 días naturales desde la recepción para devolver productos sin abrir ni desprecintar. Si algún envase llegara dañado durante el transporte, te enviamos uno nuevo sin coste adicional en 24 h.',
  },
  {
    q: '¿Qué métodos de pago aceptáis y es seguro comprar?',
    a: 'Puedes pagar con tarjeta Visa, Mastercard o Apple Pay a través de nuestra pasarela bancaria con cifrado SSL en euros (€), sin comisiones ocultas.',
  },
  {
    q: '¿No sabes qué rutina elegir para tu tipo de cabello?',
    a: 'Escríbenos por WhatsApp al +34 656 554 489 o a info@hairco.net y María te orienta personalmente según tu raíz, puntas y objetivo capilar.',
  },
];

export function FaqSection({ base }: FaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 py-12 lg:py-20 bg-white"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63] mb-2">
            Dudas frecuentes
          </p>
          <h2 id="faq-heading" className="t-h2 text-[#141113]">
            Todo lo que necesitas saber antes de pedir
          </h2>
          <p className="mt-2 text-sm text-[#685E65]">
            Envíos, autenticidad y cuidado capilar colombiano explicado claro.
          </p>
        </div>

        <div className="divide-y divide-[#EFE6EC] border-y border-[#EFE6EC]">
          {FAQS.map((item, idx) => (
            <details
              key={item.q}
              name="hairco-faq"
              open={idx === 0}
              className="faq-item group py-1"
            >
              <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer text-sm sm:text-base font-semibold text-[#141113] select-none hover:text-[#5E1168] transition-colors">
                <span>{item.q}</span>
                <ChevronDown
                  className="faq-chevron h-5 w-5 text-[#5E1168] shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <div className="pb-4 pr-6 text-sm leading-relaxed text-[#4A4248]">
                {item.a}
              </div>
            </details>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left pt-2">
          <div>
            <p className="text-sm font-bold text-[#141113]">
              ¿Tienes otra duda o quieres asesoría capilar?
            </p>
            <p className="text-xs text-[#685E65] mt-0.5">
              Consulta nuestros plazos de entrega o escribe directo a María.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 shrink-0">
            <a
              href={withBase(base, '/envios-y-devoluciones/')}
              className="text-xs font-semibold text-[#5E1168] hover:text-[#E91E63] underline underline-offset-4"
            >
              Envíos y devoluciones
            </a>
            <a
              href="https://wa.me/34656554489"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press h-10 px-5 rounded-full bg-[#5E1168] text-white text-xs font-bold hover:bg-[#E91E63] inline-flex items-center gap-1.5"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#F09BC2]" />
              <span>WhatsApp 656 554 489</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

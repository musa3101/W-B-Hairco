"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
  linkLabel?: string;
  linkHref?: string;
  linkExternal?: boolean;
}

export interface FaqSectionsProps {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  items: FaqItem[];
}

export function FaqSections({
  id = "faq",
  eyebrow,
  title,
  subtitle,
  imageSrc,
  imageAlt,
  items,
}: FaqSectionsProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="reveal scroll-mt-20 py-16 sm:py-20 lg:py-24 bg-[#FFF9F5]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-9 md:gap-12 lg:gap-16 items-start">
          {/* Imagen editorial (compacta en móvil, vertical en tablet/desktop) */}
          <div className="md:col-span-5">
            <img
              src={imageSrc}
              alt={imageAlt}
              loading="lazy"
              className="w-full aspect-[16/10] md:aspect-[4/5] object-cover rounded-xl"
            />
          </div>

          {/* Preguntas frecuentes animadas sin ruido visual */}
          <div className="md:col-span-7 min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C2185B] mb-2">
              {eyebrow}
            </p>
            <h2 id={`${id}-heading`} className="t-h2 text-[#141113]">
              {title}
            </h2>
            <p className="mt-2.5 text-[15px] sm:text-base text-[#685E65] leading-relaxed pb-5 border-b border-[#EADAE2]">
              {subtitle}
            </p>

            <div className="divide-y divide-[#EADAE2] border-b border-[#EADAE2]">
              {items.map((faq, index) => {
                const isOpen = openIndex === index;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="w-full min-h-12 py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-[15px] sm:text-base font-semibold text-[#141113] group-hover:text-[#5E1168] transition-colors">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-[18px] w-[18px] shrink-0 text-[#5E1168] transition-transform duration-500 ease-in-out ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-500 ease-in-out ${
                        isOpen
                          ? "opacity-100 max-h-[520px] translate-y-0 pb-4"
                          : "opacity-0 max-h-0 -translate-y-2"
                      }`}
                    >
                      <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#4A4248] pr-2 sm:pr-6">
                        {faq.a}
                      </p>
                      {faq.linkHref && faq.linkLabel && (
                        <a
                          href={faq.linkHref}
                          target={faq.linkExternal ? "_blank" : undefined}
                          rel={faq.linkExternal ? "noopener noreferrer" : undefined}
                          className="inline-flex items-center mt-2 min-h-10 py-1.5 text-[13px] sm:text-sm font-semibold text-[#5E1168] hover:text-[#E91E63] underline underline-offset-4"
                        >
                          {faq.linkLabel}
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FaqSections;

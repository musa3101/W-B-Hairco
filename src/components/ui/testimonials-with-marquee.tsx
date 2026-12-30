import { TestimonialCard, type TestimonialAuthor } from "./testimonial-card";

export interface MarqueeTestimonialItem {
  author: TestimonialAuthor;
  text: string;
  productLabel?: string;
  href?: string;
}

export interface TestimonialsWithMarqueeProps {
  id?: string;
  eyebrow: string;
  title: string;
  summary: string;
  ratingAria?: string;
  testimonials: MarqueeTestimonialItem[];
  className?: string;
}

const MARQUEE_CSS = `
@keyframes hc-testimonials-marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
.hc-marquee-track {
  display: flex;
  width: max-content;
  gap: 0.875rem;
  animation: hc-testimonials-marquee 38s linear infinite;
}
@media (min-width: 640px) {
  .hc-marquee-track {
    gap: 1.25rem;
  }
}
.hc-marquee-group:hover .hc-marquee-track {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .hc-marquee-track {
    animation: none;
    flex-wrap: wrap;
    width: 100%;
    justify-content: center;
  }
}
`;

export function TestimonialsWithMarquee({
  id = "resenas",
  eyebrow,
  title,
  summary,
  ratingAria,
  testimonials,
  className = "",
}: TestimonialsWithMarqueeProps) {
  const loopItems =
    testimonials.length >= 6
      ? [...testimonials, ...testimonials]
      : [...testimonials, ...testimonials, ...testimonials, ...testimonials];

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`reveal scroll-mt-20 py-16 sm:py-20 lg:py-28 bg-[#000000] text-white border-y border-white/10 px-0 ${className}`}
    >
      <style>{MARQUEE_CSS}</style>

      <div className="mx-auto flex max-w-7xl flex-col items-center gap-9 sm:gap-12 text-center">
        <div className="flex flex-col items-center gap-2.5 px-4 sm:px-6 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F09BC2]">
            {eyebrow}
          </p>
          <h2 id={`${id}-heading`} className="t-h2 text-white">
            {title}
          </h2>
          <p className="text-sm sm:text-[15px] font-medium text-white/75">
            {summary}
          </p>
        </div>

        <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
          <div className="hc-marquee-group w-full overflow-hidden py-2 px-0">
            <div className="hc-marquee-track">
              {loopItems.map((item, idx) => (
                <TestimonialCard
                  key={`${item.author.name}-${idx}`}
                  author={item.author}
                  text={item.text}
                  productLabel={item.productLabel}
                  href={item.href}
                  ratingAria={ratingAria}
                />
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 block w-8 sm:w-20 lg:w-36 bg-gradient-to-r from-[#000000] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 block w-8 sm:w-20 lg:w-36 bg-gradient-to-l from-[#000000] to-transparent"
          />
        </div>
      </div>
    </section>
  );
}

export default TestimonialsWithMarquee;

export interface TestimonialAuthor {
  name: string;
  initials: string;
  city: string;
}

export interface TestimonialCardProps {
  author: TestimonialAuthor;
  text: string;
  productLabel?: string;
  href?: string;
  ratingAria?: string;
  className?: string;
}

export function TestimonialCard({
  author,
  text,
  productLabel,
  href,
  ratingAria = "5 de 5 estrellas",
  className = "",
}: TestimonialCardProps) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border border-white/12 border-t-2 border-t-[#E91E63]/75 bg-[#120D14] p-5 sm:p-6 w-[84vw] max-w-[330px] sm:w-[340px] sm:max-w-none md:w-[360px] shrink-0 text-left transition-colors duration-300 hover:border-white/25 hover:bg-[#19111C] ${className}`}
    >
      <div>
        <div
          role="img"
          aria-label={ratingAria}
          className="flex items-center gap-0.5 text-[#F09BC2] mb-3"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <svg
              key={i}
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed text-white/85">
          “{text}”
        </p>
      </div>

      <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-white/10 space-y-2">
        <div className="flex items-center gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-[#5E1168] text-white text-xs font-bold flex items-center justify-center shrink-0 ring-1 ring-[#F09BC2]/35"
          >
            {author.initials}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-[15px] font-bold text-white leading-tight truncate">
              {author.name}
            </h3>
            <p className="text-xs text-white/60 truncate">{author.city}</p>
          </div>
        </div>

        {href && productLabel && (
          <a
            href={href}
            className="inline-flex items-center min-h-10 text-[13px] sm:text-sm font-semibold text-[#F09BC2] hover:text-white underline underline-offset-2 py-1.5 transition-colors"
          >
            {productLabel} →
          </a>
        )}
      </div>
    </article>
  );
}

export default TestimonialCard;

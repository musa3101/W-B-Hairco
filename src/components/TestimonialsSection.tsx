import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import {
  TestimonialsWithMarquee,
  type MarqueeTestimonialItem,
} from './ui/testimonials-with-marquee';

interface TestimonialsSectionProps {
  base: string;
}

export function TestimonialsSection({ base }: TestimonialsSectionProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  const items: MarqueeTestimonialItem[] = t.reviewsList.map((review) => ({
    author: {
      name: review.name,
      initials: review.initials,
      city: review.city,
    },
    text: review.text,
    productLabel: review.product,
    href: withBase(base, `/catalogo/?q=${encodeURIComponent(review.query)}`),
  }));

  return (
    <TestimonialsWithMarquee
      id="resenas"
      eyebrow={t.reviewsEyebrow}
      title={t.reviewsTitle}
      summary={t.reviewsSummary}
      ratingAria={t.reviewsRatingAria}
      testimonials={items}
    />
  );
}

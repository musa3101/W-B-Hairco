import { TRANSLATIONS, useLang } from '../lib/i18n';
import { withBase } from '../types/store';
import { FaqSections, type FaqItem } from './ui/faq-sections';

interface FaqSectionProps {
  base: string;
}

export function FaqSection({ base }: FaqSectionProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];

  const items: FaqItem[] = [
    ...t.faqsList,
    {
      q: t.faqMoreTitle,
      a: t.faqMoreSubtitle,
      linkLabel: 'WhatsApp 656 554 489 →',
      linkHref: 'https://wa.me/34656554489',
      linkExternal: true,
    },
  ];

  return (
    <FaqSections
      id="faq"
      eyebrow={t.faqEyebrow}
      title={t.faqTitle}
      subtitle={t.faqSubtitle}
      imageSrc={withBase(base, '/images/hero-editorial.jpg')}
      imageAlt={t.faqTitle}
      items={items}
    />
  );
}

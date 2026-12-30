import { useEffect, useState } from 'react';

export type Lang = 'es' | 'en';

const STORAGE_KEY = 'hairco_lang_v1';
const DISMISS_KEY = 'hairco_lang_prompt_dismissed_v1';
export const LANG_EVENT = 'hairco:lang-change';

export function getSavedLang(): Lang {
  if (typeof window === 'undefined') return 'es';
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

export function hasSavedLang(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'es' || val === 'en';
  } catch {
    return true;
  }
}

export function setLang(lang: Lang): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: lang }));
}

export function shouldSuggestEnglish(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (hasSavedLang()) return false;
    if (window.sessionStorage.getItem(DISMISS_KEY) === '1') return false;
    const browserLang = (navigator.language || '').toLowerCase();
    return browserLang.startsWith('en');
  } catch {
    return false;
  }
}

export function dismissEnglishSuggestion(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // ignore
  }
}

/**
 * Always initializes to 'es' on SSR to avoid hydration mismatches,
 * then syncs with localStorage and listens for cross-component language changes.
 */
export function useLang(): Lang {
  const [lang, setLangState] = useState<Lang>('es');

  useEffect(() => {
    const sync = () => {
      const next = getSavedLang();
      setLangState(next);
      document.documentElement.lang = next;
    };
    sync();

    const onCustom = (e: Event) => {
      const custom = e as CustomEvent<Lang>;
      if (custom.detail === 'es' || custom.detail === 'en') {
        setLangState(custom.detail);
      } else {
        sync();
      }
    };

    window.addEventListener(LANG_EVENT, onCustom);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(LANG_EVENT, onCustom);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return lang;
}

export const TRANSLATIONS = {
  es: {
    announcement: 'Envío gratis en Península y Baleares desde 45 € · Entrega urgente 24–72 h',
    navHome: 'Inicio',
    navCatalog: 'Catálogo (64)',
    navBrands: 'Marcas',
    navReviews: 'Reseñas',
    navFaq: 'FAQ',
    navKits: 'Kits y Dúos',
    navShipping: 'Envíos y devoluciones',
    navSearchAria: 'Buscar productos',
    navOpenMenu: 'Abrir menú',
    navCloseMenu: 'Cerrar menú',
    navBag: 'Cesta',
    navBagAria: (n: number) => `Abrir cesta (${n} productos)`,
    navWhatsApp: 'Asesoría capilar por WhatsApp',
    navBrandsFull: 'Marcas oficiales',
    navReviewsFull: 'Qué dicen nuestras clientas',
    navFaqFull: 'Preguntas frecuentes',

    heroEyebrow: 'Palma de Mallorca · España',
    heroTitleLine1: 'Cuidado capilar',
    heroTitleAria: 'Cuidado capilar colombiano',
    heroDesc:
      'Fórmulas botánicas originales para hidratar, fortalecer y devolverle la vida a tu cabello desde el primer lavado.',
    heroCta: 'Explorar catálogo',
    heroSecondary: 'Quiénes somos',
    heroPause: 'Pausar presentación',
    heroPlay: 'Reanudar presentación',

    brandsEyebrow: 'Marcas oficiales de Colombia',
    brandsTitle: 'Nuestras casas botánicas',
    brandsPause: 'Pausar',
    brandsResume: 'Reanudar',

    aboutEyebrow: 'Quiénes somos',
    aboutTitle: 'Botánica colombiana auténtica, desde Palma de Mallorca para toda España',
    aboutBodyPrefix: 'En ',
    aboutBodySuffix:
      ' seleccionamos únicamente marcas originales de Colombia —Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico y Kaba— formuladas con cebolla, romero, miel, ají y jalea real para fortalecer la raíz, reparar la fibra y devolver el brillo natural.',

    pillars: [
      { title: '100 % Originales', text: 'Importación directa de Colombia con lote y precinto oficial.' },
      { title: 'Envío 24–72 h', text: 'Gratis desde 45 € en Península y Baleares desde Palma.' },
      { title: 'Pago seguro SSL', text: 'Tarjeta o Apple Pay con total protección al comprador.' },
      { title: 'Asesoría de María', text: 'Te ayudamos a elegir tu ritual ideal por WhatsApp.' },
    ],

    needsEyebrow: 'Rituales a medida',
    needsTitle: 'Compra por necesidad',
    needsViewAll: 'Ver todo',

    featuredEyebrow: 'Selección Hair Co.',
    featuredTitle: 'Los más buscados',
    featuredViewAll: (n: number) => `Ver los ${n} productos`,

    reviewsEyebrow: 'Experiencias reales',
    reviewsTitle: 'Qué dicen de Hair Co.',
    reviewsSummary: '4,9 / 5 · Clientas en toda España',
    reviewsVerified: 'Verificada',

    faqEyebrow: 'Dudas frecuentes',
    faqTitle: 'Todo lo que necesitas saber antes de pedir',
    faqSubtitle: 'Envíos, autenticidad y cuidado capilar colombiano explicado claro.',
    faqMoreTitle: '¿Tienes otra duda o quieres asesoría capilar?',
    faqMoreSubtitle: 'Consulta nuestros plazos de entrega o escribe directo a María.',
    faqShippingLink: 'Envíos y devoluciones',

    catalogEyebrow: 'Tienda Hair Co.',
    catalogTitle: 'Catálogo',
    catalogCount: (shown: number, total: number) => `${shown} de ${total} productos`,
    catalogSearchPlaceholder: 'Buscar producto, marca o ingrediente',
    catalogFilterBtn: 'Filtrar y ordenar',
    catalogAll: 'Todos',
    catalogKits: 'Kits y Dúos',
    catalogClearAll: 'Limpiar todo',
    catalogMemoryNote: 'Tus filtros se conservan al navegar',
    catalogNoResultsTitle: 'No hay coincidencias',
    catalogNoResultsDesc: 'Prueba limpiando los filtros o cambiando el término de búsqueda.',
    catalogShowAll: (n: number) => `Ver los ${n} productos`,
    catalogRecentTitle: 'Vistos recientemente',
    catalogSortLabel: 'Ordenar por',
    catalogSortFeatured: 'Destacados',
    catalogSortPriceAsc: 'Precio: menor a mayor',
    catalogSortPriceDesc: 'Precio: mayor a menor',
    catalogSortName: 'Nombre A–Z',
    catalogBrandLabel: 'Marca',
    catalogNeedLabel: 'Necesidad capilar',
    catalogCategoryLabel: 'Categoría',
    catalogAllFemale: 'Todas',
    catalogAllCategories: 'Todas las categorías',
    catalogClear: 'Limpiar',
    catalogSeeCount: (n: number) => `Ver ${n} productos`,

    cardKit: 'KIT',
    cardAdd: (name: string) => `Añadir ${name}`,
    cardRemoveOne: (name: string) => `Quitar una unidad de ${name}`,
    cardAddOne: (name: string) => `Añadir otra unidad de ${name}`,

    cartTitle: 'Cesta',
    cartClose: 'Cerrar cesta',
    cartFreeRemaining: 'para envío gratis',
    cartFreeMissing: 'Te faltan',
    cartFreeUnlocked: 'Envío gratis desbloqueado',
    cartEmptyTitle: 'Tu cesta está vacía',
    cartEmptySub: '¿Por qué no la estrenas con alguna de nuestras sugerencias?',
    cartRecommended: 'Recomendado para ti',
    cartExplore: 'Explorar catálogo',
    cartSubtotal: 'Subtotal (IVA incl.)',
    cartCheckout: 'Tramitar pedido',
    cartFreeNote: 'Envío gratis desde 45 €',
    cartClear: 'Vaciar cesta',
    cartRemoveItem: (name: string) => `Eliminar ${name}`,

    toastAdded: 'Añadido a tu cesta',
    toastView: 'Ver',
    toastDismiss: 'Cerrar aviso',
    toastMissingPrefix: 'Faltan',

    footerDesc:
      'Cuidado capilar colombiano original en Palma de Mallorca. Fórmulas botánicas de alto rendimiento con envíos a toda España.',
    footerExplore: 'Explorar',
    footerContact: 'Atención & Pago',
    footerWhatsApp: 'Escribir por WhatsApp',
    footerSsl: 'Pago cifrado SSL',
    footerLegalShipping: 'Envíos y devoluciones',
    footerLegalNotice: 'Aviso legal',
    footerLegalPrivacy: 'Política de privacidad',
    footerLegalCookies: 'Política de cookies',
    footerLegalTerms: 'Condiciones de compra',
    footerRights: '© 2026 Hair Co. · Todos los derechos reservados.',
    footerOrigin: 'Palma de Mallorca · Productos capilares colombianos originales',

    localeLabel: 'España  |  Español',
    localeChange: 'Cambiar',
    localeModalTitle: 'País e idioma',
    localeModalSub: 'Elige tu idioma de navegación. Todos los precios se muestran en euros (€).',
    localeClose: 'Cerrar selector de idioma',
    localeSpain: 'España',
    localeSpainSub: 'Español · EUR €',
    localeIntl: 'International / UK',
    localeIntlSub: 'English · EUR €',
    localeBannerText: "We noticed you're browsing in English. Switch to English?",
    localeBannerSwitch: 'Switch to English',
    localeBannerStay: 'Seguir en Español',
  },
  en: {
    announcement: 'Free shipping in Spain from €45 · Express delivery 24–72 h',
    navHome: 'Home',
    navCatalog: 'Catalog (64)',
    navBrands: 'Brands',
    navReviews: 'Reviews',
    navFaq: 'FAQ',
    navKits: 'Kits & Duos',
    navShipping: 'Shipping & returns',
    navSearchAria: 'Search products',
    navOpenMenu: 'Open menu',
    navCloseMenu: 'Close menu',
    navBag: 'Bag',
    navBagAria: (n: number) => `Open bag (${n} items)`,
    navWhatsApp: 'Hair care advice on WhatsApp',
    navBrandsFull: 'Official brands',
    navReviewsFull: 'What our customers say',
    navFaqFull: 'Frequently asked questions',

    heroEyebrow: 'Palma de Mallorca · Spain',
    heroTitleLine1: 'Colombian',
    heroTitleAria: 'Colombian hair care',
    heroDesc:
      'Authentic botanical formulas designed to hydrate, strengthen, and bring your hair back to life from the very first wash.',
    heroCta: 'Explore catalog',
    heroSecondary: 'About us',
    heroPause: 'Pause slideshow',
    heroPlay: 'Resume slideshow',

    brandsEyebrow: 'Official Colombian brands',
    brandsTitle: 'Our botanical houses',
    brandsPause: 'Pause',
    brandsResume: 'Resume',

    aboutEyebrow: 'About us',
    aboutTitle: 'Authentic Colombian botanicals, shipped from Palma de Mallorca across Spain',
    aboutBodyPrefix: 'At ',
    aboutBodySuffix:
      ' we curate only original brands from Colombia —Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico and Kaba— formulated with onion, rosemary, honey, chili pepper and royal jelly to strengthen the roots and restore natural shine.',

    pillars: [
      { title: '100% Authentic', text: 'Direct import from Colombia with verified batch and factory seal.' },
      { title: '24–72 h Delivery', text: 'Free from €45 across mainland Spain and Balearic Islands.' },
      { title: 'Secure SSL Checkout', text: 'Card or Apple Pay with full buyer protection.' },
      { title: "María's Advice", text: 'Personal guidance to choose your ideal hair routine via WhatsApp.' },
    ],

    needsEyebrow: 'Tailored rituals',
    needsTitle: 'Shop by need',
    needsViewAll: 'View all',

    featuredEyebrow: 'Hair Co. Selection',
    featuredTitle: 'Most wanted',
    featuredViewAll: (n: number) => `View all ${n} products`,

    reviewsEyebrow: 'Real experiences',
    reviewsTitle: 'What they say about Hair Co.',
    reviewsSummary: '4.9 / 5 · Customers across Spain',
    reviewsVerified: 'Verified',

    faqEyebrow: 'Common questions',
    faqTitle: 'Everything to know before ordering',
    faqSubtitle: 'Shipping, authenticity and Colombian hair care explained clearly.',
    faqMoreTitle: 'Have another question or need hair advice?',
    faqMoreSubtitle: 'Check our shipping timelines or chat directly with María.',
    faqShippingLink: 'Shipping & returns',

    catalogEyebrow: 'Hair Co. Store',
    catalogTitle: 'Catalog',
    catalogCount: (shown: number, total: number) => `${shown} of ${total} products`,
    catalogSearchPlaceholder: 'Search product, brand or ingredient',
    catalogFilterBtn: 'Filter & sort',
    catalogAll: 'All',
    catalogKits: 'Kits & Duos',
    catalogClearAll: 'Clear all',
    catalogMemoryNote: 'Your filters stay saved as you browse',
    catalogNoResultsTitle: 'No matches found',
    catalogNoResultsDesc: 'Try clearing your filters or changing your search term.',
    catalogShowAll: (n: number) => `View all ${n} products`,
    catalogRecentTitle: 'Recently viewed',
    catalogSortLabel: 'Sort by',
    catalogSortFeatured: 'Featured',
    catalogSortPriceAsc: 'Price: low to high',
    catalogSortPriceDesc: 'Price: high to low',
    catalogSortName: 'Name A–Z',
    catalogBrandLabel: 'Brand',
    catalogNeedLabel: 'Hair need',
    catalogCategoryLabel: 'Category',
    catalogAllFemale: 'All',
    catalogAllCategories: 'All categories',
    catalogClear: 'Clear',
    catalogSeeCount: (n: number) => `Show ${n} products`,

    cardKit: 'KIT',
    cardAdd: (name: string) => `Add ${name}`,
    cardRemoveOne: (name: string) => `Remove one ${name}`,
    cardAddOne: (name: string) => `Add another ${name}`,

    cartTitle: 'Bag',
    cartClose: 'Close bag',
    cartFreeRemaining: 'away from free shipping',
    cartFreeMissing: 'You are',
    cartFreeUnlocked: 'Free shipping unlocked',
    cartEmptyTitle: 'Your bag is empty',
    cartEmptySub: 'Why not fill it with one of our favorite suggestions?',
    cartRecommended: 'Recommended for you',
    cartExplore: 'Explore catalog',
    cartSubtotal: 'Subtotal (VAT incl.)',
    cartCheckout: 'Proceed to checkout',
    cartFreeNote: 'Free shipping from €45',
    cartClear: 'Clear bag',
    cartRemoveItem: (name: string) => `Remove ${name}`,

    toastAdded: 'Added to your bag',
    toastView: 'View',
    toastDismiss: 'Close notification',
    toastMissingPrefix: 'Only',

    footerDesc:
      'Original Colombian hair care in Palma de Mallorca. High-performance botanical formulas shipped across Spain.',
    footerExplore: 'Explore',
    footerContact: 'Support & Payment',
    footerWhatsApp: 'Chat on WhatsApp',
    footerSsl: 'SSL encrypted payment',
    footerLegalShipping: 'Shipping & returns',
    footerLegalNotice: 'Legal notice',
    footerLegalPrivacy: 'Privacy policy',
    footerLegalCookies: 'Cookie policy',
    footerLegalTerms: 'Terms of sale',
    footerRights: '© 2026 Hair Co. · All rights reserved.',
    footerOrigin: 'Palma de Mallorca · Original Colombian hair care products',

    localeLabel: 'International  |  English',
    localeChange: 'Change',
    localeModalTitle: 'Country & language',
    localeModalSub: 'Choose your browsing language. All prices are displayed in euros (€).',
    localeClose: 'Close language selector',
    localeSpain: 'España',
    localeSpainSub: 'Español · EUR €',
    localeIntl: 'International / UK',
    localeIntlSub: 'English · EUR €',
    localeBannerText: "We noticed you're browsing in English. Switch to English?",
    localeBannerSwitch: 'Switch to English',
    localeBannerStay: 'Keep Spanish',
  },
} as const;

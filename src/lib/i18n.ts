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
    navBagAria: (n: number) => `Cesta (${n} productos)`,
    navHomeAria: 'Hair Co. Inicio',
    navMainAria: 'Navegación principal',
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
    brandAllLabel: 'Ver todas las marcas',
    brandOther: 'Selección Hair Co.',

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

    mariaEyebrow: 'Sobre la fundadora · Palma de Mallorca',
    mariaName: 'María Luisa Rivadeneira',
    mariaTitle: 'María Luisa Rivadeneira',
    mariaLead:
      'Al frente de la selección de productos y la asesoría capilar en Hair Co. Desde Palma de Mallorca te ayudo a encontrar exactamente lo que tu cabello necesita.',
    mariaBtnOpen: 'Conóceme',
    mariaBtnClose: 'Cerrar historia',
    mariaPageBack: 'Volver a la tienda',
    mariaPageHeading: 'Quién es María',
    mariaPageQuote:
      '«Cada cabello tiene su propio ritmo; mi trabajo es escucharte y elegir contigo las fórmulas botánicas que de verdad le devuelven la fuerza y el brillo.»',
    mariaPageBio: [
      'Al frente de Hair Co. desde Palma de Mallorca, María lidera la tienda con una idea muy clara: acercar a España las mejores fórmulas capilares botánicas de Colombia, seleccionadas con criterio real y trato cercano.',
      'Apasionada del cuidado del cabello, estudia personalmente cada línea —Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico y Kaba—, prueba las texturas y verifica cada lote para que recibas en casa productos 100 % originales.',
      'Si dudas entre varios tratamientos o no sabes por dónde empezar, escríbele sin compromiso. Analiza contigo tu tipo de raíz, puntas, keratina o tinte para armar tu rutina ideal sin gastar de más.',
    ],
    mariaPageCtaTitle: 'Reservar con María',
    mariaPageCtaSub:
      'Elige cita online para una asesoría personalizada o escríbele directo por WhatsApp.',
    mariaBookBtn: 'Reservar online',
    mariaWhatsappAria: 'Consultar por WhatsApp',
    mariaWhatsappMsg:
      'Hola María, ¿qué tal? Vengo desde tu blog de la página web y tengo unas dudas que me gustaría preguntarte. Muchas gracias.',
    mariaBookedNotice:
      'Tu reserva con María ha quedado confirmada. Si necesitas añadir algún detalle antes de tu cita, escríbele por WhatsApp.',
    mariaPhotoAlt: 'Retrato en blanco y negro de María Luisa Rivadeneira con camiseta de Hair Co.',
    mariaWhatsApp: 'Hablar con María por WhatsApp',
    mariaEmail: 'Escribir a info@hairco.net',

    bookingBack: 'Volver con María',
    bookingEyebrow: 'Asesoría capilar 1 a 1',
    bookingTitle: 'Reserva tu cita con María',
    bookingSubtitle:
      'Elige el día y la hora que mejor te venga. Al confirmar tu cita volverás automáticamente con María.',
    bookingCountdown: (s: number) => `Cita confirmada · Volviendo con María en ${s} s…`,
    bookingReturnNow: 'Volver ahora',
    bookingStay: 'Quedarme aquí',
    bookingOpenExternal: 'Abrir calendario en una pestaña nueva',

    tiktokEyebrow: 'En directo desde nuestro estudio',
    tiktokTitle: 'Así lo mostramos en TikTok',
    tiktokSubtitle: 'Vistas previas reales de nuestras rutinas. Toca cualquier vídeo para verlo completo en @hair.co38.',
    tiktokWatchCta: 'Ver en TikTok',
    tiktokFollowCta: 'Seguir a @hair.co38',
    tiktokViewsSuffix: 'vistas',

    needsEyebrow: 'Rituales a medida',
    needsTitle: 'Compra por necesidad',
    needsViewAll: 'Ver todo',
    needsMap: {
      crecimiento: {
        label: 'Crecimiento y Caída',
        shortLabel: 'Crecimiento',
        description: 'Fórmulas con cebolla, romero y ají que estimulan el folículo y frenan la caída.',
      },
      reparacion: {
        label: 'Reparación y Rescate',
        shortLabel: 'Reparación',
        description: 'Tratamientos intensivos para puntas abiertas, daño químico o cabello quebradizo.',
      },
      'control-grasa': {
        label: 'Control Grasa y Caspa',
        shortLabel: 'Control grasa',
        description: 'Limpieza botánica purificante para raíces grasas y sensación de frescor duradero.',
      },
      'alisado-antifrizz': {
        label: 'Alisado y Antifrizz',
        shortLabel: 'Alisado & Antifrizz',
        description: 'Keratinas, termoprotectores y sueros para controlar el encrespamiento.',
      },
      'nutricion-brillo': {
        label: 'Nutrición y Brillo',
        shortLabel: 'Brillo & Nutrición',
        description: 'Miel, aguacate, argán y jalea real para suavidad extrema y brillo espejo.',
      },
      'perfumes-proteccion': {
        label: 'Perfumes y Protección',
        shortLabel: 'Perfumes',
        description: 'Brumas capilares de larga duración y protección solar para el cabello.',
      },
      corporal: {
        label: 'Cuidado Corporal',
        shortLabel: 'Corporal',
        description: 'Mantequillas, exfoliantes e hidratación corporal con extractos naturales.',
      },
    } as Record<string, { label: string; shortLabel: string; description: string }>,

    categoriesMap: {
      'Kits y Dúos': 'Kits y Dúos',
      'Shampoos': 'Shampoos',
      'Tratamientos y Mascarillas': 'Tratamientos y Mascarillas',
      'Acondicionadores': 'Acondicionadores',
      'Tónicos y Goteros': 'Tónicos y Goteros',
      'Sueros y Termoprotectores': 'Sueros y Termoprotectores',
      'Perfumes Capilares': 'Perfumes Capilares',
      'Cuidado Corporal': 'Cuidado Corporal',
      'Keratinas y Alisados': 'Keratinas y Alisados',
    } as Record<string, string>,

    featuredEyebrow: 'Selección Hair Co.',
    featuredTitle: 'Los más buscados',
    featuredViewAll: (n: number) => `Ver los ${n} productos`,

    reviewsEyebrow: 'Experiencias reales',
    reviewsTitle: 'Qué dicen de Hair Co.',
    reviewsSummary: '4,9 / 5 · Clientas en toda España',
    reviewsVerified: 'Verificada',
    reviewsRatingAria: 'Valoración 5 de 5',
    reviewsList: [
      {
        name: 'Lucía Sandoval',
        initials: 'LS',
        city: 'Palma de Mallorca',
        product: 'Champú Ají + Mascarilla Bomba',
        query: 'Ritual Botánico',
        text: 'Excelentes productos. Antes usaba otro champú y mi cabello se resecaba mucho. Desde que probé el Champú de Ají y la mascarilla bomba de Ritual Botánico, el pelo me queda suave, suelto y brillante varios días.',
      },
      {
        name: 'Karla María Venegas',
        initials: 'KV',
        city: 'Madrid',
        product: 'Champú Control Grasa',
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
    ],

    faqEyebrow: 'Dudas frecuentes',
    faqTitle: 'Todo lo que necesitas saber antes de pedir',
    faqSubtitle: 'Envíos, autenticidad y cuidado capilar colombiano explicado claro.',
    faqMoreTitle: '¿Tienes otra duda o quieres asesoría capilar?',
    faqMoreSubtitle: 'Consulta nuestros plazos de entrega o escribe directo a María.',
    faqShippingLink: 'Envíos y devoluciones',
    faqsList: [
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
    ],

    catalogEyebrow: 'Tienda Hair Co.',
    catalogTitle: 'Catálogo',
    catalogCount: (shown: number, total: number) => `${shown} de ${total} productos`,
    catalogSearchPlaceholder: 'Buscar producto, marca o ingrediente',
    catalogFilterBtn: 'Filtrar y ordenar',
    catalogCloseFilters: 'Cerrar filtros',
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

    sheetBack: 'Volver',
    sheetClose: 'Cerrar ficha',
    sheetKit: 'Kit ahorro',
    sheetBestSeller: 'Top ventas',
    sheetVat: 'IVA incluido',
    sheetScalpLabel: 'Cuero cabelludo:',
    sheetAllHair: 'Todo tipo de cabello',
    sheetScalpMap: { graso: 'Graso', mixto: 'Mixto', seco: 'Seco' } as Record<string, string>,
    sheetTabDesc: 'Descripción',
    sheetTabBenefits: 'Beneficios',
    sheetTabUsage: 'Modo de uso',
    sheetTabShipping: 'Envío y garantía',
    sheetShipping1Title: 'Envío rápido desde Palma de Mallorca',
    sheetShipping1Desc: '24–48 h en Baleares · 48–72 h Península. Gratis desde 45 €.',
    sheetShipping2Title: '100 % Original Colombia',
    sheetShipping2Desc: 'Lote verificado y envase precintado de fábrica.',
    sheetShipping3Title: 'Devolución en 14 días',
    sheetShipping3Desc: 'Compra protegida y asesoría directa con María.',
    sheetRelatedEyebrow: 'Completa tu rutina',
    sheetRelatedTitle: 'Productos relacionados',
    sheetSwipe: 'Desliza →',
    sheetQtyLabel: 'Cantidad',
    sheetQtyMinus: 'Menos',
    sheetQtyPlus: 'Más',
    sheetAddCta: (price: string) => `Añadir · ${price}`,

    checkoutBack: 'Volver al catálogo',
    checkoutSslBadge: 'Pago Seguro SSL',
    checkoutEmptyTitle: 'Tu bolsa está vacía',
    checkoutEmptyDesc: 'Añade productos desde el catálogo para completar tu compra de forma 100 % segura.',
    checkoutExplore: 'Explorar catálogo',
    checkoutEyebrow: 'Paso final · Compra protegida',
    checkoutTitle: 'Finalizar compra',
    checkoutStep1: '1. Dirección de entrega',
    checkoutNamePh: 'Nombre completo',
    checkoutEmailPh: 'Correo electrónico',
    checkoutAddressPh: 'Calle, número, piso',
    checkoutZipPh: 'C.P.',
    checkoutCityPh: 'Ciudad',
    checkoutProvincePh: 'Provincia',
    checkoutStep2: '2. Pago seguro con tarjeta o Apple Pay',
    checkoutFillDemo: 'Rellenar tarjeta de prueba',
    checkoutCardLabel: 'Tarjeta',
    checkoutCardPh: '4532 •••• •••• 4242',
    checkoutExpPh: 'MM/AA',
    checkoutCvcPh: 'CVV',
    checkoutAppleNote: 'Autorización rápida con Apple Pay mediante conexión bancaria cifrada en euros (€).',
    checkoutProcessing: 'Procesando pago seguro...',
    checkoutSubmit: (total: string) => `Confirmar y pagar ${total}`,
    checkoutFooterSsl: 'Transacción cifrada SSL · Cobro en EUR',
    checkoutSummary: (n: number) => `Resumen (${n})`,
    checkoutQtyPrefix: 'Cant.:',
    checkoutSubtotal: 'Subtotal',
    checkoutShipping: 'Envío',
    checkoutFree: 'Gratis',
    checkoutTotalVat: 'Total (IVA incl.)',
    checkoutErrEmpty: 'Tu bolsa está vacía.',
    checkoutErrShipping: 'Completa tu nombre, email y dirección de envío.',
    checkoutErrCard: 'Introduce los datos de tu tarjeta o pulsa "Rellenar tarjeta de prueba".',
    thanksBadge: 'Pedido confirmado · Pago autorizado',
    thanksTitle: (firstName: string) =>
      firstName ? `Gracias, ${firstName}. Tu ritual ya está en camino.` : '¡Gracias por tu compra!',
    thanksSubtitle: (orderId: string, date: string) => `Pedido ${orderId} · ${date}`,
    thanksEmailSent: 'Hemos enviado los detalles de tu pedido a',
    thanksStep1: '1. Confirmado ✓',
    thanksStep2: '2. Preparando en Palma',
    thanksStep3Prefix: '3. Entrega ',
    thanksStep3Time: '24–72 h',
    thanksSelection: 'Tu selección Hair Co.',
    thanksAddressLabel: 'Dirección de entrega',
    thanksPaymentLabel: 'Método de pago',
    thanksOrderNumLabel: 'Número de pedido',
    thanksTotalPaid: 'Total pagado (IVA incl.)',
    thanksMariaNote:
      'María está preparando tu pedido hoy mismo en Palma de Mallorca. Si quieres consejos de aplicación para tu rutina capilar, escríbenos por WhatsApp.',
    thanksWhatsApp: 'WhatsApp Concierge con María',
    thanksContinue: 'Seguir comprando',
    thanksPrint: 'Descargar comprobante',
    thanksDownloading: 'Generando PDF…',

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
    footerLocation: 'Palma de Mallorca, Baleares · España',
    footerWhatsApp: 'Escribir por WhatsApp',
    footerSsl: 'Pago cifrado SSL',
    footerLegalAria: 'Enlaces legales',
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
    navBagAria: (n: number) => `Bag (${n} items)`,
    navHomeAria: 'Hair Co. Home',
    navMainAria: 'Main navigation',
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
    brandAllLabel: 'View all brands',
    brandOther: 'Hair Co. Selection',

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

    mariaEyebrow: 'About the founder · Palma de Mallorca',
    mariaName: 'María Luisa Rivadeneira',
    mariaTitle: 'María Luisa Rivadeneira',
    mariaLead:
      'Leading product curation and personal hair-care advice at Hair Co. From Palma de Mallorca, I help you find exactly what your hair needs.',
    mariaBtnOpen: 'Meet me',
    mariaBtnClose: 'Close story',
    mariaPageBack: 'Back to store',
    mariaPageHeading: 'Who María is',
    mariaPageQuote:
      '"Every head of hair has its own rhythm; my job is to listen and choose the botanical formulas that truly restore its strength and shine."',
    mariaPageBio: [
      'Leading Hair Co. from Palma de Mallorca, María runs the store with a clear purpose: bringing Colombia’s finest botanical hair-care formulas to Spain, curated with real standards and personal attention.',
      'Passionate about hair care, she personally studies every line —Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico and Kaba—, tests textures, and verifies every batch so you receive 100% authentic products.',
      'If you are unsure which treatment fits best, message her anytime. Together you will look at your scalp, ends, keratin or color to build your ideal routine without overspending.',
    ],
    mariaPageCtaTitle: 'Book with María',
    mariaPageCtaSub:
      'Book an online slot for personal hair advice or message her directly on WhatsApp.',
    mariaBookBtn: 'Book online',
    mariaWhatsappAria: 'Chat on WhatsApp',
    mariaWhatsappMsg:
      'Hi María! I found your blog on the website and I have a few questions I would love to ask you. Thank you!',
    mariaBookedNotice:
      'Your booking with María is confirmed. If you need to add anything before your appointment, message her on WhatsApp.',
    mariaPhotoAlt: 'Black-and-white portrait of María Luisa Rivadeneira wearing a Hair Co. t-shirt.',
    mariaWhatsApp: 'Chat with María on WhatsApp',
    mariaEmail: 'Email info@hairco.net',

    bookingBack: 'Back to María',
    bookingEyebrow: '1-on-1 Hair Care Consultation',
    bookingTitle: 'Book your session with María',
    bookingSubtitle:
      'Choose the day and time that suits you best. Once confirmed, you will return automatically to María.',
    bookingCountdown: (s: number) => `Booking confirmed · Returning to María in ${s} s…`,
    bookingReturnNow: 'Return now',
    bookingStay: 'Stay here',
    bookingOpenExternal: 'Open calendar in a new tab',

    tiktokEyebrow: 'Live from our studio',
    tiktokTitle: 'Watch us on TikTok',
    tiktokSubtitle: 'Real routine previews. Tap any clip to watch the full video on @hair.co38.',
    tiktokWatchCta: 'Watch on TikTok',
    tiktokFollowCta: 'Follow @hair.co38',
    tiktokViewsSuffix: 'views',

    needsEyebrow: 'Tailored rituals',
    needsTitle: 'Shop by need',
    needsViewAll: 'View all',
    needsMap: {
      crecimiento: {
        label: 'Growth & Hair Loss',
        shortLabel: 'Growth',
        description: 'Formulas with onion, rosemary and chili extract that stimulate follicles and reduce shedding.',
      },
      reparacion: {
        label: 'Repair & Rescue',
        shortLabel: 'Repair',
        description: 'Intensive treatments for split ends, chemical damage or brittle hair.',
      },
      'control-grasa': {
        label: 'Oil & Dandruff Control',
        shortLabel: 'Oil control',
        description: 'Purifying botanical cleansing for oily roots and lasting freshness.',
      },
      'alisado-antifrizz': {
        label: 'Smoothing & Anti-Frizz',
        shortLabel: 'Smooth & Anti-Frizz',
        description: 'Keratin, heat protectants and serums to tame frizz and seal the cuticle.',
      },
      'nutricion-brillo': {
        label: 'Nutrition & Shine',
        shortLabel: 'Shine & Nutrition',
        description: 'Honey, avocado, argan and royal jelly for silky softness and mirror shine.',
      },
      'perfumes-proteccion': {
        label: 'Hair Perfumes & Care',
        shortLabel: 'Perfumes',
        description: 'Long-lasting hair mists and daily UV/heat protection.',
      },
      corporal: {
        label: 'Body Care',
        shortLabel: 'Body',
        description: 'Body butters, scrubs and botanical hydration with natural extracts.',
      },
    } as Record<string, { label: string; shortLabel: string; description: string }>,

    categoriesMap: {
      'Kits y Dúos': 'Kits & Duos',
      'Shampoos': 'Shampoos',
      'Tratamientos y Mascarillas': 'Treatments & Masks',
      'Acondicionadores': 'Conditioners',
      'Tónicos y Goteros': 'Tonics & Drops',
      'Sueros y Termoprotectores': 'Serums & Heat Protectants',
      'Perfumes Capilares': 'Hair Perfumes',
      'Cuidado Corporal': 'Body Care',
      'Keratinas y Alisados': 'Keratin & Smoothing',
    } as Record<string, string>,

    featuredEyebrow: 'Hair Co. Selection',
    featuredTitle: 'Most wanted',
    featuredViewAll: (n: number) => `View all ${n} products`,

    reviewsEyebrow: 'Real experiences',
    reviewsTitle: 'What they say about Hair Co.',
    reviewsSummary: '4.9 / 5 · Customers across Spain',
    reviewsVerified: 'Verified',
    reviewsRatingAria: 'Rated 5 out of 5',
    reviewsList: [
      {
        name: 'Lucía Sandoval',
        initials: 'LS',
        city: 'Palma de Mallorca',
        product: 'Chili Shampoo + Bomba Mask',
        query: 'Ritual Botánico',
        text: 'Amazing products. My hair used to feel super dry with other shampoos. Since trying the Chili Shampoo and Bomba Mask from Ritual Botánico, my hair stays soft, bouncy and shiny for days.',
      },
      {
        name: 'Karla María Venegas',
        initials: 'KV',
        city: 'Madrid',
        product: 'Oil Control Shampoo',
        query: 'Control Grasa',
        text: 'The oil control shampoo is incredible for daily use. It cleanses the scalp gently, reduces flaking and leaves a fresh, weightless feel from the very first wash.',
      },
      {
        name: 'Juan Gabriel Estévez',
        initials: 'JG',
        city: 'Valencia',
        product: 'Anti-Hair Loss Botanical Line',
        query: 'Anticaída',
        text: 'Quality, size and packaging exceeded my expectations. You can tell these are authentic Colombian formulas; clean scent and my scalp feels noticeably stronger.',
      },
    ],

    faqEyebrow: 'Common questions',
    faqTitle: 'Everything to know before ordering',
    faqSubtitle: 'Shipping, authenticity and Colombian hair care explained clearly.',
    faqMoreTitle: 'Have another question or need hair advice?',
    faqMoreSubtitle: 'Check our shipping timelines or chat directly with María.',
    faqShippingLink: 'Shipping & returns',
    faqsList: [
      {
        q: 'Are all products 100% original imports from Colombia?',
        a: 'Yes. We work directly with the original botanical houses —Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico, Kaba and Lluvia de Estrellas— with factory-sealed bottles and verified batches shipped from Palma de Mallorca.',
      },
      {
        q: 'How long does delivery take and how much is shipping?',
        a: 'We pack your order the same business day. Delivery takes 24–48 h in the Balearic Islands and 48–72 business hours in mainland Spain. Standard shipping is €4.90 and completely FREE on orders from €45.',
      },
      {
        q: 'Are they safe for keratin-treated hair or sensitive scalps?',
        a: 'Most of our lines (especially salt-free Anyeluz, Origen Botánico and Click Hair honey formulas) are crafted without added salt or harsh parabens, helping protect keratin treatments and color.',
      },
      {
        q: 'How do returns and exchanges work?',
        a: 'You have 14 calendar days from delivery to return unopened, sealed products. If any bottle arrives damaged in transit, we send a replacement at no extra cost within 24 h.',
      },
      {
        q: 'Which payment methods do you accept and is checkout secure?',
        a: 'You can pay by Visa, Mastercard or Apple Pay through our SSL-encrypted checkout in euros (€), with no hidden fees.',
      },
      {
        q: 'Not sure which routine fits your hair type?',
        a: 'Message us on WhatsApp at +34 656 554 489 or info@hairco.net and María will personally recommend the right routine for your scalp, ends and goals.',
      },
    ],

    catalogEyebrow: 'Hair Co. Store',
    catalogTitle: 'Catalog',
    catalogCount: (shown: number, total: number) => `${shown} of ${total} products`,
    catalogSearchPlaceholder: 'Search product, brand or ingredient',
    catalogFilterBtn: 'Filter & sort',
    catalogCloseFilters: 'Close filters',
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

    sheetBack: 'Back',
    sheetClose: 'Close details',
    sheetKit: 'Value kit',
    sheetBestSeller: 'Best seller',
    sheetVat: 'VAT included',
    sheetScalpLabel: 'Scalp type:',
    sheetAllHair: 'All hair types',
    sheetScalpMap: { graso: 'Oily', mixto: 'Combination', seco: 'Dry' } as Record<string, string>,
    sheetTabDesc: 'Description',
    sheetTabBenefits: 'Benefits',
    sheetTabUsage: 'How to use',
    sheetTabShipping: 'Shipping & warranty',
    sheetShipping1Title: 'Fast dispatch from Palma de Mallorca',
    sheetShipping1Desc: '24–48 h Balearic Islands · 48–72 h Mainland Spain. Free from €45.',
    sheetShipping2Title: '100% Original Colombian Formulas',
    sheetShipping2Desc: 'Verified batch and factory-sealed packaging.',
    sheetShipping3Title: '14-day returns',
    sheetShipping3Desc: 'Protected purchase and direct advice from María.',
    sheetRelatedEyebrow: 'Complete your routine',
    sheetRelatedTitle: 'Related products',
    sheetSwipe: 'Swipe →',
    sheetQtyLabel: 'Quantity',
    sheetQtyMinus: 'Decrease',
    sheetQtyPlus: 'Increase',
    sheetAddCta: (price: string) => `Add · ${price}`,

    checkoutBack: 'Back to catalog',
    checkoutSslBadge: 'SSL Secure Checkout',
    checkoutEmptyTitle: 'Your bag is empty',
    checkoutEmptyDesc: 'Add products from the catalog to complete your purchase 100% securely.',
    checkoutExplore: 'Explore catalog',
    checkoutEyebrow: 'Final step · Protected purchase',
    checkoutTitle: 'Checkout',
    checkoutStep1: '1. Delivery address',
    checkoutNamePh: 'Full name',
    checkoutEmailPh: 'Email address',
    checkoutAddressPh: 'Street, number, floor',
    checkoutZipPh: 'Postal code',
    checkoutCityPh: 'City',
    checkoutProvincePh: 'Province / Region',
    checkoutStep2: '2. Secure card or Apple Pay',
    checkoutFillDemo: 'Fill test card',
    checkoutCardLabel: 'Card',
    checkoutCardPh: '4532 •••• •••• 4242',
    checkoutExpPh: 'MM/YY',
    checkoutCvcPh: 'CVV',
    checkoutAppleNote: 'Fast authorization with Apple Pay via encrypted EUR (€) bank connection.',
    checkoutProcessing: 'Processing secure payment...',
    checkoutSubmit: (total: string) => `Confirm and pay ${total}`,
    checkoutFooterSsl: 'SSL encrypted transaction · Charged in EUR',
    checkoutSummary: (n: number) => `Summary (${n})`,
    checkoutQtyPrefix: 'Qty:',
    checkoutSubtotal: 'Subtotal',
    checkoutShipping: 'Shipping',
    checkoutFree: 'Free',
    checkoutTotalVat: 'Total (VAT incl.)',
    checkoutErrEmpty: 'Your bag is empty.',
    checkoutErrShipping: 'Please enter your name, email and delivery address.',
    checkoutErrCard: 'Enter your card details or click "Fill test card".',
    thanksBadge: 'Order confirmed · Payment authorized',
    thanksTitle: (firstName: string) =>
      firstName ? `Thank you, ${firstName}. Your ritual is on the way.` : 'Thank you for your order!',
    thanksSubtitle: (orderId: string, date: string) => `Order ${orderId} · ${date}`,
    thanksEmailSent: 'We sent your order confirmation to',
    thanksStep1: '1. Confirmed ✓',
    thanksStep2: '2. Packing in Palma',
    thanksStep3Prefix: '3. Delivery ',
    thanksStep3Time: '24–72 h',
    thanksSelection: 'Your Hair Co. selection',
    thanksAddressLabel: 'Delivery address',
    thanksPaymentLabel: 'Payment method',
    thanksOrderNumLabel: 'Order number',
    thanksTotalPaid: 'Total paid (VAT incl.)',
    thanksMariaNote:
      'María is preparing your order today in Palma de Mallorca. If you would like application tips for your routine, message us on WhatsApp.',
    thanksWhatsApp: 'WhatsApp Concierge with María',
    thanksContinue: 'Continue shopping',
    thanksPrint: 'Download receipt',
    thanksDownloading: 'Generating PDF…',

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
    footerLocation: 'Palma de Mallorca, Balearic Islands · Spain',
    footerWhatsApp: 'Chat on WhatsApp',
    footerSsl: 'SSL encrypted payment',
    footerLegalAria: 'Legal links',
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

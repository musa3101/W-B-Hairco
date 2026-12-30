import { useEffect, useState } from 'react';

export type Lang = 'es' | 'en' | 'de';

const STORAGE_KEY = 'hairco_lang_v1';
const DISMISS_KEY = 'hairco_lang_prompt_dismissed_v1';
export const LANG_EVENT = 'hairco:lang-change';

export function getSavedLang(): Lang {
  if (typeof window === 'undefined') return 'es';
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === 'en' || val === 'de') return val;
    return 'es';
  } catch {
    return 'es';
  }
}

export function hasSavedLang(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'es' || val === 'en' || val === 'de';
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

export function getSuggestedLang(): 'en' | 'de' | null {
  if (typeof window === 'undefined') return null;
  try {
    if (hasSavedLang()) return null;
    if (window.sessionStorage.getItem(DISMISS_KEY) === '1') return null;
    const browserLang = (navigator.language || '').toLowerCase();
    if (browserLang.startsWith('de')) return 'de';
    if (browserLang.startsWith('en')) return 'en';
    return null;
  } catch {
    return null;
  }
}

export function shouldSuggestEnglish(): boolean {
  return getSuggestedLang() === 'en';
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
      if (custom.detail === 'es' || custom.detail === 'en' || custom.detail === 'de') {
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
    reviewsSummary: '4,9 / 5 · 83 reseñas verificadas',
    reviewsVerified: 'Verificada',
    reviewsRatingAria: 'Valoración 5 de 5',
    reviewsList: [
      {
        name: 'Marta Méndez',
        initials: 'MM',
        city: 'Compra verificada · TikTok Shop',
        product: 'Kit de Keratina Evolución 250 ml',
        query: 'Keratina',
        text: 'Muy buen producto, llegó en perfectas condiciones y con caramelos colombianos de regalo. La verdad muy rápido el envío, volveré a comprar.',
      },
      {
        name: 'Andrea Acosta',
        initials: 'AA',
        city: 'Compra verificada · TikTok Shop',
        product: 'Kit de Keratina Evolución 250 ml',
        query: 'Keratina',
        text: 'Llegó en 24h y todo perfecto. El producto es maravilloso.',
      },
      {
        name: 'Pablo Otero',
        initials: 'PO',
        city: 'Compra verificada · TikTok Shop',
        product: 'Keratina sin formol Ritual Botánico',
        query: 'Ritual Botánico',
        text: 'Está espectacular el producto, huele rico y además me enviaron unos deliciosos dulces colombianos. Gracias.',
      },
      {
        name: 'María Álvarez',
        initials: 'MA',
        city: 'Compra verificada · TikTok Shop',
        product: 'Anyeluz Shampoo de Cebolla',
        query: 'Anyeluz',
        text: 'Me encantan sus productos, es la segunda vez que pido y seguiré pidiendo.',
      },
      {
        name: 'Isabel Ibáñez',
        initials: 'II',
        city: 'Compra verificada · TikTok Shop',
        product: 'Origen Botánico Shampoo de Cebolla',
        query: 'Origen Botánico',
        text: 'Me llegó súper rápido, bien embalado. La recomiendo al 100 %.',
      },
      {
        name: 'Natalia Navarro',
        initials: 'NN',
        city: 'Compra verificada · TikTok Shop',
        product: 'Perfume Termoprotector Desenredante',
        query: 'Termoprotector',
        text: 'No ha tardado mucho en venir y el protector huele bien a pelo limpio. Viene con un detallito que se agradece. Muy contenta, deja el pelo suave y oloroso.',
      },
      {
        name: 'Tatiana Torres',
        initials: 'TT',
        city: 'Compra verificada · TikTok Shop',
        product: 'Mantequilla Perfumada + Ritual Botánico',
        query: 'Ritual Botánico',
        text: 'La mantequilla perfumada es una delicia, huele riquísimo, me encantó, y el Ritual Botánico también huele una locura. Llegó súper rápido, gracias.',
      },
      {
        name: 'Camila Castro',
        initials: 'CC',
        city: 'Compra verificada · TikTok Shop',
        product: 'Origen Botánico Shampoo de Cebolla',
        query: 'Origen Botánico',
        text: 'Me encanta todo súper bien, volveré a comprar sin duda. Gracias.',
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
    localeGermany: 'Deutschland / AT / CH',
    localeGermanySub: 'Deutsch · EUR €',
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
    reviewsSummary: '4.9 / 5 · 83 verified reviews',
    reviewsVerified: 'Verified',
    reviewsRatingAria: 'Rated 5 out of 5',
    reviewsList: [
      {
        name: 'Marta Méndez',
        initials: 'MM',
        city: 'Verified purchase · TikTok Shop',
        product: 'Keratin Evolución Kit 250 ml',
        query: 'Keratina',
        text: 'Great product, arrived in perfect condition with Colombian candies as a gift. Shipping was really fast, I will definitely buy again.',
      },
      {
        name: 'Andrea Acosta',
        initials: 'AA',
        city: 'Verified purchase · TikTok Shop',
        product: 'Keratin Evolución Kit 250 ml',
        query: 'Keratina',
        text: 'Arrived in 24h and everything was perfect. The product is wonderful.',
      },
      {
        name: 'Pablo Otero',
        initials: 'PO',
        city: 'Verified purchase · TikTok Shop',
        product: 'Formaldehyde-Free Keratin · Ritual Botánico',
        query: 'Ritual Botánico',
        text: 'The product is amazing, smells great and they even sent delicious Colombian sweets. Thank you.',
      },
      {
        name: 'María Álvarez',
        initials: 'MA',
        city: 'Verified purchase · TikTok Shop',
        product: 'Anyeluz Onion Shampoo',
        query: 'Anyeluz',
        text: 'I love their products, this is the second time I order and I will keep ordering.',
      },
      {
        name: 'Isabel Ibáñez',
        initials: 'II',
        city: 'Verified purchase · TikTok Shop',
        product: 'Origen Botánico Onion Shampoo',
        query: 'Origen Botánico',
        text: 'Arrived super fast, well packaged. I recommend it 100%.',
      },
      {
        name: 'Natalia Navarro',
        initials: 'NN',
        city: 'Verified purchase · TikTok Shop',
        product: 'Detangling Heat-Protectant Perfume',
        query: 'Termoprotector',
        text: 'Didn’t take long to arrive and the protectant smells like clean hair. Comes with a thoughtful little gift. Very happy, leaves hair soft and fragrant.',
      },
      {
        name: 'Tatiana Torres',
        initials: 'TT',
        city: 'Verified purchase · TikTok Shop',
        product: 'Scented Butter + Ritual Botánico',
        query: 'Ritual Botánico',
        text: 'The scented butter is a delight, smells amazing, I loved it, and Ritual Botánico smells incredible too. Arrived super fast, thank you.',
      },
      {
        name: 'Camila Castro',
        initials: 'CC',
        city: 'Verified purchase · TikTok Shop',
        product: 'Origen Botánico Onion Shampoo',
        query: 'Origen Botánico',
        text: 'I love everything, super good, I will buy again without a doubt. Thank you.',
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
    localeGermany: 'Deutschland / AT / CH',
    localeGermanySub: 'Deutsch · EUR €',
    localeBannerText: "We noticed you're browsing in English. Switch to English?",
    localeBannerSwitch: 'Switch to English',
    localeBannerStay: 'Keep Spanish',
  },
  de: {
    announcement: 'Gratis Versand ab 45 € in Spanien & auf den Balearen · Lieferung in 24–72 Std.',
    navHome: 'Startseite',
    navCatalog: 'Katalog (64)',
    navBrands: 'Marken',
    navReviews: 'Bewertungen',
    navFaq: 'FAQ',
    navKits: 'Sets & Duos',
    navShipping: 'Versand & Rückgabe',
    navSearchAria: 'Produkte suchen',
    navOpenMenu: 'Menü öffnen',
    navCloseMenu: 'Menü schließen',
    navBag: 'Warenkorb',
    navBagAria: (n: number) => `Warenkorb (${n} Artikel)`,
    navHomeAria: 'Hair Co. Startseite',
    navMainAria: 'Hauptnavigation',
    navWhatsApp: 'Haarberatung per WhatsApp',
    navBrandsFull: 'Offizielle Marken',
    navReviewsFull: 'Was unsere Kundinnen sagen',
    navFaqFull: 'Häufige Fragen',

    heroEyebrow: 'Palma de Mallorca · Spanien',
    heroTitleLine1: 'Kolumbianische',
    heroTitleAria: 'Kolumbianische Haarpflege',
    heroDesc:
      'Originale botanische Formeln für Feuchtigkeit, Kraft und natürlichen Glanz – spürbar ab der ersten Haarwäsche.',
    heroCta: 'Katalog entdecken',
    heroSecondary: 'Über uns',
    heroPause: 'Diashow pausieren',
    heroPlay: 'Diashow fortsetzen',

    brandsEyebrow: 'Offizielle Marken aus Kolumbien',
    brandsTitle: 'Unsere botanischen Häuser',
    brandsPause: 'Pause',
    brandsResume: 'Weiter',
    brandAllLabel: 'Alle Marken ansehen',
    brandOther: 'Hair Co. Auswahl',

    aboutEyebrow: 'Über uns',
    aboutTitle: 'Echte kolumbianische Botanik – direkt aus Palma de Mallorca für ganz Spanien',
    aboutBodyPrefix: 'Bei ',
    aboutBodySuffix:
      ' führen wir ausschließlich originale Marken aus Kolumbien – Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico und Kaba – mit Zwiebel, Rosmarin, Honig, Chili und Gelée Royale für starke Wurzeln und gesunden Glanz.',

    pillars: [
      { title: '100 % Original', text: 'Direktimport aus Kolumbien mit geprüfter Charge und Originalsiegel.' },
      { title: 'Versand 24–72 Std.', text: 'Ab 45 € gratis auf den Balearen und dem spanischen Festland.' },
      { title: 'Sicher per SSL', text: 'Kartenzahlung oder Apple Pay mit vollem Käuferschutz.' },
      { title: 'Beratung von María', text: 'Wir finden deine ideale Pflegeroutine per WhatsApp.' },
    ],

    mariaEyebrow: 'Über die Gründerin · Palma de Mallorca',
    mariaName: 'María Luisa Rivadeneira',
    mariaTitle: 'María Luisa Rivadeneira',
    mariaLead:
      'Verantwortlich für Produktauswahl und persönliche Haarberatung bei Hair Co. Von Palma de Mallorca aus helfe ich dir, genau das zu finden, was dein Haar braucht.',
    mariaBtnOpen: 'Über mich',
    mariaBtnClose: 'Geschichte schließen',
    mariaPageBack: 'Zurück zum Shop',
    mariaPageHeading: 'Wer ist María',
    mariaPageQuote:
      '„Jedes Haar hat seinen eigenen Rhythmus; meine Aufgabe ist es, dir zuzuhören und die botanischen Formeln zu wählen, die ihm wirklich Kraft und Glanz zurückgeben.“',
    mariaPageBio: [
      'Von Palma de Mallorca aus leitet María Hair Co. mit einer klaren Mission: die besten botanischen Haarpflegeformeln Kolumbiens nach Spanien zu bringen – sorgfältig ausgewählt und mit persönlicher Begleitung.',
      'Aus echter Leidenschaft für Haarpflege prüft sie jede Linie persönlich – Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico und Kaba –, testet Texturen und kontrolliert jede Charge für 100 % Originalqualität.',
      'Wenn du zwischen mehreren Pflegeprodukten schwankst oder nicht weißt, womit du starten sollst, schreib ihr einfach unverbindlich. Gemeinsam schaut ihr auf Kopfhaut, Spitzen, Keratin oder Farbe für deine perfekte Routine.',
    ],
    mariaPageCtaTitle: 'Termin mit María',
    mariaPageCtaSub:
      'Buche online deine persönliche Haarberatung oder schreib ihr direkt per WhatsApp.',
    mariaBookBtn: 'Online buchen',
    mariaWhatsappAria: 'Per WhatsApp fragen',
    mariaWhatsappMsg:
      'Hallo María! Ich komme von deiner Website und habe ein paar Fragen zur Haarpflege. Vielen Dank!',
    mariaBookedNotice:
      'Dein Termin mit María ist bestätigt. Wenn du vorab noch Details teilen möchtest, schreib ihr gern per WhatsApp.',
    mariaPhotoAlt: 'Schwarz-Weiß-Porträt von María Luisa Rivadeneira im Hair Co. T-Shirt.',
    mariaWhatsApp: 'Mit María per WhatsApp schreiben',
    mariaEmail: 'E-Mail an info@hairco.net',

    bookingBack: 'Zurück zu María',
    bookingEyebrow: '1-zu-1 Haarberatung',
    bookingTitle: 'Buche deinen Termin mit María',
    bookingSubtitle:
      'Wähle Tag und Uhrzeit, die dir am besten passen. Nach der Bestätigung kehrst du automatisch zu María zurück.',
    bookingCountdown: (s: number) => `Termin bestätigt · Zurück zu María in ${s} Sek.…`,
    bookingReturnNow: 'Jetzt zurück',
    bookingStay: 'Hier bleiben',
    bookingOpenExternal: 'Kalender in neuem Tab öffnen',

    tiktokEyebrow: 'Direkt aus unserem Studio',
    tiktokTitle: 'So zeigen wir es auf TikTok',
    tiktokSubtitle: 'Echte Einblicke in unsere Routinen. Tippe ein Video an, um es auf @hair.co38 anzusehen.',
    tiktokWatchCta: 'Auf TikTok',
    tiktokFollowCta: '@hair.co38 folgen',
    tiktokViewsSuffix: 'Aufrufe',

    needsEyebrow: 'Pflege nach Maß',
    needsTitle: 'Nach Bedürfnis shoppen',
    needsViewAll: 'Alle ansehen',
    needsMap: {
      crecimiento: {
        label: 'Wachstum & Haarausfall',
        shortLabel: 'Wachstum',
        description: 'Formeln mit Zwiebel, Rosmarin und Chili, die den Follikel stärken und Haarausfall mindern.',
      },
      reparacion: {
        label: 'Reparatur & Aufbau',
        shortLabel: 'Reparatur',
        description: 'Intensive Pflege bei Spliss, chemischen Schäden oder brüchigem Haar.',
      },
      'control-grasa': {
        label: 'Fettiger Ansatz & Schuppen',
        shortLabel: 'Anti-Fett',
        description: 'Klärende botanische Reinigung für fettige Ansätze und langanhaltende Frische.',
      },
      'alisado-antifrizz': {
        label: 'Glättung & Anti-Frizz',
        shortLabel: 'Anti-Frizz',
        description: 'Keratin, Hitzeschutz und Seren gegen Frizz für geschmeidige Längen.',
      },
      'nutricion-brillo': {
        label: 'Nährpflege & Glanz',
        shortLabel: 'Glanz & Pflege',
        description: 'Honig, Avocado, Argan und Gelée Royale für seidige Geschmeidigkeit und Spiegelglanz.',
      },
      'perfumes-proteccion': {
        label: 'Haarparfüms & Schutz',
        shortLabel: 'Parfüms',
        description: 'Langanhaltende Haardüfte und täglicher UV- und Hitzeschutz.',
      },
      corporal: {
        label: 'Körperpflege',
        shortLabel: 'Körper',
        description: 'Körperbutter, Peelings und botanische Feuchtigkeit mit natürlichen Extrakten.',
      },
    } as Record<string, { label: string; shortLabel: string; description: string }>,

    categoriesMap: {
      'Kits y Dúos': 'Sets & Duos',
      'Shampoos': 'Shampoos',
      'Tratamientos y Mascarillas': 'Kuren & Masken',
      'Acondicionadores': 'Conditioner',
      'Tónicos y Goteros': 'Tonika & Seren',
      'Sueros y Termoprotectores': 'Seren & Hitzeschutz',
      'Perfumes Capilares': 'Haarparfüms',
      'Cuidado Corporal': 'Körperpflege',
      'Keratinas y Alisados': 'Keratin & Glättung',
    } as Record<string, string>,

    featuredEyebrow: 'Hair Co. Auswahl',
    featuredTitle: 'Unsere Bestseller',
    featuredViewAll: (n: number) => `Alle ${n} Produkte`,

    reviewsEyebrow: 'Echte Erfahrungen',
    reviewsTitle: 'Das sagen unsere Kundinnen',
    reviewsSummary: '4,9 / 5 · 83 verifizierte Bewertungen',
    reviewsVerified: 'Verifiziert',
    reviewsRatingAria: 'Bewertung 5 von 5',
    reviewsList: [
      {
        name: 'Marta Méndez',
        initials: 'MM',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Keratin Evolución Set 250 ml',
        query: 'Keratina',
        text: 'Sehr gutes Produkt, kam in perfektem Zustand und mit kolumbianischen Bonbons als Geschenk. Super schneller Versand, ich bestelle wieder.',
      },
      {
        name: 'Andrea Acosta',
        initials: 'AA',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Keratin Evolución Set 250 ml',
        query: 'Keratina',
        text: 'Kam in 24 Stunden an und alles war perfekt. Das Produkt ist wunderbar.',
      },
      {
        name: 'Pablo Otero',
        initials: 'PO',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Formaldehydfreies Keratin · Ritual Botánico',
        query: 'Ritual Botánico',
        text: 'Spektakuläres Produkt, riecht toll und es lagen sogar leckere kolumbianische Süßigkeiten bei. Danke!',
      },
      {
        name: 'María Álvarez',
        initials: 'MA',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Anyeluz Zwiebel-Shampoo',
        query: 'Anyeluz',
        text: 'Ich liebe die Produkte, es ist schon meine zweite Bestellung und es folgen sicher noch mehr.',
      },
      {
        name: 'Isabel Ibáñez',
        initials: 'II',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Origen Botánico Zwiebel-Shampoo',
        query: 'Origen Botánico',
        text: 'Kam superschnell und bestens verpackt an. 100 % Empfehlung.',
      },
      {
        name: 'Natalia Navarro',
        initials: 'NN',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Hitzeschutz-Parfüm Entwirrend',
        query: 'Termoprotector',
        text: 'Sehr schnelle Lieferung und der Hitzeschutz duftet wunderbar frisch. Mit kleinem Extra-Geschenk. Macht die Haare super weich.',
      },
      {
        name: 'Tatiana Torres',
        initials: 'TT',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Duftende Körperbutter + Ritual Botánico',
        query: 'Ritual Botánico',
        text: 'Die Körperbutter ist ein Traum, riecht himmlisch, und Ritual Botánico duftet genauso fantastisch. Superschnell geliefert, danke!',
      },
      {
        name: 'Camila Castro',
        initials: 'CC',
        city: 'Verifizierter Kauf · TikTok Shop',
        product: 'Origen Botánico Zwiebel-Shampoo',
        query: 'Origen Botánico',
        text: 'Alles top, ich bestelle garantiert wieder. Vielen Dank.',
      },
    ],

    faqEyebrow: 'Häufige Fragen',
    faqTitle: 'Alles Wichtige vor deiner Bestellung',
    faqSubtitle: 'Versand, Echtheit und kolumbianische Haarpflege klar erklärt.',
    faqMoreTitle: 'Noch Fragen oder Wunsch nach Beratung?',
    faqMoreSubtitle: 'Sieh dir unsere Lieferzeiten an oder schreib direkt an María.',
    faqShippingLink: 'Versand & Rückgabe',
    faqsList: [
      {
        q: 'Sind alle Produkte 100 % originale Importe aus Kolumbien?',
        a: 'Ja. Wir arbeiten direkt mit den Original-Marken — Anyeluz, Milagros, Click Hair, Origen Botánico, Ritual Botánico, Kaba und Lluvia de Estrellas — mit versiegelten Flaschen und geprüfter Charge ab Palma de Mallorca.',
      },
      {
        q: 'Wie lange dauert die Lieferung und was kostet der Versand?',
        a: 'Wir packen deine Bestellung noch am selben Werktag. Lieferung auf den Balearen in 24–48 Std. und auf dem spanischen Festland in 48–72 Std. Standardversand 4,90 €, ab 45 € komplett GRATIS.',
      },
      {
        q: 'Sind die Produkte für Keratin-Glättung oder sensible Kopfhaut geeignet?',
        a: 'Die meisten unserer Linien (besonders salzfreies Anyeluz, Origen Botánico und Click Hair mit Honig) sind ohne zugesetztes Salz und aggressive Parabene formuliert – ideal zum Schutz von Keratin und Farbe.',
      },
      {
        q: 'Wie funktionieren Umtausch und Rückgabe?',
        a: 'Du hast 14 Kalendertage ab Lieferung Zeit, ungeöffnete und versiegelte Produkte zurückzusenden. Sollte ein Artikel beschädigt ankommen, senden wir innerhalb von 24 Std. kostenlosen Ersatz.',
      },
    ],

    catalogEyebrow: 'Hair Co. Shop',
    catalogTitle: 'Katalog',
    catalogCount: (shown: number, total: number) => `${shown} von ${total} Produkten`,
    catalogSearchPlaceholder: 'Produkt, Marke oder Wirkstoff suchen',
    catalogFilterBtn: 'Filtern & sortieren',
    catalogCloseFilters: 'Filter schließen',
    catalogAll: 'Alle',
    catalogKits: 'Sets & Duos',
    catalogClearAll: 'Alle löschen',
    catalogMemoryNote: 'Deine Filter bleiben beim Stöbern gespeichert',
    catalogNoResultsTitle: 'Keine Treffer',
    catalogNoResultsDesc: 'Versuche die Filter zurückzusetzen oder einen anderen Suchbegriff.',
    catalogShowAll: (n: number) => `Alle ${n} Produkte`,
    catalogRecentTitle: 'Zuletzt angesehen',
    catalogSortLabel: 'Sortieren nach',
    catalogSortFeatured: 'Empfohlen',
    catalogSortPriceAsc: 'Preis: aufsteigend',
    catalogSortPriceDesc: 'Preis: absteigend',
    catalogSortName: 'Name A–Z',
    catalogBrandLabel: 'Marke',
    catalogNeedLabel: 'Haarbedürfnis',
    catalogCategoryLabel: 'Kategorie',
    catalogAllFemale: 'Alle',
    catalogAllCategories: 'Alle Kategorien',
    catalogClear: 'Zurücksetzen',
    catalogSeeCount: (n: number) => `${n} Produkte anzeigen`,

    sheetBack: 'Zurück',
    sheetClose: 'Details schließen',
    sheetKit: 'Spar-Set',
    sheetBestSeller: 'Bestseller',
    sheetVat: 'Inkl. MwSt.',
    sheetScalpLabel: 'Kopfhaut:',
    sheetAllHair: 'Alle Haartypen',
    sheetScalpMap: { graso: 'Fettig', mixto: 'Gemischt', seco: 'Trocken' } as Record<string, string>,
    sheetTabDesc: 'Details',
    sheetTabBenefits: 'Vorteile',
    sheetTabUsage: 'Anwendung',
    sheetTabShipping: 'Versand',
    sheetShipping1Title: 'Schneller Versand ab Palma de Mallorca',
    sheetShipping1Desc: '24–48 Std. Balearen · 48–72 Std. Festland. Gratis ab 45 €.',
    sheetShipping2Title: '100 % Original aus Kolumbien',
    sheetShipping2Desc: 'Geprüfte Charge und originalversiegelte Verpackung.',
    sheetShipping3Title: '14 Tage Rückgaberecht',
    sheetShipping3Desc: 'Geschützter Einkauf und direkte Beratung durch María.',
    sheetRelatedEyebrow: 'Routine ergänzen',
    sheetRelatedTitle: 'Passende Produkte',
    sheetSwipe: 'Wischen →',
    sheetQtyLabel: 'Menge',
    sheetQtyMinus: 'Weniger',
    sheetQtyPlus: 'Mehr',
    sheetAddCta: (price: string) => `Hinzufügen · ${price}`,

    checkoutBack: 'Zurück zum Katalog',
    checkoutSslBadge: 'SSL-sicherer Checkout',
    checkoutEmptyTitle: 'Dein Warenkorb ist leer',
    checkoutEmptyDesc: 'Füge Produkte aus dem Katalog hinzu, um sicher einzukaufen.',
    checkoutExplore: 'Katalog entdecken',
    checkoutEyebrow: 'Letzter Schritt · Käuferschutz',
    checkoutTitle: 'Kasse',
    checkoutStep1: '1. Lieferadresse',
    checkoutNamePh: 'Vollständiger Name',
    checkoutEmailPh: 'E-Mail-Adresse',
    checkoutAddressPh: 'Straße, Hausnummer, Etage',
    checkoutZipPh: 'PLZ',
    checkoutCityPh: 'Stadt',
    checkoutProvincePh: 'Provinz / Region',
    checkoutStep2: '2. Sicher zahlen mit Karte oder Apple Pay',
    checkoutFillDemo: 'Testkarte ausfüllen',
    checkoutCardLabel: 'Karte',
    checkoutCardPh: '4532 •••• •••• 4242',
    checkoutExpPh: 'MM/JJ',
    checkoutCvcPh: 'CVV',
    checkoutAppleNote: 'Schnelle Freigabe mit Apple Pay über verschlüsselte EUR (€) Bankverbindung.',
    checkoutProcessing: 'Sichere Zahlung wird verarbeitet...',
    checkoutSubmit: (total: string) => `Jetzt zahlen · ${total}`,
    checkoutFooterSsl: 'SSL-verschlüsselte Zahlung · Abrechnung in EUR',
    checkoutSummary: (n: number) => `Übersicht (${n})`,
    checkoutQtyPrefix: 'Menge:',
    checkoutSubtotal: 'Zwischensumme',
    checkoutShipping: 'Versand',
    checkoutFree: 'Gratis',
    checkoutTotalVat: 'Gesamt (inkl. MwSt.)',
    checkoutErrEmpty: 'Dein Warenkorb ist leer.',
    checkoutErrShipping: 'Bitte fülle Name, E-Mail und Lieferadresse aus.',
    checkoutErrCard: 'Gib deine Kartendaten ein oder klicke auf „Testkarte ausfüllen“.',
    thanksBadge: 'Bestellung bestätigt · Zahlung autorisiert',
    thanksTitle: (firstName: string) =>
      firstName ? `Danke, ${firstName}. Dein Ritual ist unterwegs.` : 'Vielen Dank für deine Bestellung!',
    thanksSubtitle: (orderId: string, date: string) => `Bestellung ${orderId} · ${date}`,
    thanksEmailSent: 'Wir haben deine Bestätigung gesendet an',
    thanksStep1: '1. Bestätigt ✓',
    thanksStep2: '2. Verpackung in Palma',
    thanksStep3Prefix: '3. Lieferung ',
    thanksStep3Time: '24–72 Std.',
    thanksSelection: 'Deine Hair Co. Auswahl',
    thanksAddressLabel: 'Lieferadresse',
    thanksPaymentLabel: 'Zahlungsart',
    thanksOrderNumLabel: 'Bestellnummer',
    thanksTotalPaid: 'Gesamt bezahlt (inkl. MwSt.)',
    thanksMariaNote:
      'María packt deine Bestellung noch heute in Palma de Mallorca. Für Anwendungstipps zu deiner Routine schreib uns gern per WhatsApp.',
    thanksWhatsApp: 'WhatsApp-Beratung mit María',
    thanksContinue: 'Weiter einkaufen',
    thanksPrint: 'Beleg herunterladen',
    thanksDownloading: 'PDF wird erstellt…',

    cardKit: 'SET',
    cardAdd: (name: string) => `${name} hinzufügen`,
    cardRemoveOne: (name: string) => `Einmal ${name} entfernen`,
    cardAddOne: (name: string) => `Noch einmal ${name} hinzufügen`,

    cartTitle: 'Warenkorb',
    cartClose: 'Warenkorb schließen',
    cartFreeRemaining: 'bis zum Gratis-Versand',
    cartFreeMissing: 'Noch',
    cartFreeUnlocked: 'Gratis-Versand freigeschaltet',
    cartEmptyTitle: 'Dein Warenkorb ist leer',
    cartEmptySub: 'Wie wäre es mit einer unserer beliebtesten Empfehlungen?',
    cartRecommended: 'Für dich empfohlen',
    cartExplore: 'Katalog entdecken',
    cartSubtotal: 'Zwischensumme (inkl. MwSt.)',
    cartCheckout: 'Zur Kasse',
    cartFreeNote: 'Gratis Versand ab 45 €',
    cartClear: 'Warenkorb leeren',
    cartRemoveItem: (name: string) => `${name} entfernen`,

    toastAdded: 'Im Warenkorb',
    toastView: 'Ansehen',
    toastDismiss: 'Hinweis schließen',
    toastMissingPrefix: 'Noch',

    footerDesc:
      'Originale kolumbianische Haarpflege aus Palma de Mallorca. Hochwirksame botanische Formeln mit Versand in ganz Spanien.',
    footerExplore: 'Entdecken',
    footerContact: 'Service & Zahlung',
    footerLocation: 'Palma de Mallorca, Balearen · Spanien',
    footerWhatsApp: 'Per WhatsApp schreiben',
    footerSsl: 'SSL-verschlüsselte Zahlung',
    footerLegalAria: 'Rechtliche Hinweise',
    footerLegalShipping: 'Versand & Rückgabe',
    footerLegalNotice: 'Impressum',
    footerLegalPrivacy: 'Datenschutz',
    footerLegalCookies: 'Cookie-Richtlinie',
    footerLegalTerms: 'AGB',
    footerRights: '© 2026 Hair Co. · Alle Rechte vorbehalten.',
    footerOrigin: 'Palma de Mallorca · Originale kolumbianische Haarpflege',

    localeLabel: 'Deutschland / AT / CH  |  Deutsch',
    localeChange: 'Ändern',
    localeModalTitle: 'Land & Sprache',
    localeModalSub: 'Wähle deine Sprache. Alle Preise werden in Euro (€) angezeigt.',
    localeClose: 'Sprachauswahl schließen',
    localeSpain: 'España',
    localeSpainSub: 'Español · EUR €',
    localeIntl: 'International / UK',
    localeIntlSub: 'English · EUR €',
    localeGermany: 'Deutschland / AT / CH',
    localeGermanySub: 'Deutsch · EUR €',
    localeBannerText: 'Möchtest du Hair Co. auf Deutsch anzeigen?',
    localeBannerSwitch: 'Auf Deutsch wechseln',
    localeBannerStay: 'Auf Spanisch bleiben',
  },
} as const;

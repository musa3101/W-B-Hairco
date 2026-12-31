import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { ArrowFillButton } from './ui/arrow-fill-button';
import { ShimmerButton } from './ui/shimmer-button';
import { TRANSLATIONS, useLang } from '../lib/i18n';
import { buildOrderReceiptPdfUrl, downloadOrderReceiptPdf } from '../lib/receiptPdf';
import {
  clearCart,
  DEFAULT_CHECKOUT_DRAFT,
  loadCart,
  loadCheckoutDraft,
  loadLastOrder,
  saveCheckoutDraft,
  saveLastOrder,
  setItemQtyInCart,
  STORE_EVENT,
  type CheckoutDraft,
  type SquareOrderReceipt,
} from '../lib/storeMemory';
import { formatEUR, withBase, type CartItem, type Product } from '../types/store';

interface SquareCheckoutViewProps {
  products: Product[];
  base: string;
}

const FREE_SHIPPING_GOAL = 45;
const STANDARD_SHIPPING = 4.9;

export default function SquareCheckoutView({
  products,
  base,
}: SquareCheckoutViewProps) {
  const lang = useLang();
  const t = TRANSLATIONS[lang];
  const [cart, setCart] = useState<CartItem[]>([]);
  const [draft, setDraft] = useState<CheckoutDraft>(DEFAULT_CHECKOUT_DRAFT);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [processing, setProcessing] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<SquareOrderReceipt | null>(null);

  useEffect(() => {
    const sync = () => setCart(loadCart(products));
    sync();
    setDraft(loadCheckoutDraft());
    const last = loadLastOrder();
    if (loadCart(products).length === 0 && last) {
      setReceipt(last);
    }
    window.addEventListener(STORE_EVENT, sync);
    return () => window.removeEventListener(STORE_EVENT, sync);
  }, [products]);

  useEffect(() => {
    if (!receipt) {
      setPdfUrl(null);
      return;
    }
    let cancelled = false;
    let generatedUrl: string | null = null;
    buildOrderReceiptPdfUrl(receipt, base, lang).then((url) => {
      if (cancelled) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      generatedUrl = url;
      setPdfUrl(url);
    });
    return () => {
      cancelled = true;
      if (generatedUrl) URL.revokeObjectURL(generatedUrl);
    };
  }, [receipt, base, lang]);

  const updateDraft = (partial: Partial<CheckoutDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...partial };
      saveCheckoutDraft(next);
      return next;
    });
  };

  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_GOAL || subtotal === 0 ? 0 : STANDARD_SHIPPING;
  const total = subtotal + shipping;

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const fillDemoCard = () => {
    updateDraft({
      fullName: draft.fullName || 'Laura Martínez',
      email: draft.email || 'cliente@hairco.net',
      phone: draft.phone || '656 554 489',
      address: draft.address || 'Carrer de Sant Miquel, 24',
      city: draft.city || 'Palma de Mallorca',
      postalCode: draft.postalCode || '07002',
      province: draft.province || 'Illes Balears',
      paymentMethod: 'card',
    });
    setCardNumber('4532 0199 8842 4242');
    setCardExpiry('08/29');
    setCardCvc('742');
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg(t.checkoutErrEmpty);
      return;
    }
    if (!draft.fullName.trim() || !draft.email.trim() || !draft.address.trim()) {
      setErrorMsg(t.checkoutErrShipping);
      return;
    }
    if (draft.paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s/g, '');
      if (cleanCard.length < 15 || cardExpiry.length < 4 || cardCvc.length < 3) {
        setErrorMsg(t.checkoutErrCard);
        return;
      }
    }

    setProcessing(true);
    window.setTimeout(() => {
      const orderNum = `HC-${Math.floor(100000 + Math.random() * 900000)}`;
      const txId = `HC_PAY_${Date.now().toString(36).toUpperCase()}`;
      const newReceipt: SquareOrderReceipt = {
        orderId: orderNum,
        squareTransactionId: txId,
        createdAt: new Date().toLocaleString(
          lang === 'de' ? 'de-DE' : lang === 'en' ? 'en-GB' : 'es-ES'
        ),
        customerName: draft.fullName.trim(),
        email: draft.email.trim(),
        shippingAddress: `${draft.address.trim()}, ${draft.postalCode} ${draft.city} (${draft.province})`,
        items: cart.map((c) => ({
          id: c.product.id,
          name: c.product.name,
          brand: c.product.brand,
          quantity: c.quantity,
          unitPrice: c.product.price,
          image: c.product.mainImage,
        })),
        subtotal,
        shipping,
        total,
        paymentMethod: draft.paymentMethod,
        cardLast4:
          draft.paymentMethod === 'applepay'
            ? 'Apple Pay'
            : `•••• ${cardNumber.replace(/\s/g, '').slice(-4) || '4242'}`,
      };

      saveLastOrder(newReceipt);
      clearCart();
      setCart([]);
      setReceipt(newReceipt);
      setProcessing(false);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }, 1100);
  };

  const firstName = receipt?.customerName?.trim().split(/\s+/)[0] || '';

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#FCE6F0] via-[#FDF2F7] to-[#FFF9F5]">
      {/* Header minimalista de Pasarela Segura */}
      <header className="sticky top-0 z-40 bg-[#F7C6DD] border-b border-[#E8B1CC] pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href={withBase(base, '/')} aria-label={t.navHomeAria} className="inline-flex items-center">
            <img
              src={withBase(base, '/images/header-logo-claro.webp')}
              alt="Hair Co."
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </a>

          <Lock className="h-4 w-4 text-[#5E1168]" aria-hidden="true" />
        </div>
      </header>
      <div className="colombia-divider" aria-hidden="true" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-24 sm:pb-12">
        {receipt && cart.length === 0 ? (
          /* Comprobante Boutique Editorial Hair Co. (Blush + Pomelo + Vainilla) */
          <section className="max-w-xl mx-auto rounded-2xl bg-[#FDF2F7] border border-[#EADAE2] overflow-hidden shadow-[0_14px_40px_rgba(94,17,104,0.08)]">
            <div className="bg-gradient-to-b from-[#FCEAEF] to-[#FDF2F7] px-5 sm:px-9 pt-8 pb-7 text-center border-b border-[#EADAE2]">
              <div className="h-13 w-13 rounded-full bg-[#FFF9F5] border border-[#F09BC2]/80 text-[#5E1168] inline-flex items-center justify-center mx-auto mb-3.5">
                <CheckCircle2 className="h-7 w-7 text-[#E91E63]" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C2185B]">
                {t.thanksBadge}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141113] mt-1.5 leading-snug">
                {t.thanksTitle(firstName)}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-[#272125]">
                {receipt.createdAt}
              </p>
              <p className="mt-1 text-xs text-[#4A4046]">
                {t.thanksEmailSent} <strong>{receipt.email}</strong>
              </p>

              {/* Seguimiento visual horizontal responsive (sin desbordamiento en 320px+) */}
              <div className="mt-6 max-w-md mx-auto">
                <div className="relative h-1.5 w-full rounded-full bg-[#F8E2EA] overflow-hidden">
                  <div className="h-full w-1/3 rounded-full bg-[#5E1168]" />
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  <div className="text-[11px] leading-tight text-center font-bold text-[#5E1168]">
                    {t.thanksStep1}
                  </div>
                  <div className="text-[11px] leading-tight text-center font-semibold text-[#272125]">
                    {t.thanksStep2}
                  </div>
                  <div className="text-[11px] leading-tight text-center text-[#4A4046]">
                    {t.thanksStep3Prefix}<span className="whitespace-nowrap">{t.thanksStep3Time}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#FFF9F5]/85 p-5 sm:p-9 space-y-6 text-sm">
              {/* Artículos con miniaturas 64x64 sobre pedestal Pomelo */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E1168] mb-2">
                  {t.thanksSelection}
                </p>
                <div className="divide-y divide-[#EADAE2] border-t border-b border-[#EADAE2]">
                  {receipt.items.map((item) => {
                    const displayBrand =
                      item.brand === 'Otras marcas' ? t.brandOther : item.brand;
                    return (
                      <div key={item.id} className="py-3.5 flex items-center gap-3.5">
                        <div className="h-16 w-16 shrink-0 rounded-xl bg-[#F8E2EA]/80 border border-[#EADAE2] p-1.5 flex items-center justify-center">
                          <img
                            src={withBase(base, item.image)}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-[#141113] line-clamp-2">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#4A4046]">
                            {displayBrand} · {t.checkoutQtyPrefix} {item.quantity}
                          </p>
                        </div>
                        <span className="tabular-price text-sm font-bold text-[#141113] shrink-0">
                          {formatEUR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Resumen 2 columnas responsive */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-sm">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A4046]">
                    {t.thanksAddressLabel}
                  </p>
                  <p className="mt-0.5 font-medium text-[#141113] leading-snug">
                    {receipt.shippingAddress}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A4046]">
                    {t.thanksPaymentLabel}
                  </p>
                  <p className="mt-0.5 font-semibold text-[#141113]">{receipt.cardLast4}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A4046]">
                    {t.thanksOrderNumLabel}
                  </p>
                  <p className="mt-0.5 font-semibold text-[#5E1168]">#{receipt.orderId}</p>
                </div>
                <div className="sm:text-right space-y-1">
                  <div className="flex sm:justify-end justify-between gap-4 text-[#272125]">
                    <span>{t.checkoutSubtotal}</span>
                    <span className="tabular-price">{formatEUR(receipt.subtotal)}</span>
                  </div>
                  <div className="flex sm:justify-end justify-between gap-4 text-[#272125]">
                    <span>{t.checkoutShipping}</span>
                    <span className="tabular-price font-semibold text-[#5E1168]">
                      {receipt.shipping === 0 ? t.checkoutFree : formatEUR(receipt.shipping)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EADAE2] flex justify-between items-baseline">
                <span className="font-bold text-[#141113]">{t.thanksTotalPaid}</span>
                <span className="tabular-price text-xl font-bold text-[#5E1168]">
                  {formatEUR(receipt.total)}
                </span>
              </div>

              {/* Botones de acción: Seguir comprando + Descargar comprobante PDF */}
              <div className="no-print flex flex-col sm:flex-row gap-3 pt-1">
                <ShimmerButton
                  href={withBase(base, '/catalogo/')}
                  text={t.thanksContinue}
                  className="w-full sm:w-auto sm:flex-1 min-h-12 px-6 font-bold"
                />
                {pdfUrl ? (
                  <a
                    href={pdfUrl}
                    download={`Comprobante-HairCo-${receipt.orderId}.pdf`}
                    className="btn-press w-full sm:w-auto min-h-12 h-12 px-5 rounded-md border border-[#DECBD7] bg-[#FDF2F7] text-[#5E1168] text-sm font-semibold hover:border-[#5E1168] inline-flex items-center justify-center gap-2"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{t.thanksPrint}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={downloadingPdf}
                    onClick={async () => {
                      setDownloadingPdf(true);
                      try {
                        await downloadOrderReceiptPdf(receipt, base, lang);
                      } finally {
                        setDownloadingPdf(false);
                      }
                    }}
                    className="btn-press w-full sm:w-auto min-h-12 h-12 px-5 rounded-md border border-[#DECBD7] bg-[#FDF2F7] text-[#5E1168] text-sm font-semibold hover:border-[#5E1168] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{downloadingPdf ? t.thanksDownloading : t.thanksPrint}</span>
                  </button>
                )}
              </div>

              {/* Nota personal de María */}
              <div className="pt-4 border-t border-[#EADAE2] text-xs text-[#272125]">
                <p className="leading-relaxed">
                  «{t.thanksMariaNote}» —{' '}
                  <strong className="text-[#5E1168]">María</strong>
                </p>
              </div>
            </div>

            {/* Pie del ticket con identidad Hair Co. y WhatsApp concierge */}
            <div className="colombia-divider" aria-hidden="true" />
            <div className="bg-[#FCEAEF] px-5 sm:px-9 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <img
                  src={withBase(base, '/images/logo-hairco-light.webp')}
                  alt="Hair Co."
                  className="h-11 w-auto object-contain"
                />
                <div className="text-xs text-[#4A4046]">
                  <p className="font-bold text-[#141113]">Hair Co. · Palma de Mallorca</p>
                  <p>info@hairco.net · +34 656 554 489</p>
                </div>
              </div>
              <a
                href={`https://wa.me/34656554489?text=${encodeURIComponent(`Hola María, acabo de realizar el pedido #${receipt.orderId} en Hair Co.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="no-print text-xs font-semibold text-[#5E1168] hover:text-[#C2185B] underline underline-offset-4 py-1"
              >
                {t.thanksWhatsApp}
              </a>
            </div>
          </section>
        ) : cart.length === 0 ? (
          <section className="max-w-lg mx-auto rounded-2xl bg-white border border-[#EBCDE0] shadow-[0_14px_38px_rgba(94,17,104,0.08)] p-8 sm:p-12 text-center">
            <ShoppingBag className="h-10 w-10 text-[#DECBD7] mx-auto mb-4 stroke-[1.5]" />
            <h1 className="t-h2 text-[#141113]">{t.checkoutEmptyTitle}</h1>
            <p className="mt-2 text-sm text-[#4A4046]">
              {t.checkoutEmptyDesc}
            </p>
            <ShimmerButton
              href={withBase(base, '/catalogo/')}
              text={t.checkoutExplore}
              className="mt-6 min-h-12 px-7 font-bold"
            />
          </section>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Formulario envío + Pago */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-2xl bg-white border border-[#EBCDE0] shadow-[0_14px_38px_rgba(94,17,104,0.08)] p-5 sm:p-8 space-y-6"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C2185B]">
                  {t.checkoutEyebrow}
                </p>
                <h1 className="t-h2 text-[#141113] mt-1">{t.checkoutTitle}</h1>
              </div>

              {/* Datos de envío */}
              <div className="space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E1168]">
                  {t.checkoutStep1}
                </h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    placeholder={t.checkoutNamePh}
                    value={draft.fullName}
                    onChange={(e) => updateDraft({ fullName: e.target.value })}
                    className="h-11 rounded-xl bg-[#FDF7FA] border border-[#E4C8D8] px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] focus:outline-none focus:bg-white focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t.checkoutEmailPh}
                    value={draft.email}
                    onChange={(e) => updateDraft({ email: e.target.value })}
                    className="h-11 rounded-xl bg-[#FDF7FA] border border-[#E4C8D8] px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] focus:outline-none focus:bg-white focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                  />
                </div>
                <input
                  type="text"
                  required
                  autoComplete="street-address"
                  placeholder={t.checkoutAddressPh}
                  value={draft.address}
                  onChange={(e) => updateDraft({ address: e.target.value })}
                  className="w-full h-11 rounded-xl bg-[#FDF7FA] border border-[#E4C8D8] px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] focus:outline-none focus:bg-white focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    autoComplete="postal-code"
                    placeholder={t.checkoutZipPh}
                    value={draft.postalCode}
                    onChange={(e) => updateDraft({ postalCode: e.target.value })}
                    className="col-span-1 h-11 rounded-xl bg-[#FDF7FA] border border-[#E4C8D8] px-3 text-sm text-[#141113] placeholder:text-[#685A62] focus:outline-none focus:bg-white focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                  />
                  <input
                    type="text"
                    required
                    autoComplete="address-level2"
                    placeholder={t.checkoutCityPh}
                    value={draft.city}
                    onChange={(e) => updateDraft({ city: e.target.value })}
                    className="col-span-2 sm:col-span-1 h-11 rounded-xl bg-[#FDF7FA] border border-[#E4C8D8] px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] focus:outline-none focus:bg-white focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                  />
                  <input
                    type="text"
                    required
                    placeholder={t.checkoutProvincePh}
                    value={draft.province}
                    onChange={(e) => updateDraft({ province: e.target.value })}
                    className="col-span-3 sm:col-span-1 h-11 rounded-xl bg-[#FDF7FA] border border-[#E4C8D8] px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] focus:outline-none focus:bg-white focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                  />
                </div>
              </div>

              {/* Método de pago */}
              <div className="pt-4 border-t border-[#EADAE2] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E1168]">
                    {t.checkoutStep2}
                  </h2>
                  {draft.paymentMethod === 'card' && (
                    <button
                      type="button"
                      onClick={fillDemoCard}
                      className="btn-press text-xs font-bold text-[#C2185B] hover:underline cursor-pointer py-1"
                    >
                      {t.checkoutFillDemo}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateDraft({ paymentMethod: 'card' })}
                    className={`btn-press h-12 rounded-xl border-2 px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      draft.paymentMethod === 'card'
                        ? 'border-[#5E1168] bg-[#FDF2F7] text-[#5E1168]'
                        : 'border-[#EADAE2] text-[#272125]'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>{t.checkoutCardLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateDraft({ paymentMethod: 'applepay' })}
                    className={`btn-press h-12 rounded-xl border-2 px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      draft.paymentMethod === 'applepay'
                        ? 'border-[#141113] bg-[#141113] text-white'
                        : 'border-[#EADAE2] text-[#272125]'
                    }`}
                  >
                    <span>Apple Pay</span>
                  </button>
                </div>

                {draft.paymentMethod === 'card' ? (
                  <div className="space-y-3 rounded-2xl bg-[#FDF2F7] border border-[#E8C5D8] p-4">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder={t.checkoutCardPh}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                      className="w-full h-11 rounded-xl border border-[#E4C8D8] bg-white px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] tabular-price focus:outline-none focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder={t.checkoutExpPh}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                        className="h-11 rounded-xl border border-[#E4C8D8] bg-white px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] tabular-price focus:outline-none focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder={t.checkoutCvcPh}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className="h-11 rounded-xl border border-[#E4C8D8] bg-white px-3.5 text-sm text-[#141113] placeholder:text-[#685A62] tabular-price focus:outline-none focus:border-[#5E1168] focus:ring-2 focus:ring-[#5E1168]/10 transition-colors"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FDF2F7] border border-[#E8C5D8] p-4 text-xs text-[#272125]">
                    {t.checkoutAppleNote}
                  </div>
                )}
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-[#DC1834]">{errorMsg}</p>
              )}

              <ShimmerButton
                type="submit"
                disabled={processing}
                text={processing ? t.checkoutProcessing : t.checkoutSubmit(formatEUR(total))}
                icon={
                  processing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )
                }
                className="w-full min-h-12 font-bold tabular-price"
              />

              <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#4A4046]">
                <a href={withBase(base, '/envios-y-devoluciones/')} className="underline hover:text-[#5E1168] py-1">
                  {t.footerLegalShipping}
                </a>
                <span>·</span>
                <a href={withBase(base, '/legal/#privacidad')} className="underline hover:text-[#5E1168] py-1">
                  {t.footerLegalPrivacy}
                </a>
              </p>
            </form>

            {/* Resumen del pedido */}
            <aside className="lg:col-span-5 rounded-2xl bg-white border border-[#EBCDE0] shadow-[0_14px_38px_rgba(94,17,104,0.08)] p-5 sm:p-7 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#141113]">
                {t.checkoutSummary(cart.reduce((s, i) => s + i.quantity, 0))}
              </h2>

              <div className="divide-y divide-[#EADAE2] max-h-[360px] overflow-y-auto pr-1">
                {cart.map(({ product, quantity }) => (
                  <div key={product.id} className="py-3 flex items-start gap-3">
                    <div className="h-14 w-14 shrink-0 rounded-xl bg-[#F8E2EA]/60 border border-[#EADAE2] p-1 flex items-center justify-center">
                      <img
                        src={withBase(base, product.mainImage)}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#141113] line-clamp-2">
                          {product.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => setCart(setItemQtyInCart(products, product.id, 0))}
                          aria-label={t.cartRemoveItem(product.name)}
                          className="text-[#4A4046] hover:text-[#DC1834] p-1 -mt-0.5 rounded-full hover:bg-[#FDF2F7] cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.6]" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#EADAE2] px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCart(setItemQtyInCart(products, product.id, quantity - 1))
                            }
                            aria-label={t.cardRemoveOne(product.name)}
                            className="btn-press h-7 w-7 inline-flex items-center justify-center rounded-full text-[#141113] hover:text-[#5E1168] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="tabular-price min-w-[20px] text-center text-xs font-semibold text-[#141113]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCart(setItemQtyInCart(products, product.id, quantity + 1))
                            }
                            aria-label={t.cardAddOne(product.name)}
                            className="btn-press h-7 w-7 inline-flex items-center justify-center rounded-full text-[#141113] hover:text-[#5E1168] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="tabular-price text-sm font-bold text-[#141113] shrink-0">
                          {formatEUR(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#EADAE2] space-y-2 text-sm">
                <div className="flex justify-between text-[#272125]">
                  <span>{t.checkoutSubtotal}</span>
                  <span className="tabular-price font-medium">{formatEUR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#272125]">
                  <span>{t.checkoutShipping}</span>
                  <span className="tabular-price font-semibold text-[#5E1168]">
                    {shipping === 0 ? t.checkoutFree : formatEUR(shipping)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#EADAE2] flex justify-between items-baseline">
                  <span className="font-bold text-[#141113]">{t.checkoutTotalVat}</span>
                  <span className="tabular-price text-2xl font-bold text-[#5E1168]">
                    {formatEUR(total)}
                  </span>
                </div>
              </div>
            </aside>

            <div className="lg:col-span-12 mt-2 pt-6 border-t border-[#EADAE2] flex justify-center">
              <ArrowFillButton
                href={withBase(base, '/catalogo/')}
                btnText={t.checkoutBack}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

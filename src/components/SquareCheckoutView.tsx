import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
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
  const [cart, setCart] = useState<CartItem[]>([]);
  const [draft, setDraft] = useState<CheckoutDraft>(DEFAULT_CHECKOUT_DRAFT);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [processing, setProcessing] = useState(false);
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
      setErrorMsg('Tu bolsa está vacía.');
      return;
    }
    if (!draft.fullName.trim() || !draft.email.trim() || !draft.address.trim()) {
      setErrorMsg('Completa tu nombre, email y dirección de envío.');
      return;
    }
    if (draft.paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s/g, '');
      if (cleanCard.length < 15 || cardExpiry.length < 4 || cardCvc.length < 3) {
        setErrorMsg('Introduce los datos de tu tarjeta o pulsa "Rellenar tarjeta de prueba".');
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
        createdAt: new Date().toLocaleString('es-ES'),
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F9]">
      {/* Header minimalista de Pasarela Segura */}
      <header className="bg-[#FDF2F7]/95 backdrop-blur-md border-b border-[#EFE6EC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a
            href={withBase(base, '/catalogo/')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E1168] hover:text-[#E91E63]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al catálogo</span>
          </a>

          <a href={withBase(base, '/')} aria-label="Hair Co. Inicio">
            <img
              src={withBase(base, '/images/logo-hairco-light.webp')}
              alt="Hair Co."
              className="h-11 w-auto object-contain"
            />
          </a>

          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141113]">
            <Lock className="h-3.5 w-3.5 text-[#185AE1]" />
            <span className="hidden sm:inline">Pago Seguro SSL</span>
          </div>
        </div>
      </header>
      <div className="colombia-divider" aria-hidden="true" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {receipt && cart.length === 0 ? (
          /* Comprobante / Ticket de Pedido Hair Co. */
          <section className="max-w-xl mx-auto rounded-3xl bg-white border border-[#EFE6EC] overflow-hidden shadow-[0_14px_40px_rgba(94,17,104,0.08)]">
            <div className="bg-gradient-to-b from-[#FDF2F7] to-white px-6 sm:px-9 pt-8 pb-6 text-center border-b border-[#EFE6EC]">
              <div className="h-14 w-14 rounded-full bg-white border border-[#F09BC2]/60 text-[#5E1168] inline-flex items-center justify-center mx-auto mb-3.5 shadow-xs">
                <CheckCircle2 className="h-8 w-8 text-[#E91E63]" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E91E63]">
                Pedido confirmado · Pago autorizado
              </p>
              <h1 className="font-sans text-2xl sm:text-3xl font-bold text-[#141113] mt-1">
                ¡Gracias por tu compra!
              </h1>
              <p className="mt-1.5 text-sm text-[#4A4248]">
                Pedido <strong className="text-[#5E1168]">{receipt.orderId}</strong> · {receipt.createdAt}
              </p>
              <p className="mt-1 text-xs text-[#685E65]">
                Confirmación enviada a <strong>{receipt.email}</strong>
              </p>

              {/* Seguimiento visual en 3 pasos */}
              <div className="mt-6 grid grid-cols-3 gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-semibold">
                <div className="rounded-xl bg-[#5E1168] text-white py-2 px-1.5 whitespace-nowrap">
                  1. Confirmado ✓
                </div>
                <div className="rounded-xl bg-white border border-[#EFE6EC] text-[#5E1168] py-2 px-1.5 whitespace-nowrap">
                  2. Preparando
                </div>
                <div className="rounded-xl bg-white border border-[#EFE6EC] text-[#685E65] py-2 px-1.5 whitespace-nowrap">
                  3. Entrega 24–72 h
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-9 space-y-5 text-sm">
              {/* Artículos con miniaturas reales */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E1168]">
                  Tu selección Hair Co.
                </p>
                <div className="divide-y divide-[#F3ECF0] rounded-2xl border border-[#EFE6EC] bg-[#FAF7F9] px-4">
                  {receipt.items.map((item) => (
                    <div key={item.id} className="py-3 flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 rounded-xl bg-white border border-[#EFE6EC] p-1 flex items-center justify-center">
                        <img
                          src={withBase(base, item.image)}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#141113] line-clamp-2">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#685E65]">
                          {item.brand} · Cant.: {item.quantity}
                        </p>
                      </div>
                      <span className="tabular-price text-sm font-bold text-[#141113] shrink-0">
                        {formatEUR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detalles y totales */}
              <div className="rounded-2xl bg-[#FAF7F9] border border-[#EFE6EC] p-4 space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#685E65]">Referencia de pago</span>
                  <span className="font-mono font-semibold text-[#141113] text-xs">
                    {receipt.squareTransactionId}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#685E65]">Método de pago</span>
                  <span className="font-semibold text-[#141113]">{receipt.cardLast4}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#685E65]">Dirección de envío</span>
                  <span className="font-medium text-[#141113] text-right max-w-[62%]">
                    {receipt.shippingAddress}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#EFE6EC] flex justify-between text-[#4A4248]">
                  <span>Subtotal</span>
                  <span className="tabular-price">{formatEUR(receipt.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#4A4248]">
                  <span>Envío</span>
                  <span className="tabular-price font-semibold text-[#5E1168]">
                    {receipt.shipping === 0 ? 'Gratis' : formatEUR(receipt.shipping)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#EFE6EC] flex justify-between items-baseline">
                  <span className="font-bold text-[#141113]">Total pagado (IVA incl.)</span>
                  <span className="tabular-price text-xl font-bold text-[#5E1168]">
                    {formatEUR(receipt.total)}
                  </span>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="no-print flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={withBase(base, '/catalogo/')}
                  className="btn-press flex-1 h-12 px-6 rounded-full bg-[#5E1168] text-white text-sm font-bold hover:bg-[#E91E63] inline-flex items-center justify-center"
                >
                  Seguir comprando
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-press h-12 px-5 rounded-full border border-[#DECBD7] bg-white text-[#5E1168] text-sm font-semibold hover:border-[#5E1168] inline-flex items-center justify-center cursor-pointer"
                >
                  Imprimir / Guardar
                </button>
              </div>
            </div>

            {/* Pie del ticket con identidad Hair Co. */}
            <div className="colombia-divider" aria-hidden="true" />
            <div className="bg-[#FDF2F7]/65 px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <img
                  src={withBase(base, '/images/logo-hairco-light.webp')}
                  alt="Hair Co."
                  className="h-11 w-auto object-contain"
                />
                <div className="text-xs text-[#685E65]">
                  <p className="font-bold text-[#141113]">Hair Co. · Palma de Mallorca</p>
                  <p>info@hairco.net · +34 656 554 489</p>
                </div>
              </div>
              <a
                href={`https://wa.me/34656554489?text=${encodeURIComponent(`Hola María, acabo de realizar el pedido ${receipt.orderId} en Hair Co.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="no-print text-xs font-semibold text-[#5E1168] hover:text-[#E91E63] underline underline-offset-4"
              >
                ¿Dudas? WhatsApp directo
              </a>
            </div>
          </section>
        ) : cart.length === 0 ? (
          <section className="max-w-lg mx-auto rounded-3xl bg-white border border-[#EFE6EC] p-8 sm:p-12 text-center">
            <ShoppingBag className="h-10 w-10 text-[#DECBD7] mx-auto mb-4 stroke-[1.5]" />
            <h1 className="t-h2 text-[#141113]">Tu bolsa está vacía</h1>
            <p className="mt-2 text-sm text-[#685E65]">
              Añade productos desde el catálogo para completar tu compra de forma 100 % segura.
            </p>
            <a
              href={withBase(base, '/catalogo/')}
              className="btn-press mt-6 h-12 px-7 rounded-full bg-[#5E1168] text-white text-sm font-bold inline-flex items-center justify-center hover:bg-[#E91E63]"
            >
              Explorar catálogo
            </a>
          </section>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Formulario envío + Pago Square */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-3xl bg-white border border-[#EFE6EC] p-5 sm:p-8 space-y-6"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E91E63]">
                  Paso final · Compra protegida
                </p>
                <h1 className="t-h2 text-[#141113] mt-1">Finalizar compra</h1>
              </div>

              {/* Datos de envío */}
              <div className="space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E1168]">
                  1. Dirección de entrega
                </h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Nombre completo"
                    value={draft.fullName}
                    onChange={(e) => updateDraft({ fullName: e.target.value })}
                    className="h-11 rounded-xl border border-[#DECBD7] px-3.5 text-sm focus:outline-none focus:border-[#5E1168]"
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="Correo electrónico"
                    value={draft.email}
                    onChange={(e) => updateDraft({ email: e.target.value })}
                    className="h-11 rounded-xl border border-[#DECBD7] px-3.5 text-sm focus:outline-none focus:border-[#5E1168]"
                  />
                </div>
                <input
                  type="text"
                  required
                  autoComplete="street-address"
                  placeholder="Calle, número, piso"
                  value={draft.address}
                  onChange={(e) => updateDraft({ address: e.target.value })}
                  className="w-full h-11 rounded-xl border border-[#DECBD7] px-3.5 text-sm focus:outline-none focus:border-[#5E1168]"
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    autoComplete="postal-code"
                    placeholder="C.P."
                    value={draft.postalCode}
                    onChange={(e) => updateDraft({ postalCode: e.target.value })}
                    className="col-span-1 h-11 rounded-xl border border-[#DECBD7] px-3 text-sm focus:outline-none focus:border-[#5E1168]"
                  />
                  <input
                    type="text"
                    required
                    autoComplete="address-level2"
                    placeholder="Ciudad"
                    value={draft.city}
                    onChange={(e) => updateDraft({ city: e.target.value })}
                    className="col-span-2 sm:col-span-1 h-11 rounded-xl border border-[#DECBD7] px-3.5 text-sm focus:outline-none focus:border-[#5E1168]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Provincia"
                    value={draft.province}
                    onChange={(e) => updateDraft({ province: e.target.value })}
                    className="col-span-3 sm:col-span-1 h-11 rounded-xl border border-[#DECBD7] px-3.5 text-sm focus:outline-none focus:border-[#5E1168]"
                  />
                </div>
              </div>

              {/* Método de pago */}
              <div className="pt-4 border-t border-[#EFE6EC] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E1168]">
                    2. Pago seguro con tarjeta o Apple Pay
                  </h2>
                  <button
                    type="button"
                    onClick={fillDemoCard}
                    className="text-xs font-bold text-[#E91E63] hover:underline cursor-pointer"
                  >
                    Rellenar tarjeta de prueba
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateDraft({ paymentMethod: 'card' })}
                    className={`btn-press h-12 rounded-xl border-2 px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      draft.paymentMethod === 'card'
                        ? 'border-[#5E1168] bg-[#FDF2F7] text-[#5E1168]'
                        : 'border-[#EFE6EC] text-[#4A4248]'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Tarjeta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateDraft({ paymentMethod: 'applepay' })}
                    className={`btn-press h-12 rounded-xl border-2 px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      draft.paymentMethod === 'applepay'
                        ? 'border-[#141113] bg-[#141113] text-white'
                        : 'border-[#EFE6EC] text-[#4A4248]'
                    }`}
                  >
                    <span>Apple Pay</span>
                  </button>
                </div>

                {draft.paymentMethod === 'card' ? (
                  <div className="space-y-3 rounded-2xl bg-[#FAF7F9] border border-[#EFE6EC] p-4">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="Número de tarjeta (4532 •••• •••• 4242)"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                      className="w-full h-11 rounded-xl border border-[#DECBD7] bg-white px-3.5 text-sm tabular-price focus:outline-none focus:border-[#5E1168]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/AA"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                        className="h-11 rounded-xl border border-[#DECBD7] bg-white px-3.5 text-sm tabular-price focus:outline-none focus:border-[#5E1168]"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="CVV"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className="h-11 rounded-xl border border-[#DECBD7] bg-white px-3.5 text-sm tabular-price focus:outline-none focus:border-[#5E1168]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FAF7F9] border border-[#EFE6EC] p-4 text-xs text-[#4A4248]">
                    Autorización rápida con Apple Pay mediante conexión bancaria cifrada en euros (€).
                  </div>
                )}
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-[#DC1834]">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={processing}
                className="btn-press h-12 w-full rounded-full bg-[#5E1168] text-white text-sm font-bold hover:bg-[#E91E63] disabled:opacity-70 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Procesando pago seguro...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span className="tabular-price">Confirmar y pagar {formatEUR(total)}</span>
                  </>
                )}
              </button>

              <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#685E65]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#185AE1]" />
                  Transacción cifrada SSL · Cobro en EUR
                </span>
                <span>·</span>
                <a href={withBase(base, '/envios-y-devoluciones/')} className="underline hover:text-[#5E1168]">
                  Envíos y devoluciones
                </a>
                <span>·</span>
                <a href={withBase(base, '/legal/#privacidad')} className="underline hover:text-[#5E1168]">
                  Privacidad
                </a>
              </p>
            </form>

            {/* Resumen del pedido */}
            <aside className="lg:col-span-5 rounded-3xl bg-white border border-[#EFE6EC] p-5 sm:p-7 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#141113]">
                Resumen ({cart.reduce((s, i) => s + i.quantity, 0)})
              </h2>

              <div className="divide-y divide-[#F3ECF0] max-h-[360px] overflow-y-auto pr-1">
                {cart.map(({ product, quantity }) => (
                  <div key={product.id} className="py-3 flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 rounded-xl bg-[#FAF7F9] border border-[#EFE6EC] p-1 flex items-center justify-center">
                      <img
                        src={withBase(base, product.mainImage)}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#141113] line-clamp-2">
                        {product.name}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-[#70666D]">
                        <span>Cant.: {quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setCart(setItemQtyInCart(products, product.id, quantity + 1))
                          }
                          className="underline hover:text-[#5E1168] cursor-pointer"
                        >
                          +1
                        </button>
                      </div>
                    </div>
                    <span className="tabular-price text-sm font-bold text-[#141113]">
                      {formatEUR(product.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#EFE6EC] space-y-2 text-sm">
                <div className="flex justify-between text-[#4A4248]">
                  <span>Subtotal</span>
                  <span className="tabular-price font-medium">{formatEUR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#4A4248]">
                  <span>Envío</span>
                  <span className="tabular-price font-semibold text-[#5E1168]">
                    {shipping === 0 ? 'Gratis' : formatEUR(shipping)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#EFE6EC] flex justify-between items-baseline">
                  <span className="font-bold text-[#141113]">Total (IVA incl.)</span>
                  <span className="tabular-price text-2xl font-bold text-[#5E1168]">
                    {formatEUR(total)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

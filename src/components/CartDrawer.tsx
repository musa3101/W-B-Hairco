import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { formatEUR, withBase, type CartItem } from '../types/store';
import { useDialogLightDismiss } from './dialogLightDismiss';

const FREE_SHIPPING_GOAL = 45;
const WHATSAPP_PHONE = '34656554489';

interface CartDrawerProps {
  open: boolean;
  base: string;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: number, delta: number) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  base,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [squareDemoMsg, setSquareDemoMsg] = useState(false);

  useDialogLightDismiss(dialogRef, onClose);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setSquareDemoMsg(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const remaining = Math.max(0, FREE_SHIPPING_GOAL - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_GOAL) * 100);

  const buildWhatsAppUrl = () => {
    const lines = [
      'Hola Hair Co., quiero hacer este pedido:',
      '',
      ...items.map(
        (item) =>
          `• ${item.quantity}x ${item.product.name} (${formatEUR(
            item.product.price * item.quantity
          )})`
      ),
      '',
      `Total estimado: ${formatEUR(subtotal)}`,
      remaining === 0 ? 'Incluye envío gratis en Península y Baleares.' : 'Consultar envío.',
    ];
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      className="drawer-right"
      aria-labelledby="cart-drawer-title"
    >
      <div className="flex h-full flex-col bg-white shadow-2xl border-l border-[#EFE6EC]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE6EC] bg-[#FDF2F7]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#5E1168]" />
            <h1 id="cart-drawer-title" className="text-lg font-extrabold text-[#5E1168]">
              Tu carrito
            </h1>
            <span className="tabular-price rounded-full bg-[#5E1168] px-2 py-0.5 text-xs font-bold text-white">
              {totalCount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar carrito"
            className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-white border border-[#EFE6EC] text-[#5E1168] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-5 py-3 bg-[#FAF8FA] border-b border-[#EFE6EC]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#121212] mb-2">
            <Truck className="h-4 w-4 text-[#E91E63] shrink-0" />
            {remaining > 0 ? (
              <span>
                Te faltan <strong className="tabular-price text-[#5E1168]">{formatEUR(remaining)}</strong> para envío gratis
              </span>
            ) : (
              <span className="text-[#5E1168]">¡Tienes envío gratis en Península y Baleares!</span>
            )}
          </div>
          <div className="h-2 w-full rounded-full bg-[#EFE6EC] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #E91E63 0%, #5E1168 100%)',
              }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 px-4">
              <div className="h-16 w-16 rounded-full bg-[#FDF2F7] flex items-center justify-center mb-4">
                <ShoppingBag className="h-7 w-7 text-[#E91E63]" />
              </div>
              <p className="font-editorial text-2xl font-bold text-[#5E1168]">
                Tu carrito está vacío
              </p>
              <p className="mt-2 text-sm text-[#6C636A] max-w-xs">
                Descubre nuestros 64 productos capilares colombianos o haz el Test Capilar en 30 segundos.
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="mt-6 h-11 rounded-full bg-[#5E1168] text-white px-6 text-sm font-bold hover:bg-[#E91E63] transition-colors cursor-pointer"
              >
                Seguir comprando
              </button>
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3 rounded-2xl bg-white p-3 border border-[#EFE6EC]"
              >
                <div className="h-20 w-20 shrink-0 rounded-xl bg-[#FAF8FA] border border-[#F3ECF0] p-1.5 flex items-center justify-center">
                  <img
                    src={withBase(base, product.mainImage)}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#E91E63]">
                        {product.brand}
                      </p>
                      <h3 className="text-sm font-semibold text-[#121212] line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Eliminar ${product.name}`}
                      className="text-[#6C636A] hover:text-[#E91E63] p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#DFCFE0] bg-[#FAF8FA]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label="Restar unidad"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FDF2F7] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-price w-6 text-center text-xs font-bold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label="Sumar unidad"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-full text-[#5E1168] hover:bg-[#FDF2F7] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="tabular-price text-sm font-extrabold text-[#121212]">
                      {formatEUR(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#EFE6EC] bg-white px-5 py-4 safe-pb space-y-3">
            <div className="flex items-center justify-between text-xs text-[#6C636A]">
              <span>Envío estimado</span>
              <span className="font-bold text-[#5E1168]">
                {remaining === 0 ? 'Gratis' : 'Según destino'}
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold text-[#121212]">Subtotal (IVA incl.)</span>
              <span className="tabular-price text-2xl font-extrabold text-[#5E1168]">
                {formatEUR(subtotal)}
              </span>
            </div>

            {squareDemoMsg && (
              <div className="rounded-xl bg-[#FDF2F7] border border-[#F09BC2] p-3 text-xs text-[#5E1168] flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#E91E63] shrink-0 mt-0.5" />
                <span>
                  Catálogo sincronizado con tu <strong>Square Producción (EUR)</strong>. En el lanzamiento final este botón abre el pago directo con Square.
                </span>
              </div>
            )}

            <div className="grid gap-2">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 w-full rounded-full bg-[#5E1168] text-white px-5 text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#E91E63] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Finalizar pedido por WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => setSquareDemoMsg(true)}
                className="h-11 w-full rounded-full border-2 border-[#5E1168] text-[#5E1168] bg-white px-5 text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#FDF2F7] transition-colors cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Pagar con Square (Demo)</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[11px] text-[#6C636A]">WhatsApp Palma: 656 554 489</span>
              <button
                type="button"
                onClick={onClear}
                className="text-[11px] font-semibold text-[#6C636A] underline hover:text-[#E91E63] cursor-pointer"
              >
                Vaciar
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

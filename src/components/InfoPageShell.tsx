import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  addItemToCart,
  clearCart,
  loadCart,
  setItemQtyInCart,
  STORE_EVENT,
} from '../lib/storeMemory';
import type { CartItem, Product } from '../types/store';
import { CartDrawer } from './CartDrawer';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface InfoPageShellProps {
  products: Product[];
  base: string;
  children?: ReactNode;
}

export default function InfoPageShell({ products, base, children }: InfoPageShellProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const sync = () => setCart(loadCart(products));
    sync();
    window.addEventListener(STORE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [products]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cart) map.set(item.product.id, item.quantity);
    return map;
  }, [cart]);

  const suggestions = useMemo(
    () => products.filter((p) => p.isBestSeller).slice(0, 3),
    [products]
  );

  const handleSetQty = (productId: number, qty: number) => {
    setCart(setItemQtyInCart(products, productId, qty));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F9]">
      <SiteHeader
        base={base}
        products={products}
        activePage="info"
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">{children}</main>

      <div className="colombia-divider" aria-hidden="true" />
      <SiteFooter base={base} />

      <CartDrawer
        open={cartOpen}
        base={base}
        items={cart}
        suggestions={suggestions}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(id, delta) => handleSetQty(id, (cartQtyMap.get(id) || 0) + delta)}
        onQuickAdd={(p) => setCart(addItemToCart(products, p, 1))}
        onRemove={(id) => handleSetQty(id, 0)}
        onClear={() => {
          clearCart();
          setCart([]);
        }}
      />
    </div>
  );
}

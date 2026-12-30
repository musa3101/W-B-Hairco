/**
 * Cloudflare Pages Function opcional para crear un Square Payment Link real
 * cuando se configure SQUARE_ACCESS_TOKEN en Cloudflare Pages Secrets.
 * (En GitHub Pages estático no se ejecuta; el frontend usa /checkout/ directamente).
 */
export async function onRequestPost(context: {
  request: Request;
  env: { SQUARE_ACCESS_TOKEN?: string; SQUARE_LOCATION_ID?: string };
}) {
  const token = context.env.SQUARE_ACCESS_TOKEN;
  const locationId = context.env.SQUARE_LOCATION_ID || 'L7H4VBBQZSMF8';

  if (!token) {
    return new Response(
      JSON.stringify({ error: 'SQUARE_ACCESS_TOKEN not configured' }),
      { status: 501, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const body = (await context.request.json()) as {
    items: Array<{ name: string; quantity: number; unitPrice: number }>;
    redirectUrl?: string;
  };

  const lineItems = (body.items || []).map((item) => ({
    name: item.name.slice(0, 255),
    quantity: String(item.quantity),
    base_price_money: {
      amount: Math.round(item.unitPrice * 100),
      currency: 'EUR',
    },
  }));

  const resp = await fetch('https://connect.squareup.com/v2/online-checkout/payment-links', {
    method: 'POST',
    headers: {
      'Square-Version': '2024-12-18',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      idempotency_key: crypto.randomUUID(),
      order: {
        location_id: locationId,
        line_items: lineItems,
      },
      checkout_options: {
        redirect_url: body.redirectUrl,
      },
    }),
  });

  const data = await resp.text();
  return new Response(data, {
    status: resp.status,
    headers: { 'Content-Type': 'application/json' },
  });
}

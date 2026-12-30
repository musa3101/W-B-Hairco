import { formatEUR, withBase, type SquareOrderReceipt } from '../types/store';
import type { Lang } from './i18n';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildSinglePagePdfFromJpeg(jpegBytes: Uint8Array, imgW: number, imgH: number): Blob {
  // A4 in PDF points: 595.28 x 841.89
  const pageW = 595.28;
  const pageH = 841.89;
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLen = 0;

  const pushStr = (s: string) => {
    const b = enc.encode(s);
    chunks.push(b);
    byteLen += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteLen += b.length;
  };

  pushStr('%PDF-1.4\n');

  // 1: Catalog
  offsets.push(byteLen);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(byteLen);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(byteLen);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject (JPEG)
  offsets.push(byteLen);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Content stream
  const content = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(byteLen);
  pushStr(`5 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

  // xref
  const xrefStart = byteLen;
  pushStr(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

export async function buildOrderReceiptPdfUrl(
  receipt: SquareOrderReceipt,
  base: string,
  lang: Lang
): Promise<string | null> {
  const W = 1240;
  const H = 1754; // A4 @ 150dpi
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isEn = lang === 'en';
  const padX = 96;
  const innerW = W - padX * 2;

  // Fondo Vainilla cálido
  ctx.fillStyle = '#FFF9F5';
  ctx.fillRect(0, 0, W, H);

  // Cabecera Blush suave
  ctx.fillStyle = '#FDF2F7';
  ctx.fillRect(0, 0, W, 290);

  // Separador tricolor Colombia arriba (2:1:1)
  ctx.fillStyle = '#FCD116';
  ctx.fillRect(0, 0, W * 0.5, 8);
  ctx.fillStyle = '#185AE1';
  ctx.fillRect(W * 0.5, 0, W * 0.25, 8);
  ctx.fillStyle = '#DC1834';
  ctx.fillRect(W * 0.75, 0, W * 0.25, 8);

  // Logo Hair Co.
  const logoImg = await loadImage(withBase(base, '/images/logo-hairco-light.webp'));
  if (logoImg) {
    const logoH = 120;
    const logoW = (logoImg.width / logoImg.height) * logoH;
    ctx.drawImage(logoImg, padX, 58, logoW, logoH);
  } else {
    ctx.fillStyle = '#5E1168';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('Hair Co.', padX, 125);
  }

  // Título comprobante a la derecha
  ctx.textAlign = 'right';
  ctx.fillStyle = '#C2185B';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(isEn ? 'ORDER RECEIPT' : 'COMPROBANTE DE PEDIDO', W - padX, 95);

  ctx.fillStyle = '#5E1168';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`#${receipt.orderId}`, W - padX, 140);

  ctx.fillStyle = '#685E65';
  ctx.font = '22px sans-serif';
  ctx.fillText(receipt.createdAt, W - padX, 178);
  ctx.textAlign = 'left';

  // Línea divisoria cabecera
  ctx.strokeStyle = '#EADAE2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.lineTo(W, 290);
  ctx.stroke();

  let y = 360;

  // Datos cliente + Envío + Pago
  ctx.fillStyle = '#C2185B';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(isEn ? 'CUSTOMER & DELIVERY' : 'CLIENTE Y ENTREGA', padX, y);
  y += 40;

  ctx.fillStyle = '#141113';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(receipt.customerName, padX, y);
  y += 36;

  ctx.fillStyle = '#4A4248';
  ctx.font = '23px sans-serif';
  ctx.fillText(receipt.email, padX, y);
  y += 36;

  const addrLines = wrapText(ctx, receipt.shippingAddress, innerW * 0.62);
  for (const line of addrLines) {
    ctx.fillText(line, padX, y);
    y += 32;
  }

  // Método de pago a la derecha en la misma zona
  ctx.textAlign = 'right';
  ctx.fillStyle = '#685E65';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(isEn ? 'PAYMENT METHOD' : 'MÉTODO DE PAGO', W - padX, 400);
  ctx.fillStyle = '#141113';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(receipt.cardLast4, W - padX, 438);
  ctx.textAlign = 'left';

  y = Math.max(y + 28, 535);

  // Separador
  ctx.strokeStyle = '#EADAE2';
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(W - padX, y);
  ctx.stroke();
  y += 48;

  // Cabecera artículos
  ctx.fillStyle = '#5E1168';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(isEn ? 'ORDER ITEMS' : 'PRODUCTOS DEL PEDIDO', padX, y);
  y += 32;

  // Cargar miniaturas reales en paralelo
  const thumbs = await Promise.all(
    receipt.items.map((item) => loadImage(withBase(base, item.image)))
  );

  const maxItems = Math.min(receipt.items.length, 6);
  for (let i = 0; i < maxItems; i++) {
    const item = receipt.items[i];
    const thumb = thumbs[i];
    const rowTop = y + 12;

    // Caja suave Pomelo para mini imagen
    ctx.fillStyle = '#FCEAEF';
    ctx.fillRect(padX, rowTop, 96, 96);
    ctx.strokeStyle = '#EADAE2';
    ctx.strokeRect(padX, rowTop, 96, 96);

    if (thumb) {
      const scale = Math.min(82 / thumb.width, 82 / thumb.height);
      const dw = thumb.width * scale;
      const dh = thumb.height * scale;
      ctx.drawImage(thumb, padX + (96 - dw) / 2, rowTop + (96 - dh) / 2, dw, dh);
    }

    // Nombre + cantidad
    ctx.fillStyle = '#141113';
    ctx.font = 'bold 25px sans-serif';
    const nameLines = wrapText(ctx, item.name, innerW - 280).slice(0, 2);
    let ty = rowTop + 36;
    for (const nl of nameLines) {
      ctx.fillText(nl, padX + 122, ty);
      ty += 31;
    }

    ctx.fillStyle = '#685E65';
    ctx.font = '21px sans-serif';
    const brandLabel =
      item.brand === 'Otras marcas'
        ? isEn
          ? 'Hair Co. Selection'
          : 'Selección Hair Co.'
        : item.brand;
    ctx.fillText(
      `${brandLabel} · ${isEn ? 'Qty:' : 'Cant.:'} ${item.quantity}`,
      padX + 122,
      rowTop + 88
    );

    // Importe a la derecha
    ctx.textAlign = 'right';
    ctx.fillStyle = '#141113';
    ctx.font = 'bold 27px sans-serif';
    ctx.fillText(formatEUR(item.unitPrice * item.quantity), W - padX, rowTop + 54);
    ctx.textAlign = 'left';

    y = rowTop + 114;
    ctx.strokeStyle = '#EADAE2';
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(W - padX, y);
    ctx.stroke();
  }

  if (receipt.items.length > maxItems) {
    y += 34;
    ctx.fillStyle = '#685E65';
    ctx.font = '21px sans-serif';
    ctx.fillText(
      isEn
        ? `+ ${receipt.items.length - maxItems} more items`
        : `+ ${receipt.items.length - maxItems} productos más`,
      padX,
      y
    );
  }

  // Totales abajo
  const totalsY = Math.max(y + 54, 1330);
  ctx.fillStyle = '#FDF2F7';
  ctx.fillRect(padX, totalsY, innerW, 185);
  ctx.strokeStyle = '#EADAE2';
  ctx.strokeRect(padX, totalsY, innerW, 185);

  ctx.fillStyle = '#4A4248';
  ctx.font = '24px sans-serif';
  ctx.fillText(isEn ? 'Subtotal' : 'Subtotal', padX + 36, totalsY + 52);
  ctx.textAlign = 'right';
  ctx.fillText(formatEUR(receipt.subtotal), W - padX - 36, totalsY + 52);

  ctx.textAlign = 'left';
  ctx.fillText(isEn ? 'Shipping' : 'Envío', padX + 36, totalsY + 94);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#5E1168';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    receipt.shipping === 0 ? (isEn ? 'Free' : 'Gratis') : formatEUR(receipt.shipping),
    W - padX - 36,
    totalsY + 94
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = '#141113';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(isEn ? 'Total paid (VAT incl.)' : 'Total pagado (IVA incl.)', padX + 36, totalsY + 150);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#5E1168';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(formatEUR(receipt.total), W - padX - 36, totalsY + 152);
  ctx.textAlign = 'left';

  // Pie de página limpio
  ctx.fillStyle = '#FCEAEF';
  ctx.fillRect(0, H - 150, W, 150);
  ctx.fillStyle = '#141113';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('Hair Co. · Palma de Mallorca', padX, H - 88);
  ctx.fillStyle = '#685E65';
  ctx.font = '21px sans-serif';
  ctx.fillText('info@hairco.net · +34 656 554 489 · hairco.net', padX, H - 52);
  ctx.textAlign = 'right';
  ctx.fillText(`Ref. ${receipt.squareTransactionId}`, W - padX, H - 68);
  ctx.textAlign = 'left';

  // Convertir JPEG -> PDF 1 página y descargar
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const b64 = dataUrl.split(',')[1];
  const bin = atob(b64);
  const jpegBytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) jpegBytes[i] = bin.charCodeAt(i);

  const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, W, H);
  return URL.createObjectURL(pdfBlob);
}

export async function downloadOrderReceiptPdf(
  receipt: SquareOrderReceipt,
  base: string,
  lang: Lang
): Promise<void> {
  const blobUrl = await buildOrderReceiptPdfUrl(receipt, base, lang);
  if (!blobUrl) return;
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `Comprobante-HairCo-${receipt.orderId}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
}

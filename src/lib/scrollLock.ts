/**
 * Congelación real del scroll de fondo (compatible con iOS Safari, Android y Desktop).
 * Mantiene un contador de referencias por si hay más de un overlay activo y restaura
 * la posición exacta de scroll al cerrar.
 */

let lockCount = 0;
let savedScrollY = 0;

export function lockBodyScroll(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  lockCount += 1;
  if (lockCount > 1) return;

  savedScrollY = window.scrollY || window.pageYOffset || 0;
  const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;

  document.documentElement.classList.add('is-scroll-locked');
  document.body.style.position = 'fixed';
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.left = '0';
  document.body.style.right = '0';
  document.body.style.width = '100%';
  document.body.style.overflow = 'hidden';
  if (scrollbarGap > 0) {
    document.body.style.paddingRight = `${scrollbarGap}px`;
  }
}

export function unlockBodyScroll(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount > 0) return;

  const y = savedScrollY;
  document.documentElement.classList.remove('is-scroll-locked');
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.left = '';
  document.body.style.right = '';
  document.body.style.width = '';
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';

  window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
}

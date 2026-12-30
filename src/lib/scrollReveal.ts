import { useEffect } from 'react';

/**
 * Adds `.is-visible` to `.reveal` elements as they enter the viewport once.
 * Immediately reveals elements already in or above the viewport so mid-page
 * reloads never flash or lag.
 */
export function useScrollReveal(deps: unknown[] = []): void {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (nodes.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const vh = window.innerHeight || 900;
    const toObserve: HTMLElement[] = [];

    for (const el of nodes) {
      if (el.classList.contains('is-visible')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        el.classList.add('is-visible');
      } else {
        toObserve.push(el);
      }
    }

    if (toObserve.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -16px 0px' }
    );

    toObserve.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

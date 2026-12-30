// Built using Hyperiux Vault: https://vault.hyperiux.com
// Adapted for Hair Co. (full responsive, clean layout without stock photos or social icons)
"use client";

import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { lockBodyScroll, unlockBodyScroll } from "../../lib/scrollLock";
import { ShimmerButton } from "./shimmer-button";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const isVisible = (element?: HTMLElement | null): boolean => {
  if (!element || element.hidden) return false;
  const style = window.getComputedStyle(element);
  if (style.visibility === "hidden" || style.visibility === "collapse") return false;
  return element.getClientRects().length > 0;
};

const getFocusableElements = (container?: HTMLElement | null): HTMLElement[] => {
  if (!container) return [];
  return (Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)) as HTMLElement[]).filter(isVisible);
};

interface UseFocusTrapParams {
  active: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocusRef?: RefObject<HTMLElement | null>;
  onEscape?: () => void;
}

function useFocusTrap({ active, containerRef, initialFocusRef, restoreFocusRef, onEscape }: UseFocusTrapParams) {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!active) return;

    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused =
      restoreFocusRef?.current ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    const focusInitial = () => {
      const target = initialFocusRef?.current ?? getFocusableElements(container)[0] ?? container;
      if (!(target instanceof HTMLElement)) return;
      if (target === container && !container.hasAttribute("tabindex")) {
        container.setAttribute("tabindex", "-1");
      }
      target.focus();
    };

    const focusFrame = requestAnimationFrame(focusInitial);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onEscapeRef.current?.();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusableElements(container);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (activeElement === first || !container.contains(activeElement)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (activeElement === last || !container.contains(activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [active, containerRef, initialFocusRef, restoreFocusRef]);
}

const CLIPS = {
  bottom: {
    closedInitial: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
    open: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    closedFinal: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
  },
  top: {
    closedInitial: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
    open: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    closedFinal: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
  },
  left: {
    closedInitial: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)",
    open: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    closedFinal: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
  },
  right: {
    closedInitial: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
    open: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    closedFinal: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)",
  },
} as const;

const REDUCED_MOTION_FADE_DURATION = 0.2;
const DEFAULT_LINK_Y_OFFSET = 28;
const DEFAULT_LINK_DURATION = 0.65;
const DEFAULT_LINK_STAGGER = 0.055;
const DEFAULT_LINK_CHAR_STAGGER = 0.012;

function NavLinkHover({
  label,
  href,
  charStagger,
  reduced,
  active,
  tabIndex,
  onClick,
}: {
  label: string;
  href: string;
  charStagger: number;
  reduced: boolean;
  active?: boolean;
  tabIndex: number;
  onClick?: () => void;
}) {
  const activeClass = active ? "text-[#F09BC2]" : "text-white hover:text-[#F09BC2]";

  if (reduced) {
    return (
      <a
        href={href}
        onClick={onClick}
        tabIndex={tabIndex}
        className={`min-h-[44px] inline-flex items-center transition-colors ${activeClass}`}
      >
        {label}
      </a>
    );
  }

  return (
    <a
      href={href}
      onClick={onClick}
      tabIndex={tabIndex}
      className={`group/link-hover min-h-[44px] inline-flex items-center no-underline transition-colors ${activeClass}`}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="relative inline-block overflow-hidden align-middle leading-[1.12]">
        {[...label].map((char, index) => (
          <span
            key={index}
            className="relative inline-block whitespace-pre transition-transform duration-500 ease-[cubic-bezier(0.625,0.05,0,1)] group-hover/link-hover:-translate-y-[1.2em] group-focus-visible/link-hover:-translate-y-[1.2em]"
            style={{ textShadow: "0 1.2em currentColor", transitionDelay: `${index * charStagger}s` }}
          >
            {char === " " ? " " : char}
          </span>
        ))}
      </span>
    </a>
  );
}

export interface ImmersiveNavLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface ImmersiveFullscreenNavProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: RefObject<HTMLButtonElement | null>;
  links: ImmersiveNavLink[];
  secondaryLinks?: ImmersiveNavLink[];
  secondaryTitle?: string;
  brandTitle?: string;
  brandLogoSrc?: string;
  brandHref?: string;
  eyebrow?: string;
  ctaLabel?: string;
  ctaHref?: string;
  locationText?: string;
  contactText?: string;
  closeLabel?: string;
  ariaLabel?: string;
  clipOrigin?: keyof typeof CLIPS;
  overlayBg?: string;
  openDuration?: number;
  closeDuration?: number;
  ease?: string;
}

export function ImmersiveFullscreenNav({
  isOpen,
  onClose,
  triggerRef,
  links,
  secondaryLinks,
  secondaryTitle,
  brandTitle = "Hair Co.",
  brandLogoSrc,
  brandHref = "/",
  eyebrow,
  ctaLabel,
  ctaHref = "/maria/",
  locationText,
  contactText,
  closeLabel = "Cerrar menú",
  ariaLabel = "Menú principal",
  clipOrigin = "left",
  overlayBg = "#2A0830",
  openDuration = 0.85,
  closeDuration = 0.75,
  ease = "power4.inOut",
}: ImmersiveFullscreenNavProps) {
  const [rendered, setRendered] = useState(isOpen);
  const overlayRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const eyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const linksRef = useRef<(HTMLDivElement | null)[]>([]);
  const secondaryRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);

  const isReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;

  const { closedInitial, open: openClipPath, closedFinal } = CLIPS[clipOrigin] ?? CLIPS.left;

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      lockBodyScroll();
    }
    return () => {
      if (isOpen) unlockBodyScroll();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!rendered || !overlayRef.current) return;

    const reduced = isReducedMotion();
    timelineRef.current?.kill();

    const validLinks = linksRef.current.filter((el): el is HTMLDivElement => Boolean(el));

    if (isOpen) {
      gsap.set(overlayRef.current, { clipPath: closedInitial, autoAlpha: 1 });
      gsap.set(contentRef.current, { scale: 1, opacity: 1 });

      if (reduced) {
        gsap.set(overlayRef.current, { clipPath: openClipPath, autoAlpha: 0 });
        const targets = [eyebrowRef.current, ...validLinks, secondaryRef.current, footerRef.current].filter(Boolean);
        if (targets.length) gsap.set(targets, { y: 0, opacity: 1 });
        timelineRef.current = gsap.to(overlayRef.current, {
          autoAlpha: 1,
          duration: REDUCED_MOTION_FADE_DURATION,
          ease: "power2.out",
        });
        return;
      }

      if (eyebrowRef.current) gsap.set(eyebrowRef.current, { y: -10, opacity: 0 });
      if (validLinks.length) gsap.set(validLinks, { y: DEFAULT_LINK_Y_OFFSET, opacity: 0 });
      if (secondaryRef.current) gsap.set(secondaryRef.current, { y: 14, opacity: 0 });
      if (footerRef.current) gsap.set(footerRef.current, { y: 12, opacity: 0 });

      const tl = gsap.timeline();
      timelineRef.current = tl;

      tl.to(overlayRef.current, {
        clipPath: openClipPath,
        duration: openDuration,
        ease,
      });

      if (eyebrowRef.current) {
        tl.to(
          eyebrowRef.current,
          { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
          `-=${Math.max(openDuration * 0.45, 0.2)}`
        );
      }

      if (validLinks.length) {
        tl.to(
          validLinks,
          {
            y: 0,
            opacity: 1,
            duration: DEFAULT_LINK_DURATION,
            stagger: DEFAULT_LINK_STAGGER,
            ease: "power3.out",
          },
          eyebrowRef.current ? "<+0.05" : `-=${Math.max(openDuration * 0.4, 0.2)}`
        );
      }

      if (secondaryRef.current) {
        tl.to(
          secondaryRef.current,
          { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
          "<+0.12"
        );
      }

      if (footerRef.current) {
        tl.to(
          footerRef.current,
          { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
          "<+0.12"
        );
      }
    } else {
      if (reduced) {
        timelineRef.current = gsap.to(overlayRef.current, {
          autoAlpha: 0,
          duration: REDUCED_MOTION_FADE_DURATION,
          ease: "power2.out",
          onComplete: () => {
            setRendered(false);
          },
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setRendered(false);
        },
      });
      timelineRef.current = tl;

      tl.to(contentRef.current, {
        scale: 0.96,
        opacity: 0.4,
        duration: Math.min(closeDuration * 0.55, 0.45),
        ease: "power2.in",
      }).to(
        overlayRef.current,
        {
          clipPath: closedFinal,
          duration: closeDuration,
          ease,
        },
        "<"
      );
    }
  }, [isOpen, rendered, closedInitial, openClipPath, closedFinal, openDuration, closeDuration, ease]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useFocusTrap({
    active: isOpen && rendered,
    containerRef: overlayRef,
    initialFocusRef: closeBtnRef,
    restoreFocusRef: triggerRef,
    onEscape: handleClose,
  });

  if (!rendered) return null;

  const reduced = isReducedMotion();

  return (
    <nav
      ref={overlayRef}
      style={{ clipPath: closedInitial, backgroundColor: overlayBg }}
      className={`fixed inset-0 z-[80] flex h-[100dvh] flex-col overflow-y-auto text-white ${
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-label={ariaLabel}
      aria-hidden={!isOpen}
    >
      {/* Barra superior fija dentro del menú */}
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between shrink-0 border-b border-white/10">
        <a
          href={brandHref}
          onClick={handleClose}
          tabIndex={isOpen ? 0 : -1}
          aria-label={brandTitle}
          className="inline-flex items-center shrink-0 hover:opacity-90 transition-opacity"
        >
          {brandLogoSrc ? (
            <img
              src={brandLogoSrc}
              alt={brandTitle}
              className="h-9 sm:h-11 w-auto object-contain"
            />
          ) : (
            <span className="text-sm sm:text-base font-semibold uppercase tracking-[0.18em] text-white">
              {brandTitle}
            </span>
          )}
        </a>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={handleClose}
          tabIndex={isOpen ? 0 : -1}
          aria-label={closeLabel}
          className="btn-press flex size-11 -mr-2 cursor-pointer flex-col items-center justify-center rounded-full text-white hover:text-[#F09BC2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F09BC2] transition-colors"
        >
          <span className="block h-0.5 w-6 bg-current translate-y-[1px] rotate-45" />
          <span className="block h-0.5 w-6 bg-current -translate-y-[1px] -rotate-45" />
        </button>
      </div>

      {/* Contenido principal mobile-first, organizado en tienda + ayuda */}
      <div
        ref={contentRef}
        className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-6 pb-2 sm:py-8 flex flex-col justify-between gap-6"
      >
        <div className="my-auto py-1 space-y-7 sm:space-y-9">
          <div>
            {eyebrow && (
              <p
                ref={eyebrowRef}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#F09BC2] mb-3 sm:mb-4"
              >
                {eyebrow}
              </p>
            )}

            <ul className="flex flex-col gap-2.5 sm:gap-3.5">
              {links.map((link, index) => (
                <li key={`${link.href}-${index}`}>
                  <div
                    ref={(el) => {
                      linksRef.current[index] = el;
                    }}
                    className="text-[26px] sm:text-3xl md:text-4xl font-medium tracking-tight leading-[1.2] min-h-[44px] flex items-center"
                  >
                    <NavLinkHover
                      label={link.label}
                      href={link.href}
                      active={link.active}
                      charStagger={DEFAULT_LINK_CHAR_STAGGER}
                      reduced={reduced}
                      tabIndex={isOpen ? 0 : -1}
                      onClick={handleClose}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {secondaryLinks && secondaryLinks.length > 0 && (
            <div ref={secondaryRef} className="border-t border-white/10 pt-5 sm:pt-6">
              {secondaryTitle && (
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-white/50 mb-3">
                  {secondaryTitle}
                </p>
              )}
              <ul className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-4 gap-y-2.5 sm:gap-x-7">
                {secondaryLinks.map((link, index) => (
                  <li key={`${link.href}-sec-${index}`}>
                    <a
                      href={link.href}
                      onClick={handleClose}
                      tabIndex={isOpen ? 0 : -1}
                      className={`inline-flex items-center min-h-[44px] text-[15px] sm:text-base leading-snug transition-colors ${
                        link.active
                          ? "text-[#F09BC2] font-medium"
                          : "text-white/80 hover:text-[#F09BC2]"
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Pie limpio con ShimmerButton principal de asesoramiento personal */}
        {(ctaLabel || locationText || contactText) && (
          <div
            ref={footerRef}
            className="border-t border-white/15 pt-5 pb-6 safe-pb flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            {ctaLabel && (
              <ShimmerButton
                href={ctaHref}
                text={ctaLabel}
                onClick={handleClose}
                icon={<ArrowRight className="h-4 w-4" />}
                className="w-full sm:w-auto"
              />
            )}

            {(locationText || contactText) && (
              <div className="text-[11px] sm:text-xs text-white/75 text-center sm:text-right">
                {locationText && <p className="font-semibold text-white">{locationText}</p>}
                {contactText && <p className="mt-0.5">{contactText}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default ImmersiveFullscreenNav;

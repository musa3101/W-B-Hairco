// Built using Hyperiux Vault: https://vault.hyperiux.com
// Adapted for Hair Co. as secondary "Back" button (pill + expanding circle fill)

"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { ArrowLeft } from "lucide-react";

const COMPACT_LAYOUT_BREAKPOINT = 1280;
const ANIMATION_DURATION_MS = 450;

const CSS = `
.afb-btn {
  --afb-icon: 32px;
  --afb-left: 6px;
  --afb-inset-y: calc((100% - var(--afb-icon)) / 2);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  max-width: 100%;
  padding: 0 18px 0 46px;
  border-radius: 9999px;
  border: 1px solid var(--afb-border);
  background: var(--afb-bg);
  color: var(--afb-text);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
  text-decoration: none;
}
.afb-btn:focus-visible {
  outline: 2px solid var(--afb-fill-bg);
  outline-offset: 2px;
}
@media (min-width: 640px) {
  .afb-btn {
    --afb-icon: 34px;
    --afb-left: 5px;
    height: 44px;
    padding: 0 20px 0 48px;
    font-size: 14px;
  }
}
.afb-fill {
  pointer-events: none;
  position: absolute;
  z-index: 1;
  border-radius: 9999px;
  background: var(--afb-fill-bg);
  inset: var(--afb-inset-y) calc(100% - var(--afb-left) - var(--afb-icon)) var(--afb-inset-y) var(--afb-left);
  transition: inset 450ms cubic-bezier(0.785, 0.135, 0.15, 0.86);
}
.afb-btn[data-pressed="true"] .afb-fill {
  inset: 0;
}
.afb-clip-text {
  pointer-events: none;
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 18px 0 46px;
  color: var(--afb-fill-text);
  clip-path: inset(var(--afb-inset-y) calc(100% - var(--afb-left) - var(--afb-icon)) var(--afb-inset-y) var(--afb-left));
  transition: clip-path 450ms cubic-bezier(0.785, 0.135, 0.15, 0.86);
}
@media (min-width: 640px) {
  .afb-clip-text {
    padding: 0 20px 0 48px;
  }
}
.afb-btn[data-pressed="true"] .afb-clip-text {
  clip-path: inset(0 0 0 0);
}
.afb-icon-box {
  pointer-events: none;
  position: absolute;
  left: var(--afb-left);
  top: 50%;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--afb-icon);
  height: var(--afb-icon);
  transform: translateY(-50%);
  overflow: hidden;
  border-radius: 9999px;
  background: var(--afb-fill-bg);
  color: var(--afb-arrow);
  transition: color 450ms cubic-bezier(0.785, 0.135, 0.15, 0.86);
}
.afb-btn[data-pressed="true"] .afb-icon-box {
  color: var(--afb-arrow-hover);
}
.afb-arrow-in {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(170%, -50%) scale(0);
  transition: transform 450ms cubic-bezier(0.785, 0.135, 0.15, 0.86);
}
.afb-arrow-out {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%) scale(1);
  transition: transform 450ms cubic-bezier(0.785, 0.135, 0.15, 0.86);
}
.afb-btn[data-pressed="true"] .afb-arrow-in {
  transform: translate(-50%, -50%) scale(1);
}
.afb-btn[data-pressed="true"] .afb-arrow-out {
  transform: translate(-170%, -50%) scale(0);
}
@media (hover: hover) and (pointer: fine) {
  .afb-btn:hover .afb-fill {
    inset: 0;
  }
  .afb-btn:hover .afb-clip-text {
    clip-path: inset(0 0 0 0);
  }
  .afb-btn:hover .afb-icon-box {
    color: var(--afb-arrow-hover);
  }
  .afb-btn:hover .afb-arrow-in {
    transform: translate(-50%, -50%) scale(1);
  }
  .afb-btn:hover .afb-arrow-out {
    transform: translate(-170%, -50%) scale(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .afb-fill, .afb-clip-text, .afb-icon-box, .afb-arrow-in, .afb-arrow-out {
    transition: none;
  }
}
`;

export interface ArrowFillButtonProps {
  btnText?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
  bgColor?: string;
  textColor?: string;
  fillBgColor?: string;
  fillTextColor?: string;
  borderColor?: string;
  arrowColor?: string;
  hoverArrowColor?: string;
}

export function ArrowFillButton({
  btnText = "Volver",
  href,
  onClick,
  className = "",
  bgColor = "#FFFDFB",
  textColor = "#5E1168",
  fillBgColor = "#5E1168",
  fillTextColor = "#FFFFFF",
  borderColor = "#DECBD7",
  arrowColor = "#FFFFFF",
  hoverArrowColor = "#F09BC2",
}: ArrowFillButtonProps) {
  const [isCompactLayout, setIsCompactLayout] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const releaseTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${COMPACT_LAYOUT_BREAKPOINT - 1}px)`
    );

    const syncCompactLayout = (event: MediaQueryList | MediaQueryListEvent) => {
      const matches = event.matches;
      setIsCompactLayout(matches);
      if (!matches) setIsPressed(false);
    };

    syncCompactLayout(mediaQuery);
    mediaQuery.addEventListener("change", syncCompactLayout);
    return () => mediaQuery.removeEventListener("change", syncCompactLayout);
  }, []);

  useEffect(() => {
    return () => {
      if (releaseTimeoutRef.current) {
        window.clearTimeout(releaseTimeoutRef.current);
      }
    };
  }, []);

  const clearPressedState = () => {
    if (releaseTimeoutRef.current) {
      window.clearTimeout(releaseTimeoutRef.current);
    }
    releaseTimeoutRef.current = window.setTimeout(() => {
      setIsPressed(false);
      releaseTimeoutRef.current = null;
    }, ANIMATION_DURATION_MS);
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!isCompactLayout || event.pointerType === "mouse") return;
    if (releaseTimeoutRef.current) {
      window.clearTimeout(releaseTimeoutRef.current);
      releaseTimeoutRef.current = null;
    }
    setIsPressed(true);
  };

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!isCompactLayout || event.pointerType === "mouse") return;
    clearPressedState();
  };

  const handlePointerCancel = (event: PointerEvent<HTMLElement>) => {
    if (!isCompactLayout || event.pointerType === "mouse") return;
    clearPressedState();
  };

  const sharedStyle = {
    "--afb-bg": bgColor,
    "--afb-text": textColor,
    "--afb-border": borderColor,
    "--afb-fill-bg": fillBgColor,
    "--afb-fill-text": fillTextColor,
    "--afb-arrow": arrowColor,
    "--afb-arrow-hover": hoverArrowColor,
  } as CSSProperties & Record<string, string>;

  const inner = (
    <>
      <style>{CSS}</style>
      <span className="relative z-10 pb-px">{btnText}</span>

      <div aria-hidden="true" className="afb-fill" />

      <div aria-hidden="true" className="afb-clip-text">
        <span className="relative z-10 pb-px whitespace-nowrap">{btnText}</span>
      </div>

      <span aria-hidden="true" className="afb-icon-box">
        <ArrowLeft className="afb-arrow-in size-3.5 sm:size-4" strokeWidth={1.9} />
        <ArrowLeft className="afb-arrow-out size-3.5 sm:size-4" strokeWidth={1.9} />
      </span>
    </>
  );

  if (href) {
    const handleAnchorClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (onClick) {
        onClick();
        return;
      }
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      try {
        const destUrl = new URL(href, window.location.href);
        if (destUrl.origin !== window.location.origin) return;
        const normPath = (p: string) => p.replace(/\/+$/, "") || "/";
        const destPath = normPath(destUrl.pathname);
        window.sessionStorage.setItem("hairco_restore_target", `hairco_scroll_v1:${destPath}`);

        if (window.history.length > 1 && document.referrer) {
          const refUrl = new URL(document.referrer);
          if (refUrl.origin === window.location.origin && normPath(refUrl.pathname) === destPath) {
            event.preventDefault();
            window.history.back();
          }
        }
      } catch {
        // Fallback to normal navigation
      }
    };

    return (
      <a
        href={href}
        onClick={handleAnchorClick}
        data-pressed={isPressed ? "true" : "false"}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className={`afb-btn ${className}`.trim()}
        style={sharedStyle}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      data-pressed={isPressed ? "true" : "false"}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={`afb-btn ${className}`.trim()}
      style={sharedStyle}
    >
      {inner}
    </button>
  );
}

export default ArrowFillButton;

"use client";

import type { ReactNode } from "react";

export interface ShimmerButtonProps {
  text?: string;
  href?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  duration?: number;
  icon?: ReactNode;
  onClick?: () => void;
}

/**
 * 21st.dev ShimmerButton adapted to Hair Co.:
 * Pure CSS GPU shimmer (zero JS animation overhead) with rounded-full pill
 * silhouette, crisp ivory surface, and Hair Co.'s plum & rose shimmer.
 */
export function ShimmerButton({
  text = "Explorar catálogo",
  href,
  type = "button",
  disabled = false,
  className = "",
  duration = 1.6,
  icon,
  onClick,
}: ShimmerButtonProps) {
  const baseClasses = [
    "group relative inline-flex items-center justify-center gap-2 max-w-full",
    "bg-[#FFFDFB] border border-[#DECBD7] hover:border-[#C2185B]/50",
    "px-5 py-2.5 min-h-[44px] sm:px-7 sm:py-3 sm:min-h-[48px] rounded-full",
    "shadow-xs hover:shadow-sm",
    "font-medium text-sm sm:text-base tracking-tight",
    "cursor-pointer select-none transition-[transform,border-color,box-shadow,opacity] duration-200",
    "[@media(hover:hover)]:hover:scale-[1.02] active:scale-[0.98]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E1168]",
    "disabled:opacity-60 disabled:pointer-events-none",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span
        className="hc-shimmer-text relative block"
        style={{ animationDuration: `${duration}s` }}
      >
        {text}
      </span>
      {icon && (
        <span className="shrink-0 text-[#5E1168] group-hover:text-[#E91E63] transition-transform duration-200 group-hover:translate-x-0.5">
          {icon}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <a href={href} onClick={onClick} className={baseClasses}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={baseClasses}
    >
      {content}
    </button>
  );
}

export default ShimmerButton;

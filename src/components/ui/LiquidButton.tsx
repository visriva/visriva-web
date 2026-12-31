"use client";

import Link from "next/link";
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ArrowUpRightIcon } from "@/components/ArrowUpRightIcon";
import { LiquidButtonLabel } from "@/components/ui/LiquidButtonLabel";
import { cn } from "@/lib/utils";

type CommonProps = {
  className?: string;
  children: ReactNode;
  /** `gradient` = site `.liquid-button` gold gradient; `solid` = flat gold pill; `dark` = #041A13 + gold hover fill */
  variant?: "gradient" | "solid" | "dark";
  /** Lucide arrow (no Unicode ↗) */
  showArrow?: boolean;
};

type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type LinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
    external?: boolean;
  };

export type LiquidButtonProps = ButtonProps | LinkProps;

const variantClass: Record<NonNullable<CommonProps["variant"]>, string> = {
  gradient:
    "liquid-button group relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]",
  solid:
    "group relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full bg-[#D4AF37] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#041A13] transition-colors hover:bg-[#e8c96a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]",
  dark:
    "group relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full border border-[#D4AF37]/40 bg-[#041A13] px-8 py-3 font-medium tracking-wide text-white shadow-lg transition-all duration-300 hover:border-[#D4AF37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]",
};

function DarkFill() {
  return (
    <span
      aria-hidden
      className="absolute inset-0 z-0 -translate-y-full bg-[#D4AF37] transition-transform duration-300 ease-in-out group-hover:translate-y-0"
    />
  );
}

export const LiquidButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, LiquidButtonProps>(
  function LiquidButton(props, ref) {
    const { className, children, variant = "gradient", showArrow = false, ...rest } = props;
    const base = variantClass[variant];

    const content = (
      <>
        {variant === "dark" ? <DarkFill /> : null}
        <span className={cn("inline-flex items-center gap-1.5", variant === "dark" && "relative z-10")}>
          <LiquidButtonLabel>{children}</LiquidButtonLabel>
          {showArrow ? <ArrowUpRightIcon className="h-3.5 w-3.5" /> : null}
        </span>
      </>
    );

    if ("href" in props && props.href) {
      const { href, external, className: _c, children: _ch, variant: _v, ...linkDomProps } = props;
      if (external || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return (
          <a
            ref={ref as React.Ref<HTMLAnchorElement>}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(base, className)}
            {...linkDomProps}
          >
            {content}
          </a>
        );
      }

      return (
        <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={cn(base, className)} {...linkDomProps}>
          {content}
        </Link>
      );
    }

    const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={buttonProps.type ?? "button"}
        className={cn(base, className)}
        {...buttonProps}
      >
        {content}
      </button>
    );
  },
);

LiquidButton.displayName = "LiquidButton";
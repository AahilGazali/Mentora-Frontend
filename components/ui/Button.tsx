"use client";

import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import clsx from "clsx";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "danger" | "ghost";
  size?: "md" | "lg";
  isLoading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", size = "md", isLoading, disabled, className, ...props },
  ref
) {
  const isDisabled = Boolean(disabled || isLoading);

  const base =
    "focus-ring inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 active:scale-95 select-none";

  const sizes =
    size === "lg"
      ? "h-12 px-5 text-base"
      : "h-10 px-4 text-sm sm:text-base";

  const variants: Record<NonNullable<Props["variant"]>, string> = {
    primary:
      "bg-[var(--accent-primary)] text-slate-950 shadow-[0_8px_24px_rgba(120,166,255,0.28)] hover:brightness-105 disabled:opacity-60 disabled:hover:brightness-100",
    outline:
      "border border-[var(--border-active)]/70 text-[var(--accent-secondary)] bg-transparent hover:border-[var(--border-active)] disabled:opacity-60 disabled:hover:border-[var(--border-active)]/70",
    danger:
      "bg-[var(--danger)]/85 text-white hover:bg-[var(--danger)] disabled:opacity-60",
    ghost:
      "bg-transparent text-slate-200 hover:bg-white/5 disabled:opacity-60"
  };

  return (
    <button
      ref={ref}
      className={clsx(base, sizes, variants[variant], className)}
      disabled={isDisabled}
      {...props}
    >
      {isLoading ? (
        <span className="inline-flex items-center">
          <span className="mr-2 inline-flex h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          Loading...
        </span>
      ) : (
        props.children
      )}
    </button>
  );
});


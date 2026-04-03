"use client";

import type { InputHTMLAttributes } from "react";
import { forwardRef } from "react";
import clsx from "clsx";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={clsx(
          "focus-ring w-full rounded-xl bg-[var(--bg-tertiary)] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none ring-1 ring-inset ring-[var(--border)] transition hover:ring-[var(--border-active)] disabled:opacity-60 caret-slate-100",
          className
        )}
        {...props}
      />
    );
  }
);


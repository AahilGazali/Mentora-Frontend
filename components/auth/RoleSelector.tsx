"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UserRound, GraduationCap, Check } from "lucide-react";

type Role = "mentor" | "student";

type Props = {
  value: Role;
  onChange: (role: Role) => void;
};

const cardBase =
  "glass group relative flex cursor-pointer flex-col items-start gap-4 rounded-2xl p-5 transition duration-200 focus-ring ring-1";

export function RoleSelector({ value, onChange }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        aria-hidden
        suppressHydrationWarning
      >
        <div className={`${cardBase} min-h-[148px] bg-slate-900/40`} />
        <div className={`${cardBase} min-h-[148px] bg-slate-900/40`} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" suppressHydrationWarning>
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.99 }}
        className={cardBase}
        suppressHydrationWarning
        onClick={() => onChange("mentor")}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" ? onChange("mentor") : null)}
        style={{ borderColor: value === "mentor" ? "rgba(129,140,248,0.75)" : undefined }}
      >
        <div
          className={`absolute inset-0 rounded-2xl opacity-0 transition ${
            value === "mentor" ? "bg-[rgba(129,140,248,0.12)] opacity-100" : "bg-transparent"
          }`}
          aria-hidden="true"
        />

        <div className="relative w-full">
          <div
            className={`flex items-center justify-between ${
              value === "mentor" ? "text-[var(--accent-mentor)]" : "text-slate-300"
            }`}
          >
            <div className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(129,140,248,0.15)]">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-100">I&apos;m a Mentor</div>
                <div className="text-sm text-slate-400">Create sessions, guide students</div>
              </div>
            </div>
            {value === "mentor" ? (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(129,140,248,0.18)] ring-1 ring-[rgba(129,140,248,0.35)]">
                <Check className="h-4 w-4 text-[var(--accent-mentor)]" />
              </div>
            ) : null}
          </div>
        </div>

        <div
          className={`mt-4 h-px w-full ${
            value === "mentor" ? "bg-[rgba(129,140,248,0.75)]" : "bg-[rgba(30,41,59,1)]"
          }`}
        />

        <div
          className={`pointer-events-none absolute -inset-[2px] rounded-2xl ${
            value === "mentor"
              ? "shadow-[0_0_0_1px_rgba(129,140,248,0.45),0_0_40px_rgba(99,102,241,0.15)]"
              : ""
          }`}
          aria-hidden="true"
        />
      </motion.div>

      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.99 }}
        className={cardBase}
        suppressHydrationWarning
        onClick={() => onChange("student")}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" ? onChange("student") : null)}
        style={{ borderColor: value === "student" ? "rgba(52,211,153,0.75)" : undefined }}
      >
        <div
          className={`absolute inset-0 rounded-2xl opacity-0 transition ${
            value === "student" ? "bg-[rgba(52,211,153,0.12)] opacity-100" : "bg-transparent"
          }`}
          aria-hidden="true"
        />

        <div className="relative w-full">
          <div
            className={`flex items-center justify-between ${
              value === "student" ? "text-[var(--accent-student)]" : "text-slate-300"
            }`}
          >
            <div className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(52,211,153,0.15)]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-100">I&apos;m a Student</div>
                <div className="text-sm text-slate-400">Join sessions, learn by doing</div>
              </div>
            </div>
            {value === "student" ? (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(52,211,153,0.18)] ring-1 ring-[rgba(52,211,153,0.35)]">
                <Check className="h-4 w-4 text-[var(--accent-student)]" />
              </div>
            ) : null}
          </div>
        </div>

        <div
          className={`mt-4 h-px w-full ${
            value === "student" ? "bg-[rgba(52,211,153,0.75)]" : "bg-[rgba(30,41,59,1)]"
          }`}
        />

        <div
          className={`pointer-events-none absolute -inset-[2px] rounded-2xl ${
            value === "student"
              ? "shadow-[0_0_0_1px_rgba(52,211,153,0.45),0_0_40px_rgba(16,185,129,0.12)]"
              : ""
          }`}
          aria-hidden="true"
        />
      </motion.div>
    </div>
  );
}


"use client";

type Props = {
  children: React.ReactNode;
  variant?: "mentor" | "student" | "neutral" | "danger";
};

export function Badge({ children, variant = "neutral" }: Props) {
  const cls =
    variant === "mentor"
      ? "bg-[rgba(156,183,255,0.15)] text-[var(--accent-mentor)] ring-1 ring-[rgba(156,183,255,0.35)]"
      : variant === "student"
        ? "bg-[rgba(120,225,191,0.16)] text-[var(--accent-student)] ring-1 ring-[rgba(120,225,191,0.35)]"
        : variant === "danger"
          ? "bg-[rgba(255,107,139,0.18)] text-[var(--danger)] ring-1 ring-[rgba(255,107,139,0.35)]"
          : "bg-[rgba(120,166,255,0.12)] text-[var(--accent-primary)] ring-1 ring-[rgba(120,166,255,0.25)]";

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>
      {children}
    </span>
  );
}


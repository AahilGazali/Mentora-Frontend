"use client";

export function Loader({ label }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-3">
      <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      {label ? <span className="text-sm text-slate-200">{label}</span> : null}
    </div>
  );
}


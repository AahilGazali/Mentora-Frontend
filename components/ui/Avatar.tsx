"use client";

type Props = {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md";
};

const getInitials = (name?: string | null) => {
  const n = (name ?? "").trim();
  if (!n) return "?";
  const parts = n.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const second = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (first + second).toUpperCase();
};

export function Avatar({ src, name, size = "md" }: Props) {
  const dim = size === "sm" ? 32 : 40;
  const ring =
    "ring-1 ring-[var(--border)] bg-[rgba(15,23,42,0.5)]";

  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden rounded-full ${ring}`}
      style={{ width: dim, height: dim }}
      aria-label={name ?? "User avatar"}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name ?? "avatar"} className="h-full w-full object-cover" />
      ) : (
        <span className="font-bold text-slate-200">{getInitials(name)}</span>
      )}
    </div>
  );
}


"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { api } from "../../lib/api";
import { getApiErrorMessage } from "../../lib/apiErrorMessage";
import type { SnapshotListItem, User } from "../../types";
import { Badge } from "../ui/Badge";
import { Camera, ChevronRight } from "lucide-react";

type Props = {
  user: User;
  role: "mentor" | "student";
};

type ApiResponse = { snapshots: SnapshotListItem[] };

type SessionGroup = {
  session_id: string;
  session_title: string;
  join_code: string;
  partner_display_name: string;
  partner_role: "mentor" | "student";
  has_partner: boolean;
  snapshots: SnapshotListItem[];
};

function labelForSaver(item: SnapshotListItem, viewer: User): string {
  if (item.saved_by === viewer.id) return "You saved";
  const roleLabel = item.partner_role === "mentor" ? "Mentor" : "Student";
  if (item.has_partner) {
    return `Saved by ${roleLabel} · ${item.partner_display_name}`;
  }
  return "Saved by partner";
}

export function SavedSnapshotsPanel({ user, role }: Props) {
  const [snapshots, setSnapshots] = useState<SnapshotListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setError(null);
      try {
        const res = await api.get<ApiResponse>("/api/sessions/snapshots");
        if (!active) return;
        setSnapshots(res.data.snapshots ?? []);
      } catch (e) {
        if (active) setError(getApiErrorMessage(e));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const sessionGroups = useMemo((): SessionGroup[] => {
    const map = new Map<string, SnapshotListItem[]>();
    for (const s of snapshots) {
      const list = map.get(s.session_id) ?? [];
      list.push(s);
      map.set(s.session_id, list);
    }
    for (const [, list] of map) {
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    const groups: SessionGroup[] = [...map.entries()].map(([session_id, items]) => {
      const first = items[0];
      return {
        session_id,
        session_title: first.session_title,
        join_code: first.join_code,
        partner_display_name: first.partner_display_name,
        partner_role: first.partner_role,
        has_partner: first.has_partner,
        snapshots: items
      };
    });
    groups.sort((a, b) => {
      const ta = new Date(a.snapshots[0]?.created_at ?? 0).getTime();
      const tb = new Date(b.snapshots[0]?.created_at ?? 0).getTime();
      return tb - ta;
    });
    return groups;
  }, [snapshots]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Snapshots</h1>
        <p className="mt-1 text-sm text-slate-400">
          Each session has one shared history: <span className="font-medium text-slate-300">both you and your partner</span> can save
          snapshots. They stay under that session so you can tell rooms apart—even with the same title, the join code identifies the
          room.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-slate-400">Loading snapshots…</div>
      ) : error ? (
        <div className="text-sm text-amber-400">{error}</div>
      ) : sessionGroups.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <Camera className="mx-auto h-10 w-10 text-slate-500" />
          <p className="mt-3 text-sm text-slate-400">No snapshots yet. Save one from a live session to see it here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {sessionGroups.map((group) => (
            <section key={group.session_id} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-slate-100">{group.session_title}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-400">
                    {group.has_partner ? (
                      <span>
                        With {group.partner_role === "mentor" ? "Mentor" : "Student"}{" "}
                        <span className="font-medium text-slate-300">{group.partner_display_name}</span>
                      </span>
                    ) : (
                      <span className="text-slate-500">{group.partner_display_name}</span>
                    )}
                    {group.join_code ? (
                      <>
                        <span className="text-slate-600">·</span>
                        <span>
                          Join code <span className="font-mono text-slate-300">{group.join_code}</span>
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
                <Link
                  href={`/session/${group.session_id}`}
                  className={clsx(
                    "inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition",
                    role === "mentor"
                      ? "text-[var(--accent-mentor)] ring-[rgba(129,140,248,0.35)] hover:bg-[rgba(129,140,248,0.1)]"
                      : "text-[var(--accent-student)] ring-[rgba(143,211,176,0.35)] hover:bg-[rgba(143,211,176,0.08)]"
                  )}
                >
                  Open session
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <ul className="flex flex-col gap-2 pl-0 sm:pl-3">
                {group.snapshots.map((s) => {
                  const preview = s.code.replace(/\s+/g, " ").trim().slice(0, 160);
                  const when = new Date(s.created_at);
                  return (
                    <li key={s.id}>
                      <Link
                        href={`/session/${s.session_id}`}
                        className={clsx(
                          "glass block rounded-xl p-3 ring-1 ring-[var(--border)] transition hover:bg-white/[0.04]",
                          role === "mentor" ? "hover:ring-[rgba(129,140,248,0.35)]" : "hover:ring-[rgba(143,211,176,0.35)]"
                        )}
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <Badge variant="neutral">{s.language}</Badge>
                          <span>{when.toLocaleString()}</span>
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-400">{labelForSaver(s, user)}</span>
                        </div>
                        <pre className="mt-2 max-h-20 overflow-hidden text-left font-mono text-[11px] leading-relaxed text-slate-400">
                          {preview}
                          {s.code.length > preview.length ? "…" : ""}
                        </pre>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

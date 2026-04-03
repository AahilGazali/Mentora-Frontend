"use client";

import type { Session } from "../../../types";
import { participantDisplayName } from "../../../lib/participantDisplay";
import { Badge } from "../../ui/Badge";

const durationLabel = (s: Session) => {
  if (!s.ended_at) return "—";
  const startMs = s.started_at
    ? new Date(s.started_at).getTime()
    : new Date(s.created_at).getTime();
  const endMs = new Date(s.ended_at).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return "—";
  const hours = (endMs - startMs) / (1000 * 60 * 60);
  const rounded = Math.round(hours * 10) / 10;
  return `${rounded}h`;
};

export function SessionHistory({ sessions }: { sessions: Session[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-[rgba(15,23,42,0.6)] text-slate-300">
            <th className="px-4 py-3 font-semibold">Title</th>
            <th className="px-4 py-3 font-semibold">Student</th>
            <th className="px-4 py-3 font-semibold">Date</th>
            <th className="px-4 py-3 font-semibold">Duration</th>
            <th className="px-4 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {sessions.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-400">
                No ended sessions yet.
              </td>
            </tr>
          ) : null}
          {sessions.map((s) => (
            <tr key={s.id} className="border-t border-[rgba(30,41,59,0.9)] bg-[rgba(15,23,42,0.35)]">
              <td className="px-4 py-3 font-semibold text-slate-100">{s.title}</td>
              <td className="px-4 py-3 text-slate-300">
                {participantDisplayName(s.student) || "—"}
              </td>
              <td className="px-4 py-3 text-slate-300">
                {s.ended_at ? new Date(s.ended_at).toLocaleDateString() : new Date(s.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-slate-300">{durationLabel(s)}</td>
              <td className="px-4 py-3">
                <Badge variant="danger">Ended</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


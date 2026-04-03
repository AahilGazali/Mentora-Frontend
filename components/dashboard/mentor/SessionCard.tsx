"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { Session } from "../../../types";
import { participantDisplayName } from "../../../lib/participantDisplay";
import { Badge } from "../../ui/Badge";
import { Button } from "../../ui/Button";

type Props = {
  session: Session;
};

const statusVariant = (status: Session["status"]) => {
  if (status === "active") return { label: "Active", cls: "border border-[rgba(16,185,129,0.35)] text-[var(--success)]" };
  if (status === "waiting") return { label: "Waiting", cls: "border border-[rgba(34,211,238,0.35)] text-[var(--accent-secondary)]" };
  return { label: "Ended", cls: "border border-[rgba(244,63,94,0.35)] text-[var(--danger)]" };
};

export function SessionCard({ session }: Props) {
  const router = useRouter();
  const status = statusVariant(session.status);

  const studentLabel = session.student_id
    ? participantDisplayName(session.student) || "Student joined"
    : "Waiting for student";

  const copyJoinCode = async () => {
    try {
      await navigator.clipboard.writeText(session.join_code);
    } catch {
      // ignore
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="glass rounded-2xl border border-[var(--border)] p-4 transition-colors duration-200 hover:border-indigo-400/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-slate-100">{session.title}</div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-xl bg-[rgba(15,23,42,0.55)] px-3 py-1 ring-1 ring-[rgba(30,41,59,1)]">
                  <code className="font-mono text-xs text-slate-200">{session.join_code}</code>
                  <button
                    type="button"
                    className="text-xs font-semibold text-cyan-200 hover:text-white focus-ring"
                    onClick={copyJoinCode}
                  >
                    Copy
                  </button>
                </div>
                <Badge variant="neutral">{session.language}</Badge>
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${status.cls}`}>
                  {status.label}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-3 text-sm text-slate-400">{studentLabel}</div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <Button variant="primary" onClick={() => router.push(`/session/${session.id}`)} className="h-10">
            Enter Session
          </Button>
        </div>
      </div>
    </motion.div>
  );
}


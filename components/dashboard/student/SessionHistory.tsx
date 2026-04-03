"use client";

import { useRouter } from "next/navigation";
import type { Session } from "../../../types";
import { participantDisplayName } from "../../../lib/participantDisplay";
import { Button } from "../../ui/Button";
import { Badge } from "../../ui/Badge";
import { Avatar } from "../../ui/Avatar";
import { motion } from "framer-motion";

type Props = {
  sessions: Session[];
};

export function SessionHistory({ sessions }: Props) {
  const router = useRouter();

  const displayDate = (s: Session) =>
    new Date(s.ended_at ?? s.started_at ?? s.created_at ?? new Date().toISOString()).toLocaleDateString();

  return (
    <div className="grid grid-cols-1 gap-3">
      {sessions.length === 0 ? (
        <div className="text-sm text-slate-400">No recent sessions yet.</div>
      ) : null}

      {sessions.map((s) => {
        const mentorName = participantDisplayName(s.mentor) || "Mentor";
        return (
          <motion.div
            key={s.id}
            whileHover={{ scale: 1.01 }}
            className="glass rounded-2xl border border-[var(--border)] p-4 transition-colors duration-200 hover:border-emerald-400/30"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <Avatar name={mentorName} size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-100">{s.title}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">{s.language}</Badge>
                    <span className="text-xs text-slate-400">{displayDate(s)}</span>
                  </div>
                </div>
              </div>
              <Button variant="primary" onClick={() => router.push(`/session/${s.id}`)} className="h-10">
                Review Code
              </Button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}


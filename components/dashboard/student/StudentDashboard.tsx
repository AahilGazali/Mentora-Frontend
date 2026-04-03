"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../../../lib/api";
import type { Session, StudentDashboardTab, User } from "../../../types";
import { JoinSessionForm } from "./JoinSessionForm";
import { SessionHistory } from "./SessionHistory";
import { SavedSnapshotsPanel } from "../SavedSnapshotsPanel";
import { Badge } from "../../ui/Badge";
import { Avatar } from "../../ui/Avatar";
import { Clock, Globe, Sparkles } from "lucide-react";
import type { ComponentType } from "react";

const countUp = (from: number, to: number, ms: number, onUpdate: (v: number) => void) => {
  const start = Date.now();
  const tick = () => {
    const t = Date.now() - start;
    const progress = Math.min(1, t / ms);
    const eased = 1 - Math.pow(1 - progress, 3);
    onUpdate(from + (to - from) * eased);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const formatHours = (hours: number) => {
  if (!Number.isFinite(hours)) return "0h";
  const rounded = Math.round(hours * 10) / 10;
  return `${rounded}h`;
};

type ApiSessionsResponse = { sessions: Session[] };

const SESSIONS_POLL_MS = 6000;

export function StudentDashboard({ user, tab }: { user: User; tab: StudentDashboardTab }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSessions = useCallback(async (showSpinner: boolean) => {
    if (showSpinner) setIsLoading(true);
    try {
      const res = await api.get<ApiSessionsResponse>("/api/sessions");
      setSessions(res.data.sessions ?? []);
    } finally {
      if (showSpinner) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await refreshSessions(true);
    })();

    const interval = window.setInterval(() => {
      if (!cancelled) void refreshSessions(false);
    }, SESSIONS_POLL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible" && !cancelled) void refreshSessions(false);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refreshSessions]);

  const stats = useMemo(() => {
    const attended = sessions.length;
    let hours = 0;
    for (const s of sessions) {
      if (s.status !== "ended" || !s.ended_at) continue;
      const startMs = s.started_at
        ? new Date(s.started_at).getTime()
        : new Date(s.created_at).getTime();
      const endMs = new Date(s.ended_at).getTime();
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) continue;
      hours += (endMs - startMs) / (1000 * 60 * 60);
    }
    const langs = new Set(sessions.map((s) => s.language).filter(Boolean));
    return { attended, hours, languages: langs.size };
  }, [sessions]);

  const [display, setDisplay] = useState({ attended: 0, hours: 0, languages: 0 });
  const statsIntroDone = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (!statsIntroDone.current) {
      statsIntroDone.current = true;
      const ms = 800;
      countUp(0, stats.attended, ms, (v) => setDisplay((p) => ({ ...p, attended: Math.round(v) })));
      countUp(0, stats.hours, ms, (v) => setDisplay((p) => ({ ...p, hours: v })));
      countUp(0, stats.languages, ms, (v) => setDisplay((p) => ({ ...p, languages: Math.round(v) })));
      return;
    }
    setDisplay({
      attended: stats.attended,
      hours: stats.hours,
      languages: stats.languages
    });
  }, [isLoading, stats]);

  const recentSessions = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
    return sorted.slice(0, 6);
  }, [sessions]);

  const onJoin = async (joinCode: string) => {
    const res = await api.post("/api/sessions/join", { join_code: joinCode });
    const session: Session = res.data;
    window.location.href = `/session/${session.id}`;
  };

  if (tab === "snapshots") {
    return <SavedSnapshotsPanel user={user} role="student" />;
  }

  if (tab === "profile") {
    return (
      <div className="glass max-w-lg rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-100">Your profile</h2>
        <p className="mt-1 text-sm text-slate-400">Account details for your student workspace.</p>
        <div className="mt-6 flex items-start gap-4">
          <Avatar src={user.avatar_url} name={user.full_name ?? user.email} size="md" />
          <div className="min-w-0 flex-1 space-y-3 text-sm">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Name</div>
              <div className="mt-0.5 font-medium text-slate-100">{user.full_name ?? "—"}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</div>
              <div className="mt-0.5 break-all text-slate-200">{user.email}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role</div>
              <div className="mt-1">
                <Badge variant="student">Student</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === "sessions") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Sessions</h1>
          <p className="mt-1 text-sm text-slate-400">Join with a code from your mentor or open a past session.</p>
        </div>
        <JoinSessionForm onJoin={onJoin} compact />
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-100">All sessions</h2>
            <Badge variant="neutral">{sessions.length} total</Badge>
          </div>
          <div className="mt-4">
            <SessionHistory sessions={sessions} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <JoinSessionForm onJoin={onJoin} compact />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Sparkles} label="Sessions attended" value={display.attended.toString()} accent="student" />
        <StatCard icon={Clock} label="Total learning hours" value={formatHours(display.hours)} accent="neutral" />
        <StatCard icon={Globe} label="Languages practiced" value={display.languages.toString()} accent="neutral" />
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Recent Sessions</h2>
          <Badge variant="student">{recentSessions.length} recent</Badge>
        </div>

        <div className="mt-4">
          <SessionHistory sessions={recentSessions} />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  accent: "student" | "neutral";
}) {
  const border =
    accent === "student"
      ? "border border-[rgba(52,211,153,0.35)]"
      : "border border-[var(--border)]";

  return (
    <motion.div whileHover={{ scale: 1.02 }} className={`glass rounded-2xl p-5 ${border}`}>
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-400">{label}</div>
        <div className={accent === "student" ? "text-[var(--accent-student)]" : "text-slate-300"}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 text-3xl font-extrabold">{value}</div>
    </motion.div>
  );
}


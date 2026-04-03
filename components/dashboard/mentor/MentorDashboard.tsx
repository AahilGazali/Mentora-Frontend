"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../../../lib/api";
import type { MentorDashboardTab, Session, User } from "../../../types";
import { SavedSnapshotsPanel } from "../SavedSnapshotsPanel";
import { Badge } from "../../ui/Badge";
import { Avatar } from "../../ui/Avatar";
import { Button } from "../../ui/Button";
import { Code2, Clock, LayoutGrid, Users } from "lucide-react";
import { CreateSessionModal } from "./CreateSessionModal";
import { SessionCard } from "./SessionCard";
import { SessionHistory } from "./SessionHistory";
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

/** Keeps mentor dashboard in sync when a student joins while this page stays open (e.g. split screen). */
const SESSIONS_POLL_MS = 6000;

export function MentorDashboard({ user, tab }: { user: User; tab: MentorDashboardTab }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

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
      if (cancelled) return;
      void refreshSessions(false);
    }, SESSIONS_POLL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible" && !cancelled) {
        void refreshSessions(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refreshSessions]);

  const stats = useMemo(() => {
    const totalCreated = sessions.length;
    const activeNow = sessions.filter((s) => s.status === "active").length;
    const students = new Set(
      sessions
        .map((s) => s.student_id ?? s.student?.id ?? null)
        .filter((id): id is string => Boolean(id))
    );
    const totalStudents = students.size;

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

    return { totalCreated, activeNow, totalStudents, hours };
  }, [sessions]);

  const [displayTotals, setDisplayTotals] = useState({
    totalCreated: 0,
    activeNow: 0,
    totalStudents: 0,
    hours: 0
  });

  const statsIntroDone = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (!statsIntroDone.current) {
      statsIntroDone.current = true;
      const ms = 800;
      countUp(0, stats.totalCreated, ms, (v) => setDisplayTotals((p) => ({ ...p, totalCreated: Math.round(v) })));
      countUp(0, stats.activeNow, ms, (v) => setDisplayTotals((p) => ({ ...p, activeNow: Math.round(v) })));
      countUp(0, stats.totalStudents, ms, (v) => setDisplayTotals((p) => ({ ...p, totalStudents: Math.round(v) })));
      countUp(0, stats.hours, ms, (v) => setDisplayTotals((p) => ({ ...p, hours: v })));
      return;
    }
    setDisplayTotals({
      totalCreated: stats.totalCreated,
      activeNow: stats.activeNow,
      totalStudents: stats.totalStudents,
      hours: stats.hours
    });
  }, [isLoading, stats]);

  const activeSessions = sessions.filter((s) => s.status === "waiting" || s.status === "active");
  const endedSessions = sessions.filter((s) => s.status === "ended");

  if (tab === "snapshots") {
    return <SavedSnapshotsPanel user={user} role="mentor" />;
  }

  if (tab === "profile") {
    return (
      <div className="glass max-w-lg rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-100">Your profile</h2>
        <p className="mt-1 text-sm text-slate-400">Account details for your mentor workspace.</p>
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
                <Badge variant="mentor">Mentor</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const showStats = tab === "dashboard";

  return (
    <div className="flex flex-col gap-6">
      {tab === "sessions" ? (
        <div>
          <h1 className="text-xl font-bold text-slate-100">Sessions</h1>
          <p className="mt-1 text-sm text-slate-400">Create a room or jump back into an active or past session.</p>
        </div>
      ) : null}

      {showStats ? (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={LayoutGrid} label="Total sessions created" value={displayTotals.totalCreated.toString()} accent="mentor" />
        <StatCard icon={Clock} label="Active sessions right now" value={displayTotals.activeNow.toString()} accent="neutral" />
        <StatCard icon={Users} label="Total students mentored" value={displayTotals.totalStudents.toString()} accent="neutral" />
        <StatCard icon={Code2} label="Hours mentored" value={formatHours(displayTotals.hours)} accent="neutral" />
      </div>
      ) : null}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="glass flex items-center justify-between gap-4 rounded-2xl p-6">
          <div>
            <div className="text-lg font-bold">Create New Session</div>
            <div className="mt-1 text-sm text-slate-400">Launch a fresh mentorship room for code and growth.</div>
          </div>
          <Button
            variant="primary"
            onClick={() => setCreateOpen(true)}
            className="rounded-xl"
          >
            + Start a New Session
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Active Sessions</h2>
            <Badge variant="mentor">{activeSessions.length} rooms</Badge>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            {isLoading ? <div className="text-sm text-slate-400">Loading...</div> : null}
            {!isLoading && activeSessions.length === 0 ? (
              <div className="text-sm text-slate-400">No active rooms yet.</div>
            ) : null}
            {activeSessions.map((s) => (
              <SessionCard key={s.id} session={s} />
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Session History</h2>
            <Badge>{endedSessions.length} ended</Badge>
          </div>
          <div className="mt-4">
            <SessionHistory sessions={endedSessions} />
          </div>
        </div>
      </div>

      <CreateSessionModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(session) => {
          setSessions((prev) => [session, ...prev]);
        }}
        mentorId={user.id}
      />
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
  accent: "mentor" | "neutral";
}) {
  const border =
    accent === "mentor"
      ? "border border-[rgba(129,140,248,0.35)]"
      : "border border-[var(--border)]";

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`glass rounded-2xl p-5 ${border}`}
    >
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-400">{label}</div>
        <div className={accent === "mentor" ? "text-[var(--accent-mentor)]" : "text-slate-300"}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 text-3xl font-extrabold">{value}</div>
    </motion.div>
  );
}


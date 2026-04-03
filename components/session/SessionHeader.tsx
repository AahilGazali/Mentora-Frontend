"use client";

import { useEffect, useMemo, useState } from "react";
import type { Session } from "../../types";
import { Badge } from "../ui/Badge";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { Clock, LogOut, PhoneOff } from "lucide-react";

type Props = {
  session: Session;
  myRole: "mentor" | "student";
  onEndSession: () => void;
  onLeaveSession?: () => void;
};

const formatDuration = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  if (hh > 0) return `${hh}:${mm.toString().padStart(2, "0")}:${ss.toString().padStart(2, "0")}`;
  return `${mm}:${ss.toString().padStart(2, "0")}`;
};

export function SessionHeader({ session, myRole, onEndSession, onLeaveSession }: Props) {
  const startedAt = useMemo(() => {
    if (session.started_at) return new Date(session.started_at).getTime();
    if (session.created_at) return new Date(session.created_at).getTime();
    return Date.now();
  }, [session.created_at, session.started_at]);

  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const tick = () => {
      setSeconds((Date.now() - startedAt) / 1000);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [startedAt]);

  const isMentor = myRole === "mentor";

  return (
    <header className="glass flex h-[56px] items-center justify-between gap-4 rounded-xl px-4 ring-1 ring-[var(--border)]">
      <div className="flex min-w-0 items-center gap-4">
        <div className="text-[30px] font-extrabold leading-none text-indigo-400">Mentora</div>
        <div className="h-7 w-px bg-white/20" />
        <div className="min-w-0 flex items-center gap-3">
          <div className="truncate text-[28px] font-semibold text-slate-100">{session.title}</div>
          <Badge variant="neutral">{session.language}</Badge>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <Clock className="h-4 w-4 text-emerald-300" />
          <span className="font-semibold">{formatDuration(seconds)}</span>
        </div>

        <div className="flex items-center gap-2">
          <Avatar name="Mentor" size="sm" />
          <Avatar name="Student" size="sm" />
        </div>

        {isMentor ? (
          <Button variant="ghost" className="border border-white/20 bg-transparent hover:bg-white/5" onClick={onEndSession}>
            <PhoneOff className="h-4 w-4" />
            End session
          </Button>
        ) : onLeaveSession ? (
          <Button
            variant="ghost"
            className="border border-[rgba(143,211,176,0.35)] bg-transparent text-[var(--accent-student)] hover:bg-[rgba(143,211,176,0.08)]"
            onClick={onLeaveSession}
          >
            <LogOut className="h-4 w-4" />
            Leave session
          </Button>
        ) : null}
      </div>
    </header>
  );
}


"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { socket } from "../../lib/socket";
import { useSocket } from "../../hooks/useSocket";
import type { Session } from "../../types";
import { useAuthStore } from "../../store/authStore";
import { CodeEditor } from "./CodeEditor";
import { VideoPanel } from "./VideoPanel";
import { ChatPanel } from "./ChatPanel";
import { SessionHeader } from "./SessionHeader";
import { EndSessionModal } from "./EndSessionModal";
import { LeaveSessionModal } from "./LeaveSessionModal";

type Props = {
  sessionId: string;
};

type ApiSessionResponse = Session;

export function SessionRoom({ sessionId }: Props) {
  useSocket();
  const router = useRouter();
  const myRole = useAuthStore((s) => s.user?.role) ?? "student";

  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [endOpen, setEndOpen] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const isMentor = myRole === "mentor";

  const loadSession = useCallback(
    async (opts?: { silent?: boolean }) => {
      const silent = opts?.silent ?? false;
      if (!silent) setIsLoading(true);
      try {
        const res = await api.get<ApiSessionResponse>(`/api/sessions/${sessionId}`);
        setSession(res.data);
      } catch {
        if (!silent) setSession(null);
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [sessionId]
  );

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    const onSessionUpdated = (payload: { sessionId?: string }) => {
      if (payload?.sessionId !== sessionId) return;
      void loadSession({ silent: true });
    };
    socket.on("session:updated", onSessionUpdated);
    return () => {
      socket.off("session:updated", onSessionUpdated);
    };
  }, [sessionId, loadSession]);

  useEffect(() => {
    if (!sessionId) return;
    const join = () => socket.emit("session:join", { sessionId });

    // Join once now (if connected), and re-join automatically on reconnect.
    // This is important for refresh/network hiccups so code/chat/video keep working.
    if (socket.connected) join();
    socket.on("connect", join);

    return () => {
      socket.off("connect", join);
    };
  }, [sessionId]);

  useEffect(() => {
    const onSessionEnded = (payload: { sessionId?: string } | unknown) => {
      const p = payload as { sessionId?: string };
      if (p?.sessionId && p.sessionId !== sessionId) return;
      const redirectTo = isMentor ? "/mentor/dashboard" : "/student/dashboard";
      window.location.href = redirectTo;
    };

    socket.on("session:end", onSessionEnded);
    return () => {
      socket.off("session:end", onSessionEnded);
    };
  }, [isMentor, sessionId]);

  const endSession = async () => {
    if (!session) return;
    setIsEnding(true);
    try {
      await api.patch(`/api/sessions/${session.id}/end`);
      socket.emit("session:end", { sessionId });
      window.location.href = isMentor ? "/mentor/dashboard" : "/student/dashboard";
    } finally {
      setIsEnding(false);
    }
  };

  const leaveSession = async () => {
    setIsLeaving(true);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setIsLeaving(false);
      router.push("/student/dashboard");
    };

    socket.emit("session:leave", { sessionId }, () => {
      finish();
    });
    window.setTimeout(finish, 4000);
  };

  if (isLoading || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center text-slate-300">
        Loading session...
      </main>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="h-screen w-full bg-[var(--bg-primary)] p-4"
    >
      <div className="mx-auto grid h-full max-w-[1380px] grid-rows-[56px_1fr] gap-3 rounded-2xl border border-white/10 bg-[rgba(6,14,35,0.6)] p-2 shadow-[0_0_0_1px_rgba(99,102,241,0.06)]">
        <SessionHeader
          session={session}
          myRole={myRole}
          onEndSession={() => setEndOpen(true)}
          onLeaveSession={!isMentor ? () => setLeaveOpen(true) : undefined}
        />

        <div className="min-h-0 grid grid-cols-[1fr_340px] gap-3">
          <div className="min-h-0">
            <CodeEditor sessionId={sessionId} />
          </div>

          <div className="glass flex min-h-0 flex-col overflow-hidden rounded-2xl ring-1 ring-[var(--border)]">
            <div className="min-h-0">
              <VideoPanel sessionId={sessionId} isMentor={isMentor} />
            </div>
            <div className="min-h-0 flex-1">
              <ChatPanel sessionId={sessionId} />
            </div>
          </div>
        </div>
      </div>

      <EndSessionModal open={endOpen} onOpenChange={setEndOpen} onConfirm={endSession} isLoading={isEnding} />
      <LeaveSessionModal open={leaveOpen} onOpenChange={setLeaveOpen} onConfirm={leaveSession} isLoading={isLeaving} />
    </motion.main>
  );
}


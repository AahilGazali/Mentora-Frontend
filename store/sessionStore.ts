"use client";

import { create } from "zustand";
import type { Session, User } from "../types";

type SessionStatus = Session["status"];

type Participants = {
  mentor: User | null;
  student: User | null;
};

type SessionState = {
  activeSession: Session | null;
  participants: Participants;
  sessionStatus: SessionStatus;
  setSession: (session: Session) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  activeSession: null,
  participants: { mentor: null, student: null },
  sessionStatus: "waiting",
  setSession: (session) =>
    set({
      activeSession: session,
      sessionStatus: session.status
    }),
  clearSession: () =>
    set({
      activeSession: null,
      participants: { mentor: null, student: null },
      sessionStatus: "waiting"
    })
}));


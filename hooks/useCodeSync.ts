"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { socket } from "../lib/socket";
import { useAuthStore } from "../store/authStore";
import { CODE_SYNC_THROTTLE_MS } from "../lib/constants";

type CodeUpdatePayload = {
  code: string;
  language: string;
  senderId: string;
};

export function useCodeSync(sessionId: string) {
  const myId = useAuthStore((s) => s.user?.id) ?? "";

  const [code, setCodeState] = useState("");
  const [language, setLanguageState] = useState("javascript");

  const lastEmitAtRef = useRef<number>(0);

  const setCode = useCallback(
    (value: string) => {
      setCodeState(value);
      const now = Date.now();
      if (now - lastEmitAtRef.current < CODE_SYNC_THROTTLE_MS) return;
      lastEmitAtRef.current = now;

      socket.emit("code:change", {
        sessionId,
        code: value,
        language
      });
    },
    [language, sessionId]
  );

  const setLanguage = useCallback(
    (lang: string) => {
      setLanguageState(lang);
      const now = Date.now();
      if (now - lastEmitAtRef.current < CODE_SYNC_THROTTLE_MS) return;
      lastEmitAtRef.current = now;

      socket.emit("code:change", {
        sessionId,
        code,
        language: lang
      });
    },
    [code, sessionId]
  );

  useEffect(() => {
    const onCodeUpdate = (payload: CodeUpdatePayload) => {
      if (!payload || typeof payload.code !== "string" || typeof payload.senderId !== "string") return;
      if (payload.senderId === myId) return;
      setCodeState(payload.code);
      setLanguageState(payload.language);
    };

    socket.on("code:update", onCodeUpdate);
    return () => {
      socket.off("code:update", onCodeUpdate);
    };
  }, [myId]);

  return { code, language, setCode, setLanguage };
}


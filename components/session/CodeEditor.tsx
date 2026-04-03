"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "../../lib/apiErrorMessage";
import Editor from "@monaco-editor/react";
import { api } from "../../lib/api";
import { socket } from "../../lib/socket";
import { useAuthStore } from "../../store/authStore";
import { useCodeSync } from "../../hooks/useCodeSync";
import { CODE_SYNC_THROTTLE_MS } from "../../lib/constants";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

type Props = {
  sessionId: string;
};

const languageOptions = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "typescript", label: "TypeScript" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" }
] as const;

export function CodeEditor({ sessionId }: Props) {
  const myId = useAuthStore((s) => s.user?.id) ?? "";
  const myRole = useAuthStore((s) => s.user?.role) ?? "student";
  const otherRoleLabel = useMemo(() => (myRole === "mentor" ? "Student" : "Mentor"), [myRole]);
  const { code, language, setCode, setLanguage } = useCodeSync(sessionId);

  const editorRef = useRef<unknown | null>(null);

  const [isSyncing, setIsSyncing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const [remoteCursor, setRemoteCursor] = useState<{
    senderId: string;
    line: number;
    column: number;
  } | null>(null);
  const [remoteCursorTop, setRemoteCursorTop] = useState<number>(0);

  const cursorColor = useMemo(() => {
    // Deterministic color based on senderId.
    if (!remoteCursor) return "rgba(34,211,238,0.9)";
    const hash = remoteCursor.senderId.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const hues = [185, 225, 265, 300, 335, 25];
    const h = hues[hash % hues.length];
    return `hsla(${h}, 90%, 65%, 0.95)`;
  }, [remoteCursor]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const res = await api.get(`/api/sessions/${sessionId}/snapshot/latest`);
      if (!active) return;
      const snapshot = res.data;
      if (snapshot?.code && typeof snapshot.code === "string") {
        setCode(snapshot.code);
      }
      if (snapshot?.language && typeof snapshot.language === "string") {
        setLanguage(snapshot.language);
      }
    };
    load().catch(() => {
      // no snapshot yet
    });
    return () => {
      active = false;
    };
  }, [sessionId, setCode, setLanguage]);

  useEffect(() => {
    const onRemoteCursor = (payload: { sessionId?: string; cursor?: { line: number; column: number }; senderId?: string }) => {
      if (!payload || payload.sessionId && payload.sessionId !== sessionId) return;
      if (!payload.senderId || !payload.cursor) return;
      if (payload.senderId === myId) return;
      const line = payload.cursor.line;
      const column = payload.cursor.column;
      if (!Number.isFinite(line) || !Number.isFinite(column)) return;
      setRemoteCursor({
        senderId: payload.senderId,
        line,
        column
      });
    };

    socket.on("code:cursor", onRemoteCursor);
    return () => {
      socket.off("code:cursor", onRemoteCursor);
    };
  }, [myId, sessionId]);

  useEffect(() => {
    const top = (() => {
      const editor = editorRef.current as unknown as { getTopForLineNumber?: (n: number) => number };
      if (editor?.getTopForLineNumber && remoteCursor) return editor.getTopForLineNumber(remoteCursor.line) ?? 0;
      return 0;
    })();
    setRemoteCursorTop(top + 2);
  }, [remoteCursor]);

  const emitCursor = useRef<number>(0);
  type CursorPosition = { position: { lineNumber: number; column: number } };

  const saveSnapshot = async () => {
    setIsSaving(true);
    try {
      await api.post(`/api/sessions/${sessionId}/snapshot`, { code, language });
      const at = new Date();
      setLastSavedAt(at);
      toast.success("Snapshot saved. Find it under Snapshots on your dashboard.", { duration: 4000 });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const monacoLanguage = languageOptions.find((l) => l.value === language)?.value ?? "javascript";

  return (
    <div className="glass flex h-full flex-col rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={monacoLanguage}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isSaving}
            className="focus-ring rounded-xl bg-[var(--bg-tertiary)] px-3 py-2 text-sm ring-1 ring-inset ring-[var(--border)]"
          >
            {languageOptions.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
          <Button isLoading={isSaving} onClick={saveSnapshot} disabled={isSaving} variant="primary">
            Save Snapshot
          </Button>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <div className="inline-flex items-center gap-2 text-sm text-slate-300">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{
                background: isSyncing ? "rgba(245,158,11,0.95)" : "rgba(16,185,129,0.95)",
                boxShadow: isSyncing ? "0 0 16px rgba(245,158,11,0.25)" : "0 0 16px rgba(16,185,129,0.25)"
              }}
            />
            {isSyncing ? "Syncing..." : "synced"}
          </div>
          {lastSavedAt ? (
            <span className="max-w-[220px] text-[11px] leading-snug text-slate-500">
              Last snapshot: {lastSavedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          ) : (
            <span className="max-w-[220px] text-[11px] leading-snug text-slate-500">
              Live edits sync in real time. Save snapshot to store a copy for this session.
            </span>
          )}
        </div>
      </div>

      <div className="relative mt-3 flex-1 overflow-hidden rounded-2xl ring-1 ring-[var(--border)]">
        {remoteCursor ? (
          <>
            <div
              className="pointer-events-none absolute left-0 right-0"
              style={{
                top: remoteCursorTop,
                height: 2,
                background: cursorColor,
                boxShadow: `0 0 18px ${cursorColor}`
              }}
            />
            <div
              className="pointer-events-none absolute left-3"
              style={{
                top: Math.max(8, remoteCursorTop - 14),
                color: "white",
                background: "rgba(0,0,0,0.35)",
                border: `1px solid ${cursorColor}`,
                borderRadius: 12,
                padding: "2px 8px",
                fontSize: 11,
                fontWeight: 700
              }}
            >
              {otherRoleLabel}
            </div>
          </>
        ) : null}

        <Editor
          height="100%"
          defaultLanguage={monacoLanguage}
          language={monacoLanguage}
          theme="vs-dark"
          value={code}
          onMount={(editor) => {
            editorRef.current = editor;

            const ed = editor as unknown as {
              onDidChangeCursorPosition: (cb: (e: CursorPosition) => void) => { dispose: () => void } | void;
            };

            ed.onDidChangeCursorPosition?.((e: CursorPosition) => {
              const pos = e?.position;
              if (!pos) return;
              const now = Date.now();
              if (now - emitCursor.current < CODE_SYNC_THROTTLE_MS) return;
              emitCursor.current = now;

              socket.emit("code:cursor", {
                sessionId,
                cursor: { line: pos.lineNumber, column: pos.column }
              });
            });
          }}
          onChange={(value) => {
            setIsSyncing(true);
            setCode(value ?? "");
            window.setTimeout(() => setIsSyncing(false), 180);
          }}
          options={{
            minimap: { enabled: false },
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 13,
            wordWrap: "on",
            scrollBeyondLastLine: false
          }}
        />
      </div>
    </div>
  );
}


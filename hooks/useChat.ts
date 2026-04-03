"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { socket } from "../lib/socket";
import { useAuthStore } from "../store/authStore";
import type { Message } from "../types";

type ChatMessagePayload = {
  id: string;
  content: string;
  sender_id?: string;
  sender?: Message["sender"];
  created_at: string;
  type?: Message["type"];
};

type TypingPayload = {
  senderId: string;
  isTyping: boolean;
};

const nowIso = () => new Date().toISOString();
const makeLocalId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `local-${Date.now()}`;

export function useChat(sessionId: string) {
  const myId = useAuthStore((s) => s.user?.id) ?? "";
  const myUser = useAuthStore((s) => s.user);

  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const pendingLocalRef = useRef<Array<{ content: string; at: number }>>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const res = await api.get(`/api/sessions/${sessionId}/messages`);
      if (!active) return;
      const list = res.data?.messages;
      if (Array.isArray(list)) {
        setMessages(list as Message[]);
      }
    };
    load().catch(() => {
      // calling UI can show toast later if desired
    });
    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    const onChatMessage = (payload: ChatMessagePayload) => {
      if (!payload || typeof payload.content !== "string" || typeof payload.id !== "string") return;

      const senderId = payload.sender_id ?? payload.sender?.id ?? "";
      const createdAt = payload.created_at ?? nowIso();
      const resolvedType: Message["type"] = payload.type === "system" ? "system" : "text";

      if (senderId === myId) {
        const pending = pendingLocalRef.current;
        pendingLocalRef.current = pending.filter((p) => !(p.content === payload.content && Date.now() - p.at < 2500));

        setMessages((prev) =>
          prev.filter(
            (m) =>
              !(m.sender_id === myId && m.content === payload.content && Date.now() - new Date(m.created_at).getTime() < 2500)
          )
        );
      }

      const msg: Message = {
        id: payload.id,
        session_id: sessionId,
        sender_id: senderId,
        content: payload.content,
        type: resolvedType,
        created_at: createdAt,
        sender: payload.sender as Message["sender"]
      };

      setMessages((prev) => [...prev, msg]);
    };

    const onTyping = (payload: TypingPayload) => {
      if (!payload) return;
      if (payload.senderId === myId) return;
      setIsTyping(Boolean(payload.isTyping));
    };

    socket.on("chat:message", onChatMessage);
    socket.on("chat:typing", onTyping);

    return () => {
      socket.off("chat:message", onChatMessage);
      socket.off("chat:typing", onTyping);
    };
  }, [myId, sessionId]);

  const sendMessage = useCallback(
    (content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;

      const localId = makeLocalId();
      const createdAt = nowIso();

      pendingLocalRef.current.push({ content: trimmed, at: Date.now() });

      setMessages((prev) => [
        ...prev,
        {
          id: localId,
          session_id: sessionId,
          sender_id: myId,
          content: trimmed,
          type: "text",
          created_at: createdAt,
          sender: myUser ?? undefined
        }
      ]);

      socket.emit("chat:message", { sessionId, content: trimmed });
    },
    [myId, myUser, sessionId]
  );

  return { messages, sendMessage, isTyping };
}


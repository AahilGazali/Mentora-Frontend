"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { socket } from "../../lib/socket";
import { useChat } from "../../hooks/useChat";
import { useAuthStore } from "../../store/authStore";
import type { Message } from "../../types";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { motion } from "framer-motion";
import { Send } from "lucide-react";

type Props = {
  sessionId: string;
};

const typingDots = (
  <span className="inline-flex items-center gap-1 pl-1" aria-hidden="true">
    <span className="dot inline-block h-1.5 w-1.5 rounded-full bg-slate-400" />
    <span className="dot inline-block h-1.5 w-1.5 rounded-full bg-slate-400 delay-75" />
    <span className="dot inline-block h-1.5 w-1.5 rounded-full bg-slate-400 delay-150" />
    <style jsx>{`
      .dot {
        animation: bounce 1.2s infinite ease-in-out;
      }
      .delay-75 {
        animation-delay: 0.15s;
      }
      .delay-150 {
        animation-delay: 0.3s;
      }
      @keyframes bounce {
        0%,
        80%,
        100% {
          transform: translateY(0);
          opacity: 0.45;
        }
        40% {
          transform: translateY(-4px);
          opacity: 0.95;
        }
      }
    `}</style>
  </span>
);

export function ChatPanel({ sessionId }: Props) {
  const myId = useAuthStore((s) => s.user?.id) ?? "";
  const myRole = useAuthStore((s) => s.user?.role) ?? "student";
  const { messages, sendMessage, isTyping } = useChat(sessionId);

  const [content, setContent] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const emitTyping = (typing: boolean) => {
    socket.emit("chat:typing", { sessionId, isTyping: typing });
  };

  const remoteTypingText = useMemo(() => {
    return myRole === "mentor" ? "Student is typing..." : "Mentor is typing...";
  }, [myRole]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = content.trim();
    if (!text) return;
    sendMessage(text);
    setContent("");
    emitTyping(false);
  };

  return (
    <div className="flex h-full flex-col border-t border-white/10 p-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-slate-300">Session chat</div>
        <div className="text-xs text-slate-400">{messages.length} msgs</div>
      </div>

      <div className="mt-3 flex-1 overflow-y-auto pr-2">
        <div className="flex flex-col gap-3">
          {messages.map((m) => (
            <ChatMessage key={m.id} message={m} myId={myId} myRole={myRole} />
          ))}

          {isTyping ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-start text-sm text-slate-400"
            >
              {remoteTypingText}
              {typingDots}
            </motion.div>
          ) : null}

          <div ref={endRef} />
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-3 flex items-center gap-2">
        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type a message..."
          onFocus={() => emitTyping(true)}
          onKeyDown={() => emitTyping(true)}
          onBlur={() => emitTyping(false)}
          disabled={!sessionId}
        />
        <Button type="submit" size="lg" className="h-10 px-5">
          <Send className="h-4 w-4" />
          Send
        </Button>
      </form>
    </div>
  );
}

function ChatMessage({
  message,
  myId,
  myRole
}: {
  message: Message;
  myId: string;
  myRole: "mentor" | "student";
}) {
  const isOwn = message.sender_id === myId;
  const senderName = message.sender?.full_name ?? message.sender?.email ?? (isOwn ? "You" : "Peer");

  const senderRole: "mentor" | "student" | undefined =
    message.sender?.role ??
    (isOwn ? myRole : myRole === "mentor" ? "student" : "mentor");

  if (message.type === "system") {
    return (
      <div className="text-center text-sm italic text-slate-400">
        {message.content}
      </div>
    );
  }

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} gap-3`}>
      {!isOwn ? <Avatar name={senderName} size="sm" /> : null}
      <div className={`max-w-[85%] rounded-2xl px-1 py-1`}>
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs font-semibold text-slate-200">{senderName}</span>
          {senderRole ? (
            <Badge variant={senderRole}>{senderRole === "mentor" ? "Mentor" : "Student"}</Badge>
          ) : null}
        </div>
        <div
          className={`${
            isOwn ? "bg-indigo-500/20 text-slate-100 ring-1 ring-indigo-500/25" : "bg-[rgba(15,23,42,0.65)] text-slate-200 ring-1 ring-white/5"
          } mt-1.5 rounded-xl px-3 py-2`}
        >
          {message.content}
        </div>
        <div className="mt-1.5 px-1 text-[10px] text-slate-500">
          {new Date(message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}


"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import type { Session } from "../../../types";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { Loader } from "../../ui/Loader";
import { api } from "../../../lib/api";
import { getApiErrorMessage } from "../../../lib/apiErrorMessage";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (session: Session) => void;
  mentorId: string;
};

const languageOptions = ["javascript", "python", "typescript", "java", "cpp"] as const;

export function CreateSessionModal({ open, onOpenChange, onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState<(typeof languageOptions)[number]>("javascript");
  const [isCreating, setIsCreating] = useState(false);
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setTitle("");
    setLanguage("javascript");
    setJoinCode(null);
    setError(null);
    setIsCreating(false);
  };

  const create = async () => {
    setError(null);
    setJoinCode(null);
    setIsCreating(true);
    try {
      const res = await api.post("/api/sessions", {
        title,
        language: language === "javascript" ? undefined : language
      });
      const session: Session = res.data as Session;
      setJoinCode(session.join_code);
      onCreated(session);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  const copy = async () => {
    if (!joinCode) return;
    await navigator.clipboard.writeText(joinCode);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,32rem)] max-h-[min(90vh,720px)] -translate-x-1/2 -translate-y-1/2 border-0 bg-transparent p-0 shadow-none outline-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[min(90vh,720px)] flex-col overflow-hidden rounded-3xl glass shadow-[0_0_80px_rgba(99,102,241,0.15)] ring-1 ring-white/10"
          >
            <div className="overflow-y-auto px-6 py-7 sm:px-8 sm:py-8">
              <Dialog.Title className="text-xl font-extrabold tracking-tight">Create Session</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm leading-relaxed text-slate-400">
                Start a new room and share your join code with a student.
              </Dialog.Description>

              <div className="mt-6 flex flex-col gap-5">
                <div>
                  <div className="mb-2 text-sm font-semibold text-slate-200">Session title</div>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Real-time React Mentorship"
                    disabled={isCreating}
                  />
                </div>

                <div>
                  <div className="mb-2 text-sm font-semibold text-slate-200">Language</div>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as (typeof languageOptions)[number])}
                    disabled={isCreating}
                    className="focus-ring w-full rounded-xl bg-[var(--bg-tertiary)] px-4 py-3 text-sm text-slate-100 outline-none ring-1 ring-inset ring-[var(--border)] transition hover:ring-[var(--border-active)] disabled:opacity-60"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="typescript">TypeScript</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>
                </div>

                {error ? (
                  <div className="rounded-xl border border-[rgba(244,63,94,0.35)] bg-[rgba(244,63,94,0.08)] px-4 py-3 text-sm text-[var(--danger)]">
                    {error}
                  </div>
                ) : null}

                <Button
                  size="lg"
                  onClick={create}
                  disabled={isCreating || title.trim().length === 0}
                  isLoading={isCreating}
                  className="w-full"
                >
                  Create Session
                </Button>

                {isCreating ? <Loader label="Creating room..." /> : null}

                {joinCode ? (
                  <div>
                    <div className="text-sm font-semibold text-slate-200">Join code</div>
                    <div className="mt-2 flex items-center justify-between gap-4 rounded-2xl border border-[rgba(99,102,241,0.35)] bg-[rgba(15,23,42,0.45)] px-4 py-3.5">
                      <code className="font-mono text-lg tracking-widest text-slate-100">{joinCode}</code>
                      <Button variant="outline" onClick={copy} disabled={isCreating} className="h-10 shrink-0">
                        Copy
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 justify-end border-t border-white/10 px-6 py-4 sm:px-8">
              <Dialog.Close asChild>
                <Button
                  variant="ghost"
                  onClick={() => {
                    reset();
                    onOpenChange(false);
                  }}
                  disabled={isCreating}
                >
                  Close
                </Button>
              </Dialog.Close>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}


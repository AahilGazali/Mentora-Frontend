"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import { getJoinSessionErrorMessage } from "../../../lib/joinSessionErrors";

type Props = {
  onJoin: (joinCode: string) => Promise<void>;
  /** Tighter layout: capped width, row layout on larger screens */
  compact?: boolean;
};

export function JoinSessionForm({ onJoin, compact }: Props) {
  const [joinCode, setJoinCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsJoining(true);
    try {
      const normalized = joinCode.trim().toUpperCase();
      if (!/^[A-Z0-9]{8}$/.test(normalized)) {
        setError("Join code must be 8 characters (A-Z, 0-9).");
        return;
      }
      await onJoin(normalized);
    } catch (err) {
      setError(getJoinSessionErrorMessage(err));
    } finally {
      setIsJoining(false);
    }
  };

  const formClass = compact
    ? "glass max-w-xl rounded-2xl p-5"
    : "glass mx-auto max-w-xl rounded-2xl p-6 sm:p-7";

  return (
    <motion.form
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={onSubmit}
      className={formClass}
    >
      <div>
        <h2 className={compact ? "text-lg font-bold text-slate-100" : "text-xl font-extrabold text-slate-100"}>
          Join a Session
        </h2>
        <p className={compact ? "mt-1 text-xs text-slate-400" : "mt-2 text-sm text-slate-400"}>
          Enter the 8-character join code from your mentor.
        </p>
      </div>

      {compact ? (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Join code
            </label>
            <Input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="A1B2C3D4"
              disabled={isJoining}
              className="h-10 tracking-widest"
              inputMode="text"
              maxLength={8}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            isLoading={isJoining}
            disabled={isJoining}
            className="h-10 w-full shrink-0 px-6 sm:mt-5 sm:w-auto"
          >
            Join
          </Button>
        </div>
      ) : (
        <div className="mt-6">
          <label className="mb-2 block text-sm font-semibold text-slate-200">Join Code</label>
          <Input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="e.g., A1B2C3D4"
            disabled={isJoining}
            className="tracking-widest"
            inputMode="text"
            maxLength={8}
          />
          <Button type="submit" size="lg" isLoading={isJoining} disabled={isJoining} className="mt-5 w-full">
            Join Session
          </Button>
        </div>
      )}

      {error ? (
        <div className="mt-3 rounded-xl border border-[rgba(244,63,94,0.35)] bg-[rgba(244,63,94,0.08)] px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}
    </motion.form>
  );
}


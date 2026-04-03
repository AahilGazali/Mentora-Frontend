"use client";

import { useState, useMemo } from "react";
import { toast } from "react-hot-toast";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { getApiErrorMessage } from "../../lib/apiErrorMessage";

type LoginPayload = {
  email: string;
  password: string;
};

type Props = {
  onLogin: (payload: LoginPayload) => Promise<void>;
};

export function LoginForm({ onLogin }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return email.trim().length > 0 && password.trim().length > 0;
  }, [email, password]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onLogin({ email: email.trim(), password });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-200">Email</label>
        <Input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          type="email"
          autoComplete="email"
          disabled={isSubmitting}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-200">Password</label>
        <Input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          type="password"
          autoComplete="current-password"
          disabled={isSubmitting}
        />
      </div>

      {error ? (
        <div
          className="rounded-xl border border-[rgba(244,63,94,0.35)] bg-[rgba(244,63,94,0.08)] px-4 py-3 text-sm text-[var(--danger)]"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <Button type="submit" size="lg" isLoading={isSubmitting} disabled={!canSubmit} className="w-full">
        Log In
      </Button>
    </form>
  );
}


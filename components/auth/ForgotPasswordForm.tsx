"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { supabase } from "../../lib/supabase";
import { getAuthErrorMessage } from "../../lib/authErrorMessage";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = useMemo(() => email.trim().length > 0, [email]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const redirectTo = `${origin}/auth/reset-password`;

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo
      });

      if (error) throw error;

      toast.success(
        "Check your email for a link to reset your password. It may take a minute—look in spam if you don’t see it.",
        { duration: 6000 }
      );
      setEmail("");
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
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

      <p className="text-xs leading-relaxed text-slate-500">
        You’ll get an email with a link to choose a new password. Links expire after a while for security.
      </p>

      <Button type="submit" size="lg" isLoading={isSubmitting} disabled={!canSubmit} className="w-full">
        Send reset link
      </Button>
    </form>
  );
}

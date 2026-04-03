"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { getAuthErrorMessage } from "../../lib/authErrorMessage";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const resolvedRef = useRef(false);

  useEffect(() => {
    const finish = (ok: boolean) => {
      if (resolvedRef.current) return;
      resolvedRef.current = true;
      setStatus(ok ? "ready" : "invalid");
    };

    const trySession = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession();
      if (session) finish(true);
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        session &&
        (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" || event === "INITIAL_SESSION")
      ) {
        finish(true);
      }
    });

    void trySession();
    const t1 = setTimeout(() => void trySession(), 400);
    const t2 = setTimeout(() => void trySession(), 1500);

    const tFail = setTimeout(() => {
      void supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session && !resolvedRef.current) finish(false);
      });
    }, 12000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(tFail);
      sub.subscription.unsubscribe();
    };
  }, []);

  const canSubmit = useMemo(() => {
    return password.length >= 8 && password === confirm;
  }, [password, confirm]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      await supabase.auth.signOut();
      toast.success("Password updated. You can sign in with your new password.");
      router.push("/login");
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "checking") {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[rgba(9,20,48,0.35)] px-4 py-6 text-center text-sm text-slate-400">
        Verifying your reset link…
      </div>
    );
  }

  if (status === "invalid") {
    return (
      <div className="flex flex-col gap-4">
        <div
          className="rounded-xl border border-[rgba(244,63,94,0.35)] bg-[rgba(244,63,94,0.08)] px-4 py-3 text-sm text-[var(--danger)]"
          role="alert"
        >
          This reset link is invalid or expired. Request a new one from the forgot password page.
        </div>
        <Button type="button" variant="primary" className="w-full" onClick={() => router.push("/forgot-password")}>
          Request a new link
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-200">New password</label>
        <Input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          type="password"
          autoComplete="new-password"
          disabled={isSubmitting}
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-200">Confirm password</label>
        <Input
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Repeat password"
          type="password"
          autoComplete="new-password"
          disabled={isSubmitting}
        />
      </div>
      <Button type="submit" size="lg" isLoading={isSubmitting} disabled={!canSubmit} className="w-full">
        Update password
      </Button>
    </form>
  );
}

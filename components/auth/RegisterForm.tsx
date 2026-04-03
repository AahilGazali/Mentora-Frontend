"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-hot-toast";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { RoleSelector } from "./RoleSelector";
import type { ReactNode } from "react";
import { getApiErrorMessage } from "../../lib/apiErrorMessage";

type Role = "mentor" | "student";

export type RegisterPayload = {
  full_name: string;
  email: string;
  password: string;
  role: Role;
};

type Props = {
  onRegister: (data: RegisterPayload) => Promise<void>;
  initialRole?: Role;
  onRoleChange?: (role: Role) => void;
  footer?: ReactNode;
};

export function RegisterForm({ onRegister, initialRole, onRoleChange, footer }: Props) {
  const [role, setRole] = useState<Role>(initialRole ?? "mentor");

  // Keep parent UI (role-based illustration, etc.) in sync.
  useEffect(() => {
    onRoleChange?.(role);
  }, [onRoleChange, role]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const canSubmit = useMemo(() => {
    return (
      fullName.trim().length > 0 &&
      email.trim().length > 0 &&
      password.length >= 8 &&
      confirmPassword.length >= 8 &&
      password === confirmPassword
    );
  }, [confirmPassword, email, fullName, password]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onRegister({ full_name: fullName.trim(), email: email.trim(), password, role });
      setSuccess(true);
      toast.success("Welcome to Mentora!");
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative">
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[rgba(9,20,48,0.35)] px-4 py-2 text-sm">
          Creating a{" "}
          <span className={role === "mentor" ? "text-[var(--accent-mentor)] font-semibold" : "text-[var(--accent-student)] font-semibold"}>
            {role === "mentor" ? "Mentor" : "Student"}
          </span>{" "}
          account
        </div>
        <RoleSelector value={role} onChange={setRole} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-200">Full name</label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={role === "mentor" ? "e.g., Dr. Jordan Patel" : "e.g., Alex Chen"}
              autoComplete="name"
              disabled={isSubmitting}
            />
          </div>
        </div>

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200">Password</label>
            <div className="relative">
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                disabled={isSubmitting}
                className="pr-12"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:text-slate-200 focus-ring"
                onClick={() => setShowPassword((s) => !s)}
                disabled={isSubmitting}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200">
              Confirm password
            </label>
            <div className="relative">
              <Input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                disabled={isSubmitting}
                className="pr-12"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:text-slate-200 focus-ring"
                onClick={() => setShowConfirmPassword((s) => !s)}
                disabled={isSubmitting}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        </div>

        {error ? (
          <div
            className="rounded-xl border border-[rgba(244,63,94,0.35)] bg-[rgba(244,63,94,0.08)] px-4 py-3 text-sm text-[var(--danger)]"
            role="alert"
          >
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-xl border border-[rgba(16,185,129,0.35)] bg-[rgba(16,185,129,0.08)] px-4 py-3 text-sm text-[var(--success)]">
            Account created successfully. Redirecting...
          </div>
        ) : null}

        <Button type="submit" size="lg" isLoading={isSubmitting} disabled={!canSubmit} className="w-full">
          Create Account
        </Button>

        {footer ? <div className="mt-2">{footer}</div> : null}
      </form>
    </div>
  );
}


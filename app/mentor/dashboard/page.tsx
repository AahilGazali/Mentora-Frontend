"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { useAuth } from "../../../hooks/useAuth";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { MentorDashboard } from "../../../components/dashboard/mentor/MentorDashboard";
import Link from "next/link";
import { LogOut } from "lucide-react";
import type { MentorDashboardTab } from "../../../types";

function MentorDashboardPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: MentorDashboardTab =
    tabParam === "sessions" || tabParam === "profile" || tabParam === "snapshots" ? tabParam : "dashboard";
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6 text-slate-300">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--bg-primary)]">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-6 lg:py-10"
      >
        <header className="glass flex items-center justify-between gap-4 rounded-2xl px-5 py-4">
          <div className="text-2xl font-extrabold" style={{ textShadow: "0 0 20px rgba(129,140,248,0.35)" }}>
            Mentora
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <Avatar src={user.avatar_url} name={user.full_name ?? user.email} size="sm" />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-100">
                  {user.full_name ?? user.email}
                </div>
                <div className="text-xs text-slate-400">Mentor</div>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => {
                logout();
                router.refresh();
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_1fr]">
          <aside className="glass rounded-2xl p-4">
            <nav className="flex flex-col gap-1">
              {(
                [
                  { key: "dashboard" as const, label: "Dashboard", href: "/mentor/dashboard" },
                  { key: "sessions" as const, label: "Sessions", href: "/mentor/dashboard?tab=sessions" },
                  { key: "snapshots" as const, label: "Snapshots", href: "/mentor/dashboard?tab=snapshots" },
                  { key: "profile" as const, label: "Profile", href: "/mentor/dashboard?tab=profile" }
                ] as const
              ).map(({ key, label, href }) => (
                <Link
                  key={key}
                  href={href}
                  className={clsx(
                    "focus-ring rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                    tab === key
                      ? "bg-[rgba(129,140,248,0.14)] text-[var(--accent-mentor)] ring-1 ring-[rgba(129,140,248,0.35)]"
                      : "text-slate-300 hover:bg-white/5 hover:text-slate-100"
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </aside>

          <section className="min-w-0">
            <MentorDashboard user={user} tab={tab} />
          </section>
        </div>
      </motion.div>
    </main>
  );
}

export default function MentorDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center p-6 text-slate-300">Loading...</main>
      }
    >
      <MentorDashboardPageContent />
    </Suspense>
  );
}

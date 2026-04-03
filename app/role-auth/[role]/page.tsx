"use client";

import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { ArrowRight } from "lucide-react";

type Role = "mentor" | "student";

const titleCase = (r: Role) => (r === "mentor" ? "Mentor" : "Student");

export default function RoleAuthPage() {
  const router = useRouter();
  const params = useParams<{ role?: string }>();
  const role = params.role as Role | undefined;

  if (role !== "mentor" && role !== "student") {
    router.replace("/");
    return null;
  }

  const rTitle = titleCase(role);

  return (
    <main className="relative min-h-screen px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(154,209,139,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(154,209,139,0.25) 1px, transparent 1px)",
          backgroundSize: "54px 54px"
        }}
      />

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto w-full max-w-xl"
      >
        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Mentora</h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Choose what you want to do with your {rTitle.toLowerCase()} account.
              </p>
            </div>
            <Badge variant={role === "mentor" ? "mentor" : "student"}>{role}</Badge>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3">
            <Button
              size="lg"
              variant="outline"
              className="justify-between"
              onClick={() => router.push(`/login?role=${role}`)}
            >
              <span>Sign in as {rTitle}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              size="lg"
              className="justify-between"
              onClick={() => router.push(`/register?role=${role}`)}
            >
              <span>Create {rTitle} account</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.section>
    </main>
  );
}


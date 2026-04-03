"use client";

import { Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios, { type AxiosResponse } from "axios";
import { getApiErrorMessage } from "../../../lib/apiErrorMessage";
import { useRouter, useSearchParams } from "next/navigation";
import { RegisterForm, type RegisterPayload } from "../../../components/auth/RegisterForm";
import { toast } from "react-hot-toast";

const pageVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const initialRole = roleParam === "mentor" || roleParam === "student" ? roleParam : undefined;
  const [selectedRole, setSelectedRole] = useState<"mentor" | "student">(initialRole ?? "mentor");

  useEffect(() => {
    setSelectedRole(initialRole ?? "mentor");
  }, [initialRole]);

  const onRegister = async (data: RegisterPayload) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

    const unwrapAxios = (err: unknown): never => {
      throw new Error(getApiErrorMessage(err));
    };

    const postJson = async <T,>(
      url: string,
      body?: unknown,
      headers?: Record<string, string>
    ): Promise<AxiosResponse<T>> => {
      try {
        return await axios.post<T>(url, body, headers ? { headers } : undefined);
      } catch (e) {
        return unwrapAxios(e);
      }
    };

    await postJson(`${apiUrl}/api/auth/register`, {
      email: data.email,
      password: data.password,
      full_name: data.full_name,
      role: data.role
    });

    toast.success("Account created. Please log in to continue.");
    router.push(`/login?role=${data.role}`);
  };

  return (
    <main className="relative min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(99, 102, 241, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.18) 1px, transparent 1px)",
          backgroundSize: "54px 54px"
        }}
      />

      <motion.section
        variants={pageVariants}
        initial="hidden"
        animate="show"
        className="relative mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-12 sm:grid-cols-2"
      >
        {/* Left decorative panel */}
        <aside className="hidden rounded-3xl p-10 sm:block glass">
          <div className="flex h-full flex-col justify-start gap-6">
            <div>
              <div className="text-6xl font-extrabold leading-none" style={{ textShadow: "0 0 28px rgba(99,102,241,0.45)" }}>
                Mentora
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
                Mentorship is real-time clarity: a space to ask, iterate, and ship with confidence.
              </p>
            </div>

            {/* Role roadmap chips (fills the panel space so it doesn't look empty). */}
            <div className="flex flex-wrap items-center gap-2">
              {selectedRole === "mentor" ? (
                <>
                  <div className="rounded-full border border-[rgba(154,209,139,0.45)] bg-[rgba(154,209,139,0.08)] px-3 py-1 text-xs font-semibold text-[rgba(154,209,139,0.95)]">
                    Guide
                  </div>
                  <div className="rounded-full border border-[rgba(120,194,164,0.40)] bg-[rgba(120,194,164,0.08)] px-3 py-1 text-xs font-semibold text-[rgba(120,194,164,0.95)]">
                    Review
                  </div>
                  <div className="rounded-full border border-[rgba(143,211,176,0.40)] bg-[rgba(143,211,176,0.08)] px-3 py-1 text-xs font-semibold text-[rgba(143,211,176,0.95)]">
                    Ship
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-full border border-[rgba(143,211,176,0.45)] bg-[rgba(143,211,176,0.08)] px-3 py-1 text-xs font-semibold text-[rgba(143,211,176,0.95)]">
                    Ask
                  </div>
                  <div className="rounded-full border border-[rgba(120,194,164,0.40)] bg-[rgba(120,194,164,0.08)] px-3 py-1 text-xs font-semibold text-[rgba(120,194,164,0.95)]">
                    Build
                  </div>
                  <div className="rounded-full border border-[rgba(154,209,139,0.40)] bg-[rgba(154,209,139,0.08)] px-3 py-1 text-xs font-semibold text-[rgba(154,209,139,0.95)]">
                    Reflect
                  </div>
                </>
              )}
              <div className="ml-1 rounded-full bg-[rgba(8,14,30,0.35)] px-3 py-1 text-xs text-slate-300">
                {selectedRole === "mentor" ? "Mentor lane" : "Student lane"}
              </div>
            </div>

            <div>
              {selectedRole === "mentor" ? (
                <div
                  className="relative h-[300px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[rgba(0,0,0,0.12)]"
                  aria-hidden="true"
                  style={{
                    background:
                      "radial-gradient(820px 320px at 20% 18%, rgba(154,209,139,0.25), transparent 55%), radial-gradient(560px 320px at 78% 10%, rgba(120,194,164,0.20), transparent 60%)"
                  }}
                >
                  {/* Connection lines */}
                  <div className="absolute left-8 top-26 h-[2px] w-[160px] rounded-full bg-[rgba(154,209,139,0.48)] blur-[0.2px]" />
                  <div className="absolute left-26 top-118 h-[2px] w-[210px] rounded-full bg-[rgba(120,194,164,0.36)] blur-[0.2px]" />
                  <div className="absolute right-12 top-74 h-[2px] w-[120px] rounded-full bg-[rgba(143,211,176,0.28)] blur-[0.2px]" />

                  {/* Nodes */}
                  <div className="absolute left-12 top-22 h-3.5 w-3.5 rounded-full bg-[rgba(154,209,139,0.95)] shadow-[0_0_24px_rgba(154,209,139,0.35)]" />
                  <div className="absolute left-46 top-116 h-3.5 w-3.5 rounded-full bg-[rgba(120,194,164,0.95)] shadow-[0_0_24px_rgba(120,194,164,0.25)]" />
                  <div className="absolute right-16 top-72 h-3.5 w-3.5 rounded-full bg-[rgba(143,211,176,0.95)] shadow-[0_0_24px_rgba(143,211,176,0.25)]" />

                  {/* Floating code card */}
                  <div className="absolute bottom-10 left-7 right-7 rounded-2xl border border-white/10 bg-[rgba(8,14,30,0.45)] p-4">
                    <div className="flex items-center justify-between gap-3 text-[10px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2 w-2 rounded-full bg-[rgba(154,209,139,0.95)]" />
                        <span className="inline-block h-2 w-2 rounded-full bg-[rgba(120,194,164,0.95)]" />
                        <span className="inline-block h-2 w-2 rounded-full bg-[rgba(143,211,176,0.80)]" />
                        <span className="font-semibold text-slate-200">Mentor sync</span>
                      </div>
                      <span className="font-semibold text-[rgba(232,239,233,0.85)]">live</span>
                    </div>
                    <div className="mt-3 space-y-1 font-mono text-[11px] leading-relaxed text-[rgba(232,239,233,0.88)]">
                      <div>{`function mentor(session) {`}</div>
                      <div className="opacity-80">{`  snapshot(); review(); ship();`}</div>
                      <div className="opacity-80">{`}`}</div>
                      <div className="opacity-70">{`// clarity in minutes, not weeks`}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="relative h-[300px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[rgba(0,0,0,0.12)]"
                  aria-hidden="true"
                  style={{
                    background:
                      "radial-gradient(820px 320px at 20% 20%, rgba(120,194,164,0.22), transparent 55%), radial-gradient(560px 320px at 80% 10%, rgba(143,211,176,0.20), transparent 60%)"
                  }}
                >
                  {/* Connection lines */}
                  <div className="absolute left-10 top-40 h-[2px] w-[140px] rounded-full bg-[rgba(120,194,164,0.38)] blur-[0.2px]" />
                  <div className="absolute left-24 top-146 h-[2px] w-[210px] rounded-full bg-[rgba(154,209,139,0.28)] blur-[0.2px]" />
                  <div className="absolute right-14 top-94 h-[2px] w-[120px] rounded-full bg-[rgba(143,211,176,0.30)] blur-[0.2px]" />

                  {/* Nodes */}
                  <div className="absolute left-12 top-36 h-3.5 w-3.5 rounded-full bg-[rgba(143,211,176,0.95)] shadow-[0_0_24px_rgba(143,211,176,0.28)]" />
                  <div className="absolute left-52 top-146 h-3.5 w-3.5 rounded-full bg-[rgba(120,194,164,0.95)] shadow-[0_0_24px_rgba(120,194,164,0.24)]" />
                  <div className="absolute right-16 top-90 h-3.5 w-3.5 rounded-full bg-[rgba(154,209,139,0.95)] shadow-[0_0_24px_rgba(154,209,139,0.24)]" />

                  {/* Floating code card */}
                  <div className="absolute bottom-10 left-7 right-7 rounded-2xl border border-white/10 bg-[rgba(8,14,30,0.45)] p-4">
                    <div className="flex items-center justify-between gap-3 text-[10px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2 w-2 rounded-full bg-[rgba(120,194,164,0.95)]" />
                        <span className="inline-block h-2 w-2 rounded-full bg-[rgba(154,209,139,0.95)]" />
                        <span className="inline-block h-2 w-2 rounded-full bg-[rgba(143,211,176,0.80)]" />
                        <span className="font-semibold text-slate-200">Student loop</span>
                      </div>
                      <span className="font-semibold text-[rgba(232,239,233,0.85)]">practice</span>
                    </div>
                    <div className="mt-3 space-y-1 font-mono text-[11px] leading-relaxed text-[rgba(232,239,233,0.88)]">
                      <div>{`const learner = () => {`}</div>
                      <div className="opacity-80">{`  ask(); build(); reflect();`}</div>
                      <div className="opacity-80">{`};`}</div>
                      <div className="opacity-70">{`// learn by doing, fast`}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Form panel */}
        <section className="glass rounded-3xl p-8 sm:p-10">
          <div className="mb-6">
            <h1 className="text-3xl font-extrabold">Create your account</h1>
            <p className="mt-2 text-sm text-slate-400">
              Premium 1-on-1 mentorship for code, growth, and momentum.
            </p>
          </div>

          <RegisterForm
            onRegister={onRegister}
            initialRole={initialRole}
            onRoleChange={setSelectedRole}
          />

          <div className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <button
              type="button"
              className="ml-1 font-semibold text-slate-200 hover:text-white focus-ring"
              onClick={() => router.push("/login")}
            >
              Log in
            </button>
          </div>
        </section>
      </motion.section>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center p-6 text-slate-300">Loading...</main>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}

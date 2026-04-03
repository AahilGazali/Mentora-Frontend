"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Code2, MessageSquare, Video } from "lucide-react";
import { Button } from "../components/ui/Button";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } }
};

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.08
    }
  }
};

export default function LandingPage() {
  const router = useRouter();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(120,166,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,166,255,0.1) 1px, transparent 1px)",
          backgroundSize: "42px 42px"
        }}
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-20 left-0 h-[340px] w-[340px] rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(120,166,255,0.22), transparent 64%)" }}
        />
        <div
          className="absolute right-4 top-12 h-[300px] w-[300px] rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(115,224,196,0.18), transparent 62%)" }}
        />
        <div
          className="absolute bottom-10 left-1/3 h-[240px] w-[240px] rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(120,166,255,0.16), transparent 62%)" }}
        />
      </div>

      <section className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 pb-12 pt-16 sm:pt-24">
        <motion.div
          className="flex flex-1 flex-col items-start gap-7"
          initial="hidden"
          animate="show"
          variants={stagger}
        >
          <motion.h1
            variants={fadeUp}
            className="text-5xl font-bold leading-none tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl"
          >
            Mentora
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]"
          >
            Calm, focused mentorship spaces for building real projects together.
            Video, code, and chat synced in one ambient workspace.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
            <Button size="lg" className="min-w-[196px]" onClick={() => router.push("/role-auth/mentor")}>
              Mentor
            </Button>
            <Button variant="outline" size="lg" className="min-w-[196px]" onClick={() => router.push("/role-auth/student")}>
              Student
            </Button>
          </motion.div>

          <motion.div variants={fadeUp} className="grid w-full max-w-3xl grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="glass rounded-xl px-4 py-3 text-[var(--text-secondary)]">
              <div className="text-2xl font-bold text-[var(--text-primary)]">1-on-1</div>
              Mentorship
            </div>
            <div className="glass rounded-xl px-4 py-3 text-[var(--text-secondary)]">
              <div className="text-2xl font-bold text-[var(--text-primary)]">HD</div>
              Video sessions
            </div>
            <div className="glass rounded-xl px-4 py-3 text-[var(--text-secondary)]">
              <div className="text-2xl font-bold text-[var(--text-primary)]">Live</div>
              Code sync
            </div>
            <div className="glass rounded-xl px-4 py-3 text-[var(--text-secondary)]">
              <div className="text-2xl font-bold text-[var(--text-primary)]">Secure</div>
              Invite code
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={stagger}
          className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          <motion.div
            variants={fadeUp}
            className="glass rounded-2xl p-6 transition duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(120,166,255,0.14)] text-[var(--accent-primary)]">
                <Code2 size={20} />
              </div>
              <h3 className="text-lg font-semibold">Live Code Editor</h3>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Real-time, last-write-wins code sync with cursors and snapshots.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="glass rounded-2xl p-6 transition duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(115,224,196,0.14)] text-[var(--accent-secondary)]">
                <Video size={20} />
              </div>
              <h3 className="text-lg font-semibold">Ambient Video Call</h3>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Crisp video tiles with low-friction controls and quick reconnect.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="glass rounded-2xl p-6 transition duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(120,225,191,0.14)] text-[var(--accent-student)]">
                <MessageSquare size={20} />
              </div>
              <h3 className="text-lg font-semibold">Session Chat</h3>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Instant messaging with typing indicators and session history.
            </p>
          </motion.div>
        </motion.div>

      </section>
    </main>
  );
}


"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ForgotPasswordForm } from "../../components/auth/ForgotPasswordForm";

const pageVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

export default function ForgotPasswordPage() {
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
        className="relative mx-auto max-w-lg px-6 py-16"
      >
        <div className="glass rounded-3xl p-8 sm:p-10">
          <div className="mb-6">
            <h1 className="text-3xl font-extrabold">Forgot password</h1>
            <p className="mt-2 text-sm text-slate-400">
              Enter the email on your Mentora account. We’ll email you a link to set a new password.
            </p>
          </div>

          <ForgotPasswordForm />

          <div className="mt-6 text-center text-sm text-slate-400">
            <Link href="/login" className="font-semibold text-cyan-200 hover:text-white focus-ring">
              Back to sign in
            </Link>
          </div>
        </div>
      </motion.section>
    </main>
  );
}

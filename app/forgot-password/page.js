"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { cn, isEmail } from "@/lib/utils";
import { api } from "@/lib/api";
import Logo from "@/components/Logo";
import { Field } from "@/components/Field";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) return setError("Enter a valid email address.");
    setError("");
    setLoading(true);
    try {
      await api.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="mb-8"><Logo /></div>
      <div className="card w-full max-w-md p-8">
        <AnimatePresence mode="wait" initial={false}>
          {sent ? (
            <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"><MailCheck className="h-6 w-6" /></span>
              <h1 className="mt-5 text-xl font-semibold tracking-tight">Reset link sent</h1>
              <p className="mt-2 text-sm text-muted">If an account exists for <span className="font-medium text-ink">{email}</span>, you will get an email with a link to reset your password.</p>
              <button onClick={() => setSent(false)} className="btn btn-ghost mt-6 w-full">Use a different email</button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Reset your password</h1>
                <p className="mt-1.5 text-sm text-muted">Enter your email and we will send you a reset link.</p>
              </div>
              <Field label="Email" htmlFor="email" error={error}>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={cn("input", error && "border-rose-500")} />
              </Field>
              <button type="submit" disabled={loading} className="btn btn-primary w-full">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />} Send reset link
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      <Link href="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>
    </main>
  );
}

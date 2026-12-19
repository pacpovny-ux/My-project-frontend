"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { isEmail, cn } from "@/lib/utils";
import AuthShell from "@/components/AuthShell";
import { Field, PasswordInput } from "@/components/Field";
import OAuthButtons, { OrDivider } from "@/components/OAuthButtons";

export default function LoginPage() {
  const { ready, user, login } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isEmail(email)) errs.email = "Enter a valid email address.";
    if (password.length < 1) errs.password = "Enter your password.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err) {
      setErrors({ form: err.message });
      setLoading(false);
    }
  };

  return (
    <AuthShell >
      <div className = 'flex gap-6 justify-center items-center flex-col'>
        <div>
        <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
        <p className="mt-1.5 text-sm text-muted">Sign in to pick up where you left off.</p>
        <div className="card mt-8 p-6">
          <OAuthButtons onError={(m) => setErrors({ form: m })} />
          <OrDivider />
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label="Email" htmlFor="email" error={errors.email}>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={cn("input", errors.email && "border-rose-500")} />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password} hint={<Link href="/forgot-password" className="text-xs font-medium text-accent hover:underline dark:text-indigo-300">Forgot password?</Link>}>
              <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!errors.password} autoComplete="current-password" />
            </Field>
            {errors.form && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{errors.form}</p>
            )}
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
            </button>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          New to TaskFlow? <Link href="/signup" className="font-medium text-accent hover:underline dark:text-indigo-300">Create an account</Link>
        </p>
        </div>
        <footer className="flex">Created with <img className= 'h-8 w-8' src="/kk.png" alt="" /> @raunak</footer>
      </div>
    </AuthShell>

  );
}

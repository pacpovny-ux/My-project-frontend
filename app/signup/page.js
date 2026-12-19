"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, isEmail, passwordStrength } from "@/lib/utils";
import AuthShell from "@/components/AuthShell";
import { Field, PasswordInput } from "@/components/Field";
import OAuthButtons, { OrDivider } from "@/components/OAuthButtons";

export default function SignupPage() {
  const { ready, user, register } = useApp();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const strength = passwordStrength(f.password);

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (f.name.trim().length < 2) errs.name = "Enter your full name.";
    if (!isEmail(f.email)) errs.email = "Enter a valid email address.";
    if (f.password.length < 8) errs.password = "Password must be at least 8 characters.";
    if (f.confirm !== f.password) errs.confirm = "Passwords do not match.";
    if (!terms) errs.terms = "Accept the terms to continue.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await register(f.name.trim(), f.email, f.password);
      router.push("/dashboard");
    } catch (err) {
      setErrors({ form: err.message });
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className='flex gap-6 justify-center items-center flex-col'>

        <h2 className="text-2xl font-semibold tracking-tight">Create your account</h2>
        <p className="mt-1.5 text-sm text-muted">Start organizing your work in under a minute.</p>
        <div className="card mt-8 p-6">
          <OAuthButtons onError={(m) => setErrors({ form: m })} />
          <OrDivider />
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label="Full name" htmlFor="name" error={errors.name}>
              <input id="name" autoComplete="name" value={f.name} onChange={set("name")} placeholder="Alex Morgan" className={cn("input", errors.name && "border-rose-500")} />
            </Field>
            <Field label="Email" htmlFor="email" error={errors.email}>
              <input id="email" type="email" autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@company.com" className={cn("input", errors.email && "border-rose-500")} />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password}>
              <PasswordInput id="password" value={f.password} onChange={set("password")} invalid={!!errors.password} autoComplete="new-password" />
              {f.password && (
                <div className="mt-2.5">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((i) => (
                      <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= strength.score ? strength.color : "bg-soft")} />
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-muted">Strength: {strength.label}</p>
                </div>
              )}
            </Field>
            <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}>
              <PasswordInput id="confirm" value={f.confirm} onChange={set("confirm")} invalid={!!errors.confirm} autoComplete="new-password" />
            </Field>
            <div>
              <label className="flex items-start gap-2 text-sm text-muted">
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 h-4 w-4 rounded accent-[#4F46E5]" />
                <span>I agree to the <span className="font-medium text-ink">Terms of Service</span> and <span className="font-medium text-ink">Privacy Policy</span>.</span>
              </label>
              {errors.terms && <p className="mt-1.5 text-xs text-rose-500" role="alert">{errors.terms}</p>}
            </div>
            {errors.form && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{errors.form}</p>
            )}
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Create account
            </button>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link href="/login" className="font-medium text-accent hover:underline dark:text-indigo-300">Sign in</Link>
        </p>
        <footer className="flex">Created with <img className= 'h-8 w-8' src="/kk.png" alt="" /> @raunak</footer>
      </div>

    </AuthShell>
  );
}

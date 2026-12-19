"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Monitor, Moon, Palette, Sun, User } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, initials } from "@/lib/utils";
import Switch from "@/components/Switch";
import { Field } from "@/components/Field";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
];

function Row({ title, desc, children }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{desc}</p>
      </div>
      {children}
    </div>
  );
}

function Profile() {
  const { user, updateUser, toast } = useApp();
  const [name, setName] = useState(user.name);
  const email = user.email;
  const [errors, setErrors] = useState({});

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (name.trim().length < 2) errs.name = "Enter your name.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      await updateUser({ name: name.trim() });
      toast("Profile saved");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  return (
    <form onSubmit={save} className="space-y-5" noValidate>
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-xl font-semibold text-white">{initials(name)}</span>
        <div>
          <p className="text-sm font-medium">{name || "Your name"}</p>
          <p className="text-sm text-muted">Your avatar uses your initials.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="s-name" error={errors.name}>
          <input id="s-name" className={cn("input", errors.name && "border-rose-500")} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Email" htmlFor="s-email">
          <input id="s-email" type="email" className="input opacity-70" value={email} disabled readOnly />
        </Field>
      </div>
      <button type="submit" className="btn btn-primary">Save changes</button>
    </form>
  );
}

function Appearance() {
  const { theme, setTheme, density, setDensity } = useApp();
  const opts = [["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Monitor]];
  return (
    <div>
      <div>
        <p className="text-sm font-medium">Theme</p>
        <p className="mt-0.5 text-sm text-muted">Choose how TaskFlow looks on this device.</p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {opts.map(([v, label, Icon]) => (
            <button key={v} onClick={() => setTheme(v)} aria-pressed={theme === v} className={cn("flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors", theme === v ? "border-accent bg-accent/5 text-accent ring-1 ring-accent dark:text-indigo-300" : "text-muted hover:bg-soft hover:text-ink")}>
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 divide-y border-t">
        <Row title="Compact density" desc="Tighter spacing in task lists to fit more on screen.">
          <Switch label="Compact density" checked={density === "compact"} onChange={(v) => setDensity(v ? "compact" : "comfortable")} />
        </Row>
      </div>
    </div>
  );
}

function Notifications() {
  const { prefs, setPrefs } = useApp();
  return (
    <div className="divide-y">
      <Row title="Email digest" desc="A daily summary of what is due and what you finished.">
        <Switch label="Email digest" checked={prefs.emailDigest} onChange={(v) => setPrefs({ emailDigest: v })} />
      </Row>
      <Row title="Due-date reminders" desc="Get reminded before a task is due.">
        <Switch label="Due-date reminders" checked={prefs.dueReminders} onChange={(v) => setPrefs({ dueReminders: v })} />
      </Row>
    </div>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState("profile");
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted">Manage your profile and preferences.</p>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("relative inline-flex shrink-0 items-center gap-2 px-3 py-2.5 text-sm font-medium transition-colors", tab === id ? "text-accent dark:text-indigo-300" : "text-muted hover:text-ink")}>
            <Icon className="h-4 w-4" /> {label}
            {tab === id && <motion.span layoutId="tab-underline" className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" />}
          </button>
        ))}
      </div>
      <section className="card p-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {tab === "profile" && <Profile />}
            {tab === "appearance" && <Appearance />}
            {tab === "notifications" && <Notifications />}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}

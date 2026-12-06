"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";

interface LoginFormProps {
  demoCredentials?: { email: string; password: string } | null;
}

export function LoginForm({ demoCredentials = null }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);

  function handleQuickFill() {
    if (!demoCredentials) return;
    setError(null);
    setEmail(demoCredentials.email);
    setPassword(demoCredentials.password);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Invalid email or password");
      setShakeKey((k) => k + 1);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Invalid email or password");
        setShakeKey((k) => k + 1);
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Invalid email or password");
      setShakeKey((k) => k + 1);
      setLoading(false);
    }
  }

  return (
    <m.div
      key={shakeKey}
      animate={shakeKey > 0 ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[400px] rounded-2xl border border-twilight/[0.08] bg-white p-8 shadow-[0_1px_2px_rgba(3,4,94,0.04),0_8px_24px_rgba(3,4,94,0.04)]"
    >
      <p className="font-body text-xs font-medium uppercase tracking-[0.08em] text-teal">
        Admin
      </p>
      <h1 className="mt-2 font-heading text-[40px] font-normal leading-[1.05] tracking-tight text-twilight">
        Welcome back
      </h1>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        <div>
          <label
            htmlFor="admin-email"
            className="block font-body text-xs font-medium text-twilight/85"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@huurbaken.nl"
            className="mt-1.5 h-11 w-full rounded-lg border border-twilight/15 bg-white px-3.5 font-body text-sm text-twilight placeholder:text-twilight/40 transition-colors focus:border-teal focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block font-body text-xs font-medium text-twilight/85"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-lg border border-twilight/15 bg-white pl-3.5 pr-11 font-body text-sm text-twilight placeholder:text-twilight/40 transition-colors focus:border-teal focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-twilight/55 transition-colors hover:text-twilight"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 px-3 py-2 font-body text-xs font-medium text-rose-800"
          >
            {error}
          </p>
        )}

        <div className="space-y-2.5">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal px-5 font-body text-sm font-medium text-white transition-colors hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Signing in..." : "Sign in"}
          </button>

          {demoCredentials && (
            <button
              type="button"
              onClick={handleQuickFill}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-twilight/15 bg-[#F4FCFE] px-4 font-body text-xs font-medium text-twilight transition-colors hover:border-teal hover:bg-cyan-100/50"
            >
              <KeyRound className="h-3.5 w-3.5 text-teal" strokeWidth={1.5} />
              Quick Admin Login
            </button>
          )}
        </div>
      </form>

      <p className="mt-6 text-center font-body text-xs text-twilight/70">
        Authorized staff only
      </p>
    </m.div>
  );
}

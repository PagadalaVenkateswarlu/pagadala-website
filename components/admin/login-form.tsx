"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = new FormData(event.currentTarget);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: String(values.get("email")),
        password: String(values.get("password")),
      });
      if (authError) throw authError;
      router.replace("/admin");
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block space-y-2 text-xs font-medium text-slate-400">Email<input className="input" type="email" name="email" required autoComplete="username" /></label>
      <label className="block space-y-2 text-xs font-medium text-slate-400">Password<input className="input" type="password" name="password" required autoComplete="current-password" /></label>
      <div className="-mt-2 text-right"><Link href="/admin/forgot-password" className="text-xs text-blue-300 hover:text-blue-200">Forgot password?</Link></div>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      <button disabled={busy} className="button-primary w-full">{busy ? "Signing in…" : "Sign in securely"}</button>
    </form>
  );
}

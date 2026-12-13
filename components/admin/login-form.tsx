"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
      const { data } = await supabase.auth.getUser();
      const expectedEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.toLowerCase();
      if (!data.user || !expectedEmail || data.user.email?.toLowerCase() !== expectedEmail) {
        await supabase.auth.signOut();
        throw new Error("This account is not authorized to access the portfolio admin.");
      }
      if (data.user.app_metadata.role !== "admin") {
        await supabase.auth.signOut();
        throw new Error("Admin role is not enabled for this account.");
      }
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
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      <button disabled={busy} className="button-primary w-full">{busy ? "Signing in…" : "Sign in securely"}</button>
    </form>
  );
}

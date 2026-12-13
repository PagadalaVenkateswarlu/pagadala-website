"use client";

import { useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { passwordRecoverySchema } from "@/lib/schemas";

export function ForgotPasswordForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const parsed = passwordRecoverySchema.safeParse({
      email: String(formData.get("email") ?? ""),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || window.location.origin;
      const redirectTo = new URL("/admin/reset-password", siteUrl).toString();
      const { error: authError } = await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo });
      if (authError) throw authError;
      setSent(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not request a password reset.");
    } finally {
      setBusy(false);
    }
  }

  return sent ? (
    <div className="mt-6 space-y-4">
      <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-sm leading-6 text-emerald-200">
        If an account exists for that email, Supabase has sent a password reset link. Check your inbox and spam folder.
      </p>
      <Link href="/admin/login" className="button-secondary w-full">Return to sign in</Link>
    </div>
  ) : (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block space-y-2 text-xs font-medium text-slate-400">
        Account email
        <input className="input" type="email" name="email" required autoComplete="email" />
      </label>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      <button disabled={busy} className="button-primary w-full">
        {busy ? "Sending reset link…" : "Send password reset link"}
      </button>
      <Link href="/admin/login" className="block text-center text-xs text-slate-400 hover:text-white">Return to sign in</Link>
    </form>
  );
}

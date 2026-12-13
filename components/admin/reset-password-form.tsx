"use client";

import { useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { passwordResetSchema } from "@/lib/schemas";

export function ResetPasswordForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const parsed = passwordResetSchema.safeParse({
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your password and try again.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) {
        throw new Error("This reset link is invalid or expired. Request a new password reset link.");
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: parsed.data.password });
      if (updateError) throw updateError;
      setUpdated(true);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update the password.");
    } finally {
      setBusy(false);
    }
  }

  return updated ? (
    <div className="mt-6 space-y-4">
      <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-sm leading-6 text-emerald-200">
        Your password has been updated. You can now return to the dashboard.
      </p>
      <Link href="/admin/login" className="button-primary w-full">Continue to sign in</Link>
    </div>
  ) : (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block space-y-2 text-xs font-medium text-slate-400">
        New password
        <input className="input" type="password" name="password" required minLength={8} maxLength={128} autoComplete="new-password" />
      </label>
      <label className="block space-y-2 text-xs font-medium text-slate-400">
        Confirm new password
        <input className="input" type="password" name="confirmPassword" required minLength={8} maxLength={128} autoComplete="new-password" />
      </label>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      <button disabled={busy} className="button-primary w-full">
        {busy ? "Updating password…" : "Save new password"}
      </button>
      <Link href="/admin/forgot-password" className="block text-center text-xs text-slate-400 hover:text-white">Request another reset link</Link>
    </form>
  );
}

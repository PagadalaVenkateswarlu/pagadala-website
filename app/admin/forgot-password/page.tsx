import Link from "next/link";
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <div className="grid-bg pointer-events-none fixed inset-x-0 top-0 h-96" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">← Back to portfolio</Link>
        <div className="panel p-7 sm:p-8">
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-sm font-bold text-blue-300">VP</div>
          <p className="eyebrow mt-6">Account recovery</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Reset your password</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Enter the email address for your portfolio account. We’ll send a link to choose a new password.</p>
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  );
}

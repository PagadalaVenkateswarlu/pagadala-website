import { LoginForm } from "@/components/admin/login-form";
import Link from "next/link";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string }>;
}) {
  const { setup } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <div className="grid-bg pointer-events-none fixed inset-x-0 top-0 h-96" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">← Back to portfolio</Link>
        <div className="panel p-7 sm:p-8">
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-sm font-bold text-blue-300">VP</div>
          <p className="eyebrow mt-6">Private workspace</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Dashboard sign in</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Sign in with a portfolio account. Admin-role accounts can manage content; other accounts have read-only access.</p>
          {setup === "supabase" && <p role="status" className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-3 py-2.5 text-xs leading-5 text-amber-200">Sign-in is unavailable until the Supabase URL and anon key are configured.</p>}
          <LoginForm />
        </div>
      </div>
    </main>
  );
}

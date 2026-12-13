import Link from "next/link";

export function LegalPageShell({
  eyebrow,
  title,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen px-5 py-10 sm:px-8 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-slate-400 transition hover:text-white">
          ← Back to Pagadala&apos;s
        </Link>
        <header className="mt-10 border-b border-line pb-7">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
          <p className="mt-3 text-xs text-slate-500">Last updated {updated}</p>
        </header>
        <div className="legal-copy py-8">{children}</div>
        <footer className="flex flex-wrap gap-5 border-t border-line pt-5 text-xs text-slate-500">
          <Link href="/privacy" className="hover:text-slate-200">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-slate-200">Terms of Use</Link>
          <a href="mailto:Pagadalavenkateswarareddy97@gmail.com" className="hover:text-slate-200">Privacy contact</a>
        </footer>
      </article>
    </main>
  );
}

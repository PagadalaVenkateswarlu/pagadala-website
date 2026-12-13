import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, Code2, Github, Layers3, Star } from "lucide-react";
import { getGithubRepositories } from "@/lib/github";

type Props = { params: Promise<{ id: string }> };

async function getRepository(id: string) {
  const result = await getGithubRepositories();
  return {
    repository: result.repositories.find((repository) => String(repository.id) === id) ?? null,
    error: result.error,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { repository } = await getRepository(id);
  return {
    title: repository ? `${repository.name} technical deep dive — Pagadala's` : "Repository technical deep dive — Pagadala's",
    description: repository?.description ?? "Technical overview of a public GitHub repository by Venkat Pagadala.",
  };
}

export default async function GithubRepositoryDeepDivePage({ params }: Props) {
  const { id } = await params;
  const { repository, error } = await getRepository(id);

  if (!repository) {
    if (!error) notFound();

    return (
      <main className="min-h-screen px-5 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/#github" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
            <ArrowLeft size={15} /> Back to Live GitHub feed
          </Link>
          <div role="status" className="panel mt-8 border-amber-500/20 p-6 text-sm leading-6 text-amber-200">
            {error}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-10 sm:px-8 sm:py-16">
      <article className="mx-auto max-w-4xl">
        <Link href="/#github" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
          <ArrowLeft size={15} /> Back to Live GitHub feed
        </Link>

        <header className="relative mt-8 overflow-hidden rounded-3xl border border-line bg-panel p-6 shadow-glow sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-500/[0.09] blur-3xl" />
          <div className="relative grid h-12 w-12 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
            <Github size={21} />
          </div>
          <p className="eyebrow relative mt-5">Repository technical deep dive · {repository.full_name}</p>
          <h1 className="relative mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
            {repository.name}
          </h1>
          <p className="relative mt-5 max-w-3xl text-base leading-7 text-slate-300">
            {repository.description ?? "Explore this repository’s purpose, key capabilities, and technical overview."}
          </p>
          <div className="relative mt-7 flex flex-wrap gap-3">
            <Link href={`/?repository=${repository.id}#contact`} className="button-primary">
              Ask Venkat about this <ArrowUpRight size={15} />
            </Link>
            <a href={repository.html_url} target="_blank" rel="noopener noreferrer" className="button-secondary">
              <Github size={15} /> View source
            </a>
            {repository.readme_url && (
              <a href={repository.readme_url} target="_blank" rel="noopener noreferrer" className="button-secondary">
                <BookOpen size={15} /> Full README
              </a>
            )}
          </div>
        </header>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
          <section className="panel p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Layers3 size={16} className="text-blue-300" /> Technical overview
            </div>
            <ol className="mt-5 space-y-3">
              {repository.overview_points.map((point, index) => (
                <li key={`${repository.id}-${index}`} className="flex gap-4 rounded-xl border border-line bg-white/[0.02] p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-blue-500/20 bg-blue-500/[0.08] text-xs font-semibold text-blue-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="pt-1 text-sm leading-6 text-slate-300">{point}</p>
                </li>
              ))}
            </ol>
          </section>

          <aside className="panel p-6 sm:p-8">
            <h2 className="text-sm font-medium text-white">Repository details</h2>
            <dl className="mt-4 space-y-4">
              {repository.language && (
                <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                  <dt className="flex items-center gap-2 text-sm text-slate-400"><Code2 size={15} /> Primary language</dt>
                  <dd className="text-sm text-slate-200">{repository.language}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <dt className="flex items-center gap-2 text-sm text-slate-400"><Star size={15} /> Stars</dt>
                <dd className="text-sm text-slate-200">{repository.stargazers_count}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-sm text-slate-400">Default branch</dt>
                <dd className="max-w-40 truncate text-sm text-slate-200">{repository.default_branch}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </article>
    </main>
  );
}

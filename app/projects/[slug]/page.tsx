import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github, Layers3, Workflow } from "lucide-react";
import { getProjectBySlug } from "@/lib/portfolio-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await getProjectBySlug(slug);
  return {
    title: project ? `${project.title} — Pagadala's` : "Project deep dive — Pagadala's",
    description: project?.summary ?? "Technical project notes by Venkat Pagadala.",
  };
}

export default async function ProjectDeepDivePage({ params }: Props) {
  const { slug } = await params;
  const { project, error } = await getProjectBySlug(slug);

  if (error) {
    return (
      <main className="min-h-screen px-5 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
            <ArrowLeft size={15} /> Back to featured work
          </Link>
          <div role="status" className="panel mt-8 border-amber-500/20 p-6 text-sm leading-6 text-amber-200">
            {error}
          </div>
        </div>
      </main>
    );
  }

  if (!project) notFound();

  return (
    <main className="min-h-screen px-5 py-10 sm:px-8 sm:py-16">
      <article className="mx-auto max-w-4xl">
        <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
          <ArrowLeft size={15} /> Back to featured work
        </Link>

        <header className="relative mt-8 overflow-hidden rounded-3xl border border-line bg-panel p-6 shadow-glow sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-500/[0.09] blur-3xl" />
          <p className="eyebrow relative">Project deep dive · {project.slug}</p>
          <h1 className="relative mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
            {project.title}
          </h1>
          <p className="relative mt-5 max-w-3xl text-base leading-7 text-slate-300">{project.summary}</p>
          <div className="relative mt-7 flex flex-wrap gap-3">
            <Link href={`/?project=${encodeURIComponent(project.id)}#contact`} className="button-primary">
              Ask Venkat about this <ArrowUpRight size={15} />
            </Link>
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="button-secondary">
                <Github size={15} /> View source
              </a>
            )}
          </div>
        </header>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
          <section className="panel p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Layers3 size={16} className="text-blue-300" /> Engineering notes
            </div>
            <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-300">{project.explanation}</p>
          </section>

          <aside className="panel p-6 sm:p-8">
            <h2 className="text-sm font-medium text-white">Technology</h2>
            {project.tech_stack.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tech_stack.map((technology) => (
                  <span key={technology} className="rounded-full border border-line bg-white/[0.025] px-3 py-1.5 text-xs text-slate-300">
                    {technology}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">Technology details have not been published yet.</p>
            )}
          </aside>
        </div>

        {project.architecture.length > 0 && (
          <section className="mt-6">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
              <Workflow size={16} className="text-blue-300" /> Architecture & decisions
            </div>
            <ol className="grid gap-3 md:grid-cols-2">
              {project.architecture.map((decision, index) => (
                <li key={`${index}-${decision}`} className="panel flex gap-4 p-5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-blue-500/20 bg-blue-500/[0.08] text-xs font-semibold text-blue-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="pt-1 text-sm leading-6 text-slate-300">{decision}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-xs text-slate-500">Want to discuss a design choice or trade-off?</p>
          <Link href={`/?project=${encodeURIComponent(project.id)}#contact`} className="inline-flex items-center gap-2 text-sm font-medium text-blue-300 hover:text-blue-200">
            Start a conversation <ArrowUpRight size={15} />
          </Link>
        </footer>
      </article>
    </main>
  );
}

import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Clock3,
  Code2,
  ExternalLink,
  FileText,
  Github,
  Layers3,
  Linkedin,
  LockKeyhole,
  Mail,
  Phone,
  Star,
  Stethoscope,
  UserRound,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import { Sidebar } from "@/components/sidebar";
import { SectionHeading } from "@/components/section-heading";
import { ContactForm } from "@/components/contact-form";
import { DEFAULT_CONTACT_PROFILE } from "@/lib/contact-profile";
import { getContactProfile, getDocuments, getProjects, getRoadmap } from "@/lib/portfolio-data";
import { getGithubRepositories } from "@/lib/github";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function githubRepositoryPath(url: string | null) {
  const match = url?.match(/^https?:\/\/(?:www\.)?github\.com\/([^/?#]+\/[^/?#]+)/i);
  return match?.[1].replace(/\.git$/i, "").toLowerCase() ?? null;
}

function DataNotice({ messages }: { messages: (string | null)[] }) {
  const unique = [...new Set(messages.filter((message): message is string => Boolean(message)))];
  if (!unique.length) return null;
  return (
    <div role="status" className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-sm text-amber-200/90">
      Portfolio setup: {unique.join(" ")}
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="card-interactive group p-5 sm:p-6">
      <Link href={`/projects/${project.slug}`} className="card-link-layer" aria-label={`Read the technical deep dive for ${project.title}`}>
        <span className="sr-only">Read the technical deep dive for {project.title}</span>
      </Link>
      <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 bg-blue-500/[0.07] blur-3xl transition group-hover:bg-blue-500/[0.12]" />
      <div className="card-link-content">
        <div className="flex items-start justify-between gap-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
            <Stethoscope size={19} />
          </div>
          {project.github_url && (
            <a href={project.github_url} target="_blank" rel="noopener noreferrer" aria-label="Open project source on GitHub" className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white">
              <Github size={17} />
            </a>
          )}
        </div>
        <div className="mt-5">
          <h3 className="text-lg font-semibold text-white">{project.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">{project.summary}</p>
          <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-300">{project.explanation}</p>
        </div>
        {project.architecture.length > 0 && (
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {project.architecture.map((item) => (
              <div key={item} className="flex gap-2 rounded-lg bg-white/[0.025] px-3 py-2.5 text-xs leading-5 text-slate-400">
                <Workflow size={14} className="mt-0.5 shrink-0 text-blue-400" /> {item}
              </div>
            ))}
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {project.tech_stack.map((tech) => (
            <span key={tech} className="rounded-full border border-line bg-white/[0.025] px-2.5 py-1 text-[11px] text-slate-400">{tech}</span>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-2 text-sm font-medium text-blue-300 hover:text-blue-200">
            Read the technical deep dive <ArrowUpRight size={15} />
          </Link>
          <Link href={`/?project=${encodeURIComponent(project.id)}#contact`} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
            Ask Venkat <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string | string[]; repository?: string | string[] }>;
}) {
  const query = await searchParams;
  const [projectsResult, roadmapResult, documentsResult, githubResult, contactProfileResult] = await Promise.all([
    getProjects(),
    getRoadmap(),
    getDocuments(),
    getGithubRepositories(),
    getContactProfile(),
  ]);
  const projects = projectsResult.rows;
  const roadmap = roadmapResult.rows;
  const documents = documentsResult.rows;
  const github = githubResult.repositories;
  const contactProfile = contactProfileResult.profile ?? DEFAULT_CONTACT_PROFILE;
  const requestedProject = typeof query.project === "string" ? query.project : "";
  const requestedRepository = typeof query.repository === "string" ? query.repository : "";
  const initialSelectedProject = projects.some((project) => project.id === requestedProject)
    ? requestedProject
    : github.some((repository) => String(repository.id) === requestedRepository)
      ? `github:${requestedRepository}`
      : "";
  const supabaseErrors = [projectsResult.error, roadmapResult.error, documentsResult.error, contactProfileResult.error];

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="lg:pl-[264px]">
        <div className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-6 sm:px-8 lg:px-12 lg:pt-12">
          <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[540px]" />
          <DataNotice messages={[...supabaseErrors, githubResult.error]} />

          <section id="overview" className="relative scroll-mt-24">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-1.5 text-emerald-300">
                <LockKeyhole size={12} /> Security-first · HTTPS ready
              </span>
              <span className="rounded-full border border-line bg-white/[0.025] px-3 py-1.5">Senior AI FullStack Engineer</span>
            </div>
            <div className="mt-8 max-w-4xl">
              <p className="eyebrow">Portfolio / 2026</p>
              <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl">
                Building useful things<br className="hidden sm:block" /> with <span className="text-blue-400">thoughtful engineering.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
                Hello, I&apos;m <span className="font-medium text-slate-200">Venkat Pagadala</span> — I design and build reliable software, from healthcare platforms to developer tools. Here&apos;s how I think through the work.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#projects" className="button-primary">Explore my work <ArrowDown size={15} /></a>
                <a href="https://github.com/PagadalaVenkateswarlu" target="_blank" rel="noopener noreferrer" className="button-secondary">
                  <Github size={16} /> GitHub <ExternalLink size={13} className="text-slate-500" />
                </a>
              </div>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {[
                { label: "Public repositories", value: github.length, note: "Live from GitHub", icon: Code2, href: "#github" },
                { label: "Published documents", value: documents.length, note: "In the document vault", icon: FileText, href: "#documents" },
                { label: "Upcoming builds", value: roadmap.length, note: "On the roadmap", icon: Layers3, href: "#roadmap" },
              ].map(({ label, value, note, icon: Icon, href }) => (
                <a key={label} href={href} className="card-interactive flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="mt-1 text-3xl font-semibold tracking-tight text-white">{value}</p>
                    <p className="mt-1 text-[11px] text-slate-600">{note}</p>
                  </div>
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white/[0.03] text-slate-400"><Icon size={18} /></span>
                </a>
              ))}
            </div>
          </section>

          <section className="mt-16">
            <SectionHeading id="projects" eyebrow="Selected work" title="Featured explanations" description="A closer look at the product thinking, system design, and technical decisions behind my work." />
            {projects.length ? (
              <div className="grid gap-4 xl:grid-cols-2">{projects.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
            ) : (
              <div className="panel flex gap-4 p-6">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-300"><Stethoscope size={18} /></div>
                <div><h3 className="font-medium text-white">Medicine application</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">The healthcare platform project is pre-seeded in <code className="text-slate-300">supabase/schema.sql</code>. Configure Supabase and run the schema to publish its complete architecture notes.</p></div>
              </div>
            )}
          </section>

          <section className="mt-16">
            <SectionHeading id="github" eyebrow="Open source" title="Live GitHub feed" description="A clear five-point overview of every public repository, based on its project purpose and documented features." />
            {github.length ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {github.map((repo) => {
                  const linkedProject = projects.find(
                    (project) => githubRepositoryPath(project.github_url) === repo.full_name.toLowerCase(),
                  );
                  const deepDiveHref = linkedProject
                    ? `/projects/${linkedProject.slug}`
                    : `/projects/github/${repo.id}`;
                  return (
                    <article key={repo.id} className="card-interactive flex h-full flex-col p-5">
                      <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="card-link-layer" aria-label={`Open ${repo.name} repository on GitHub`}>
                        <span className="sr-only">Open {repo.name} repository on GitHub</span>
                      </a>
                      <div className="card-link-content flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="flex items-center gap-2 text-sm font-medium text-slate-100"><Github size={15} className="shrink-0 text-slate-500" />{repo.name}</h3>
                          <a href={repo.html_url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${repo.name} repository on GitHub`} className="rounded-md p-1 text-slate-500 hover:text-blue-300">
                            <ArrowUpRight size={15} />
                          </a>
                        </div>
                        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-300">Project overview</p>
                        <ol className="mt-3 space-y-2.5">
                          {repo.overview_points.map((point, index) => (
                            <li key={`${repo.id}-${index}`} className="flex items-start gap-2.5 text-sm leading-5 text-slate-400">
                              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-500/10 text-[10px] font-semibold text-blue-300">{index + 1}</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ol>
                        <div className="mt-auto border-t border-line pt-4">
                          <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                            <span className="font-semibold uppercase tracking-[0.14em]">Explore this project</span>
                            <span className="flex shrink-0 items-center gap-1.5"><Star size={13} />{repo.stargazers_count}</span>
                          </div>
                          <div className="mt-3 grid gap-2">
                            <Link href={deepDiveHref} className="button-primary button-compact w-full">
                              Read the technical deep dive <ArrowUpRight size={13} />
                            </Link>
                            <Link href={`/?repository=${repo.id}#contact`} className="button-secondary button-compact w-full">
                              Ask Venkat <ArrowUpRight size={13} />
                            </Link>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                            {repo.readme_url && <a href={repo.readme_url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-blue-300">Full README</a>}
                            <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-blue-300">Open repository</a>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : <div className="panel p-5 text-sm text-slate-500">Repositories will appear here when the GitHub feed is available.</div>}
          </section>

          <section className="mt-16">
            <SectionHeading id="roadmap" eyebrow="What's next" title="Upcoming roadmap" description="A transparent look at the experiments and products currently taking shape." />
            {roadmap.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {roadmap.map((item) => (
                  <article key={item.id} className="card-interactive p-5">
                    <a
                      href={item.github_url ?? "#contact"}
                      target={item.github_url ? "_blank" : undefined}
                      rel={item.github_url ? "noopener noreferrer" : undefined}
                      className="card-link-layer"
                      aria-label={item.github_url ? `Open tracking repository for ${item.title}` : `Ask about ${item.title}`}
                    >
                      <span className="sr-only">{item.github_url ? `Open tracking repository for ${item.title}` : `Ask about ${item.title}`}</span>
                    </a>
                    <div className="card-link-content">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${item.status === "in_progress" ? "bg-blue-500/10 text-blue-300" : "bg-amber-500/10 text-amber-300"}`}>{item.status === "in_progress" ? "In development" : "Architecture phase"}</span>
                        {item.target_quarter && <span className="flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={13} />{item.target_quarter}</span>}
                      </div>
                      <h3 className="mt-4 font-medium text-white">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-400">{item.summary}</p>
                      {item.github_url && <a className="mt-4 inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-blue-200" href={item.github_url} target="_blank" rel="noopener noreferrer">Tracking repository <ArrowUpRight size={13} /></a>}
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="panel p-5 text-sm text-slate-500">No upcoming builds have been published yet.</div>}
          </section>

          <section className="mt-16">
            <SectionHeading id="documents" eyebrow="Reference library" title="Document vault" description="Architecture notes and project references available to read or download." />
            {documents.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {documents.map((document) => {
                  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
                  const downloadUrl = supabaseUrl
                    ? `${supabaseUrl}/storage/v1/object/public/documents/${document.storage_path.split("/").map(encodeURIComponent).join("/")}`
                    : "#";
                  return (
                    <a key={document.id} href={downloadUrl} target="_blank" rel="noopener noreferrer" className="card-interactive flex items-center gap-4 p-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-white/[0.03] text-blue-300"><BookOpen size={18} /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-white">{document.title}</span><span className="mt-1 block truncate text-xs text-slate-500">{document.description || document.file_name}</span><span className="mt-1 block text-[11px] text-slate-600">{formatBytes(document.size_bytes)} · {new Date(document.created_at).toLocaleDateString()}</span></span>
                      <ArrowUpRight size={16} className="shrink-0 text-slate-600" />
                    </a>
                  );
                })}
              </div>
            ) : <div className="panel p-5 text-sm text-slate-500">Documents published to the vault will be listed here.</div>}
          </section>

          <section className="mt-16">
            <SectionHeading id="contact" eyebrow="Start a conversation" title="Tell me about your project" description="Share what you’re building, the challenges you’re solving, and the kind of help or explanation you’re looking for." />
            <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
              <div className="space-y-4 lg:flex lg:h-full lg:flex-col lg:gap-4 lg:space-y-0">
                <article className="panel p-5 sm:p-6 lg:flex lg:flex-1 lg:flex-col lg:justify-center">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300"><Mail size={17} /></span>
                    <div><h3 className="font-semibold text-white">Direct contact</h3><p className="text-xs text-slate-500">Contact Venkat directly</p></div>
                  </div>
                  <div className="mt-5 border-t border-line pt-4">
                    <p className="flex items-center gap-2 text-sm font-medium text-white"><UserRound size={15} className="text-slate-500" />{contactProfile?.full_name ?? "Venkat Pagadala"}</p>
                    <p className="mt-1 pl-[23px] text-xs text-slate-500">{contactProfile?.headline ?? "Senior AI FullStack Engineer"}</p>
                    <div className="mt-4 space-y-3 text-sm">
                      {contactProfile?.email && <a href={`mailto:${contactProfile.email}`} className="flex items-center gap-2 break-all text-blue-300 hover:text-blue-200"><Mail size={14} className="shrink-0" />{contactProfile.email}</a>}
                      {contactProfile?.phone && <a href={`tel:${encodeURIComponent(contactProfile.phone)}`} className="flex items-center gap-2 text-slate-300 hover:text-white"><Phone size={14} className="shrink-0 text-emerald-300" />{contactProfile.phone}</a>}
                      {contactProfile?.linkedin_url && <a href={contactProfile.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 break-all text-blue-300 hover:text-blue-200"><Linkedin size={14} className="shrink-0" />LinkedIn profile</a>}
                      {!contactProfile?.email && !contactProfile?.phone && !contactProfile?.linkedin_url && (
                        <p className="text-xs leading-5 text-slate-500">Direct contact links will appear here when added. You can reach out using the project inquiry form.</p>
                      )}
                    </div>
                  </div>
                </article>
                <article className="panel p-5 sm:p-6 lg:flex lg:flex-1 lg:flex-col lg:justify-center">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/[0.07] text-blue-300"><Clock3 size={17} /></span>
                    <div><h3 className="font-semibold text-white">What happens next</h3><p className="text-xs text-slate-500">{contactProfile?.response_time ?? "I typically reply within 1–2 business days."}</p></div>
                  </div>
                  <ol className="mt-5 space-y-3 border-t border-line pt-4 text-xs leading-5 text-slate-400">
                    <li className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-500/15 text-[10px] font-semibold text-blue-300">1</span>You’ll see a confirmation and reference after a successful submission.</li>
                    <li className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-500/15 text-[10px] font-semibold text-blue-300">2</span>I review your project goals, tools, and questions.</li>
                    <li className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-500/15 text-[10px] font-semibold text-blue-300">3</span>I follow up using the email address you provide.</li>
                  </ol>
                </article>
              </div>
              <ContactForm
                projects={projects.map(({ id, title }) => ({ id, title }))}
                repositories={github.map(({ id, name, full_name }) => ({ id, name, full_name }))}
                initialSelectedProject={initialSelectedProject}
              />
            </div>
          </section>

          <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-slate-600">
            <span>© {new Date().getFullYear()} Venkat Pagadala · Pagadala&apos;s</span>
            <div className="flex flex-wrap items-center gap-4">
              <a href="/privacy" className="hover:text-slate-300">Privacy</a>
              <a href="/terms" className="hover:text-slate-300">Terms</a>
              <a href="https://github.com/PagadalaVenkateswarlu" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-slate-300"><Github size={13} /> GitHub</a>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}

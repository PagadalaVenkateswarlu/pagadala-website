"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { DEFAULT_CONTACT_PROFILE } from "@/lib/contact-profile";
import type { ContactProfile, Inquiry, Project, RoadmapProject, VaultDocument } from "@/lib/types";
import { ArrowLeft, Check, FileText, FolderKanban, Github, LogOut, Mail, Plus, Trash2, Upload, UserRound } from "lucide-react";

type Tab = "projects" | "roadmap" | "documents" | "inquiries" | "contact";
type Message = { text: string; error: boolean } | null;
type GitHubImportResult = { projects: Project[]; skippedCount: number; skippedNames: string[] };
type ProjectForm = {
  title: string;
  slug: string;
  summary: string;
  explanation: string;
  architecture: string;
  tech_stack: string;
  github_url: string;
  featured: boolean;
};
type RoadmapForm = {
  title: string;
  summary: string;
  status: RoadmapProject["status"];
  target_quarter: string;
  github_url: string;
};

const blankProject: ProjectForm = {
  title: "",
  slug: "",
  summary: "",
  explanation: "",
  architecture: "",
  tech_stack: "",
  github_url: "",
  featured: true,
};
const blankRoadmap: RoadmapForm = {
  title: "",
  summary: "",
  status: "planned",
  target_quarter: "",
  github_url: "",
};
const blankContactProfile: ContactProfile = {
  ...DEFAULT_CONTACT_PROFILE,
  headline: "Senior AI FullStack Engineer",
};

async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const response = await fetch(url, {
    method,
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.error ?? "The request failed.");
  return payload as T;
}

function splitList(value: string) {
  return value.split(/\n|,/).map((item) => item.trim()).filter(Boolean);
}

function humanize(value: string | null) {
  return value
    ? value.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ")
    : "";
}

export function AdminDashboard({
  initialProjects,
  initialRoadmap,
  initialDocuments,
  initialInquiries,
  initialContactProfile,
  email,
  isAdmin,
}: {
  initialProjects: Project[];
  initialRoadmap: RoadmapProject[];
  initialDocuments: VaultDocument[];
  initialInquiries: Inquiry[];
  initialContactProfile: ContactProfile | null;
  email: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("projects");
  const [projects, setProjects] = useState(initialProjects);
  const [roadmap, setRoadmap] = useState(initialRoadmap);
  const [documents, setDocuments] = useState(initialDocuments);
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [contactProfile, setContactProfile] = useState(initialContactProfile ?? blankContactProfile);
  const [projectForm, setProjectForm] = useState<ProjectForm>(blankProject);
  const [roadmapForm, setRoadmapForm] = useState<RoadmapForm>(blankRoadmap);
  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [editingRoadmap, setEditingRoadmap] = useState<string | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);
  const [inquiryFilter, setInquiryFilter] = useState<"all" | Inquiry["status"]>("all");
  const [draggingFile, setDraggingFile] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("");
  const pendingCount = useMemo(() => inquiries.filter((item) => item.status === "pending").length, [inquiries]);
  const filteredInquiries = inquiries.filter((item) => inquiryFilter === "all" || item.status === inquiryFilter);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Something went wrong.", error: true });
    } finally {
      setBusy(false);
    }
  }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(async () => {
      const payload = {
        ...projectForm,
        architecture: splitList(projectForm.architecture),
        tech_stack: splitList(projectForm.tech_stack),
        github_url: projectForm.github_url || null,
      };
      const saved = await api<Project>(
        editingProject ? `/api/admin/projects/${editingProject}` : "/api/admin/projects",
        editingProject ? "PATCH" : "POST",
        payload,
      );
      setProjects((current) => editingProject
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setProjectForm(blankProject);
      setEditingProject(null);
      setMessage({ text: "Project saved.", error: false });
    });
  }

  async function importGitHubProjects() {
    await run(async () => {
      const result = await api<GitHubImportResult>("/api/admin/projects/import-github", "POST");
      setProjects((current) => [...result.projects, ...current]);
      const skippedDetails = result.skippedNames.length
        ? ` Existing or conflicting records: ${result.skippedNames.join(", ")}${result.skippedCount > result.skippedNames.length ? ", …" : ""}.`
        : "";
      const text = result.projects.length
        ? `Imported ${result.projects.length} GitHub ${result.projects.length === 1 ? "repository" : "repositories"} as drafts.`
        : result.skippedCount
          ? "No new GitHub repositories were imported."
          : "No public GitHub repositories were available to import.";
      setMessage({
        text: `${text}${result.skippedCount ? ` ${result.skippedCount} skipped.` : ""}${skippedDetails}`,
        error: false,
      });
    });
  }

  function editProject(project: Project) {
    setEditingProject(project.id);
    setProjectForm({
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      explanation: project.explanation,
      architecture: project.architecture.join("\n"),
      tech_stack: project.tech_stack.join(", "),
      github_url: project.github_url ?? "",
      featured: project.featured,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProject(project: Project) {
    if (!window.confirm(`Delete “${project.title}”?`)) return;
    await run(async () => {
      await api(`/api/admin/projects/${project.id}`, "DELETE");
      setProjects((current) => current.filter((item) => item.id !== project.id));
    });
  }

  async function saveRoadmap(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(async () => {
      const payload = { ...roadmapForm, target_quarter: roadmapForm.target_quarter || null, github_url: roadmapForm.github_url || null };
      const saved = await api<RoadmapProject>(
        editingRoadmap ? `/api/admin/roadmap/${editingRoadmap}` : "/api/admin/roadmap",
        editingRoadmap ? "PATCH" : "POST",
        payload,
      );
      setRoadmap((current) => editingRoadmap
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setRoadmapForm(blankRoadmap);
      setEditingRoadmap(null);
      setMessage({ text: "Roadmap item saved.", error: false });
    });
  }

  async function deleteRoadmap(item: RoadmapProject) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    await run(async () => {
      await api(`/api/admin/roadmap/${item.id}`, "DELETE");
      setRoadmap((current) => current.filter((entry) => entry.id !== item.id));
    });
  }

  async function uploadDocument(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    await run(async () => {
      const uploaded = await api<VaultDocument>("/api/admin/documents", "POST", values);
      setDocuments((current) => [uploaded, ...current]);
      form.reset();
      setSelectedFileName("");
      setMessage({ text: "Document uploaded and published.", error: false });
    });
  }

  async function deleteDocument(document: VaultDocument) {
    if (!window.confirm(`Delete “${document.title}” and its uploaded file?`)) return;
    await run(async () => {
      await api("/api/admin/documents", "DELETE", { id: document.id });
      setDocuments((current) => current.filter((item) => item.id !== document.id));
    });
  }

  async function updateInquiry(inquiry: Inquiry) {
    const status = inquiry.status === "pending" ? "answered" : "pending";
    await run(async () => {
      const updated = await api<Inquiry>(`/api/admin/inquiries/${inquiry.id}`, "PATCH", { status });
      setInquiries((current) => current.map((item) => item.id === updated.id ? updated : item));
    });
  }

  async function saveContactProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(async () => {
      const saved = await api<ContactProfile>("/api/admin/contact-profile", "PUT", {
        full_name: contactProfile.full_name,
        headline: contactProfile.headline,
        email: contactProfile.email?.trim() || null,
        phone: contactProfile.phone?.trim() || null,
        linkedin_url: contactProfile.linkedin_url?.trim() || null,
        response_time: contactProfile.response_time,
      });
      setContactProfile(saved);
      setMessage({ text: "Public contact profile saved.", error: false });
      router.refresh();
    });
  }

  async function signOut() {
    const { error } = await createSupabaseBrowserClient().auth.signOut();
    if (error) setMessage({ text: error.message, error: true });
    else {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof FolderKanban }[] = [
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "roadmap", label: "Roadmap", icon: Check },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "inquiries", label: "Inbox", icon: Mail },
    { id: "contact", label: "Contact profile", icon: UserRound },
  ];

  return (
    <main className="min-h-screen">
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 pl-5 pr-16 py-4 sm:px-8 sm:pr-20">
          <div><Link href="/" className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-white"><ArrowLeft size={13} /> Portfolio</Link><h1 className="mt-1 text-lg font-semibold text-white">Admin workspace</h1></div>
          <div className="flex items-center gap-3"><span className="hidden text-xs text-slate-500 sm:block">{email}</span><button onClick={signOut} className="button-secondary button-compact"><LogOut size={14} /> Sign out</button></div>
        </div>
      </header>
      {!isAdmin && (
        <div className="mx-auto max-w-7xl px-5 pt-5 sm:px-8">
          <p role="status" className="rounded-xl border border-blue-500/20 bg-blue-500/[0.06] px-4 py-3 text-sm text-blue-300">
            Read-only access. Only admin-role accounts can make changes.
          </p>
        </div>
      )}
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Featured projects", projects.filter((project) => project.featured).length],
            ["Draft projects", projects.filter((project) => !project.featured).length],
            ["Upcoming builds", roadmap.filter((item) => item.status !== "completed").length],
            ["Pending inquiries", pendingCount],
          ].map(([label, count]) => (
            <div className="panel p-4" key={label}><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold text-white">{count}</p></div>
          ))}
        </div>
        <div className="mt-8 flex gap-1 overflow-x-auto border-b border-line">
          {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm ${tab === id ? "border-blue-400 text-blue-300" : "border-transparent text-slate-500 hover:text-slate-200"}`}><Icon size={15} />{label}{id === "inquiries" && pendingCount > 0 && <span className="rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-300">{pendingCount}</span>}</button>)}
        </div>
        {message && <div role="status" className={`mt-5 rounded-xl border px-4 py-3 text-sm ${message.error ? "border-rose-500/20 bg-rose-500/[0.06] text-rose-300" : "border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-300"}`}>{message.text}</div>}

        {tab === "projects" && <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1fr_1fr]">
          {isAdmin && <form onSubmit={saveProject} className="panel space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-medium text-white">{editingProject ? "Edit project" : "Manage projects"}</h2>
              {editingProject ? (
                <button type="button" className="text-xs text-slate-500" onClick={() => { setEditingProject(null); setProjectForm(blankProject); }}>Cancel edit</button>
              ) : (
                <button type="button" disabled={busy} onClick={() => void importGitHubProjects()} className="button-secondary button-compact">
                  <Github size={14} /> Import GitHub repos as drafts
                </button>
              )}
            </div>
            {!editingProject && <p className="text-xs leading-5 text-slate-500">Imports missing public repositories into Supabase without publishing them.</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input" placeholder="Project title" value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} required minLength={2} maxLength={120} />
              <input className="input" placeholder="url-friendly-slug" value={projectForm.slug} onChange={(e) => setProjectForm({ ...projectForm, slug: e.target.value })} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
            </div>
            <textarea className="input min-h-20" placeholder="Short summary" value={projectForm.summary} onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })} required minLength={10} maxLength={500} />
            <textarea className="input min-h-32" placeholder="Detailed technical explanation" value={projectForm.explanation} onChange={(e) => setProjectForm({ ...projectForm, explanation: e.target.value })} required minLength={20} maxLength={10000} />
            <textarea className="input min-h-20" placeholder="Architecture highlights, one per line" value={projectForm.architecture} onChange={(e) => setProjectForm({ ...projectForm, architecture: e.target.value })} />
            <input className="input" placeholder="Tech stack, comma-separated" value={projectForm.tech_stack} onChange={(e) => setProjectForm({ ...projectForm, tech_stack: e.target.value })} />
            <input className="input" type="url" placeholder="GitHub URL (optional)" value={projectForm.github_url} onChange={(e) => setProjectForm({ ...projectForm, github_url: e.target.value })} />
            <label className="flex items-center gap-2 text-sm text-slate-400"><input type="checkbox" checked={projectForm.featured} onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })} /> Publish as featured</label>
            <button disabled={busy} className="button-primary"><Plus size={15} />{editingProject ? "Save changes" : "Create project"}</button>
          </form>}
          <div className={`space-y-3 ${isAdmin ? "" : "xl:col-span-2"}`}>{projects.map((project) => <article key={project.id} className="panel flex items-start justify-between gap-3 p-4"><div><div className="flex flex-wrap items-center gap-2"><p className="font-medium text-white">{project.title}</p><span className={`rounded-full border px-2 py-0.5 text-[10px] ${project.featured ? "border-blue-400/20 bg-blue-400/[0.06] text-blue-300" : "border-amber-400/20 bg-amber-400/[0.06] text-amber-300"}`}>{project.featured ? "Featured" : "Draft"}</span></div><p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{project.summary}</p></div>{isAdmin && <div className="flex shrink-0 gap-2"><button onClick={() => editProject(project)} className="button-secondary button-compact">Edit</button><button aria-label={`Delete ${project.title}`} onClick={() => deleteProject(project)} className="rounded-lg border border-line p-2 text-slate-500 hover:text-rose-300"><Trash2 size={14} /></button></div>}</article>)}{projects.length === 0 && <div className="panel p-5 text-sm text-slate-500">No projects yet.</div>}</div>
        </div>}

        {tab === "roadmap" && <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1fr_1fr]">
          {isAdmin && <form onSubmit={saveRoadmap} className="panel space-y-3 p-5">
            <div className="flex items-center justify-between"><h2 className="font-medium text-white">{editingRoadmap ? "Edit roadmap item" : "Add roadmap item"}</h2>{editingRoadmap && <button type="button" className="text-xs text-slate-500" onClick={() => { setEditingRoadmap(null); setRoadmapForm(blankRoadmap); }}>Cancel edit</button>}</div>
            <input className="input" placeholder="Project title" value={roadmapForm.title} onChange={(e) => setRoadmapForm({ ...roadmapForm, title: e.target.value })} required minLength={2} maxLength={120} />
            <textarea className="input min-h-24" placeholder="Technical summary" value={roadmapForm.summary} onChange={(e) => setRoadmapForm({ ...roadmapForm, summary: e.target.value })} required minLength={10} maxLength={1000} />
            <div className="grid gap-3 sm:grid-cols-2"><select className="input" value={roadmapForm.status} onChange={(e) => setRoadmapForm({ ...roadmapForm, status: e.target.value as RoadmapProject["status"] })}><option value="planned">Planned</option><option value="in_progress">In Progress</option><option value="completed">Completed</option></select><input className="input" placeholder="Target quarter, e.g. Q3 2026" value={roadmapForm.target_quarter} onChange={(e) => setRoadmapForm({ ...roadmapForm, target_quarter: e.target.value })} maxLength={40} /></div>
            <input className="input" type="url" placeholder="GitHub tracking URL (optional)" value={roadmapForm.github_url} onChange={(e) => setRoadmapForm({ ...roadmapForm, github_url: e.target.value })} />
            <button disabled={busy} className="button-primary"><Plus size={15} />{editingRoadmap ? "Save changes" : "Add roadmap item"}</button>
          </form>}
          <div className={`space-y-3 ${isAdmin ? "" : "xl:col-span-2"}`}>{roadmap.map((item) => <article key={item.id} className="panel flex items-start justify-between gap-3 p-4"><div><p className="font-medium text-white">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.status.replace("_", " ")}{item.target_quarter ? ` · ${item.target_quarter}` : ""}</p></div>{isAdmin && <div className="flex shrink-0 gap-2"><button onClick={() => { setEditingRoadmap(item.id); setRoadmapForm({ title: item.title, summary: item.summary, status: item.status, target_quarter: item.target_quarter ?? "", github_url: item.github_url ?? "" }); }} className="button-secondary button-compact">Edit</button><button aria-label={`Delete ${item.title}`} onClick={() => deleteRoadmap(item)} className="rounded-lg border border-line p-2 text-slate-500 hover:text-rose-300"><Trash2 size={14} /></button></div>}</article>)}{roadmap.length === 0 && <div className="panel p-5 text-sm text-slate-500">No roadmap items yet.</div>}</div>
        </div>}

        {tab === "documents" && <div className="mt-6 grid items-start gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          {isAdmin && <form onSubmit={uploadDocument} className="panel space-y-4 p-5">
            <div><h2 className="font-medium text-white">Upload a document</h2><p className="mt-1 text-xs leading-5 text-slate-500">PDF or Markdown, maximum 10 MB. Files are publicly downloadable.</p></div>
            <label
              onDragOver={(event) => { event.preventDefault(); setDraggingFile(true); }}
              onDragLeave={() => setDraggingFile(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDraggingFile(false);
                const file = event.dataTransfer.files[0];
                const input = event.currentTarget.querySelector('input[type="file"]') as HTMLInputElement | null;
                if (file && input) {
                  const transfer = new DataTransfer();
                  transfer.items.add(file);
                  input.files = transfer.files;
                  setSelectedFileName(file.name);
                }
              }}
              className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-4 py-8 text-center transition ${draggingFile ? "border-blue-400 bg-blue-500/[0.06]" : "border-slate-700 bg-white/[0.02] hover:border-blue-500/50"}`}
            >
              <Upload size={19} className="text-blue-300" /><span className="mt-2 text-sm text-slate-300">{selectedFileName || "Drop a file here or choose one"}</span><span className="mt-1 text-xs text-slate-600">PDF / MD · up to 10 MB</span>
              <input className="sr-only" type="file" name="file" accept=".pdf,.md,application/pdf,text/markdown,text/plain" onChange={(event) => setSelectedFileName(event.target.files?.[0]?.name ?? "")} required />
            </label>
            <input className="input" name="title" placeholder="Document title" required minLength={2} maxLength={120} />
            <textarea className="input min-h-20" name="description" placeholder="Short description (optional)" maxLength={500} />
            <button disabled={busy} className="button-primary"><Upload size={15} />Upload and publish</button>
          </form>}
          <div className={`space-y-3 ${isAdmin ? "" : "xl:col-span-2"}`}>{documents.map((document) => <article key={document.id} className="panel flex items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="truncate font-medium text-white">{document.title}</p><p className="mt-1 truncate text-xs text-slate-500">{document.file_name} · {(document.size_bytes / 1024).toFixed(0)} KB</p></div>{isAdmin && <button aria-label={`Delete ${document.title}`} onClick={() => deleteDocument(document)} className="rounded-lg border border-line p-2 text-slate-500 hover:text-rose-300"><Trash2 size={14} /></button>}</article>)}{documents.length === 0 && <div className="panel p-5 text-sm text-slate-500">No documents uploaded yet.</div>}</div>
        </div>}

        {tab === "inquiries" && <div className="mt-6 space-y-3">
          <div className="flex justify-end"><select aria-label="Filter inquiries" className="input max-w-48" value={inquiryFilter} onChange={(event) => setInquiryFilter(event.target.value as typeof inquiryFilter)}><option value="all">All inquiries</option><option value="pending">Pending</option><option value="answered">Answered</option></select></div>
          {filteredInquiries.map((inquiry) => (
            <article key={inquiry.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-white">{inquiry.name} <a href={`mailto:${inquiry.email}`} className="font-normal text-blue-300 hover:text-blue-200">· {inquiry.email}</a></p>
                  <p className="mt-1 text-xs text-blue-300">{inquiry.selected_project}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    {inquiry.phone && <a href={`tel:${encodeURIComponent(inquiry.phone)}`} className="hover:text-slate-300">{inquiry.phone}</a>}
                    {inquiry.company && <span>{inquiry.company}</span>}
                    <span>{humanize(inquiry.service_interest)}</span>
                    {inquiry.business_stage && <span>{humanize(inquiry.business_stage)}</span>}
                  </div>
                </div>
                {isAdmin && <button disabled={busy} onClick={() => updateInquiry(inquiry)} className={`rounded-full px-3 py-1.5 text-xs ${inquiry.status === "pending" ? "bg-amber-500/10 text-amber-300" : "bg-emerald-500/10 text-emerald-300"}`}>{inquiry.status === "pending" ? "Mark answered" : "Answered · mark pending"}</button>}
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{inquiry.message}</p>
              <p className="mt-3 text-[11px] text-slate-600">{new Date(inquiry.created_at).toLocaleString()}</p>
            </article>
          ))}
          {filteredInquiries.length === 0 && <div className="panel p-6 text-sm text-slate-500">No inquiries match this filter.</div>}
        </div>}

        {tab === "contact" && <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_0.8fr]">
          {isAdmin && <form onSubmit={saveContactProfile} className="panel space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="font-medium text-white">Edit public contact details</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">These details are shown on the public Contact Venkat section. Leave optional links blank if you do not want them published.</p>
            </div>
            <label className="block space-y-2 text-xs font-medium text-slate-400">
              Full name
              <input className="input" value={contactProfile.full_name} onChange={(event) => setContactProfile((current) => ({ ...current, full_name: event.target.value }))} required minLength={2} maxLength={100} />
            </label>
            <label className="block space-y-2 text-xs font-medium text-slate-400">
              Professional headline
              <input className="input" value={contactProfile.headline} onChange={(event) => setContactProfile((current) => ({ ...current, headline: event.target.value }))} required minLength={2} maxLength={120} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-2 text-xs font-medium text-slate-400">
                Public email
                <input className="input" type="email" autoComplete="email" value={contactProfile.email ?? ""} onChange={(event) => setContactProfile((current) => ({ ...current, email: event.target.value || null }))} maxLength={254} />
              </label>
              <label className="space-y-2 text-xs font-medium text-slate-400">
                Public phone
                <input className="input" type="tel" autoComplete="tel" value={contactProfile.phone ?? ""} onChange={(event) => setContactProfile((current) => ({ ...current, phone: event.target.value || null }))} maxLength={40} />
              </label>
            </div>
            <label className="block space-y-2 text-xs font-medium text-slate-400">
              LinkedIn profile URL
              <input className="input" type="url" value={contactProfile.linkedin_url ?? ""} onChange={(event) => setContactProfile((current) => ({ ...current, linkedin_url: event.target.value || null }))} placeholder="https://www.linkedin.com/in/your-profile" />
            </label>
            <label className="block space-y-2 text-xs font-medium text-slate-400">
              Response time
              <input className="input" value={contactProfile.response_time} onChange={(event) => setContactProfile((current) => ({ ...current, response_time: event.target.value }))} required minLength={2} maxLength={160} placeholder="I typically reply within 1–2 business days." />
            </label>
            <button disabled={busy} className="button-primary"><Check size={15} />Save public contact details</button>
          </form>}
          <article className={`panel p-5 sm:p-6 ${isAdmin ? "" : "lg:col-span-2"}`}>
            <h2 className="font-medium text-white">Public contact preview</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">This is the information visitors can see in the Contact Venkat section.</p>
            <div className="mt-5 border-t border-line pt-4">
              <p className="font-medium text-white">{contactProfile.full_name}</p>
              <p className="mt-1 text-sm text-slate-400">{contactProfile.headline}</p>
              <div className="mt-4 space-y-2 text-sm">
                {contactProfile.email && <p className="break-all text-blue-300">{contactProfile.email}</p>}
                {contactProfile.phone && <p className="text-slate-300">{contactProfile.phone}</p>}
                {contactProfile.linkedin_url && <a href={contactProfile.linkedin_url} target="_blank" rel="noopener noreferrer" className="block break-all text-blue-300 hover:text-blue-200">LinkedIn profile</a>}
                {!contactProfile.email && !contactProfile.phone && !contactProfile.linkedin_url && <p className="text-xs text-slate-500">No direct contact links have been published yet.</p>}
              </div>
              <p className="mt-4 border-t border-line pt-3 text-xs text-slate-500">{contactProfile.response_time}</p>
            </div>
          </article>
        </div>}
      </div>
    </main>
  );
}

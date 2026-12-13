"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";

export function ContactForm({
  projects,
  initialSelectedProject,
}: {
  projects: { id: string; title: string }[];
  initialSelectedProject: string;
}) {
  const [selectedProject, setSelectedProject] = useState(initialSelectedProject);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const selected = projects.find((project) => project.id === selectedProject);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          selected_project: selected?.title ?? values.get("selected_project"),
          message: values.get("message"),
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        reference?: string;
        notificationWarning?: string | null;
      };
      if (!response.ok) throw new Error(payload.error ?? "Your message could not be sent.");
      form.reset();
      setSelectedProject("");
      setResult({
        ok: true,
        message: [
          payload.reference ? `Inquiry received · reference ${payload.reference}.` : "Thanks — your message is on its way to Venkat.",
          payload.notificationWarning,
        ].filter(Boolean).join(" "),
      });
    } catch (error) {
      setResult({
        ok: false,
        message: error instanceof Error ? error.message : "Your message could not be sent.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel space-y-4 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Your name
          <input className="input" name="name" autoComplete="name" minLength={2} maxLength={100} required placeholder="Alex Morgan" />
        </label>
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Email address
          <input className="input" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="alex@company.com" />
        </label>
      </div>
      <label className="block space-y-2 text-xs font-medium text-slate-400">
        Project you&apos;re curious about
        <select
          className="input"
          name="selected_project"
          value={selectedProject}
          onChange={(event) => setSelectedProject(event.target.value)}
          required
        >
          <option value="">Choose a project</option>
          {projects.map((project) => <option value={project.id} key={project.id}>{project.title}</option>)}
          <option value="General inquiry">Something else</option>
        </select>
      </label>
      <label className="block space-y-2 text-xs font-medium text-slate-400">
        Your question
        <textarea className="input min-h-32 resize-y" name="message" minLength={10} maxLength={5000} required placeholder="What would you like to understand about the architecture, trade-offs, or implementation?" />
      </label>
      {result && (
        <p role="status" className={`flex items-center gap-2 text-sm ${result.ok ? "text-emerald-300" : "text-rose-300"}`}>
          {result.ok && <CheckCircle2 size={16} />} {result.message}
        </p>
      )}
      <button className="button-primary" disabled={busy}>
        {busy ? <LoaderCircle size={16} className="animate-spin" /> : <>Send a question <ArrowRight size={15} /></>}
      </button>
      <p className="text-xs text-slate-600">Your details are only used to respond to this inquiry.</p>
    </form>
  );
}

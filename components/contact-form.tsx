"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";

export function ContactForm({
  projects,
  repositories,
  initialSelectedProject,
}: {
  projects: { id: string; title: string }[];
  repositories: { id: number; name: string; full_name: string }[];
  initialSelectedProject: string;
}) {
  const [selectedProject, setSelectedProject] = useState(initialSelectedProject);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    message: string;
    showGithubFallback?: boolean;
  } | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const selectedProjectOption = projects.find((project) => project.id === selectedProject);
    const selectedRepository = repositories.find((repository) => `github:${repository.id}` === selectedProject);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          phone: String(values.get("phone") ?? "").trim() || null,
          company: String(values.get("company") ?? "").trim() || null,
          business_stage: values.get("business_stage") || null,
          service_interest: values.get("service_interest"),
          selected_project: selectedRepository?.full_name
            ?? selectedProjectOption?.title
            ?? values.get("selected_project"),
          message: values.get("message"),
        }),
      });
      const payload = (await response.json()) as {
        code?: string;
        error?: string;
        reference?: string;
        notificationWarning?: string | null;
      };
      if (!response.ok) {
        setResult({
          ok: false,
          message: payload.code === "CONTACT_NOT_CONFIGURED"
            ? "The contact form is temporarily unavailable. Your message was not sent."
            : payload.error ?? "Your message could not be sent.",
          showGithubFallback: response.status >= 500,
        });
        return;
      }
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
        showGithubFallback: true,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel space-y-4 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Full name <span className="text-rose-400">*</span>
          <input className="input" name="name" autoComplete="name" minLength={2} maxLength={100} required placeholder="Alex Morgan" />
        </label>
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Work email <span className="text-rose-400">*</span>
          <input className="input" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@company.com" />
        </label>
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Contact number <span className="font-normal text-slate-500">(optional)</span>
          <input className="input" name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="+1 555 123 4567" />
        </label>
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Company / store name <span className="font-normal text-slate-500">(optional)</span>
          <input className="input" name="company" autoComplete="organization" maxLength={120} placeholder="Your organization" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Business stage <span className="font-normal text-slate-500">(optional)</span>
          <select className="input" name="business_stage" defaultValue="">
            <option value="">Choose a stage</option>
            <option value="individual">Individual project</option>
            <option value="student">Student / learning</option>
            <option value="startup">Startup</option>
            <option value="small_business">Small business</option>
            <option value="established_company">Established company</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="space-y-2 text-xs font-medium text-slate-400">
          Primary service interest <span className="text-rose-400">*</span>
          <select className="input" name="service_interest" defaultValue="project_explanation" required>
            <option value="project_explanation">Project explanation</option>
            <option value="full_stack_development">Full-stack development</option>
            <option value="healthcare_software">Healthcare software</option>
            <option value="ai_data">AI and data</option>
            <option value="collaboration">Collaboration</option>
            <option value="other">Other</option>
          </select>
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
          {repositories.length > 0 && (
            <optgroup label="GitHub repositories">
              {repositories.map((repository) => (
                <option value={`github:${repository.id}`} key={repository.id}>{repository.name}</option>
              ))}
            </optgroup>
          )}
          {projects.length > 0 && (
            <optgroup label="Featured explanations">
              {projects.map((project) => <option value={project.id} key={project.id}>{project.title}</option>)}
            </optgroup>
          )}
          <option value="General inquiry">Something else</option>
        </select>
      </label>
      <label className="block space-y-2 text-xs font-medium text-slate-400">
        Project requirements &amp; current tools <span className="text-rose-400">*</span>
        <textarea className="input min-h-36 resize-y" name="message" minLength={10} maxLength={5000} required placeholder="Describe your goals, users, challenges, data sources, current tools, and what you'd like to build or understand." />
      </label>
      {result && (
        <div role="status" className={`space-y-2 text-sm ${result.ok ? "text-emerald-300" : "text-rose-300"}`}>
          <p className="flex items-center gap-2">{result.ok && <CheckCircle2 size={16} />} {result.message}</p>
          {result.showGithubFallback && (
            <a href="https://github.com/PagadalaVenkateswarlu" target="_blank" rel="noopener noreferrer" className="inline-flex text-blue-300 underline underline-offset-4 hover:text-blue-200">
              Contact Venkat on GitHub
            </a>
          )}
        </div>
      )}
      <button className="button-primary" disabled={busy}>
        {busy ? <LoaderCircle size={16} className="animate-spin" /> : <>Send project inquiry <ArrowRight size={15} /></>}
      </button>
      <p className="text-xs leading-5 text-slate-600">Your details are used only to review and respond to this inquiry. Please don&apos;t include passwords, payment details, or sensitive health information.</p>
    </form>
  );
}

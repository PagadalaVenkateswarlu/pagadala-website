"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Github,
  LayoutDashboard,
  Map,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-provider";

const links = [
  { href: "#overview", label: "Overview", icon: LayoutDashboard },
  { href: "#projects", label: "Featured explanations", icon: Boxes },
  { href: "#github", label: "Live GitHub feed", icon: Github },
  { href: "#roadmap", label: "Upcoming roadmap", icon: Map },
  { href: "#documents", label: "Document vault", icon: BookOpen },
  { href: "#contact", label: "Contact Venkat", icon: MessageCircle },
];

export function Sidebar() {
  const [activeSection, setActiveSection] = useState("overview");
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isCollapsed) root.dataset.sidebarCollapsed = "true";
    else delete root.dataset.sidebarCollapsed;
    return () => {
      delete root.dataset.sidebarCollapsed;
    };
  }, [isCollapsed]);

  useEffect(() => {
    const targets = links
      .map(({ href }) => document.getElementById(href.slice(1)))
      .filter((target): target is HTMLElement => target !== null);
    if (!targets.length) return;
    let lastActiveSection = "overview";

    const updateActiveSection = () => {
      const marker = window.innerHeight * 0.3;
      const current = targets
        .filter((target) => target.getBoundingClientRect().top <= marker)
        .at(-1);
      const nextSection = current?.id ?? "overview";
      if (nextSection !== lastActiveSection) {
        lastActiveSection = nextSection;
        setActiveSection(nextSection);
      }
    };

    const observer = new IntersectionObserver(updateActiveSection, {
      rootMargin: "-25% 0px -65% 0px",
      threshold: 0,
    });

    targets.forEach((target) => observer.observe(target));
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection, { passive: true });
    updateActiveSection();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  return (
    <>
      <aside className={`workspace-sidebar ${isCollapsed ? "workspace-sidebar-collapsed" : ""} fixed inset-y-0 left-0 z-30 hidden flex-col border-r px-5 py-7 lg:flex`}>
        <button
          type="button"
          className="workspace-collapse-toggle"
          aria-label={isCollapsed ? "Expand workspace sidebar" : "Collapse workspace sidebar"}
          aria-expanded={!isCollapsed}
          aria-controls="workspace-navigation"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setIsCollapsed((collapsed) => !collapsed)}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <div className="workspace-brand-row flex items-center justify-between gap-2">
          <Link href="/" className="workspace-brand-link flex min-w-0 items-center gap-3 px-2">
            <div className="workspace-brand-mark grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-bold text-blue-300 ring-1 ring-blue-400/20">
              VP
            </div>
            <div className="workspace-brand-copy min-w-0">
              <p className="truncate font-semibold tracking-tight text-white">Pagadala&apos;s</p>
              <p className="truncate text-[10px] tracking-tight text-slate-500">Engineering portfolio</p>
            </div>
          </Link>
          <ThemeToggle />
        </div>
        <div className="workspace-kicker mt-12">
          <span className="workspace-kicker-label">Workspace</span>
          <span className="workspace-count">{links.length} areas</span>
        </div>
        <nav id="workspace-navigation" className="workspace-navigation mt-3 space-y-1">
          {links.map(({ href, label, icon: Icon }) => {
            const isActive = activeSection === href.slice(1);
            return (
              <a
                key={href}
                href={href}
                aria-current={isActive ? "location" : undefined}
                aria-label={label}
                title={isCollapsed ? label : undefined}
                className={`workspace-link group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${
                  isActive
                    ? "workspace-link-active font-medium text-blue-300"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                }`}
              >
                <Icon size={16} className="opacity-80" />
                <span className="workspace-link-label">{label}</span>
              </a>
            );
          })}
        </nav>
        <div className="mt-auto">
          <div className="workspace-security mb-5 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
              <ShieldCheck size={15} />
              <span className="workspace-security-label">Secure by design</span>
            </div>
            <p className="workspace-security-copy mt-2 text-xs leading-5 text-slate-500">
              HTTPS-ready · private admin · validated input
            </p>
          </div>
          <Link
            href="/admin/login"
            title={isCollapsed ? "Admin sign in" : undefined}
            className="workspace-admin-link flex items-center justify-between rounded-xl px-3 py-2.5 text-xs text-slate-500 transition hover:bg-white/[0.04] hover:text-slate-200"
          >
            <span className="workspace-admin-label">Admin sign in</span> <ArrowUpRight size={14} />
          </Link>
        </div>
      </aside>
      <header className="mobile-header sticky top-0 z-30 flex items-center justify-between border-b border-line px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-500/15 text-xs text-blue-300">VP</span>
          Pagadala&apos;s
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href="#contact" className="button-primary button-compact">
            Let&apos;s talk <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
    </>
  );
}

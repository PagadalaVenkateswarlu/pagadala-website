import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Github,
  LayoutDashboard,
  Map,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

const links = [
  { href: "#overview", label: "Overview", icon: LayoutDashboard },
  { href: "#projects", label: "Featured explanations", icon: Boxes },
  { href: "#github", label: "Live GitHub feed", icon: Github },
  { href: "#roadmap", label: "Upcoming roadmap", icon: Map },
  { href: "#documents", label: "Document vault", icon: BookOpen },
  { href: "#contact", label: "Contact Venkat", icon: MessageCircle },
];

export function Sidebar() {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-line bg-[#0b101a] px-5 py-7 lg:flex">
        <Link href="/" className="flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-sm font-bold text-blue-300 ring-1 ring-blue-400/20">
            VP
          </div>
          <div>
            <p className="font-semibold tracking-tight text-white">Pagadala&apos;s</p>
            <p className="text-xs text-slate-500">Engineering portfolio</p>
          </div>
        </Link>
        <div className="mt-12 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
          Workspace
        </div>
        <nav className="mt-3 space-y-1">
          {links.map(({ href, label, icon: Icon }, index) => (
            <a
              key={href}
              href={href}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${
                index === 0
                  ? "bg-blue-500/10 font-medium text-blue-300"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
              }`}
            >
              <Icon size={16} className="opacity-80" />
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="mb-5 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
              <ShieldCheck size={15} /> Secure by design
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              HTTPS-ready · private admin · validated input
            </p>
          </div>
          <Link
            href="/admin/login"
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs text-slate-500 transition hover:bg-white/[0.04] hover:text-slate-200"
          >
            Admin sign in <ArrowUpRight size={14} />
          </Link>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-[#090d16]/90 px-5 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-500/15 text-xs text-blue-300">VP</span>
          Pagadala&apos;s
        </Link>
        <a href="#contact" className="button-primary !px-3 !py-2 text-xs">
          Let&apos;s talk <ArrowUpRight size={14} />
        </a>
      </header>
    </>
  );
}

import { ArrowUpRight, BrainCircuit, Database, Network, Sparkles, Workflow } from "lucide-react";

export function HeroVisual() {
  return (
    <div
      className="hero-visual"
      role="group"
      aria-label="A visual map connecting grounded knowledge, integrated tools, and human-guided AI workflows."
    >
      <div className="hero-visual-grid" aria-hidden="true" />
      <div className="hero-visual-header">
        <span className="hero-visual-heading"><span className="hero-visual-pulse" /> Applied AI systems</span>
        <span className="hero-visual-index">SYSTEM MAP / 01</span>
      </div>
      <div className="hero-visual-scene" aria-hidden="true">
        <svg className="hero-visual-routes" viewBox="0 0 600 330" fill="none">
          <path d="M300 164C230 116 189 70 105 68" />
          <path d="M300 164C370 116 411 70 495 68" />
          <path d="M300 164V282" />
          <circle cx="105" cy="68" r="3" />
          <circle cx="495" cy="68" r="3" />
          <circle cx="300" cy="282" r="3" />
        </svg>
        <div className="hero-orbit hero-orbit-outer" />
        <div className="hero-orbit hero-orbit-inner" />
        <div className="hero-system-core">
          <span className="hero-core-icon"><BrainCircuit size={25} /></span>
          <span className="hero-core-title">AI systems</span>
          <span className="hero-core-caption">Useful by design</span>
        </div>
        <div className="hero-node hero-node-knowledge">
          <span className="hero-node-icon"><Database size={16} /></span>
          <span><strong>RAG</strong><small>Grounded knowledge</small></span>
        </div>
        <div className="hero-node hero-node-tools">
          <span className="hero-node-icon"><Network size={16} /></span>
          <span><strong>MCP</strong><small>Connected tools</small></span>
        </div>
        <div className="hero-node hero-node-agents">
          <span className="hero-node-icon"><Workflow size={16} /></span>
          <span><strong>Agents</strong><small>Guided workflows</small></span>
        </div>
      </div>
      <div className="hero-visual-footer">
        <span><Sparkles size={13} /> Human-guided, measurable, secure</span>
        <a href="#roadmap" className="hero-visual-footer-mark">
          Explore the roadmap <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

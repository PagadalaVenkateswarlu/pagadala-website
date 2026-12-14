import { ArrowUpRight, BrainCircuit, Database, Network, Sparkles, Workflow } from "lucide-react";

export function HeroVisual() {
  return (
    <div
      className="hero-visual"
      role="group"
      aria-label="Explore upcoming AI concepts and download the RAG, MCP, or multi-agent blueprint."
    >
      <div className="hero-visual-grid" aria-hidden="true" />
      <div className="hero-artwork" aria-hidden="true" />
      <div className="hero-visual-header">
        <span className="hero-visual-heading"><span className="hero-visual-pulse" /> Applied AI systems</span>
        <span className="hero-visual-index">SYSTEM MAP / 01</span>
      </div>
      <div className="hero-visual-scene">
        <svg className="hero-visual-routes" viewBox="0 0 600 330" fill="none" aria-hidden="true">
          <path d="M300 164C230 116 189 70 105 68" />
          <path d="M300 164C370 116 411 70 495 68" />
          <path d="M300 164V282" />
          <circle cx="105" cy="68" r="3" />
          <circle cx="495" cy="68" r="3" />
          <circle cx="300" cy="282" r="3" />
        </svg>
        <div className="hero-orbit hero-orbit-outer" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-inner" aria-hidden="true" />
        <div className="hero-system-core" aria-hidden="true">
          <span className="hero-core-icon"><BrainCircuit size={25} /></span>
          <span className="hero-core-title">AI systems</span>
          <span className="hero-core-caption">Useful by design</span>
        </div>
        <a
          href="/blueprints/grounded-rag-assistant.md"
          download
          className="hero-node hero-node-knowledge"
          aria-label="Download the grounded RAG assistant blueprint"
          title="Download the grounded RAG assistant blueprint"
        >
          <span className="hero-node-icon"><Database size={16} /></span>
          <span><strong>RAG</strong><small>Grounded knowledge</small></span>
        </a>
        <a
          href="/blueprints/mcp-integration-gateway.md"
          download
          className="hero-node hero-node-tools"
          aria-label="Download the MCP integration gateway blueprint"
          title="Download the MCP integration gateway blueprint"
        >
          <span className="hero-node-icon"><Network size={16} /></span>
          <span><strong>MCP</strong><small>Connected tools</small></span>
        </a>
        <a
          href="/blueprints/multi-agent-research-workflow.md"
          download
          className="hero-node hero-node-agents"
          aria-label="Download the multi-agent research workflow blueprint"
          title="Download the multi-agent research workflow blueprint"
        >
          <span className="hero-node-icon"><Workflow size={16} /></span>
          <span><strong>Agents</strong><small>Guided workflows</small></span>
        </a>
      </div>
      <div className="hero-visual-footer">
        <span><Sparkles size={13} /> Select a node for its blueprint</span>
        <a href="#roadmap" className="hero-visual-footer-mark">
          Explore the roadmap <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

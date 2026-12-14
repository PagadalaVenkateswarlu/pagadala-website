import {
  BrainCircuit,
  Compass,
  Network,
  ShieldCheck,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { RoadmapProject } from "@/lib/types";

export const ENGINEERING_PRINCIPLES = [
  {
    number: "01",
    category: "Product engineering",
    title: "Start with the real workflow",
    description:
      "Understand users, roles, handoffs, and edge cases first—then shape the interface and system around how work actually happens.",
    icon: Workflow,
    tone: "blue",
  },
  {
    number: "02",
    category: "Applied AI",
    title: "Ground AI in evidence",
    description:
      "Useful RAG starts with trusted sources, relevant retrieval, visible citations, evaluation, and a safe response when evidence is missing.",
    icon: BrainCircuit,
    tone: "violet",
  },
  {
    number: "03",
    category: "Integration design",
    title: "Make tools predictable",
    description:
      "Treat APIs and MCP tools as explicit contracts with scoped permissions, validated inputs, observable outcomes, and clear failure paths.",
    icon: Network,
    tone: "cyan",
  },
  {
    number: "04",
    category: "Agent systems",
    title: "Coordinate with guardrails",
    description:
      "Give each agent a bounded role, share only the state it needs, and make budgets, stop conditions, and human review part of the design.",
    icon: Compass,
    tone: "amber",
  },
  {
    number: "05",
    category: "Security & trust",
    title: "Protect people and data",
    description:
      "Build around least privilege, validation at system boundaries, privacy-aware data flows, and understandable user controls.",
    icon: ShieldCheck,
    tone: "emerald",
  },
  {
    number: "06",
    category: "Forward-deployed mindset",
    title: "Deliver through adoption",
    description:
      "Stay close to the people using the product: discover the problem, prototype with them, integrate into their workflow, and learn from real usage.",
    icon: Workflow,
    tone: "rose",
  },
] satisfies {
  number: string;
  category: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
}[];

export const SAMPLE_ROADMAP_PROJECTS: RoadmapProject[] = [
  {
    id: "concept-rag-knowledge-assistant",
    title: "Grounded RAG Knowledge Assistant",
    summary:
      "A permission-aware assistant that searches approved knowledge sources, answers with citations, and abstains when the available evidence is weak.",
    status: "planned",
    target_quarter: null,
    github_url: null,
  },
  {
    id: "concept-mcp-integration-gateway",
    title: "MCP Integration Gateway",
    summary:
      "A governed Model Context Protocol gateway for connecting AI clients to useful tools with scoped access, input validation, approvals, and audit trails.",
    status: "planned",
    target_quarter: null,
    github_url: null,
  },
  {
    id: "concept-multi-agent-orchestrator",
    title: "Multi-Agent Research Orchestrator",
    summary:
      "A bounded planner, researcher, verifier, and synthesizer workflow with shared task state, explicit stop conditions, and inspectable traces.",
    status: "planned",
    target_quarter: null,
    github_url: null,
  },
  {
    id: "concept-ai-evaluation-workbench",
    title: "AI Evaluation & Observability Workbench",
    summary:
      "A practical workspace for testing retrieval quality, groundedness, latency, and cost against versioned examples before and after each release.",
    status: "planned",
    target_quarter: null,
    github_url: null,
  },
  {
    id: "concept-fde-delivery-kit",
    title: "Forward-Deployed AI Delivery Kit",
    summary:
      "A repeatable FDE toolkit for mapping customer workflows, validating prototypes, integrating with existing systems, and measuring adoption.",
    status: "planned",
    target_quarter: null,
    github_url: null,
  },
];

export const CONCEPT_BLUEPRINTS = [
  {
    title: "Grounded RAG assistant",
    description: "Retrieval, citations, access control, and quality evaluation.",
    file_name: "grounded-rag-assistant.md",
    href: "/blueprints/grounded-rag-assistant.md",
    icon: BrainCircuit,
    tone: "violet",
  },
  {
    title: "MCP integration gateway",
    description: "Tool contracts, permission boundaries, approvals, and auditability.",
    file_name: "mcp-integration-gateway.md",
    href: "/blueprints/mcp-integration-gateway.md",
    icon: Network,
    tone: "cyan",
  },
  {
    title: "Multi-agent research workflow",
    description: "Bounded agent roles, shared state, verification, and stop rules.",
    file_name: "multi-agent-research-workflow.md",
    href: "/blueprints/multi-agent-research-workflow.md",
    icon: Compass,
    tone: "amber",
  },
  {
    title: "AI evaluation workbench",
    description: "A test loop for groundedness, retrieval relevance, latency, and cost.",
    file_name: "ai-evaluation-workbench.md",
    href: "/blueprints/ai-evaluation-workbench.md",
    icon: ShieldCheck,
    tone: "emerald",
  },
  {
    title: "Forward-deployed delivery playbook",
    description: "Discovery-to-adoption practices for customer-facing AI delivery.",
    file_name: "forward-deployed-delivery-playbook.md",
    href: "/blueprints/forward-deployed-delivery-playbook.md",
    icon: Workflow,
    tone: "rose",
  },
] satisfies {
  title: string;
  description: string;
  file_name: string;
  href: string;
  icon: LucideIcon;
  tone: string;
}[];

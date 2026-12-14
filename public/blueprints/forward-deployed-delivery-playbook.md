# Forward-Deployed AI Delivery Playbook

**Status:** Concept blueprint — proposed, not yet built or deployed.

## Goal

Create a practical delivery loop for building software close to the people and systems it is meant to serve. The role may be described as Forward Deployed Engineer (FDE); this playbook is a proposed workflow, not a claim of a delivered customer engagement.

## Delivery stages

### 1. Discover

- Observe the current workflow and identify its users, constraints, and handoffs.
- Agree on one measurable problem rather than starting with a model choice.
- Record data boundaries, system owners, and operational requirements.

### 2. Prototype

- Build the smallest safe end-to-end slice using representative, approved data.
- Validate the experience with users and capture where it fails.
- Make uncertainty and human review visible in AI-assisted flows.

### 3. Integrate

- Use documented APIs and explicit permission boundaries.
- Add validation, observability, error handling, and rollback paths.
- Test against real operational constraints before expanding scope.

### 4. Adopt and improve

- Provide usable documentation and handoff guidance.
- Measure task completion, reliability, latency, and support burden.
- Prioritize improvements from observed usage, not assumptions.

## Working agreements

- Keep customer data in approved environments and follow retention rules.
- Make prototype limitations clear; do not present demos as production-ready.
- Agree on ownership for incidents, updates, and ongoing evaluation.
- Prefer a small workflow that is adopted over a broad feature that is not used.

## Success measures

- Users complete the target task more reliably or with less avoidable effort.
- The system fits existing permissions and operational support processes.
- Known limitations, owners, and next steps are documented.

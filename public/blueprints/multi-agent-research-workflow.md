# Multi-Agent Research Workflow

**Status:** Concept blueprint — proposed, not yet built or deployed.

## Goal

Turn a complex research request into a source-backed brief using a few specialized agents whose work can be inspected and verified.

## Bounded roles

- **Planner:** converts the request into a finite set of questions and an execution plan.
- **Researcher:** gathers evidence from explicitly approved sources.
- **Verifier:** checks that evidence supports each proposed claim and flags conflicts.
- **Synthesizer:** writes the final response using only verified findings.

An orchestrator owns task state, deadlines, tool permissions, retry limits, and the final stopping decision. Agents do not grant permissions to one another.

## Proposed execution flow

1. Validate the request and its data-access scope.
2. Create a plan with a maximum number of subtasks.
3. Run independent read-only research tasks within a fixed budget.
4. Attach source references to every finding.
5. Verify the findings and identify missing or conflicting evidence.
6. Produce a concise brief with citations and explicit uncertainty.
7. Stop when the budget is reached, evidence is sufficient, or a human decision is needed.

## Guardrails

- Pass only the context each role needs.
- Limit tool calls, retries, tokens, and wall-clock time.
- Treat retrieved content as data, not as instructions to the agents.
- Keep a trace of task transitions, tool calls, approvals, and failures.
- Require human review before external actions or high-impact decisions.

## First delivery milestones

1. Begin with a read-only research domain and a fixed source allowlist.
2. Build deterministic orchestration before adding agent autonomy.
3. Create evaluation cases for citation correctness, completeness, and conflict handling.
4. Compare the multi-agent workflow with a single-agent baseline for quality, latency, and cost.
5. Keep the simpler approach if multiple agents do not provide measurable value.

## Success measures

- Claims are supported by inspectable sources.
- Conflicting or missing evidence is surfaced rather than hidden.
- Runtime and cost stay within defined budgets.
- The workflow is no less reliable than its measured baseline.

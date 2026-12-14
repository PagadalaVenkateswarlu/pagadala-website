# MCP Integration Gateway

**Status:** Concept blueprint — proposed, not yet built or deployed.

## Goal

Let AI clients use a small set of useful business tools through the Model Context Protocol (MCP), with access controls and clear operational boundaries.

## Example tool set

- Search a permitted knowledge collection.
- Read a project status summary.
- Create a draft task that a person reviews before it is submitted.

Tools should start read-only where possible. Any action that changes data should be explicitly approved and auditable.

## Proposed architecture

- **MCP server:** publishes versioned tool names, descriptions, and JSON input schemas.
- **Identity boundary:** authenticates the client and derives the user’s allowed tool set.
- **Policy layer:** validates each request, checks resource-level permissions, and applies rate and payload limits.
- **Adapters:** call existing application APIs instead of bypassing their business rules.
- **Audit trail:** records actor, tool, resource, decision, result, and correlation ID without storing unnecessary sensitive payloads.

## Safety rules

1. Grant the least privilege needed for each tool.
2. Validate identifiers and arguments on the server for every call.
3. Treat model-provided arguments as untrusted input.
4. Require confirmation for writes, external communication, or irreversible actions.
5. Return concise errors that do not reveal secrets or internal implementation details.

## First delivery milestones

1. Pick one low-risk, read-only workflow.
2. Define its owner, authorization rules, input schema, and expected errors.
3. Implement an adapter through the existing API boundary.
4. Test denied access, malformed inputs, timeouts, retries, and audit records.
5. Add write tools only after human approval and rollback behavior are designed.

## Success measures

- Unauthorized requests are consistently denied.
- Tool calls are traceable without exposing sensitive data.
- The client can distinguish empty results, policy denials, and transient failures.
- Existing application permissions remain the source of truth.

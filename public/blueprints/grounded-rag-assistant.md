# Grounded RAG Knowledge Assistant

**Status:** Concept blueprint — proposed, not yet built or deployed.

## Goal

Help a team find answers in approved documents while showing where each answer came from. The assistant should say when the source material does not support an answer instead of filling gaps with a guess.

## User experience

1. A user asks a question in natural language.
2. The system retrieves relevant, permitted passages from the knowledge base.
3. The model drafts an answer using only that evidence.
4. The answer includes source links and a clear fallback when evidence is insufficient.

## Proposed architecture

- **Ingestion:** validate files, extract text, preserve document and access metadata, and record a content hash.
- **Indexing:** split documents by meaningful headings and sections; create embeddings and store them with source metadata.
- **Retrieval:** apply user access filters before semantic and keyword retrieval; rerank the most relevant passages.
- **Generation:** provide a small, explicit evidence set and require citations for factual claims.
- **Evaluation:** maintain a reviewed question set and track retrieval relevance, citation accuracy, groundedness, latency, and cost.

## Safety and operations

- Enforce document permissions during retrieval, not just in the interface.
- Keep secrets and private source text out of browser logs and analytics.
- Show source dates and allow users to report a poor answer.
- Fall back to “I could not find enough evidence” when retrieval confidence is low.
- Version ingestion, prompts, models, and evaluation results so changes can be compared.

## First delivery milestones

1. Select one non-sensitive document collection and agree on access rules.
2. Build ingestion and citation-preserving retrieval.
3. Create a small, reviewed evaluation set before tuning prompts.
4. Pilot with read-only access and collect feedback.
5. Expand sources only after quality and permission checks pass.

## Success measures

- Relevant source appears in the top results for reviewed questions.
- Answers cite the passages that support them.
- Unsupported questions are declined reliably.
- Users can trace each answer back to an authorized document.

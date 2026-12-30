# Architecture

The browser owns request text and draft state. A deterministic TypeScript module selects a domain from keyword signals (or the explicit user choice), extracts selected phrase patterns, flags the configured vague-term list, and checks template fields before creating missing decisions. The UI creates an editable draft from the resulting structured analysis. There is no database.

```mermaid
sequenceDiagram
  actor User
  participant UI as Browser UI
  participant Engine as Deterministic analyzer
  participant Verify as Quote offset check
  User->>UI: Paste request and choose domain
  UI->>Engine: Analyze original text
  Engine->>Verify: Findings with quote/start/end
  Verify-->>UI: Evidence checked against source
  UI-->>User: Editable brief, gaps, questions
  UI->>UI: Optional localStorage draft
```

Analysis logic lives in `lib/analyze.ts`, domain schemas and verifier in `lib/schema.ts`, UI in `app/page.tsx`, and route adapters in `app/api`. `/api/analyze` does not persist requests. Current client workflow calls the same analyzer directly. The Hybrid mode selection is intentionally a local fallback; there is no provider adapter configured. It must not be represented as local LLM inference.

Evidence uses JavaScript UTF-16 string offsets (`String.length` and `slice`) consistently. The current rules select the first matching occurrence of each pattern; repeated phrases can therefore need human review. Templates identify questions, never confirmed facts.

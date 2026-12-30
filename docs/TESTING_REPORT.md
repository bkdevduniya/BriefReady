# Testing Report

Final checks on Node 22.20.0 / Next.js 16.5.3:

- TypeScript typecheck: passed.
- ESLint: passed.
- Vitest: 8 tests passed across schema coverage, classification/status, exact evidence, Unicode offsets, duplicate phrase suppression, AI-question fallback, and unresolved-field filtering.
- Production build: passed; routes include `/api/analyze`, `/api/questions`, and `/api/health`.
- npm dependency audit: zero known vulnerabilities in the full dependency tree at the last audit.
- Local API checks: health passed; short input 400; normal input 200 with all 26 decision fields; over-limit input 413; local question fallback passed.
- Synthetic smoke v0.2: 10/10 requests completed; synthetic domain match 10/10; fixture phrase recall 27/31 (87.1%); exact evidence integrity 31/31 (100%); mean local latency 64.09 ms; nearest-rank p95 135.15 ms.
- Duplicate check on the bakery style sample: each repeated term is emitted once per field; no exact quote was duplicated across fields in the check sample.

The smoke set is small and synthetic, not an independently annotated quality benchmark. The 87.1% figure does not validate the planned ≥85% recall target on real client requests. No classification F1, missing-field recall, user research, live OpenAI model call, load test, or WCAG audit is claimed.

Raw synthetic report: `evaluation/reports/smoke-v0.2.json`.

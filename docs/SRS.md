# Software Requirements Specification

## Functional requirements
- FR-01: Accept requests of at least 12 characters without a fixed maximum and preserve original wording.
- FR-02: Classify findings Confirmed, Unclear, or Missing.
- FR-03: Attach exact source offsets to quoted findings and allow deterministic verification.
- FR-04: Detect configured vague terms and relevant domain gaps.
- FR-05: Generate a structured draft and prioritized client questions.
- FR-06: Allow in-place editing and export/copy.
- FR-07: Analyze locally; do not offer an analysis-mode control without distinct behavior.
- FR-08: Offer explicit local draft clearing.
- FR-09: Provide health and analysis route contracts.

## Non-functional requirements
Responsive, keyboard operable controls; React text rendering; input bounds; no raw-request server logging or storage; explicit unresolved markers; schema versioning. Local execution should not require provider credentials.

## Errors and constraints
Short input returns 400; over-limit API input returns 413; invalid JSON returns 400. Current extraction is heuristic and English-oriented. No performance or classification target is claimed as measured.

## Acceptance checks
Valid and invalid input boundaries, unique IDs, quote offset substring equality, missing evidence nullability, and export text. Run static checks with npm scripts in README.

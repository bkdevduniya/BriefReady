# BriefReady evaluation summary

## Dataset inventory and licensing decision

| Dataset | Contents | License / reuse decision | Used here |
| --- | --- | --- | --- |
| `briefready-smoke` v0.2.0 | 10 authored synthetic project messages across eight project types; expected phrase assertions | CC0-1.0, as recorded in the dataset. Not a real-world sample or human-labeled quality set. | Yes |
| PURE | 79 public requirements documents and 34,268 sentences | The dataset record describes documents collected from the web and an XML subset, but the accessible record does not state a clear redistribution license for the text. Excluded from checked-in fixtures pending rights confirmation. | No |
| Requirements data sets (user stories) | 22 collections of software user stories | The curator explicitly says license agreements / IP rights are not known. Excluded. | No |
| Software Requirements Data Set (Zenodo 7897601) | Requirements documents from several sources | Mixed-source source documents; the record available during this review did not provide a clear umbrella reuse grant for redistribution. Excluded pending rights review. | No |

Sources: [PURE dataset record](https://zenodo.org/records/1414117), [user-story dataset and rights statement](https://zenodo.org/records/13880060), [multi-source requirements dataset](https://zenodo.org/records/7897601).

No real-world requirements corpus is included in this run. Public access alone does not establish permission to copy a corpus into the repository. Do not describe the synthetic score below as real-world accuracy. To add a real-world benchmark, obtain a dataset with explicit reuse rights, record its exact version and license, create a held-out annotation set for BriefReady fields and evidence, and have a second reviewer adjudicate labels.

## Metrics for the included dataset

Source: [`smoke-v0.2.json`](smoke-v0.2.json), 10 examples.

| Metric | Result | Meaning / limit |
| --- | ---: | --- |
| API completion | 10 / 10 (100%) | All fixture requests completed in the recorded smoke run. |
| Domain match | 10 / 10 (100%) | Exact domain match on the authored fixture labels only. |
| Expected phrase recall | 0.871 | 27 of 31 authored expected phrase assertions were found; phrases are not an independently adjudicated gold standard. |
| Evidence span integrity | 1.000 | Every returned evidence span in the fixture run matched the original source substring. This checks citation integrity, not whether extraction was complete. |
| Mean API latency | 64.09 ms | Recorded local smoke-run timing; not load or production throughput. |
| p95 API latency | 135.15 ms | Based on only ten local observations; highly unstable and not a service-level claim. |
| Missing-field recall / status F1 | Not measured | The dataset has no gold field-status labels. |
| Question quality / priority accuracy | Not measured | No independently reviewed question gold set. |
| LLM or LaTeX endpoint quality | Not measured | No provider credentials or licensed gold outputs were available. |

## Current automated suite

`npm test` passed: 4 test files, 16 tests. The analyzer regression tests traverse all 10 synthetic examples and check domain detection, field coverage, evidence offsets, missing-field invariants, question-to-field validity, and explicit domain selection with long input. LaTeX tests cover all three compiler preambles, red status output, SRS section structure, and escaped project data. These are regression checks against authored fixtures, not a large real-world benchmark.

## Professional brief structure

The LaTeX structure was revised after reviewing the user-provided `1785844962-software-requirements-specification` example. It adapts its title page, contents, introduction, overall description, grouped requirements, technical/non-functional areas, traceability, and glossary-like status context. The generated brief uses: title and document metadata; Introduction (purpose, scope, audience); Overall Description (field counts and user/context fields); Functional Requirements; External Interfaces and Technical Constraints; Non-Functional Requirements; Delivery, Acceptance, and Responsibilities; a complete requirements traceability matrix; Client Questions and Open Decisions; and an appendix containing the original request. Each field block includes its ID, description, editable value, red status, priority, and exact source evidence when available. It does not invent use-case diagrams, interface facts, or glossary terms absent from the client request.

This also aligns with scope guidance that separates objectives, acceptance criteria, requirements, assumptions, constraints, boundaries, and deliverables ([Hong Kong Digital Policy Office scope statement template](https://www.digitalpolicy.gov.hk/en/our_work/digital_infrastructure/methodology/proj_mgmt/doc/G63a_Practice_Guide_for_LSP_Appendix_A_v2_0.pdf), [Atlassian project plan template](https://www.atlassian.com/blog/wp-content/uploads/Atlassian-Project-Plan-template.pdf)).

## Next benchmark work

1. Acquire a real requirements corpus with explicit redistribution and evaluation rights.
2. Annotate source spans, field status, domain, and priority independently by two reviewers.
3. Keep a held-out set and report precision, recall, F1, citation exactness, missing-field recall, and question relevance by category.
4. Evaluate LLM and compiler-specific LaTeX outputs separately from deterministic extraction; record model, endpoint version, prompt version, compiler, latency, and cost.

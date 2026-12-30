# Benchmark Methodology

## Dataset

`briefready-smoke` version `0.2.0` contains 10 authored synthetic examples. Preparation preserves original source text, verifies unique IDs, minimum length, expected terms, and domain labels. It contains no personal data. The expected phrase list is a developer fixture assertion, not an independently annotated gold standard. There is no train/test split because no model tuning or quality claim is made.

Prepare with `python evaluation/scripts/prepare_custom_dataset.py`. With the production app running, run `python evaluation/scripts/check_api_boundaries.py` and `python evaluation/scripts/run_smoke_eval.py`.

## Measures and final run

On the local production build, all 10 API requests completed. Domain match was 10/10 (1.000) on this synthetic set. Expected phrase recall was 22/31 (0.710). Evidence span integrity was 24/24 (1.000) for the returned quoted requirements. Mean observed latency was 2069.66 ms and p95 was 2088.63 ms. These timings include local HTTP overhead and are not a throughput/load result.

Raw per-case results and environment limits: `evaluation/reports/smoke-v0.2.json`. Do not generalize fixture counts to client requests. No classification F1, missing-field recall, question-quality score, API cost, or production performance is reported. A defensible quality benchmark needs an independently annotated, held-out set and evaluator review.


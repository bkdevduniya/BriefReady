# Smoke dataset v0.2

Ten authored synthetic examples cover website, web application, ecommerce, mobile, design, content, automation, and generic requests. The fixture has no personal data and is intended only for deterministic smoke checks. Expected terms confirm that phrases exist in fixture input; they are not human-annotated gold labels. It cannot support claims about real-world extraction, classification F1, ambiguity recall, missing-field recall, or question quality.

Prepare with `python evaluation/scripts/prepare_custom_dataset.py`. With the app running, evaluate using `python evaluation/scripts/run_smoke_eval.py`. Output goes to `evaluation/reports/smoke-v0.2.json` and includes API completion, synthetic domain match, quote-span integrity, and observed request latency. These checks characterize this tiny fixture only.

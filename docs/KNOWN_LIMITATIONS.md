# Known Limitations and Roadmap

- Pattern-based extraction is deliberately limited; it may omit context, over-split features, or misclassify statements.
- English keyword detection only; domain detection and missing-field templates are heuristic.
- The vague-term scan records the first occurrence per configured term.
- No contradiction detection, semantic extraction, trained model, optional cloud AI, redaction, evidence highlighting in the original paragraph, re-analysis edit reconciliation, undo/redo, or saved edit history.
- Some output controls and text are editable, but structured requirements are not yet a fully synchronized rich-text editor.
- Evaluation metrics, user testing, load tests, and deployed URL have not been produced.
- Template categories and questions need reviewer validation.

Next: add tests for schema and Unicode evidence, improve multi-span extraction, complete a human-annotated benchmark, then add a provider adapter only with explicit transmission notice and reconciliation safeguards.

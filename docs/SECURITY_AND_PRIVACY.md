# Security and Privacy

Request analysis runs in the browser. Source text is saved only in the user’s browser localStorage and can be deleted from the saved review list. The deterministic analyze route is stateless and does not log requests. React escapes displayed text. API request lengths and shared output schemas are validated.

AI question generation is explicit. When configured, clicking its button sends source text, the editable brief, and field statuses/values to OpenAI; the UI states this immediately next to the control. The API key and model setting are server-only. Requests set `store: false`, and BriefReady keeps no server-side request history. If no provider configuration exists, questions stay local. Do not put secrets in a client request. There is no automatic PII redaction, provider-backed question generation has not been live-tested, and the question prompt cannot guarantee that every possible implication is absent. Users must review generated questions.

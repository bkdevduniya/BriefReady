# AI and Model Disclosure

- Request extraction, classification, vague-term checks, evidence offsets, and missing fields are deterministic local rules. No model is called for request review.
- Request analysis is local and does not call an LLM. On explicit user action, the browser can call the user's configured question or LaTeX endpoint server. Provider credentials remain on that server. The configured server chooses and calls OpenAI, Anthropic, Gemini, Ollama, or another provider through its own adapter. See [LLM endpoint server setup](LLM_ENDPOINT_SERVER.md).
- The question prompt receives the source request, editable brief, and field checklist. The endpoint contract requires questions to map to unresolved field IDs. BriefReady filters unknown and duplicate field IDs; endpoint servers should validate their provider output too. Human review remains required.
- The app does not persist LLM request text on its API routes. Endpoint servers are separately deployed and must set provider retention, logging, and request-storage policies. Model-backed behavior has not been run against a configured provider in this environment.
- AI assistance helped create the code and documentation, with human review.

See [LLM endpoint server setup](LLM_ENDPOINT_SERVER.md) for the supported adapter model and request/response contract.

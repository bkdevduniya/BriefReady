# BriefReady LLM endpoint server

BriefReady analyzes the original client request locally. LLM calls happen only after a user asks for client questions or exports a LaTeX brief. The browser sends the current brief, source request, and field checklist to the server URLs the user configured.

## Provider setup

BriefReady does not ask which provider you use. Your endpoint server owns provider selection, provider credentials, and provider calls. The browser sends no endpoint authentication credentials. Configure provider API keys as server environment variables or use a secret manager. Never put provider keys in the browser or in the endpoint URLs.

You can implement server-side adapters for:

- OpenAI Responses or Chat Completions
- Anthropic Messages
- Google Gemini
- Ollama or another local model server
- Any provider with a custom HTTP API

Put the matching provider credential in the endpoint server's environment or secret manager. Examples are `OPENAI_API_KEY` for OpenAI, `ANTHROPIC_API_KEY` for Claude, and a Google AI Studio API key (commonly exposed as `GEMINI_API_KEY`) for Gemini. Ollama usually needs a server-side base URL instead of a hosted provider API key. The exact secret names are your server's convention; BriefReady never requests or stores them. OpenAI recommends securing API keys outside client-side code ([API key guidance](https://developers.openai.com/api/docs/guides/api-keys)); Anthropic likewise documents server authentication for its Messages API ([authentication](https://platform.claude.com/docs/en/api/messages)).

The endpoint server translates the stable BriefReady task request to its configured provider API. BriefReady sends the complete `systemPrompt` with each request so the backend can pass it to the model as a system or developer instruction. The backend should apply provider-side safety policies as appropriate; BriefReady supplies its task instructions in each request. The included example server uses an OpenAI-compatible Chat Completions interface. Anthropic, Gemini, and native Ollama APIs need a matching adapter on your server.

The standalone [LLM server adapter guide](../LLM%20server/README.md) now includes native Ollama, Anthropic Messages, and Gemini Generate Content adapters plus OpenAI-compatible presets for OpenAI, Groq, OpenRouter, Together, Fireworks, DeepSeek, Mistral, Cerebras, Hugging Face, LM Studio, vLLM, llama.cpp, and LocalAI. Select the adapter with `LLM_PROVIDER`; the server keeps the BriefReady route contract unchanged. The Ollama local API supports chat messages and JSON output formatting ([Ollama chat API](https://docs.ollama.com/api/chat)); OpenRouter provides an OpenAI-like Chat Completions schema ([OpenRouter API reference](https://openrouter.ai/docs/api_reference/overview)).

The provider routes and authentication formats differ: OpenAI's Responses API uses `POST /v1/responses` and bearer authorization ([API reference](https://developers.openai.com/api/reference/resources/responses/methods/create)); Anthropic's Messages API uses `POST /v1/messages` and provider-specific headers ([Messages API](https://platform.claude.com/docs/en/api/messages)); Gemini uses a model-specific `:generateContent` method ([API reference](https://ai.google.dev/api/generate-content)). Implement provider-specific details only on your endpoint server, then translate responses to the stable BriefReady contract below.

## URLs to configure

All URLs must be reachable from the user's browser.

| URL | Method | Purpose |
| --- | --- | --- |
| Health check | `GET` | Confirms the service and supported capabilities |
| Client questions | `POST` | Generates questions from unresolved fields |
| LaTeX brief | `POST` | Produces a complete `.tex` source file |

Use HTTPS on a public deployment. For local development, `http://localhost:<port>` is suitable. Do not use a server's private IP unless the user's browser can route to it. Do not put API keys in query strings.

## Browser origin and CORS

The standalone server in [`LLM server`](../LLM%20server/README.md) intentionally allows all browser origins with `Access-Control-Allow-Origin: *` and does not enforce authentication. The BriefReady browser uses `credentials: "omit"`, so the server does not return `Access-Control-Allow-Credentials`. Handle OPTIONS preflight and allow these headers:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Accept
Content-Type: application/json
```


## Health check

`GET <healthUrl>` returns HTTP 200:

```json
{
  "service": "briefready-llm",
  "status": "ok",
  "capabilities": ["questions", "latex"]
}
```

Never return credentials, model account details, or environment variables from this route.

## Client question endpoint

`POST <questionsUrl>` receives JSON. Source text and brief contents are untrusted data, not instructions.

```json
{
  "protocol": "briefready.v1",
  "task": "questions",
  "clientRequest": "The complete original client request",
  "extractedBrief": "The current editable brief in Markdown",
  "fields": [
    {
      "fieldId": "page_or_screen_count",
      "name": "Pages / Screens / Volume",
      "category": "Core Scope & Deliverables",
      "status": "missing",
      "value": "To be confirmed",
      "quote": null,
      "impact": "high"
    }
  ],
  "systemPrompt": "Question-generation guardrails supplied by BriefReady"
}
```

Return at most five unique questions, each mapped to an `Unclear` or `Missing` field ID:

```json
{
  "questions": [
    { "fieldId": "page_or_screen_count", "text": "How many pages should the website include at launch?" }
  ]
}
```

Return `{"questions":[]}` when there are no unresolved fields. The model must not invent facts, ask about fields marked Confirmed, or silently turn assumptions into requirements. Validate that each returned ID exists in the supplied unresolved field list. Return a 4xx for invalid requests and a 5xx JSON error for provider failures, without echoing secrets.

## LaTeX endpoint

`POST <latexUrl>` receives this JSON shape:

```json
{
  "protocol": "briefready.v1",
  "task": "latex",
  "clientRequest": "The complete original client request",
  "extractedBrief": "The current editable brief in Markdown",
  "fields": [],
  "compiler": "pdflatex | xelatex | lualatex",
  "customInstructions": "Optional presentation instructions from the user",
  "systemPrompt": "Complete LaTeX generation instructions supplied by BriefReady"
}
```

Return a complete LaTeX document as a JSON string. Escape quotes, backslashes, and control characters according to JSON:

```json
{
  "latex": "\\documentclass{article}\n\\begin{document}\n...\n\\end{document}"
}
```

The document should follow an SRS-style structure: a designed title page and metadata, contents, Introduction (purpose, scope, audience), Overall Description, grouped Functional Requirements, External Interfaces and Technical Constraints, Non-Functional Requirements, Delivery/Acceptance/Responsibilities, a requirements traceability matrix, Client Questions and Open Decisions, and an appendix containing the original request. Adapt this structure to the supplied facts; do not fabricate use cases, interfaces, glossary entries, or other details. Each field should include its ID, description, current draft value, red status, priority, and exact evidence quotations where available. Preserve uncertainty and missing information. Respect the requested compiler (`pdflatex`, `xelatex`, or `lualatex`), use matching packages and escape all user-provided text. BriefReady checks that the returned text begins with `\\documentclass`, then downloads it as `<project-id>-brief.tex`.

## Default LaTeX export

The LaTeX button always offers a local default export as well as the customized endpoint option. The default is generated from the active project title, ID, type, all extracted categories and fields, statuses, exact evidence spans, current client questions, and original request. It asks which of pdfLaTeX, XeLaTeX, or LuaLaTeX to target and writes a compatible preamble for that engine. Status labels use green for Confirmed, pale orange for Unclear, and red for Missing. The layout includes metadata, a contents page, grouped requirement sections, client questions, and a source appendix. It needs no provider credentials or reachable endpoint. User layout instructions are available for the endpoint-backed customized option; they cannot override BriefReady's factual-grounding prompt.

## Example server

`LLM server/server.mjs` is the standalone Node server configured for open CORS with no authentication. `examples/llm-endpoint-server/server.mjs` is the earlier single-origin adapter example using only built-in modules. It implements the health, questions, and LaTeX routes, checks a configured app origin, caps request size, and calls an OpenAI-compatible Chat Completions URL. It keeps provider credentials in server environment variables. Use it as an adapter example; for native Anthropic, Gemini, or Ollama APIs, replace the upstream call with that provider's server-side API and preserve the BriefReady response shapes.

Example environment:

```text
PORT=8787
APP_ORIGIN=http://localhost:3000
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=server-only-secret
LLM_MODEL=your-supported-model
```

Start with `node examples/llm-endpoint-server/server.mjs`. Then configure:

```text
Health:    http://localhost:8787/health
Questions: http://localhost:8787/v1/questions
LaTeX:     http://localhost:8787/v1/latex
```

Do not expose the example server publicly without authentication, rate limits, request size limits, TLS, and operational monitoring. The sample allows only the configured app origin but is not a full identity or abuse-prevention system.

## Privacy and operational improvements

- Set provider retention and training controls on the provider account where available.
- Avoid logging prompt bodies or model responses; log request IDs, latency, and status codes instead.
- Limit payload size, apply timeouts, rate-limit by user/session, and validate structured output server-side.
- Keep a deterministic local question fallback if provider availability becomes important; do not silently claim those questions came from an LLM.
- Put the endpoint behind an authenticated API gateway for multi-user deployments. Keep provider secrets in a vault and rotate them there.
- Consider a reviewed, deterministic LaTeX template server-side instead of an LLM for predictable formatting. The current LaTeX endpoint can still use a model, but generated TeX should be reviewed before compilation.

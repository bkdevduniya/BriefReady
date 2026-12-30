# API Specification

## POST /api/analyze
JSON input: `requestText` (minimum 12 characters), optional `domain`. Analysis mode is not a request option because it does not change extraction behavior. Returns schema version 1.0, detected domain, 26 field-level requirements, exact evidence spans, vague terms, deterministic prioritized questions, and timestamp. Evidence offsets use JavaScript UTF-16 indexing and are verified server-side. Missing fields have null evidence and “To be confirmed”. Request analysis is deterministic.

## LLM endpoint server protocol

LLM requests go directly from the browser to the user's configured endpoint server, not through this app's API routes. The user configures a health-check URL, a questions URL, and a LaTeX URL. Provider API credentials are stored by that server. The server supports a provider adapter and the `briefready.v1` request/response contract documented in [LLM endpoint server setup](LLM_ENDPOINT_SERVER.md).

Questions requests include the original source, current editable brief, and all requirement fields. The endpoint must return at most five questions mapped to unresolved field IDs. LaTeX requests include project identity, current brief, source, and fields; the endpoint returns a complete `.tex` document as JSON. Browser CORS must allow the app origin.

## POST /api/questions (local compatibility fallback)

Accepts source text, brief, and fields; returns deterministic local questions only. This route never calls an LLM provider. The active UI sends LLM requests directly to the user-configured endpoint server.

## GET /api/health
Returns app status, local analysis mode, user-configured endpoint mode, and the no-server-storage policy. Does not disclose credentials.

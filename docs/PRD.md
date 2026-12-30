# Product Requirements Document

## Problem and users
Freelancers, independent developers, designers, and small agencies receive informal project requests that omit scope, deadlines, ownership, and completion criteria. Guessing creates expectation gaps. BriefReady helps a practitioner prepare a client-ready discussion draft from one pasted message.

## Journey
Paste a request → choose domain and analysis mode → review original wording beside findings → edit the draft and questions → copy or export Markdown. Local-only analysis is the implemented, private default.

## Scope
Accept and preserve a request; extract common explicit deliverables, features, dates, budgets, responsibilities, and technology mentions; label findings Confirmed / Unclear / Missing; verify exact quotations; detect configured vague terms; use domain templates for open decisions; prepare brief and ranked questions; edit text; copy and export; retain a draft in browser local storage with clear control.

## Non-goals
No account, collaboration, legal contract, live benchmark service, or production deployment is included. Optional LLM calls use a user-configured endpoint server; request analysis remains local. Hybrid is a disclosed local fallback, not an LLM feature.

## Acceptance criteria
A valid request yields a review; every displayed evidence quote is checked against its original offsets; missing decisions carry no quote and say To be confirmed; user can edit text and questions; Markdown export and clipboard actions are offered; no request is transmitted or persisted by the API.

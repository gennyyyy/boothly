# ADR 0004 — HashRouter with four routes; booth steps live in store state

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** Lead Architect
- **Spec:** Photo booth master plan (`docs/plan/done/2026-12-07-photo-booth-master.md`, completed)

## Context

No backend; the app must run from any static host (including hosts without SPA fallback config). The spec names the routes Home, Booth (settings/capture/review), Design Maker, Result.

## Decision

- `react-router-dom` with **`HashRouter`** (zero server config; works on GitHub Pages/any static host).
- Routes: `/` (Home), `/booth` (internal steps: settings → capture → review, driven by `boothStep` in the store, not URLs), `/result` (customize quick-edit + download/print + retake/start-over on one page), `/designer` and `/designer/:templateId` (new/edit).
- Route guards: `/result` redirects to `/` when `photos` is empty.
- The camera is owned by `/booth`: entering it requests permission, leaving it (any navigation) stops all tracks via an unmount cleanup hook.

## Consequences

- **Positive:** no hosting configuration; deep-linkable designer; simple guards.
- **Negative:** hash URLs are less pretty; back-button interplay with booth steps is handled by the stepper UI, not the history stack (the stepper has explicit Back controls).

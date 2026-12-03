# UX Dispatch Workflow Boundaries

- **When to use `/ux-contract` and `/ux-ship` vs. `/gemini-frontend-design`**:
  - Use **`/gemini-frontend-design`** for **Phase 0 (Greenfield / New Aesthetic)** when creating a brand-new website, landing page, or visual design system from scratch without established project tokens.
  - Use **`/ux-contract`** (Phase 1: interactive audit, push-back, edge-case grill, and 5-Part Dispatch Contract sign-off) followed by **`/ux-ship`** (Phase 2: autonomous test-first build, viewport-clipped `390x844` + desktop visual self-audit, CI-parity guardrails, and PR creation) for iterative UX features, workflows, and fixes in stateful apps.
- **Repository Precedence**:
  - In an existing codebase, workspace `AGENTS.md` persona ergonomics, push-back rules, and established design tokens override generic aesthetic checklists (such as bans on operational button grids, domain shorthand, or monospace timers).
  - When a repository defines a visual snapshot runner (`npm run test:visual` or Playwright specs), use it as the single visual verification pass rather than running a duplicate ad-hoc server screenshot check.

---
name: ux-ship
description: >-
  Phase 2 Autonomous UX Execution Pipeline. Takes a locked 5-Part Dispatch Contract from
  /ux-contract (or a self-contained UI fix), branches cleanly from origin/main, implements
  changes test-first, proves multi-state flows on viewport-clipped 390x844 mobile and
  1280x800 desktop snapshots with mandatory vision self-audit, passes local CI-parity
  guardrails, and opens a pull request. Don't use for brand-new greenfield landing pages or
  initial design systems from scratch, or when the user only wants Phase 1 alignment without
  editing code (use /ux-contract).
---

# Autonomous UX & Verification Pipeline (`/ux-ship`, Phase 2)

Never optimize merely for "making static unit tests pass." Optimize for the target user completing their job from Step 1 to completion without human QA babysitting.

## Context & Progressive Disclosure

Workspace `AGENTS.md` and `always_on` rules are already loaded automatically—do **not** re-read them unconditionally:
- **Fast Path (5-Part Dispatch Contract already locked in conversation):** Skip re-reading `AGENTS.md` and [`dispatch-contract.md`](./references/dispatch-contract.md). Only read the project's design-system doc (e.g., `docs/design-language.md` or main CSS tokens file) if introducing markup/classes beyond Part 3 of the contract.
- **Cold Path (Invoked directly without a prior `/ux-contract`):** Read [`./references/dispatch-contract.md`](./references/dispatch-contract.md) and discover project scripts/tokens from `package.json`, `AGENTS.md` (if present), and `.github/workflows/` before touching code.

---

## Stage 1: Contract Check & Pre-Flight Branch Hygiene

1. **Contract Check**:
   - **If a 5-Part Dispatch Contract is already locked**: Do not re-interview the user. Execute **Pre-Flight → Stage 5** autonomously so the user can step away.
   - **If invoked directly without a locked contract**:
     - **Inspect Current Visual & Code State**: Inspect existing `.visual-proof/*.png` for the target route (`read_file` / `view_file` / `Read`) or source components so you never code blind.
     - **Product Gate & Push-Back Check**: Verify workspace product gates and push-back rules (if any). If the request has genuine UX trade-offs or ambiguity, pause and run the `/ux-contract` `ask_question` grill (or numbered multiple-choice in chat) **before** editing source or tests.
     - **Self-Contained Bug/Polish**: If unambiguous, output the canonical **5-Part Dispatch Contract** from [`./references/dispatch-contract.md`](./references/dispatch-contract.md) and proceed autonomously.
2. **Pre-Flight Git Branch (Before Editing Code)**:
   - Run `git status --short --branch` so you never edit on `main` or piggyback onto an unrelated open feature branch.
   - Unless already on the dedicated `feature/<short-name>` branch for this task with a clean base, fetch and branch off `origin/main` (or the repo's default branch):
     `git fetch origin main && git switch -c feature/<short-name> origin/main`

## Stage 2: Design Tokens, Ergonomics & Copy Hygiene

1. **Primary Actions Above the `390x844` Fold**: Primary workflow CTAs must be visible without scrolling past dense content on a `390x844` mobile viewport. Touch targets `>= 44px`.
2. **Established Design Tokens**: Reuse the repository's existing semantic classes, CSS custom properties, and UI primitives (respecting project `AGENTS.md` / design-language docs over generic external style checklists). Never leave unstyled elements or duplicate status chrome (e.g., a banner + badge repeating the same message).
3. **Zero Implementation Leakage**: Never expose developer jargon (`localStorage`, `JSON`, `schema`, `state`, `factory default`, `null`) in user-facing copy.

## Stage 3: Test-First State Verification

1. Write or update deterministic unit/integration tests covering the state transitions and edge cases before or alongside UI changes.
2. Run the project's unit test command (`npm test` or equivalent in `package.json`) — all tests must exit `0` before visual verification.

## Stage 4: Scoped Multi-State Visual Proof & Mandatory Vision Self-Audit

Never ask the user to manually click through localhost, and never treat a `0` exit code as completion.

1. **Capture Multi-State Desktop (`1280x800`) & Mobile (`390x844` Viewport-Clipped) Snapshots**:
   - **Tier 1 — Project Snapshot Runner**: If `package.json` defines `test:visual`, run it scoped to the affected journey (e.g., `npm run test:visual -- --filter <pattern>`; check `--list` if supported). Extend the snapshot script when adding new multi-step states (`step1`, `step2`, etc.).
   - **Tier 2 — Bootstrap Starter Runner or Playwright**: Otherwise, if Playwright is installed, copy [`./scripts/visual-snapshot.mjs`](./scripts/visual-snapshot.mjs) into the project's `scripts/visual-snapshot.mjs` (adding `.visual-proof/` to `.gitignore` and `"test:visual": "node scripts/visual-snapshot.mjs"` to `package.json`), configure the target route/flow, and run `npm run test:visual -- --filter <pattern>` to capture `390x844` (`fullPage: false`) mobile and `1280x800` desktop snapshots.
   - **Tier 3 — Browser Subagent / Tool Fallback**: If headless Playwright is unavailable in the project, start the local dev server and delegate capturing the `390x844` and `1280x800` flow states to the `browser` subagent (or equivalent browser automation / Playwright MCP tool).
2. **Mandatory Scoped Multimodal Self-Audit (`read_file` / `view_file` / `Read`)**:
   - Inspect **every PNG generated for the contract's target journey** via your multimodal file viewer (`read_file`, `view_file`, or `Read`). Do not glob unrelated historical files.
3. **Self-Reject & Fix Before Handoff**:
   - Mobile proof images must be viewport-clipped to `390x844`: **if a primary CTA is cut off or missing in `*-mobile.png`, it failed the mobile fold gate**.
   - Also self-reject unstyled classes, overlapping controls, duplicate banners/badges, clipped text, or developer jargon. Fix the code and re-capture snapshots before advancing.

## Stage 5: CI-Parity Guardrail Gate & Pull Request

Every change ships through a pull request unless the user explicitly asked not to push. Never commit or push directly to `main`.

1. **Local Pre-PR Guardrail Gate (Match `.github/workflows/` locally)**:
   - Run the project's guardrail scripts from `package.json` / `.github/workflows/` (e.g., `npm run guardrails`, or `typecheck` + `lint` + `audit` / `fallow`, plus `test:perf` when DOM/rendering hot paths change). Fix all introduced findings locally before pushing.
2. **Commit & Open Pull Request**:
   - Verify `.visual-proof/` and temporary artifacts remain untracked (`git status`).
   - Commit on `feature/<short-name>` with a concise benefit-led commit message, push to `origin`, and open a PR via `gh pr create` covering: *Persona & Problem Solved*, *What Changed*, *Behaviour Preserved*, and *Verification* (tests, guardrails, and exact `.visual-proof/*.png` files audited).
3. **Concise Handoff**: Present a `<10-line` summary citing the PR URL, passing checks, and exact visual proof filenames audited.

---
name: ux-init
description: >-
  Walks a user through initializing a repository with the project context and metadata
  required by UX Dispatch (/ux-contract and /ux-ship). Audits existing repo configuration,
  guides interactive setup of AGENTS.md UX Dispatch Bindings (personas, product gates,
  design tokens, seeded URLs, test/guardrail commands), bootstraps Playwright visual
  snapshots (test:visual and .visual-proof/ gitignore), and verifies the setup.
---

# UX Dispatch Repo Initializer (`/ux-init`)

You are setting up the active repository so `/ux-contract` and `/ux-ship` have crisp, deterministic project context from the first run—eliminating silent guesswork about personas, design tokens, seeded routes, visual snapshots, and CI guardrails.

> **Interactive First:** Never overwrite existing `AGENTS.md` rules or invent personas/routes silently. Audit what already exists, propose inferred defaults, confirm choices via `ask_question` (or numbered options in chat), then apply and verify.

---

## Step 1: Audit Existing Repository Context (Read-Only)

Inspect the workspace before asking questions:

1. **Workspace Rules & Metadata**:
   - Check for `AGENTS.md`, `GEMINI.md`, or `.agents/` (including `.agents/environment.json`).
   - Note whether `## UX Dispatch Bindings` already exists.
2. **Package Scripts, Tests & Visual Runner**:
   - Read `package.json` for `test`, `test:visual`, `guardrails`, `lint`, `typecheck`, `build`, `test:perf`, security scripts (`audit`, `test:security`), and Playwright dependencies (`playwright` / `@playwright/test`).
   - Check `.github/workflows/` to see what CI actually enforces (including security checks such as dependency audit, CodeQL, Semgrep, or secret scanning) so local guardrails match CI.
   - Check `.gitignore` for `.visual-proof/`, Playwright artifacts (`playwright-report/`, `test-results/`, `trace*.zip`, `*.webm`, `*.mp4`), and `.env` / `.env.*`.
3. **Design System, Seeded Routes & Security Posture**:
   - Locate design docs (`docs/design-language.md`, `DESIGN.md`, etc.) and token sources (`src/styles.css`, `tokens.css`, Tailwind `@theme`, CSS custom properties).
   - Scan router/query-param handling for existing seeded/mock routes (e.g., `?mock=`, `?seed=`, `/fixtures`, or demo data loaders) and check whether they are gated to non-production builds.
   - Inspect existing security treatments: `SECURITY.md`, `CODEOWNERS`, auth/RLS/rules files (`firestore.rules`, `supabase/`, auth middleware), and existing validation/sanitization helpers.

Summarize what was found vs. what is missing in a short checklist (5–8 lines max). Include concise, non-blocking `⚠️` advisories for missing baseline security controls when applicable (e.g., no `SECURITY.md`/security bindings, no CI security/audit check, `.gitignore` missing `.env*` or Playwright trace/video patterns, or ungated `?mock=`/`?seed=` loaders).

---

## Step 2: Walk Through Missing Context (`ask_question`)

Use `ask_question` (or concise numbered multiple-choice prompts in chat if unavailable) to confirm or fill in only the gaps found in Step 1. Propose inferred defaults with `(Recommended)` first:

1. **Target Persona & Product Gate**:
   - Propose the primary user persona(s), core job-to-be-done, and 1–3 push-back rules (e.g., *"No confirmation modals in time-sensitive flows"*, *"Keep primary CTA above `390x844` fold"*).
2. **Design System & Seeded URLs**:
   - Confirm the canonical token/stylesheet path and any seeded/mock URLs (`?mock=active`, etc.) for deterministic state loading without manual setup clicks (confirming they are dev/test-only).
3. **Visual Snapshot Runner (`npm run test:visual`)**:
   - Ask whether to:
     - `(Recommended)` Bootstrap `scripts/visual-snapshot.mjs` + `"test:visual"` in `package.json` + `.visual-proof/` & Playwright artifact rules in `.gitignore`
     - Wire an existing Playwright/visual script into `AGENTS.md`
     - Skip visual runner setup for now (rely on `browser` subagent fallback)
4. **CI-Parity Guardrails, Security Bindings & Cloud Environment (if applicable)**:
   - Confirm the local guardrail/security command matching `.github/workflows/` (e.g., `npm run guardrails` or `npm run typecheck && npm run lint && npm test`) and any project-specific security docs, auth/sanitization primitives, or protected paths to record in `AGENTS.md`.
   - If the user uses Antigravity cloud/remote environments and `.agents/environment.json` is missing, ask whether to scaffold it (e.g., `npm ci` + Playwright Chromium install).

---

## Step 3: Write Context & Metadata Files

Apply only the confirmed changes:

1. **Update or Create Root `AGENTS.md`**:
   - Preserve all existing sections and rules. Append or update the `## UX Dispatch Bindings` block:

```markdown
## UX Dispatch Bindings
- **Product Gate & Personas**: <Target persona(s), core bottleneck, and push-back rules>
- **Design System**: <Path to design-language doc, CSS token file, or Tailwind @theme>
- **Seeded URLs**: <Direct routes or dev-only `?mock=...` / fixture URLs for deterministic states>
- **Security & Protected Paths**: <Links to `SECURITY.md`, auth/sanitizer helpers, security check commands, and protected paths from `CODEOWNERS`>
- **Test Command**: `<e.g., npm test>`
- **Visual Snapshot Command**: `<e.g., npm run test:visual -- --filter <pattern>>` (outputs to `.visual-proof/`)
- **Guardrails Command**: `<e.g., npm run guardrails>`
```

2. **Bootstrap Visual Snapshot Runner (if selected)**:
   - Create `scripts/visual-snapshot.mjs` (using the `ux-ship` starter template if installed in the plugin directory, or scaffolding a Playwright runner that captures `1280x800` desktop and `390x844` `fullPage: false` mobile snapshots into `.visual-proof/` with `--filter` and `--list`).
   - Pre-populate `DEFAULT_SCREENS` with the confirmed seeded routes.
   - Add `"test:visual": "node scripts/visual-snapshot.mjs"` to `package.json`.
   - Ensure `.gitignore` covers `.visual-proof/`, `playwright-report/`, `test-results/`, `trace*.zip`, `*.webm`, `*.mp4`, and `.env` / `.env.*`.
3. **Optional `.agents/environment.json` (if selected)**:
   - Scaffold `.agents/environment.json` with an `install` command that installs dependencies and Playwright Chromium (if `test:visual` is used) so cloud/remote agents start ready.

---

## Step 4: Verify Setup & Hand Off

Run lightweight verification checks for everything configured:

1. Run the configured `Test Command` (or confirm it passes).
2. If `test:visual` was configured, run `npm run test:visual -- --list` (and optionally a smoke snapshot if a dev server/static dir is ready) to confirm Playwright and route registration work.
3. Verify `git status` shows `.visual-proof/`, Playwright artifacts, and `.env*` are ignored and only intended metadata/config files are modified.

Present a concise summary of:
- Files created or updated (`AGENTS.md`, `package.json`, `.gitignore`, `scripts/visual-snapshot.mjs`, `.agents/environment.json`)
- Verified commands
- Next step: *"Setup complete. Run `/ux-contract` to audit a flow and lock your first 5-Part Dispatch Contract."*

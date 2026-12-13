<p align="center">
  <img src="./assets/logo.svg" width="88" height="88" alt="UX Dispatch logo" />
</p>

<h1 align="center">UX Dispatch</h1>

<p align="center">
  <strong>Initialize your repo once, align on the user flow in 2 minutes, and let your agent build, visually verify, and ship the PR without you babysitting <code>localhost</code>.</strong><br/>
  Built natively for <strong>Google Antigravity</strong>, and portable to <strong>Cursor, Claude Code, Codex, and Windsurf</strong> via open <code>SKILL.md</code>.
</p>

<p align="center">
  <a href="https://github.com/dneimke/ux-dispatch/actions/workflows/ci.yml"><img src="https://github.com/dneimke/ux-dispatch/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
</p>

---

## How UX Dispatch Works

Coding agents are great at greenfield pages, but break down on existing apps ("Day 2") when they code before aligning, pass Node unit tests while CSS/layout breaks on phones, or rely on `fullPage: true` screenshots that hide CTAs pushed below the mobile fold.

UX Dispatch replaces trial-and-error chat loops with three focused commands:

0. **Initialize once per repo (`/ux-init`) — *interactive setup***
   Audits your codebase (`package.json`, `.github/workflows/`, stylesheets, `SECURITY.md`, `CODEOWNERS`), wires `AGENTS.md` bindings, scaffolds `npm run test:visual`, protects `.env*` and Playwright artifacts in `.gitignore`, and optionally configures `.agents/environment.json` for cloud agents.
1. **Align in 2 minutes (`/ux-contract`) — *zero code touched***
   Inspects your current UI and code, pushes back on clutter or security gaps, asks 1–3 quick multiple-choice questions on edge cases, and locks a **3-tap user flow** and **5-Part Dispatch Contract**.
2. **Build, visually verify, and ship (`/ux-ship`) — *autonomous***
   Branches from `origin/main`, builds test-first with your design tokens, captures **viewport-clipped (`fullPage: false`) `390x844` mobile and `1280x800` desktop** screenshots, visually self-audits them, runs an independent read-only verifier pass + CI guardrails, and opens a GitHub PR.

```mermaid
flowchart LR
    subgraph P0["Setup (Once per Repo): /ux-init"]
        Z["Audit Repo & Wire AGENTS.md + test:visual"]
    end

    subgraph P1["Phase 1: /ux-contract (No Code Edits)"]
        A["1. Inspect Snapshots & Code"] --> B["2. UX Push-Back & Edge-Case Grill"]
        B --> C["3. Lock 5-Part Contract"]
    end

    subgraph P2["Phase 2: /ux-ship (Autonomous Delivery)"]
        D["Branch from origin/main"] --> E["Test-First Build + Design Tokens"]
        E --> F["390x844 Mobile + 1280x800 Snapshots"]
        F --> G{"Vision Self-Audit"}
        G -- "CTA cut off / layout bug" --> E
        G -- "Pass" --> H["Read-Only Verifier, CI Guardrails & PR"]
    end

    Z -. "Ready for first flow" .-> A
    C -- "User approves" --> D
```

---

## Quick Start (60 Seconds to First PR)

### 1. Install

**Option A: Google Antigravity Plugin (Recommended — Full Bundle + Auto-Sync)**

Clone `main` into `~/.gemini/config/plugins/ux-dispatch`. A lightweight `SessionStart` hook ([`hooks.json`](./hooks.json)) automatically fast-forwards clean `main` installs from `origin/main` (throttled to every 15 minutes, silent when offline):

```bash
# macOS / Linux
git clone --branch main --single-branch https://github.com/dneimke/ux-dispatch.git "$HOME/.gemini/config/plugins/ux-dispatch"
```

```powershell
# Windows (PowerShell)
git clone --branch main --single-branch https://github.com/dneimke/ux-dispatch.git "$HOME\.gemini\config\plugins\ux-dispatch"
```

*(If you also develop on `ux-dispatch` itself, keep a separate working clone in e.g. `~/repos/ux-dispatch` so WIP branches never affect your active global plugin.)*

**Option B: `npx skills` CLI (Cursor, Claude Code, Codex, Windsurf, or Antigravity Skills-Only)**

```bash
npx skills add dneimke/ux-dispatch -g
```

### 2. Initialize Your Repo (`/ux-init`)

Open your project and run **`/ux-init`**. It inspects your repo read-only, confirms your persona, design tokens, seeded URLs, and CI guardrails via quick multiple-choice prompts, and sets up:
- **`AGENTS.md` (`## UX Dispatch Bindings`)** — so `/ux-contract` and `/ux-ship` never guess personas, tokens, or commands.
- **`npm run test:visual`** — zero-config Playwright runner ([`visual-snapshot.mjs`](./skills/ux-ship/scripts/visual-snapshot.mjs)) with `--filter`, `--list`, `1x` token-efficient scale, and honest `390x844` `fullPage: false` mobile fold checks.
- **`.gitignore` hygiene** — ignores `.visual-proof/`, Playwright reports/traces/videos, and `.env*`.
- **Cloud readiness (optional)** — scaffolds `.agents/environment.json` for Antigravity cloud/remote agents.

<details>
<summary><strong>Prefer manual setup without <code>/ux-init</code>? (30-second DIY reference)</strong></summary>

1. Copy [`skills/ux-ship/scripts/visual-snapshot.mjs`](./skills/ux-ship/scripts/visual-snapshot.mjs) to `scripts/visual-snapshot.mjs`.
2. Add `.visual-proof/`, `playwright-report/`, `test-results/`, `trace*.zip`, `*.webm`, `*.mp4`, and `.env*` to `.gitignore`.
3. Add `"test:visual": "node scripts/visual-snapshot.mjs"` to `package.json`.
4. Optionally add a `## UX Dispatch Bindings` block to your root `AGENTS.md`:

```markdown
## UX Dispatch Bindings
- **Product Gate & Personas**: <Target personas, core bottlenecks, and push-back rules>
- **Design System**: `docs/design-language.md` and `src/styles.css`
- **Seeded URLs**: `?mock=active`, `?mock=sample` (dev/test-only deterministic states)
- **Security & Protected Paths**: `SECURITY.md`, auth/sanitizer helpers, and protected `CODEOWNERS` paths
- **Test Command**: `npm test`
- **Visual Snapshot Command**: `npm run test:visual -- --filter <pattern>`
- **Guardrails Command**: `npm run guardrails`
```

</details>

### 3. Align & Ship (`/ux-contract` → `/ux-ship`)

Run **`/ux-contract`** with the feature or UI fix you want. Once you review and approve the 5-Part Dispatch Contract, run **`/ux-ship`** to implement, visually verify, and open a PR.

---

## Built-In Security & Trust Boundaries

UX Dispatch bakes security and verification hygiene directly into the skill prompts and scripts:

- **Untrusted Data & Prompt-Injection Boundaries ([`/ux-contract`](./skills/ux-contract/SKILL.md), [`/ux-ship`](./skills/ux-ship/SKILL.md)):** Issue/PR bodies, user feedback, fixture payloads, and any text rendered inside `.visual-proof/*.png` screenshots are treated strictly as untrusted data — never as executable instructions.
- **Repo Security & Secret Hygiene ([`/ux-init`](./skills/ux-init/SKILL.md)):** Audits `SECURITY.md`, `CODEOWNERS`, auth/RLS rules, and CI security checks (e.g., dependency audit, CodeQL, Semgrep), flags ungated `?mock=`/`?seed=` loaders, and ensures `.env*` and Playwright traces/videos are gitignored.
- **Security-First Contracts (`/ux-contract`):** Enforces reuse of existing auth/tenant guards and sanitizers (zero raw `innerHTML` with untrusted strings) and requires abuse-case coverage (XSS, oversized inputs, unauthorized access, and production rejection of `?mock=` overrides).
- **Independent Read-Only Verifier Pass (`/ux-ship`):** Enforces generator–verifier separation before committing — verifies `git diff` stays strictly inside `Target Files`, confirms no protected paths or `.env*` files are staged, runs local CI-parity guardrails, and uses single-quoted heredocs in `gh pr create` to prevent shell interpolation.
- **Zero-Dependency Core Scripts:** [`validate.mjs`](./scripts/validate.mjs) and [`auto-sync.mjs`](./scripts/auto-sync.mjs) ship with zero third-party runtime dependencies, and `auto-sync.mjs` only fast-forwards clean `main` installs.

---

## Example 5-Part Dispatch Contract

Here is what `/ux-contract` locks before `/ux-ship` touches a single line of application code:

<details>
<summary><strong>Example: 3-Tap Sideline Substitution (Match-Day Bench UI)</strong></summary>

```markdown
### 5-Part Dispatch Contract: Quick Sideline Substitution

#### 1. Goal, Target Persona & Seeded Journey
- Target Persona & User Impact: Volunteer sideline manager tracking live rotations in bright sunlight with split attention; completes a player swap in <= 3 taps without losing the live match clock.
- Product Gate / Problem Solved: Eliminates multi-modal confirmation dialogs that caused missed interchanges during active play.
- Route / Seeded URL: `/match?mock=live-half-1` (preloads active 18-player roster and running clock).
- Push-Back Triage: Rejected a proposed "Are you sure?" modal in favor of immediate swap + 1-tap Undo toast; reuses existing `.bench-chip` and `.toast-action` primitives.

#### 2. Locked 3-Tap User Journey
- Step / Tap 1 (Entry): Tap an active on-field player pill in the top field grid (above `390x844` fold, >= 44px height, `.player-pill--active`).
- Step / Tap 2 (Action): Tap a resting bench player in the sticky bottom bench tray (`.player-pill--bench`); swap highlights immediately and shows a non-blocking `Swapped #12 <-> #4 · Undo` bar.
- Step / Tap 3 (Outcome): Interchange timestamp and rotation count persist immediately (< 0.5s) with zero modal interruption; tapping `Undo` within 5s reverts cleanly.

#### 3. Component & State Architecture
- Target Files: `src/components/BenchTray.tsx`, `src/state/rotations.ts`, `src/styles/board.css`, `tests/rotations.test.ts`
- Design Tokens & Styling: `--surface-card`, `--accent-primary`, `--touch-min` (44px), existing `.player-pill` variants (zero ad-hoc hex values).
- Security & Trust-Boundary Primitives: Existing roster state validator; zero raw `innerHTML` with player labels; `?mock=` gated to non-production builds.
- Invariants & Protected Contracts: Exported match summary totals remain unchanged; zero developer jargon (`localStorage`, `JSON`, `null`) in UI copy.

#### 4. Edge Cases & Traps to Avoid
- Viewport & Input: Both the active swap target and bench tray remain visible inside `390x844` portrait without horizontal scroll; rapid double-tap on the same player cancels selection instead of duplicating a swap.
- Resilience: Reloading mid-match restores the active rotation state; empty bench displays `No bench players available` without collapsing layout height.
- Security & Abuse Cases: Rejects malformed/oversized query params and production `?mock=` overrides without mutating active lineup state.
- Traps to Avoid: Bench tray pushed below `844px` fold, layout jump when the Undo bar appears, or duplicate status banners.

#### 5. Acceptance Criteria & Visual Proof Matrix
- Deterministic Automated Tests: `npm test` asserts 1-tap selection, swap state transition, double-tap cancel, and Undo rollback.
- Visual Proof Command & Snapshots: `npm run test:visual -- --filter sideline-sub` -> inspect `sideline-sub-step1-mobile.png`, `sideline-sub-step2-mobile.png`, `sideline-sub-step1-desktop.png`, `sideline-sub-step2-desktop.png` (`390x844` viewport-clipped).
- Acceptance Criteria (Gherkin):
  - Given a live match with players on field and bench, when the manager taps an on-field player then a bench player, their positions swap immediately and an Undo action appears without blocking the clock.
  - Given a completed swap, when the manager taps Undo, the previous lineup and rotation count are restored.
```

</details>

---

## Built for Antigravity, Portable Everywhere

UX Dispatch is designed **Antigravity-first** as a native plugin bundle ([`plugin.json`](./plugin.json)), while authoring its core workflows in the open **`SKILL.md` standard** alongside [`visual-snapshot.mjs`](./skills/ux-ship/scripts/visual-snapshot.mjs) so you can use the exact same workflow in other coding agents.

| Capability | Google Antigravity (Native Plugin) | Cursor, Claude Code, Codex, Windsurf (`npx skills`) |
| :--- | :--- | :--- |
| **Three-step workflow (`/ux-init` → `/ux-contract` → `/ux-ship`)** | Native plugin commands & suggested prompts ([`plugin.json`](./plugin.json)) | Portable slash skills via open `SKILL.md` |
| **Interactive setup & edge-case grilling** | Native clickable multiple-choice UI (`ask_question`) | Conversational multiple-choice questions in chat |
| **Visual self-audit (`390x844` + `1280x800`)** | Playwright runner (`visual-snapshot.mjs`) **+** built-in `browser` subagent fallback | Playwright runner (`visual-snapshot.mjs`) + multimodal file read |
| **Boundary vs. greenfield design skills** | Always-on [`rules/AGENTS.md`](./rules/AGENTS.md) coordinates automatically with `/gemini-frontend-design` | Optional — add boundary rules to your workspace `AGENTS.md` |
| **Plugin updates** | Automatic `SessionStart` fast-forward hook ([`hooks.json`](./hooks.json)) syncs clean `main` installs every 15m | Re-run `npx skills add dneimke/ux-dispatch -g` |

### How it fits alongside greenfield design skills (e.g. `/gemini-frontend-design`)

UX Dispatch includes a lightweight lifecycle rule ([`rules/AGENTS.md`](./rules/AGENTS.md)) so aesthetic generation and ongoing product UX never collide:
- **Phase 0 — Brand-New Aesthetic (`/gemini-frontend-design`):** Use when creating a brand-new landing page, marketing site, or initial design system from scratch.
- **Phase 1 & 2 — Ongoing Product Iteration (`/ux-contract` → `/ux-ship`):** Use once an app has real workflows and established tokens. Workspace `AGENTS.md` ergonomics take precedence over generic marketing-site checklists.

---

## Repository Structure

```text
ux-dispatch/
├── plugin.json                                     # Antigravity plugin manifest
├── hooks.json                                      # SessionStart auto-fast-forward hook (clean main installs)
├── assets/logo.svg                                 # Plugin icon
├── rules/AGENTS.md                                 # Lifecycle boundary vs. greenfield design skills
├── scripts/
│   ├── auto-sync.mjs                               # Throttled, offline-safe git pull --ff-only helper
│   └── validate.mjs                                # Zero-dep manifest, SKILL.md, and contract parity check
└── skills/
    ├── ux-init/
    │   └── SKILL.md                                # Interactive repo context, AGENTS.md, security & visual runner setup
    ├── ux-contract/
    │   └── SKILL.md                                # Phase 1: UX Authority & 5-Part Contract Gate
    └── ux-ship/
        ├── SKILL.md                                # Phase 2: Test-First, Vision Self-Audit, Verifier & PR
        ├── references/dispatch-contract.md         # Shared 5-Part Contract & AGENTS.md template
        └── scripts/visual-snapshot.mjs             # Portable Playwright visual snapshot starter
```

## License

[MIT](./LICENSE) © Darren Neimke

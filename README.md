<p align="center">
  <img src="./assets/logo.svg" width="88" height="88" alt="UX Dispatch logo" />
</p>

<h1 align="center">UX Dispatch</h1>

<p align="center">
  <strong>Align on the user flow in 2 minutes. Let your agent build, visually verify, and ship the PR without you babysitting <code>localhost</code>.</strong><br/>
  Built natively for <strong>Google Antigravity</strong>, and portable to <strong>Cursor, Claude Code, Codex, and Windsurf</strong> via open <code>SKILL.md</code>.
</p>

<p align="center">
  <a href="https://github.com/dneimke/ux-dispatch/actions/workflows/ci.yml"><img src="https://github.com/dneimke/ux-dispatch/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
</p>

---

## How UX Dispatch Helps You (In Plain English)

Without structure, UI tasks with coding agents turn *you* into the manual QA tester — spinning up `localhost`, resizing your browser, discovering a button is cut off on mobile, and going four rounds in chat.

UX Dispatch replaces that back-and-forth with two slash commands:

1. **Align in 2 minutes (`/ux-contract`) — *zero code touched***
   Tell the agent what feature or fix you want. Instead of guessing and editing files right away, it looks at your current app, pushes back if an idea adds clutter, asks 1–3 quick multiple-choice questions on edge cases you might have missed, and writes down a short **3-tap user flow** ("the contract").
2. **Step away while it builds, looks, and ships (`/ux-ship`) — *autonomous***
   Once you say *"go"*, the agent creates a clean git branch, writes unit tests first, builds the UI with your existing design tokens, takes real phone-sized (`390x844`) and desktop (`1280x800`) screenshots, **visually inspects those screenshots itself** to fix cut-off buttons or broken layouts, runs your repo's checks, and opens a GitHub Pull Request.

```mermaid
flowchart LR
    subgraph P1["Phase 1: /ux-contract (No Code Edits)"]
        A["1. Inspect Snapshots & Code"] --> B["2. UX Push-Back & Edge-Case Grill"]
        B --> C["3. Lock 5-Part Contract"]
    end

    subgraph P2["Phase 2: /ux-ship (Autonomous Delivery)"]
        D["Branch from origin/main"] --> E["Test-First Build + Design Tokens"]
        E --> F["390x844 Mobile + 1280x800 Snapshots"]
        F --> G{"Vision Self-Audit"}
        G -- "CTA cut off / layout bug" --> E
        G -- "Pass" --> H["CI Guardrails & Open PR"]
    end

    C -- "User approves" --> D
```

### What changes in your day-to-day
- **Stop manually babysitting `localhost`:** The agent visually checks its own mobile and desktop screenshots before handing you a PR.
- **No wasted code from misunderstood prompts:** `/ux-contract` locks the flow and edge cases *before* production files are edited.
- **Primary buttons stay visible on phones:** Mobile checks clip strictly to a `390x844` screen so buttons pushed below the fold are caught immediately.
- **Respects your existing app:** Reuses your project's CSS tokens and personas instead of inventing off-brand styles or leaking developer words (`JSON`, `localStorage`, `null`) into user labels.

---

## Why UX Dispatch Exists

Coding agents are great at generating brand-new pages from scratch ("Day 1") and passing unit tests. They break down when iterating on an existing product ("Day 2") in three predictable ways:

1. **Agents code before aligning:** Ask for a UI tweak and most agents immediately edit 8 files based on silent UX assumptions — adding extra confirmation modals, burying frequent actions, or building the wrong flow.
2. **"Green tests, broken screen":** Unit tests pass in Node, so the agent declares victory while CSS specificity breaks buttons, a banner and badge repeat the same status message, or raw implementation terms leak into user-facing copy.
3. **Full-page screenshots hide mobile bugs:** Standard Playwright `fullPage: true` captures stitch tall scrolling pages into one giant image with **no visible screen edge** — so multimodal vision models miss that the primary CTA got pushed off the bottom of a phone screen.

**UX Dispatch closes all three gaps:** `/ux-contract` eliminates silent assumptions up front, and `/ux-ship` pairs test-first implementation with **viewport-clipped (`fullPage: false`) `390x844` mobile + `1280x800` desktop snapshots** that the agent must visually self-audit before opening a PR.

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
- Invariants & Protected Contracts: Exported match summary totals remain unchanged; zero developer jargon (`localStorage`, `JSON`, `null`) in UI copy.

#### 4. Edge Cases & Traps to Avoid
- Viewport & Input: Both the active swap target and bench tray remain visible inside `390x844` portrait without horizontal scroll; rapid double-tap on the same player cancels selection instead of duplicating a swap.
- Resilience: Reloading mid-match restores the active rotation state; empty bench displays `No bench players available` without collapsing layout height.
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

UX Dispatch is designed **Antigravity-first** as a native plugin bundle ([`plugin.json`](./plugin.json)), while authoring its core workflows in the open **`SKILL.md` standard** alongside a standalone Node + Playwright snapshot script ([`visual-snapshot.mjs`](./skills/ux-ship/scripts/visual-snapshot.mjs)) so you can bring the exact same workflow to other coding agents.

| Capability | Google Antigravity (Native Plugin) | Cursor, Claude Code, Codex, Windsurf (`npx skills`) |
| :--- | :--- | :--- |
| **Two-phase workflow (`/ux-contract` → `/ux-ship`)** | Native plugin commands & suggested prompts ([`plugin.json`](./plugin.json)) | Portable slash skills via open `SKILL.md` |
| **Edge-case grilling during `/ux-contract`** | Native clickable multiple-choice UI (`ask_question`) | Conversational multiple-choice questions in chat |
| **Visual self-audit (`390x844` + `1280x800`)** | Playwright runner (`visual-snapshot.mjs`) **+** built-in `browser` subagent fallback | Playwright runner (`visual-snapshot.mjs`) + multimodal file read |
| **Boundary vs. greenfield design skills** | Always-on [`rules/AGENTS.md`](./rules/AGENTS.md) coordinates automatically with `/gemini-frontend-design` | Optional — add boundary rules to your workspace `AGENTS.md` |
| **Plugin updates** | Automatic `SessionStart` fast-forward hook ([`hooks.json`](./hooks.json)) syncs clean `main` installs every 15m | Re-run `npx skills add dneimke/ux-dispatch -g` |

### How it fits alongside greenfield design skills (e.g. `/gemini-frontend-design`)

UX Dispatch includes a lightweight lifecycle rule ([`rules/AGENTS.md`](./rules/AGENTS.md)) so aesthetic generation and ongoing product UX never collide:

- **Phase 0 — Brand-New Aesthetic (`/gemini-frontend-design`):** Use when creating a brand-new landing page, marketing site, or initial design system from scratch.
- **Phase 1 & 2 — Ongoing Product Iteration (`/ux-contract` → `/ux-ship`):** Use once an app has real workflows and established tokens. Workspace `AGENTS.md` ergonomics (such as dense 1-tap operational boards, domain shorthand, or monospace timers) take precedence over generic marketing-site checklists.

---

## Installation

### Option 1: Google Antigravity Plugin (Recommended — Full Bundle + Auto-Sync)

Clone `main` directly into `~/.gemini/config/plugins/ux-dispatch`. A lightweight `SessionStart` hook ([`hooks.json`](./hooks.json)) automatically fast-forwards clean `main` installs from `origin/main` (throttled to every 15 minutes, silent when offline), so updates merged on GitHub or via cloud agents arrive automatically:

**Windows (PowerShell):**
```powershell
git clone --branch main --single-branch https://github.com/dneimke/ux-dispatch.git "$HOME\.gemini\config\plugins\ux-dispatch"
```

**macOS / Linux:**
```bash
git clone --branch main --single-branch https://github.com/dneimke/ux-dispatch.git "$HOME/.gemini/config/plugins/ux-dispatch"
```

*(If you also develop on `ux-dispatch` itself, keep a separate working clone in e.g. `~/repos/ux-dispatch` so WIP feature branches never bleed into your active global plugin.)*

### Option 2: `npx skills` CLI (Cursor, Claude Code, Codex, Windsurf, or Antigravity Skills-Only)

Install `/ux-contract` and `/ux-ship` globally (or per-workspace) using the open `SKILL.md` layout:

```bash
npx skills add dneimke/ux-dispatch -g
```

---

## Technical Reference: Bootstrapping `npm run test:visual` (30 Seconds)

`/ux-ship` ships with a zero-config Playwright starter script at [`skills/ux-ship/scripts/visual-snapshot.mjs`](./skills/ux-ship/scripts/visual-snapshot.mjs) featuring:
- **`--filter <pattern>` (`-f`) & `--list`**: Run only the target journey in `~2s` instead of snapshotting the entire app; fails fast with exit code `1` on typos.
- **Honest `390x844` Mobile Fold Checks**: Captures `*-mobile.png` with `fullPage: false` by default (`--full-page` opt-in) — if a primary CTA is pushed below `844px`, it is visibly cut off during multimodal self-audit.
- **Token-Efficient Defaults**: `1x` device scale (`--scale 2` opt-in), `4x` bounded concurrency, built-in static server (`--dir src`) or external dev server (`--url http://localhost:5173`), and automatic pruning of stale PNGs in `.visual-proof/`.

To add it to a project manually (or ask `/ux-ship` to bootstrap it for you):
1. Copy [`skills/ux-ship/scripts/visual-snapshot.mjs`](./skills/ux-ship/scripts/visual-snapshot.mjs) to `scripts/visual-snapshot.mjs`.
2. Add `.visual-proof/` to `.gitignore`.
3. Add `"test:visual": "node scripts/visual-snapshot.mjs"` to `package.json`.

---

## Optional Workspace Binding (`AGENTS.md`) & Repo Setup (`/ux-init`)

`/ux-contract` and `/ux-ship` auto-discover scripts and tokens from `package.json`, stylesheets, and `.github/workflows/`. To walk through setting up a new repository interactively — including `AGENTS.md` bindings, `scripts/visual-snapshot.mjs`, `.gitignore`, and optional `.agents/environment.json` — run **`/ux-init`**, or drop a block like this into your project's `AGENTS.md`:

```markdown
## UX Dispatch Bindings
- **Product Gate & Personas**: <Target personas, core bottlenecks, and push-back rules>
- **Design System**: `docs/design-language.md` and `src/styles.css`
- **Seeded URLs**: `?mock=active`, `?mock=sample` (load state instantly without modal setup clicks)
- **Test Command**: `npm test`
- **Visual Snapshot Command**: `npm run test:visual -- --filter <pattern>`
- **Guardrails Command**: `npm run guardrails`
```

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
    │   └── SKILL.md                                # Interactive repo context, AGENTS.md & visual runner setup
    ├── ux-contract/
    │   └── SKILL.md                                # Phase 1: UX Authority & 5-Part Contract Gate
    └── ux-ship/
        ├── SKILL.md                                # Phase 2: Test-First, Vision Self-Audit & PR
        ├── references/dispatch-contract.md         # Shared 5-Part Contract & AGENTS.md template
        └── scripts/visual-snapshot.mjs             # Portable Playwright visual snapshot starter
```

## License

[MIT](./LICENSE) © Darren Neimke

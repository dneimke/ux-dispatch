<p align="center">
  <img src="./assets/logo.svg" width="88" height="88" alt="UX Dispatch logo" />
</p>

<h1 align="center">UX Dispatch</h1>

<p align="center">
  <strong>Align on the user flow in 2 minutes. Let your agent build, visually verify, and ship the PR without you babysitting <code>localhost</code>.</strong><br/>
  Built natively for <strong>Google Antigravity</strong>, and portable to <strong>Cursor, Claude Code, Codex, and Windsurf</strong> via open <code>SKILL.md</code>.
</p>

---

## How UX Dispatch Helps You (In Plain English)

Without structure, UI tasks with coding agents turn *you* into the manual QA tester — spinning up `localhost`, resizing your browser, discovering a button is cut off on mobile, and going four rounds in chat.

UX Dispatch replaces that back-and-forth with two slash commands:

1. **Align in 2 minutes (`/ux-contract`) — *zero code touched***
   Tell the agent what feature or fix you want. Instead of guessing and editing files right away, it looks at your current app, pushes back if an idea adds clutter, asks 1–3 quick multiple-choice questions on edge cases you might have missed, and writes down a short **3-tap user flow** ("the contract").
2. **Step away while it builds, looks, and ships (`/ux-ship`) — *autonomous***
   Once you say *"go"*, the agent creates a clean git branch, writes unit tests first, builds the UI with your existing design tokens, takes real phone-sized (`390x844`) and desktop (`1280x800`) screenshots, **visually inspects those screenshots itself** to fix cut-off buttons or broken layouts, runs your repo's checks, and opens a GitHub Pull Request.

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

## Optional Workspace Binding (`AGENTS.md`)

`/ux-contract` and `/ux-ship` auto-discover scripts and tokens from `package.json`, stylesheets, and `.github/workflows/`. To bind domain-specific personas, push-back rules, or seeded `?mock=...` routes, drop a block like this into your project's `AGENTS.md`:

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
    ├── ux-contract/
    │   └── SKILL.md                                # Phase 1: UX Authority & 5-Part Contract Gate
    └── ux-ship/
        ├── SKILL.md                                # Phase 2: Test-First, Vision Self-Audit & PR
        ├── references/dispatch-contract.md         # Shared 5-Part Contract & AGENTS.md template
        └── scripts/visual-snapshot.mjs             # Portable Playwright visual snapshot starter
```

## License

[MIT](./LICENSE) © Darren Neimke

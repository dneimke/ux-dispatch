<p align="center">
  <img src="./assets/logo.svg" width="88" height="88" alt="UX Dispatch logo" />
</p>

<h1 align="center">UX Dispatch</h1>

<p align="center">
  <strong>Eliminate "localhost glue toil" in AI-assisted UI engineering.</strong><br/>
  Two-phase UX authority &amp; autonomous verification workflow for Antigravity, Cursor, Claude Code, and Codex.
</p>

---

## Why UX Dispatch Exists

Most frontend agent workflows fail on Day-2 product iteration in two ways:
1. **"Green tests, broken screen"**: Unit tests pass while primary mobile CTAs get pushed below the fold, CSS specificity breaks buttons, or developer jargon (`localStorage`, `JSON`, `schema`) leaks into user copy.
2. **The `fullPage: true` vision blind spot**: Standard full-page Playwright screenshots stitch tall scrolling pages with no visible viewport boundary — causing multimodal models to miss below-the-fold regressions on mobile.

**UX Dispatch** splits UI delivery into a fast interactive contract gate and an autonomous, fold-accurate execution pipeline:

| Phase | Slash Command | What It Does |
| :--- | :--- | :--- |
| **Phase 1: Align** | **`/ux-contract`** | Audits current UI snapshots & source code, enforces workspace personas and push-back rules, grills you on blind spots via multiple-choice questions (`ask_question`), traces `Step 1 → Step 2 → Step 3`, and locks a **5-Part Dispatch Contract** without touching production code. |
| **Phase 2: Ship** | **`/ux-ship`** | Branches cleanly from `origin/main` pre-flight, writes deterministic tests first, captures scoped **`390x844` viewport-clipped mobile** + `1280x800` desktop multi-state snapshots (`~2s` per run), performs a mandatory multimodal self-audit (`read_file`), runs local CI-parity guardrails, and opens a pull request. |

---

## Installation

### Option 1: Google Antigravity Plugin (Full Bundle: Skills + Precedence Rule + Auto-Sync)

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

### Option 2: `npx skills` CLI (Cursor, Claude Code, Codex, Windsurf, Antigravity)

Install `/ux-contract` and `/ux-ship` globally (or per-workspace) using the open `SKILL.md` layout:

```bash
npx skills add dneimke/ux-dispatch -g
```

---

## How It Composes With Aesthetic Design Skills (e.g. `/gemini-frontend-design`)

UX Dispatch includes a lightweight boundary rule ([`rules/AGENTS.md`](./rules/AGENTS.md)) so aesthetic generation and iterative product UX never collide:

- **Phase 0 — Greenfield Aesthetic (`/gemini-frontend-design`)**: Use when creating a brand-new landing page, marketing site, or initial token system from scratch.
- **Phase 1 & 2 — Iterative Product Delivery (`/ux-contract` → `/ux-ship`)**: Use once a codebase has established users and design tokens. Workspace `AGENTS.md` ergonomics (such as dense 1-tap operational boards, domain shorthand, or monospace timers) take precedence over generic marketing-site checklists.

---

## Bootstrapping `npm run test:visual` in Any Web Repo (30 Seconds)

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

`/ux-contract` and `/ux-ship` auto-discover scripts from `package.json` and `.github/workflows/`. To bind domain-specific personas, push-back rules, or seeded `?mock=...` routes, drop a block like this into your project's `AGENTS.md`:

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
│   └── auto-sync.mjs                               # Throttled, offline-safe git pull --ff-only helper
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

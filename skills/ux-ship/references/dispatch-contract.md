# 5-Part Dispatch Contract & Workspace Bindings Reference

Canonical contract schema shared by `/ux-contract` (Phase 1) and [`/ux-ship`](../SKILL.md) (Phase 2).

## 5-Part Dispatch Contract Template

```markdown
### 5-Part Dispatch Contract: <Feature / Bug Title>

#### 1. Goal, Target Persona & Seeded Journey
- Target Persona & User Impact: Who this serves and the concrete user/operational benefit.
- Product Gate / Problem Solved: Which core friction, user bottleneck, or regression/invariant this resolves (per workspace `AGENTS.md`, or derived from the brief).
- Route / Seeded URL: Direct route or query-seeded state URL (e.g., `?mock=active`, `?seed=sample`, or fixture route) to load the target state without manual setup clicks.
- Push-Back Triage: Confirmation that workspace push-back rules, ergonomics, and config-over-code alternatives were checked.

#### 2. Locked 3-Tap User Journey
- Step / Tap 1 (Entry): Exact trigger element, placement above the `390x844` mobile fold, touch target >= 44px, and semantic styling tokens/classes.
- Step / Tap 2 (Action): Interaction mechanics, immediate visual feedback, and 1-step undo/cancel recovery path.
- Step / Tap 3 (Outcome): State/storage/API persistence and non-blocking confirmation (< 0.5s).

#### 3. Component & State Architecture
- Target Files: Exact source, stylesheet, and test files to create or modify.
- Design Tokens & Styling: Existing project CSS tokens, theme variables, or UI primitives to reuse (zero invented ad-hoc palette values).
- Invariants & Protected Contracts: Storage schemas, API/export contracts, accessibility roles, and zero developer jargon (`localStorage`, `JSON`, `schema`, `state`) in user-facing copy.

#### 4. Edge Cases & Traps to Avoid
- Viewport & Input: `390x844` portrait fold constraint, contrast, keyboard/touch parity, rapid double-tap/submit protection.
- Resilience: Reload survival, empty/loading/error states, offline or partial-data handling.
- Traps to Avoid: Layout shifts, buried primary CTAs, nested scroll traps, or duplicate status chrome (banner + badge repeating the same message).

#### 5. Acceptance Criteria & Visual Proof Matrix
- Deterministic Automated Tests: Specific unit/integration assertions to write first (`npm test` / project test runner).
- Visual Proof Command & Snapshots: Scoped snapshot command (e.g., `npm run test:visual -- --filter <pattern>` or Playwright command) and exact `.visual-proof/*.png` filenames (`390x844` mobile + `1280x800` desktop across interactive steps) to inspect via multimodal file viewer (`read_file` / `view_file` / `Read`).
- Acceptance Criteria (Gherkin): 2–3 Given/When/Then scenarios covering the primary path and undo/recovery path.
```

---

## Optional Workspace Binding Block (for Project `AGENTS.md`)

Any repository can customize `/ux-contract` and `/ux-ship` with zero skill edits by including any of the following in its root `AGENTS.md` (when omitted, the skills auto-discover from `package.json`, stylesheets, and `.github/workflows/`):

```markdown
## UX Dispatch Bindings
- **Product Gate & Personas**: <Link or summary of target personas, core bottlenecks, and push-back rules>
- **Design System**: <Path to design-language doc, CSS token file, or Tailwind @theme>
- **Seeded URLs**: <Table or list of `?mock=...` / fixture routes>
- **Test Command**: `npm test`
- **Visual Snapshot Command**: `npm run test:visual -- --filter <pattern>` (outputs to `.visual-proof/`)
- **Guardrails Command**: `npm run guardrails` (plus `npm run test:perf` when DOM/rendering changes)
```

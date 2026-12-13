#!/usr/bin/env node
/**
 * Zero-dependency validation suite for UX Dispatch:
 * - Validates plugin.json against Antigravity v1 plugin manifest constraints
 * - Validates hooks.json structure and script paths
 * - Validates every skills/<name>/SKILL.md (frontmatter bounds, size budgets, no cross-skill ../ links, valid local links)
 * - Enforces exact parity of the 5-Part Dispatch Contract template across /ux-contract and /ux-ship
 * - Smoke-tests scripts/auto-sync.mjs hook contract and syntax-checks visual-snapshot.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

function fail(msg) {
    errors.push(msg);
}

function assert(cond, msg) {
    if (!cond) fail(msg);
}

// 1. Validate plugin.json
const ALLOWED_PLUGIN_KEYS = new Set([
    '$schema', 'name', 'displayName', 'description', 'version', 'disabled',
    'logo', 'suggestedPrompts', 'skills', 'author', 'homepage', 'repository',
    'license', 'keywords', 'extensions'
]);

const pluginPath = path.join(ROOT, 'plugin.json');
assert(fs.existsSync(pluginPath), 'Missing plugin.json');
const plugin = JSON.parse(fs.readFileSync(pluginPath, 'utf8'));

for (const key of Object.keys(plugin)) {
    assert(ALLOWED_PLUGIN_KEYS.has(key), `plugin.json has unsupported property "${key}"`);
}
assert(plugin.$schema === 'https://antigravity.google/schemas/v1/plugin.json', 'plugin.json missing canonical $schema');
assert(typeof plugin.name === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(plugin.name), 'plugin.json name must be lowercase kebab-case');
assert(typeof plugin.displayName === 'string' && plugin.displayName.trim().length > 0, 'plugin.json missing displayName');
assert(typeof plugin.description === 'string' && plugin.description.trim().length > 0, 'plugin.json missing description');
assert(typeof plugin.version === 'string' && /^\d+\.\d+\.\d+/.test(plugin.version), 'plugin.json version must be semver');
assert(typeof plugin.repository === 'string' && plugin.repository.startsWith('https://'), 'plugin.json repository must be an https:// string');
assert(typeof plugin.homepage === 'string' && plugin.homepage.startsWith('https://'), 'plugin.json homepage must be an https:// string');
assert(typeof plugin.license === 'string' && plugin.license.trim().length > 0, 'plugin.json missing SPDX license');
assert(typeof plugin.logo === 'string' && fs.existsSync(path.join(ROOT, plugin.logo)), `plugin.json logo not found: ${plugin.logo}`);
assert(Array.isArray(plugin.suggestedPrompts) && plugin.suggestedPrompts.length <= 3, 'plugin.json suggestedPrompts must be <= 3 items');

// 2. Validate hooks.json
const hooksPath = path.join(ROOT, 'hooks.json');
assert(fs.existsSync(hooksPath), 'Missing hooks.json');
const hooks = JSON.parse(fs.readFileSync(hooksPath, 'utf8'));
for (const [groupName, events] of Object.entries(hooks)) {
    for (const [eventName, handlers] of Object.entries(events)) {
        if (eventName === 'enabled') continue;
        assert(Array.isArray(handlers), `hooks.json ${groupName}.${eventName} must be an array`);
        for (const h of handlers) {
            if (h.type === 'command' && typeof h.command === 'string') {
                assert(!h.command.includes('${PLUGIN_ROOT}'), `hooks.json ${groupName}.${eventName} should use relative ./scripts/... path`);
                const match = h.command.match(/\.\/scripts\/[^\s"']+/);
                if (match) {
                    assert(fs.existsSync(path.join(ROOT, match[0])), `hooks.json script missing: ${match[0]}`);
                }
            }
        }
    }
}

// 3. Validate skills/<dir>/SKILL.md
function parseSkill(skillFile) {
    const raw = fs.readFileSync(skillFile, 'utf8').replace(/\r\n/g, '\n');
    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!fmMatch) return null;
    const [, fmRaw, body] = fmMatch;
    const nameMatch = fmRaw.match(/^name:\s*(.+)$/m);
    const descFolded = fmRaw.match(/^description:\s*>-\n((?:[ ]{2,}.+\n?)+)/m);
    const descInline = fmRaw.match(/^description:\s*(?!>-)(.+)$/m);
    const description = descFolded
        ? descFolded[1].split('\n').map(l => l.trim()).filter(Boolean).join(' ')
        : (descInline ? descInline[1].trim() : '');
    return {
        name: nameMatch ? nameMatch[1].trim() : '',
        description,
        body,
        lines: raw.split('\n').length
    };
}

const skillsDir = path.join(ROOT, 'skills');
const skillFolders = fs.readdirSync(skillsDir).filter(d => fs.statSync(path.join(skillsDir, d)).isDirectory());
assert(skillFolders.length > 0, 'No skills found under skills/');

for (const dirName of skillFolders) {
    const skillRoot = path.join(skillsDir, dirName);
    const skillMd = path.join(skillRoot, 'SKILL.md');
    assert(fs.existsSync(skillMd), `Missing SKILL.md in skills/${dirName}`);
    const parsed = parseSkill(skillMd);
    assert(parsed !== null, `Invalid YAML frontmatter in skills/${dirName}/SKILL.md`);
    if (!parsed) continue;

    assert(parsed.name === dirName, `skills/${dirName}/SKILL.md name "${parsed.name}" must match directory "${dirName}"`);
    assert(parsed.name.length >= 1 && parsed.name.length <= 64, `skills/${dirName}/SKILL.md name exceeds 64 chars`);
    assert(parsed.description.length >= 1 && parsed.description.length <= 1024, `skills/${dirName}/SKILL.md description out of 1..1024 range (${parsed.description.length})`);
    assert(Buffer.byteLength(parsed.body, 'utf8') < 24000, `skills/${dirName}/SKILL.md body exceeds 24,000-byte preload limit`);
    assert(parsed.lines < 500, `skills/${dirName}/SKILL.md exceeds 500-line portability guideline (${parsed.lines})`);

    // Strip fenced code blocks before checking markdown links
    const proseOnly = parsed.body.replace(/```[\s\S]*?```/g, '');
    const linkRe = /\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g;
    for (const m of proseOnly.matchAll(linkRe)) {
        const href = m[1].trim();
        if (/^https?:\/\/|^mailto:/.test(href)) continue;
        const resolved = path.resolve(skillRoot, href);
        const relToSkill = path.relative(skillRoot, resolved);
        assert(
            !relToSkill.startsWith('..') && !path.isAbsolute(relToSkill),
            `Cross-skill relative link "${href}" in skills/${dirName}/SKILL.md breaks standalone installs`
        );
        assert(fs.existsSync(resolved), `Broken relative link "${href}" in skills/${dirName}/SKILL.md`);
    }
}

// 4. Enforce exact parity of the 5-Part Dispatch Contract template
function extractContractBlock(filePath) {
    const text = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
    const match = text.match(/```markdown\n(### 5-Part Dispatch Contract:[\s\S]*?)```/);
    return match ? match[1].trim() : null;
}

const contractInPhase1 = extractContractBlock(path.join(ROOT, 'skills/ux-contract/SKILL.md'));
const contractInPhase2Ref = extractContractBlock(path.join(ROOT, 'skills/ux-ship/references/dispatch-contract.md'));
assert(Boolean(contractInPhase1), 'Missing 5-Part Dispatch Contract block in skills/ux-contract/SKILL.md');
assert(Boolean(contractInPhase2Ref), 'Missing 5-Part Dispatch Contract block in skills/ux-ship/references/dispatch-contract.md');
assert(
    contractInPhase1 === contractInPhase2Ref,
    '5-Part Dispatch Contract template drifted between ux-contract/SKILL.md and ux-ship/references/dispatch-contract.md'
);
for (const requiredClause of [
    'Target Files (Write Scope)',
    'Protected / Out-of-Scope Files',
    'Security & Trust-Boundary Primitives',
    'Security & Abuse Cases',
    'Deterministic Automated Tests (Positive & Negative)',
    "NODE_ENV !== 'production'"
]) {
    assert(
        contractInPhase1 && contractInPhase1.includes(requiredClause),
        `5-Part Dispatch Contract missing required security guardrail clause: "${requiredClause}"`
    );
}

// 5. Enforce SHA-pinned GitHub Actions in .github/workflows/*.yml
const workflowsDir = path.join(ROOT, '.github/workflows');
if (fs.existsSync(workflowsDir)) {
    for (const file of fs.readdirSync(workflowsDir).filter(f => /\.ya?ml$/.test(f))) {
        const wfText = fs.readFileSync(path.join(workflowsDir, file), 'utf8');
        for (const match of wfText.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)) {
            const ref = match[1].trim();
            if (ref.startsWith('./')) continue;
            assert(
                /^[^@]+@[0-9a-f]{40}$/.test(ref),
                `.github/workflows/${file} action "${ref}" must be pinned to a full 40-char commit SHA`
            );
        }
    }
}

// 6. Smoke-test scripts/auto-sync.mjs & visual-snapshot.mjs security guardrails
const hookOut = execFileSync(process.execPath, [path.join(ROOT, 'scripts/auto-sync.mjs')], {
    cwd: ROOT,
    input: '{}',
    encoding: 'utf8',
    env: { ...process.env, UX_DISPATCH_NO_SYNC: '1' }
}).trim();
assert(hookOut === '{}', `scripts/auto-sync.mjs expected "{}" on stdout, got: ${hookOut}`);

const visualScript = path.join(ROOT, 'skills/ux-ship/scripts/visual-snapshot.mjs');
execFileSync(process.execPath, ['--check', visualScript], {
    cwd: ROOT,
    stdio: 'pipe'
});

function expectsFail(args, label) {
    let failed = false;
    try {
        execFileSync(process.execPath, [visualScript, ...args], { cwd: ROOT, stdio: 'pipe' });
    } catch {
        failed = true;
    }
    assert(failed, `visual-snapshot.mjs should reject ${label}`);
}

execFileSync(process.execPath, [visualScript, '--url', 'http://127.0.0.1:5173', '--list'], {
    cwd: ROOT,
    stdio: 'pipe'
});
expectsFail(['--url', 'file:///etc/passwd', '--list'], 'file:// protocol');
expectsFail(['--url', 'http://169.254.169.254/latest/meta-data/', '--list'], 'non-loopback SSRF URL');

if (errors.length > 0) {
    console.error('Validation failed:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
}

console.log(`Validated plugin "${plugin.name}@${plugin.version}", ${skillFolders.length} skills, contract parity, CI pinning, and helper scripts.`);

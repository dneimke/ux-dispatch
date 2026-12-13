#!/usr/bin/env node
/**
 * SessionStart hook for Antigravity plugin clones.
 * Fast-forwards clean `main` installs from `origin/main` (throttled to 15 min)
 * so cloud-agent or remote PR merges arrive automatically without blocking or
 * touching dirty/feature-branch checkouts.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_INTERVAL_MS = 15 * 60 * 1000;
const GIT_TIMEOUT_MS = 4500;
const EXPECTED_REMOTE_RE = /(?:^|[/:])ux-dispatch(?:\.git)?$/i;

function readStampPath() {
    const baseDir = process.env.PLUGIN_DATA || path.join(os.homedir(), '.cache', 'ux-dispatch');
    fs.mkdirSync(baseDir, { recursive: true, mode: 0o700 });
    return path.join(baseDir, 'ux-dispatch-sync-stamp.json');
}

function shouldSkipByThrottle(stampPath, intervalMs) {
    try {
        const raw = JSON.parse(fs.readFileSync(stampPath, 'utf8'));
        return Date.now() - Number(raw.lastCheckMs || 0) < intervalMs;
    } catch {
        return false;
    }
}

function writeStamp(stampPath) {
    try {
        fs.writeFileSync(stampPath, JSON.stringify({ lastCheckMs: Date.now() }), { encoding: 'utf8', mode: 0o600 });
    } catch {
        // Ignore stamp write failures in restricted environments
    }
}

function runGit(args, cwd) {
    return execFileSync('git', args, {
        cwd,
        encoding: 'utf8',
        timeout: GIT_TIMEOUT_MS,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe']
    }).trim();
}

function tryFastForward(repoRoot) {
    if (!fs.existsSync(path.join(repoRoot, '.git'))) return;
    if (!fs.existsSync(path.join(repoRoot, 'plugin.json'))) return;
    if (process.env.UX_DISPATCH_NO_SYNC === '1') return;

    const intervalMs = Number(process.env.UX_DISPATCH_SYNC_INTERVAL_MS) || DEFAULT_INTERVAL_MS;
    const stampPath = readStampPath();
    if (shouldSkipByThrottle(stampPath, intervalMs)) return;

    const remoteUrl = runGit(['remote', 'get-url', 'origin'], repoRoot);
    if (!EXPECTED_REMOTE_RE.test(remoteUrl)) return;

    const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD'], repoRoot);
    if (branch !== 'main') return;

    const dirty = runGit(['status', '--porcelain'], repoRoot);
    if (dirty.length > 0) return;

    writeStamp(stampPath);
    runGit(['pull', '--ff-only', '--quiet'], repoRoot);
}

// Drain stdin per Antigravity hook contract and always return valid `{}` JSON on stdout
process.stdin.resume();
process.stdin.on('end', () => {
    try {
        tryFastForward(PLUGIN_ROOT);
    } catch {
        // Offline, auth, or non-git installs fail silently without interrupting session startup
    } finally {
        process.stdout.write('{}\n');
    }
});

#!/usr/bin/env node
/**
 * UX Dispatch — Portable Visual Snapshot Runner (Starter Template)
 *
 * Copy into your project as `scripts/visual-snapshot.mjs` and add to package.json:
 *   "test:visual": "node scripts/visual-snapshot.mjs"
 *
 * Examples:
 *   npm run test:visual -- --list
 *   npm run test:visual -- --filter home,checkout
 *   npm run test:visual -- --url http://localhost:5173 --filter settings
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { parseArgs } from 'node:util';

const OUTPUT_DIR = path.resolve(process.cwd(), '.visual-proof');
const VIEWPORTS = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
];

// 1. Declarative seeded routes (load deterministic state via query params / fixtures)
const DEFAULT_SCREENS = [
    { name: 'home', path: '/', waitForSelector: 'main, body' }
    // { name: 'dashboard-active', path: '/dashboard?mock=active', waitForSelector: '[data-testid="dashboard"]' },
];

// 2. Multi-step interactive flows (capture step1 -> step2 -> step3 on desktop & mobile)
const INTERACTIVE_SUITES = [
    // {
    //     key: 'checkout-flow',
    //     tags: ['checkout', 'cart'],
    //     run: async ({ browser, baseUrl, takeSnapshot }) => {
    //         for (const vp of VIEWPORTS) {
    //             const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: CLI.scale });
    //             const page = await ctx.newPage();
    //             await page.goto(`${baseUrl}/cart?mock=seeded`, { waitUntil: 'domcontentloaded' });
    //             await takeSnapshot(page, 'checkout-step1-cart', vp);
    //             await ctx.close();
    //         }
    //     }
    // }
];

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2'
};

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

function parsePositiveInt(raw, fallback) {
    const parsed = Number.parseInt(String(raw ?? ''), 10);
    return parsed > 0 ? parsed : fallback;
}

function validateBaseUrl(rawUrl, allowRemote) {
    if (!rawUrl) return '';
    let parsed;
    try {
        parsed = new URL(rawUrl);
    } catch {
        throw new Error(`Invalid --url / VISUAL_BASE_URL: "${rawUrl}"`);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error(`Blocked unsupported URL protocol "${parsed.protocol}". Only http: and https: are allowed.`);
    }
    if (!allowRemote && !LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase())) {
        throw new Error(`Blocked non-loopback target "${parsed.hostname}". Pass --allow-remote to opt in explicitly.`);
    }
    return parsed.origin + parsed.pathname.replace(/\/$/, '');
}

function sanitizeSnapshotName(name) {
    const cleaned = String(name ?? '').trim().replace(/[^a-zA-Z0-9._-]/g, '_');
    if (!cleaned || cleaned.startsWith('.') || cleaned.includes('..')) {
        throw new Error(`Invalid snapshot name "${name}"`);
    }
    return cleaned;
}

function parseCli(argv) {
    const { values } = parseArgs({
        args: argv,
        strict: false,
        options: {
            filter: { type: 'string', short: 'f', multiple: true },
            only: { type: 'string', multiple: true },
            url: { type: 'string' },
            dir: { type: 'string' },
            list: { type: 'boolean', default: false },
            clean: { type: 'boolean', default: false },
            'full-page': { type: 'boolean', default: false },
            'allow-remote': { type: 'boolean', default: false },
            scale: { type: 'string' },
            concurrency: { type: 'string' }
        }
    });
    const filters = [...(values.filter || []), ...(values.only || [])]
        .flatMap(entry => String(entry).split(','))
        .map(token => token.trim().toLowerCase())
        .filter(Boolean);
    const allowRemote = Boolean(values['allow-remote']);
    const rawUrl = values.url ? String(values.url) : (process.env.VISUAL_BASE_URL || '');
    return {
        filters,
        baseUrl: validateBaseUrl(rawUrl, allowRemote),
        staticDir: String(values.dir || process.env.VISUAL_STATIC_DIR || 'src'),
        listOnly: Boolean(values.list),
        clean: Boolean(values.clean),
        fullPage: Boolean(values['full-page']),
        allowRemote,
        scale: parsePositiveInt(values.scale, 1),
        concurrency: parsePositiveInt(values.concurrency, 4)
    };
}

const CLI = parseCli(process.argv.slice(2));
const GENERATED_PNGS = new Set();

function hasHiddenSegment(relPath) {
    return relPath.split(/[\\/]+/).some(seg => seg.startsWith('.') && seg !== '.');
}

function createStaticServer(rootDir) {
    const resolvedRoot = path.resolve(process.cwd(), rootDir);
    const realRoot = fs.realpathSync(resolvedRoot);
    return http.createServer((req, res) => {
        let cleanUrl;
        try {
            cleanUrl = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]);
        } catch {
            res.writeHead(400).end('Bad request');
            return;
        }
        let target = path.resolve(realRoot, `.${cleanUrl}`);
        const rel = path.relative(realRoot, target);
        if (rel.startsWith('..') || path.isAbsolute(rel) || hasHiddenSegment(rel)) {
            res.writeHead(403).end('Forbidden');
            return;
        }
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
            target = path.join(target, 'index.html');
        }
        if (!fs.existsSync(target)) {
            res.writeHead(404).end('Not found');
            return;
        }
        let realTarget;
        try {
            realTarget = fs.realpathSync(target);
        } catch {
            res.writeHead(404).end('Not found');
            return;
        }
        const realRel = path.relative(realRoot, realTarget);
        if (realRel.startsWith('..') || path.isAbsolute(realRel) || hasHiddenSegment(realRel)) {
            res.writeHead(403).end('Forbidden');
            return;
        }
        if (!fs.statSync(realTarget).isFile()) {
            res.writeHead(403).end('Forbidden');
            return;
        }
        const ext = path.extname(realTarget).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        const stream = fs.createReadStream(realTarget);
        stream.on('error', () => {
            if (!res.headersSent) res.writeHead(500);
            res.end('Internal error');
        });
        stream.pipe(res);
    });
}

function matchesAny(candidates, filters) {
    return filters.some(token => candidates.some(item => item.toLowerCase().includes(token)));
}

function resolvePlan(filters) {
    if (filters.length === 0) return { screens: DEFAULT_SCREENS, suites: INTERACTIVE_SUITES };
    const screens = filters.includes('standard')
        ? DEFAULT_SCREENS
        : DEFAULT_SCREENS.filter(s => matchesAny([s.name, s.path], filters));
    const suites = INTERACTIVE_SUITES.filter(s => matchesAny([s.key, ...(s.tags || [])], filters));
    return { screens, suites };
}

function printAvailable() {
    console.log('Standard screens (--filter <name>):');
    for (const s of DEFAULT_SCREENS) console.log(`  - ${s.name} (${s.path})`);
    console.log('\nInteractive suites (--filter <key>):');
    if (INTERACTIVE_SUITES.length === 0) console.log('  (none configured yet)');
    for (const s of INTERACTIVE_SUITES) console.log(`  - ${s.key} (tags: ${(s.tags || []).join(', ')})`);
}

async function runPool(tasks, concurrency) {
    let idx = 0;
    const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, async () => {
        while (idx < tasks.length) await tasks[idx++]();
    });
    await Promise.all(workers);
}

function prunePngs(keepSet) {
    if (!fs.existsSync(OUTPUT_DIR)) return 0;
    const stale = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith('.png') && !keepSet.has(f));
    for (const f of stale) fs.unlinkSync(path.join(OUTPUT_DIR, f));
    return stale.length;
}

async function main() {
    if (CLI.listOnly) {
        printAvailable();
        return;
    }
    const plan = resolvePlan(CLI.filters);
    if (plan.screens.length === 0 && plan.suites.length === 0) {
        console.error(`[visual-snapshot] No screens or suites matched --filter "${CLI.filters.join(',')}".`);
        printAvailable();
        process.exit(1);
    }

    const startedAt = Date.now();
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    if (CLI.clean) prunePngs(new Set());

    let server = null;
    let baseUrl = CLI.baseUrl;
    if (!baseUrl) {
        server = createStaticServer(CLI.staticDir);
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        baseUrl = `http://127.0.0.1:${server.address().port}`;
    }
    console.log(`[visual-snapshot] Target URL: ${baseUrl}`);

    const results = [];
    const takeSnapshot = async (page, name, vp, opts = {}) => {
        // Mobile defaults to viewport-clipped (390x844) so below-the-fold CTA bugs are immediately visible
        const fullPage = opts.fullPage ?? (CLI.fullPage ? true : vp.name !== 'mobile');
        const safeName = sanitizeSnapshotName(name);
        const file = `${safeName}-${vp.name}.png`;
        const filePath = path.resolve(OUTPUT_DIR, file);
        const rel = path.relative(OUTPUT_DIR, filePath);
        if (rel.startsWith('..') || path.isAbsolute(rel)) {
            throw new Error(`Refused snapshot write outside .visual-proof/: ${filePath}`);
        }
        GENERATED_PNGS.add(file);
        await page.screenshot({ path: filePath, fullPage });
        results.push({ name: safeName, viewport: vp.name, size: `${vp.width}x${vp.height}`, file, bytes: fs.statSync(filePath).size });
    };

    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    try {
        const screenTasks = plan.screens.map(screen => async () => {
            for (const vp of VIEWPORTS) {
                const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: CLI.scale });
                const page = await ctx.newPage();
                await page.goto(`${baseUrl}${screen.path}`, { waitUntil: 'domcontentloaded' });
                if (screen.waitForSelector) {
                    await page.waitForSelector(screen.waitForSelector, { timeout: 4000 }).catch(() => {});
                }
                await page.waitForTimeout(250);
                await takeSnapshot(page, screen.name, vp);
                await ctx.close();
            }
        });
        const suiteTasks = plan.suites.map(suite => () => suite.run({ browser, baseUrl, takeSnapshot, viewports: VIEWPORTS, scale: CLI.scale }));
        await runPool([...screenTasks, ...suiteTasks], CLI.concurrency);

        const pruned = CLI.filters.length === 0 ? prunePngs(GENERATED_PNGS) : 0;
        const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
        console.log(`\nVisual Snapshots (${GENERATED_PNGS.size} PNGs in ${elapsed}s, scale=${CLI.scale}x):`);
        if (results.length > 0) console.table(results);
        console.log('Generated files in .visual-proof/:');
        for (const f of [...GENERATED_PNGS].sort()) console.log(`  .visual-proof/${f}`);
        if (pruned > 0) console.log(`Pruned ${pruned} stale PNG(s) from .visual-proof/`);
    } finally {
        await browser.close();
        if (server) await new Promise(resolve => server.close(resolve));
    }
}

main().catch(err => {
    console.error('[visual-snapshot] Failed:', err);
    process.exit(1);
});

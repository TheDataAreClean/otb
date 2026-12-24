// Smoke test (site standard Q2): starts the dev server on the local database, then checks that
// the main pages answer, the feed and sitemap parse, and internal links resolve.
// Needs no browser and no Cloudflare account. SMOKE_PORT overrides the port.
import { spawn } from 'node:child_process';

const PORT = process.env.SMOKE_PORT || '4399';
const BASE = `http://localhost:${PORT}`;
const server = spawn('npx', ['astro', 'dev', '--port', PORT], {
	stdio: 'ignore',
	detached: true,
	// stay in the foreground when a coding agent runs this, so stop() can end it
	env: { ...process.env, ASTRO_DEV_BACKGROUND: '1' },
});
const stop = () => { try { process.kill(-server.pid); } catch {} };

const get = (path) => fetch(new URL(path, BASE), { redirect: 'follow', signal: AbortSignal.timeout(120_000) });
const failed = [];

/** Every opening tag is closed, in order: enough to catch a feed cut short or an unescaped `<`. */
function wellFormed(xml) {
	const open = [];
	const body = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>/g, '');
	for (const [, close, name, rest] of body.matchAll(/<(\/?)([A-Za-z_][\w:.-]*)([^<>]*)>/g)) {
		if (close) { if (open.pop() !== name) return false; }
		else if (!rest.endsWith('/')) open.push(name);
	}
	return open.length === 0 && !/<(?![\/A-Za-z_])/.test(body);
}

try {
	for (let i = 0; ; i++) {
		try { await get('/_emdash/api/setup/dev-bypass?redirect=/'); break; }
		catch (e) {
			if (server.exitCode !== null) throw new Error('the dev server did not start: stop one already running here (`npx astro dev stop`)');
			if (i >= 60) throw e; await new Promise((r) => setTimeout(r, 2000));
		}
	}
	const links = new Set(['/', '/about/', '/reference/', '/style/', '/category/median/']);
	const seen = new Set();
	for (const path of links) {
		const res = await get(path);
		seen.add(path);
		if (res.status !== 200) { failed.push(`${path}: HTTP ${res.status}`); continue; }
		if (!res.headers.get('content-type')?.includes('text/html')) continue;
		for (const [, href] of (await res.text()).matchAll(/<a\s[^>]*href="(\/(?!\/|_)[^"#?]*)/g)) links.add(href);
	}
	for (const path of ['/rss.xml', '/sitemap.xml']) {
		const res = await get(path);
		const xml = await res.text();
		if (res.status !== 200 || !wellFormed(xml)) failed.push(`${path}: HTTP ${res.status}, not well-formed XML`);
	}
	if ((await get('/no-such-page/')).status !== 404) failed.push('/no-such-page/: expected 404');
	if (!failed.length) console.log(`smoke: ${seen.size} pages, the feed and the sitemap are fine`);
} finally {
	stop();
}
if (failed.length) { console.error(failed.join('\n')); process.exit(1); }

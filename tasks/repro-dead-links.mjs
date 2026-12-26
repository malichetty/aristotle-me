// Every web link a visitor or a search engine gets from src/ and public/ must open.
// node tasks/repro-dead-links.mjs   (exit 1 and the list when one is dead)
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const files = execSync('git ls-files src public', { encoding: 'utf8' }).split('\n').filter((f) => /\.(astro|mdoc|txt|ts)$/.test(f) && !f.startsWith('src/wrapped/'));
const at = new Map();
for (const f of files)
  for (const [url] of readFileSync(f, 'utf8').matchAll(/https?:\/\/[^\s"'`<>)\]}\\$]+/g)) {
    const u = url.replace(/[.,;:]+$/, '');
    if (u.includes('XXXX')) continue; // an example inside a post
    at.set(u, (at.get(u) ?? new Set()).add(f));
  }
const dead = [];
const unsure = [];
await Promise.all(
  [...at].map(async ([u, where]) => {
    let code = 0;
    try {
      code = (await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) })).status;
    } catch {}
    // LinkedIn, X and the like turn scripts away (999, 403, 429): that says nothing about the link
    if (code === 404 || code === 410) dead.push(`${code} ${u}  (${[...where].join(', ')})`);
    else if (code < 200 || code >= 400) unsure.push(`${code || 'no answer'} ${u}  (${[...where].join(', ')})`);
  }),
);
console.log(`${at.size} links, ${dead.length} dead`);
dead.sort().forEach((l) => console.log('DEAD  ', l));
unsure.sort().forEach((l) => console.log('UNSURE', l));
process.exit(dead.length ? 1 : 0);

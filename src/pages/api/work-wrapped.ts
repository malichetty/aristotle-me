export const prerender = false;

import type { APIContext } from 'astro';
import { hashIP } from '@utils/comments';

const LIKES = 'work-wrapped-likes';
const COPIES = 'work-wrapped-copies';
// Totals only go up: with no record of who liked, a public "unlike" would let anyone empty them
const TOTALS: Record<string, string> = { like: LIKES, copy: COPIES };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

async function totals(db: D1Database) {
  const { results } = await db.prepare('SELECT name, total FROM counts WHERE name IN (?, ?)').bind(LIKES, COPIES).all<{ name: string; total: number }>();
  const total = (name: string) => results.find((row) => row.name === name)?.total ?? 0;
  return { likes: total(LIKES), copies: total(COPIES) };
}

export async function GET(context: APIContext) {
  try {
    return json(await totals((context.locals as any).runtime.env.DB));
  } catch (err) {
    console.error('Work Wrapped GET error:', err);
    return json({ error: 'Internal server error' }, 500);
  }
}

export async function POST(context: APIContext) {
  try {
    if (context.request.headers.get('Origin') !== context.url.origin) return json({ error: 'Forbidden' }, 403);

    const body = (await context.request.json().catch(() => null)) as { action?: unknown } | null;
    const action = body?.action;
    if (typeof action !== 'string' || !Object.hasOwn(TOTALS, action)) return json({ error: 'Unknown action' }, 400);

    const env = (context.locals as any).runtime.env;
    const db: D1Database = env.DB;
    if (!env.IP_HASH_SALT) throw new Error('IP_HASH_SALT environment variable is not set');
    const ipHash = await hashIP(context.request.headers.get('CF-Connecting-IP') || '0.0.0.0', env.IP_HASH_SALT);

    // 60 per address in 10 minutes. A whole office can share one address, so this only stops a script.
    // The check and the insert are one statement, so requests sent together can't slip past it.
    const [, allowed] = await db.batch([
      db.prepare("DELETE FROM rate_limits WHERE action = 'work-wrapped' AND timestamp <= datetime('now', '-10 minutes')"),
      db.prepare(
        "INSERT INTO rate_limits (ip_hash, action) SELECT ?1, 'work-wrapped' WHERE (SELECT COUNT(*) FROM rate_limits WHERE ip_hash = ?1 AND action = 'work-wrapped') < 60"
      ).bind(ipHash),
    ]);
    if (allowed.meta.changes === 0) return json({ error: 'Too many requests' }, 429);

    await db.prepare('INSERT INTO counts (name, total) VALUES (?, 1) ON CONFLICT(name) DO UPDATE SET total = total + 1').bind(TOTALS[action]).run();
    return json(await totals(db));
  } catch (err) {
    console.error('Work Wrapped POST error:', err);
    return json({ error: 'Internal server error' }, 500);
  }
}

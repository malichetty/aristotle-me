export const prerender = true;

import type { APIRoute } from 'astro';
import { generateOgImage } from '@/lib/og-image';

export const GET: APIRoute = async () => {
  const png = await generateOgImage('Writing', 'What I\'ve learned building with Claude Code.');
  return new Response(png, {
    headers: { 'Content-Type': 'image/png' },
  });
};

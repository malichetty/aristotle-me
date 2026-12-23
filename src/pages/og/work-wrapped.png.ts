export const prerender = true;

import type { APIRoute } from 'astro';
import { generateOgImage } from '@/lib/og-image';

export const GET: APIRoute = async () => {
  const png = await generateOgImage('Work Wrapped', 'Your year at work, in a few pictures. Make yours in ChatGPT or Claude.');
  return new Response(png, {
    headers: { 'Content-Type': 'image/png' },
  });
};

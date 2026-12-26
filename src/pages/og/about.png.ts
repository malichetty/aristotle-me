export const prerender = true;

import type { APIRoute } from 'astro';
import { generateOgImage } from '@/lib/og-image';

export const GET: APIRoute = async () => {
  const png = await generateOgImage('About', 'Dashboards people actually want to open on Monday morning, and products that fix real problems.');
  return new Response(png, {
    headers: { 'Content-Type': 'image/png' },
  });
};

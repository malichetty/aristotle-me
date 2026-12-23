# AGENTS.md

## Project

aristotle.me — personal website and blog for Aristotle Malichetty. Astro 5 + Keystatic CMS + Tailwind CSS 4, deployed on Cloudflare Pages.

## Voice Profile

@.claude/skills/blog-writing/references/voice-profile.md

(`.claude/` is gitignored here, so the voice profile exists only in the main checkout, not in worktrees or on GitHub.)

## Commands

- `npm run dev` — start dev server (localhost:4321)
- `npm run build` — production build
- `npm run preview` — preview production build

## Architecture

- **Astro 5** in server mode with Cloudflare adapter
- **Keystatic** for content management (local storage, `.mdoc` files)
- **Tailwind CSS 4** via Vite plugin (not PostCSS)
- **Cloudflare D1** database for blog comments
- **Cloudflare Zaraz** for analytics (GA4) — no client-side GTM, runs at the edge
- **Markdoc** for content rendering (not MDX)
- Content collections defined in `src/content.config.ts` with Zod schemas
- Keystatic config in `keystatic.config.ts`

## Key Files

- `src/pages/index.astro` — homepage: one screen, the 3D page. No site header, footer or dark mode (`src/home/Shell.astro`)
- `src/home/` — everything the homepage and `/credits` use (see "Homepage" below)
- `src/pages/about.astro` — bio, skills, clients and their quotes, current work, tech stack
- `src/pages/contact.astro` — contact channels
- `src/components/ProjectCard.astro` — project card with status dot (green=live, amber=building)
- `src/components/BlogCard.astro` — blog post card
- `src/content.config.ts` — Astro content collection schemas
- `keystatic.config.ts` — Keystatic CMS schema
- `src/styles/global.css` — design tokens as CSS variables, dark/light theme

## Homepage

- `src/home/main.js` runs the scene off one number, the time `t`. `life.js` holds the faces, `sound.js` the sound, `home.css` the words and buttons.
- Aris approved the head, hair, shirt, motion and words picture by picture. Don't change them on your own initiative. The letters are solid, with a thin darker side and no shadow; `--at` in `index.astro` is each word's middle, so measure it again when the words or their font change. Copy rules for this page: never his full name, no job title, numbers or project lists.
- `src/home/data/*.bin` and `stills/*.webp` are made by tools that stay off GitHub, because they need his photo. Never commit that photo or a picture with it in.
- `three` is pinned to one exact version: the materials patch its shader code by exact text, so an update can silently change his skin.
- The still opening (`stills/open-*.webp`, placed by `opening.js`) must stand where the 3D's first frame does. If the camera at the start changes, change `opening.js`, not `main.js`.
- Motion off, no JavaScript, no 3D card, a card lost at any moment, and missing data or code all show `stills/end-*.webp`. Check them after any change here.
- Sound is wanted from the start, but browsers keep the page silent until a visitor presses something. A tool's `evaluate` counts as that press, so test sound with the page reporting by itself (console).
- The page must keep its credit to BodyParts3D (`/credits`): the license asks for it.

## Content

- Blog posts: `src/content/blog/*.mdoc`
- Projects: `src/content/projects/*.mdoc`
- Draft posts have `draft: true` — filtered out of listings in code, but kept in repo for CMS access

## Design Conventions

- CSS variables for theming (`--color-accent`, `--color-text-primary-light`, etc.) defined in `global.css`
- Dark mode supported via `dark:` Tailwind variants
- Font: Bricolage Grotesque (display/headings), DM Sans (body), JetBrains Mono (code)
- Accent color is blue (`--color-accent`)
- Cards use `rounded-xl` borders with elevated background
- Section labels: small uppercase tracking-wide accent-colored text above headings
- Icons from `@lucide/astro`

## Voice & Copy Style

- Confident, direct, conversational — not corporate
- Short sentences, dashes for emphasis
- Reference point: the About page headline "I see how things should work — then I build them."
- No fluff, no jargon, no resume-speak
- Outcome-focused descriptions (what it does for people, not just what tech it uses)


## Git

- `.drafts/` directory is gitignored — used for local-only content storage (scratchpad, not CMS-managed)

## Review

Code PRs get the two-model review in the global rules (`~/.codex/AGENTS.md`, source `knowledge/global/AGENTS.md`): Claude Opus 5.5 (high) and Codex (`codex` on PATH, model from `~/.codex/config.toml`) review the same committed SHA against `origin/main` before the PR opens. Content-only PRs are exempt.

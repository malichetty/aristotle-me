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

- `src/pages/index.astro` — homepage: one screen, the 3D page. No site header or footer (`src/home/Shell.astro`)
- `src/home/` — everything the homepage and `/credits` use (see "Homepage" below)
- `src/pages/about.astro` — one thing at a time, his pick on 2027-01-02 (the first screen held all of it and he found it "too much stuff in one section"): the first screen is the headline, one line and "Copy email", with no words on the rings of a phone; then what he builds; then his own time and the quiz. Who he is and what he does, in big text, in words he wrote himself on 2026-12-26, cut to 45 words when he found them "too long", after turning down every version written for him (slogans: "you're making it little"; past jobs: "it's not a resume"; how he works: "it should be about me, what i do"; and never "I build websites"). On 2026-12-28 he asked for better copy than his own, and picked one built from what he said in his threads: "I work in AI and analytics", what he builds, then poems, songs and UFC with no apology for it (he took out "not violent, I promise"). Don't rewrite it on your own initiative. The question about McGregor or Khabib stands alone on orange, over the button to his UFC quiz. "Copy email" has a handwritten note; LinkedIn, X and GitHub are in the footer only. "What I’m picky about" is three rows of a big name and one opinion he holds about it (his pick on 2026-12-26, over jokes and over questions): the big word already says what he does, so the line never explains it. The names are the kinds of work he does, never a project, a product or a client (Aris: "I always work on new projects"), and never ads: his analytics is more than that. No drawings, and no clever half-sentences: he turned down both, and "someone's idea" because nobody knows whose. Then two client quotes, one short line each on a block of color (black, then cream). Both quotes stay (he asked). The lines are the clients' own words cut short, never reworded, and say what an AI can't claim about itself: Aris turned down "complex datasets into clear insights". Keep it this short ("too much bunch of text", he said of a paragraph of four lines): Aris had the skills, clients and tools taken off, and on 2026-12-26 asked for "a little bit" about the work
- `src/pages/blog/index.astro` — "Writing": the word across the whole width on orange, then one cream list: date and reading time, title, summary, a black arrow, and the whole row is the link. No pictures and no color per post: Aris said they made every post look like a section of the page
- `src/pages/blog/[...slug].astro` — a post. His name and no picture beside it (the cartoon and the 3D face both looked awkward to him). Up to a laptop, Contents, Comments and Share are one bar at the bottom
- `src/pages/work-wrapped.astro` — Work Wrapped: the prompt to copy, his cards, the examples
- `src/components/Header.astro` — the menu. A phone shows one Menu button, which opens a whole orange screen of links without the page you are on
- `src/layouts/BaseLayout.astro` — every page but the homepage and `/credits`; `band` is the color behind the header
- `src/styles/colors.css` — the five colors every page uses, the homepage included
- `src/content.config.ts` — Astro content collection schemas
- `keystatic.config.ts` — Keystatic CMS schema
- `src/styles/global.css` — the look of every page but the homepage: tokens, bands, letters, buttons

## Homepage

- A visitor sees a recorded film first (`play.js`, `films/`), because a phone needs many seconds to build the 3D. When the film is over, `main.js` builds the live Aris behind its last picture and takes over. Don't make anyone wait for the 3D again: Aris saw it hang on his iPhone.
- `main.js` holds the whole scene and runs it off one number, the time `t` (its moments are in `times.js`). `life.js` holds the faces, `sound.js` the sound, `home.css` the words and buttons.
- Three links: About, Writing and Work Wrapped. Aris took Work Wrapped off on 2026-12-24 (a stranger doesn't know that name) and put it back on 2026-12-26.
- Order, set by Aris: the words first, the links last, after "I’m Aristotle too." and, small, "Aris, if you’re in a hurry." (about 16 seconds in; his pick on 2026-12-26). They stand right under his name, never on his white T-shirt. That holds every time the film plays, on a refresh and a replay too: Aris called links over the statue a bug. Back from another page there is no film: his face, his name and the links stand there at once (`was`, with the film's last picture, `stills/last-*.webp`, which the recorder makes). Only the keyboard finds them at any time (`back`), and a film that is stuck lets them through. The sunglasses stay on his head after the wink: over his eyes they hide his reactions.
- Skip stands under the words, where the links will come, while the film is told, until the last headline: never on his shirt (Aris: buttons never on the white T-shirt). It jumps to the end as if the film had just finished, with the links at once and without the sounds in between (`leap` in `play.js` and `sound.js`). It never counts as the press that rushes the film. On a phone it starts under the big "Play with sound" bar, so it is there from the first second, and it goes once the links are out (the keyboard, a stuck film), or it would cover About.
- The first words land whole and get a moment to be read before the film starts (`read()` in `play.js`). Aris saw the statue break up while the letters were still falling: "no one's gonna know what's gonna happen". How fast each part of the story goes is one table, `PACE` in `times.js`; he wants it slow enough to follow and not too slow either.
- After any change to the scene, the camera, the clock or the pace, record the film again (`scripts/record-film.mjs`, which takes the stills and `share.jpg` too) and check that its last picture and the live Aris still match.
- Aris approved the head, hair, shirt, motion and words picture by picture. Don't change them on your own initiative. The letters are solid, with a thin darker side and no shadow; `--at` in `index.astro` is each word's middle, so measure it again when the words or their font change. Copy rules for this page: never his full name, no job title, numbers or project lists.
- `src/home/data/*.bin` are made by tools that stay off GitHub, because they need his photo. Never commit that photo or a picture with it in.
- `sky.js` is what he stands before: flat rings of light around his head, orange, then night blue when the statue becomes Aris. Aris had the sun, moon, stars, hills and cypresses taken off on 2027-01-02, because every AI draws that scene. The rings stand in until he finds a background he loves: he turned down posters, a crowd, cut paper, patterns, shelves, a pin wall, a city, a theatre curtain and grains, so don't propose those again. It must look as good on a phone, so tall screens have smaller rings. It is drawn from formulas, no picture to load, and it is in the film: after a change, record the film again.
- `three` is pinned to one exact version: the materials patch its shader code by exact text, so an update can silently change his skin.
- Until the film plays, its own first picture stands there (`stills/first-*.webp`, made by the recorder, placed by `opening.js` and `cover` in `film.js`). If the camera at the start changes, change `opening.js`, not `main.js`.
- Motion off, no JavaScript, a film that doesn't come and a 3D card lost while live all show `stills/end-*.webp`: photographs of the live scene without its words, as `share.jpg` is with them. The recorder takes them. With no 3D card or no 3D files, the film's last picture stays. Check them after any change here.
- Cloudflare Pages doesn't send files in pieces, and iPhones refuse to play such a link: the film is fetched whole and played from memory (`media-src blob:` in `_headers`).
- Sound is wanted from the start, but browsers keep the page silent until a visitor presses something. A tool's `evaluate` counts as that press, so test sound with the page reporting by itself (console).
- Christmas (`src/home/christmas/`, dates in `season.js`): snow from December 1 to January 6, Santa until December 26, by the visitor's clock, and both come back every year. Never record them into the film or a still, which are shown all year. The flakes have six arms, never round: Aris called round ones balls. All of them end at his hair, as if they fell behind him: nothing crosses his face. His eyes and head follow Santa (`sees` and `glad` in `main.js`) before the cursor, but a link or a wink comes first. Santa turns to the visitor and waves on every flight, before the hair hides him, and Aris smiles once he does
- The page must keep its credit to BodyParts3D (`/credits`): the license asks for it.

## Content

- Blog posts: `src/content/blog/*.mdoc`
- Projects: `src/content/projects/*.mdoc`. No page shows them: Aris took the Projects page off on 2026-12-23, and `/projects` goes to About, as `/contact` does (`public/_redirects`)
- Draft posts have `draft: true` — filtered out of listings in code, but kept in repo for CMS access

## Design Conventions

The other pages follow the homepage. The pieces are in `global.css`:

- `.band` is a block of night blue or (`.band.red`) orange, with cream letters. Each page opens with one, and the header sits on it. The orange holds only a huge cream headline, the logo and buttons, never a sentence: black on it passes the contrast formula and Aris still found it hard to read. Anything to read sits on night blue or ink (cream letters), or on cream or white (ink letters)
- `.big` is a solid headline with a thin side and no blur, `.title` a section heading, `.row-title` a list heading
- `.press` is a black block, cream on night blue; every button is one, arrows too (`.icon`). On a band it has a thin side, like the solid letters there. On a plain page it is flat, and `.blue` holds the choices beside the main one. `.large` is the bigger one. "You are here" in the menu is cream on orange and light blue on the night, and so is `.light`, the second button on a band; never put it on cream
- `.note-hand` is the handwritten note with an arrow, one on a page at most. It keeps a page from looking like every AI page (headline, paragraph, row of buttons), which is what Aris said of About
- Big words come in letter by letter, once, and no two headlines the same way (Aris: "everything should not have the same kind of animation"). `Built.astro`: About goes from a drawing to solid letters, Writing is typed. The homepage has its own three (`src/home/Letters.astro`, `home.css`): the first line falls, the second flies in, the last flips up and "Aris" drops out of "Aristotle". All CSS, and still with motion off
- `.marker` is a marker over a few words: blue, on cream or black. A few words on a page, never a whole sentence
- The footer is one small line on the page's own background
- `.field` is a form box, `.word` a word you can press, `.close` the sign that closes a window, `.soft` the quieter text
- Orange is a whole field or nothing. Aris on orange edges under the buttons of the white pages: "it looks like an AI slop". No orange edges, underlines or bars there
- Square corners everywhere (the `--radius-*` tokens are 0); only faces and dots are round. No cards, no small uppercase labels
- One mode, no switch. Aris on 2026-12-24: "Why not just have one mode that looks good", and he liked the night blue better than the light blue the pages had. The light blue (`--sky`) is left for small things: "you are here" in the menu, the second button on a band, hover, the marker
- Font: Bricolage Grotesque (headings), DM Sans (body), JetBrains Mono (code)
- `Sky.astro` is the homepage's rings, still and quieter, behind the first words: night on About, orange (`day`) on Writing, there darker than the orange, never lighter, or the cream letters get hard to read. No sun, moon, stars, hills or temple anywhere
- The 3D head is on the homepage. The page for a missing address has its first picture, the statue; on About, Writing and the posts Aris found a head awkward. No photo of him anywhere
- Icons from `@lucide/astro`

## Voice & Copy Style

- Confident, direct, conversational — not corporate
- Short sentences. No em dashes in anything a visitor can read, page titles, descriptions and posts included: Aris, "we don't have any m dashes in our copy anywhere, anywhere"
- Reference point: the About page headline "I see how things should work, then I build them."
- No fluff, no jargon, no resume-speak
- Outcome-focused descriptions (what it does for people, not just what tech it uses)


## Git

- `.drafts/` directory is gitignored — used for local-only content storage (scratchpad, not CMS-managed)

## Review

Code PRs get the two-model review in the global rules (`~/.codex/AGENTS.md`, source `knowledge/global/AGENTS.md`): Claude Opus 5.5 (medium) and Codex (`codex` on PATH, model from `~/.codex/config.toml`) review the same committed SHA against `origin/main` before the PR opens. Content-only PRs are exempt.

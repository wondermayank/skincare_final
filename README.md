# Care Helper

A free, no-login skincare, haircare, makeup, and personal-care planner — plus
**Tiny Skincare AI** (a floating chat widget), a searchable ingredient-science
guide, and a bonus outfit colour finder. Everything except the AI chat runs
fully client-side; all profile data is stored in the browser's `localStorage`.

This project merges three previously separate builds:

- **Care Helper (multi-page app)** — the 7-question skin/hair/makeup/bath quiz,
  weekly routine engine, product library, and rank/level styling. Kept as the
  structural skeleton.
- **SkinCare Ritual** — its chat concept was rebuilt as **Tiny Skincare AI**
  (`tiny-ai.js`), a site-wide floating widget. Its ingredient-science database
  (`db-ingredients.js`, `ingredients.html`) was kept as-is.
- **ToneWise** — contributed the bonus Outfit Colour Finder
  (`db-colors.js`, `colors.html`): skin-tone + undertone → seasonal palette,
  outfit pairings, and styling tips.

## Pages

| File               | Purpose                                              |
|---------------------|-------------------------------------------------------|
| `home.html`         | Landing page + 7-question quiz                       |
| `dashboard.html` / `index.html` | Personalised weekly plan (identical content; `index.html` doubles as the GitHub Pages root) |
| `products.html`     | Full product library with search/filter              |
| `ingredients.html`  | Searchable ingredient-science guide + FAQ             |
| `colors.html`       | Bonus: outfit colour finder + undertone quiz          |
| `api/chat.js`       | Vercel serverless function — the only place the Groq key is ever read |

Tiny Skincare AI (`tiny-ai.js` + matching CSS in `style.css`) is injected on
**every page** as a floating launcher bubble in the bottom-right corner —
click it to open the chat panel.

## Pages

| File               | Purpose                                              |
|---------------------|-------------------------------------------------------|
| `home.html`         | Landing page + 7-question quiz                       |
| `dashboard.html` / `index.html` | Personalised weekly plan (identical content; `index.html` doubles as the GitHub Pages root) |
| `products.html`     | Full product library with search/filter              |
| `ingredients.html`  | Searchable ingredient-science guide + FAQ             |
| `colors.html`       | Bonus: outfit colour finder + undertone quiz          |
| `progress.html`     | Private, local-only skin-progress photo log (IndexedDB) |
| `404.html`          | Branded not-found page                                |
| `api/chat.js`       | Vercel serverless function — the only place the Groq key is ever read |

Tiny Skincare AI (`tiny-ai.js` + matching CSS in `style.css`) is injected on
**every page** as a floating launcher bubble in the bottom-right corner —
click it to open the chat panel. An onboarding modal (`onboarding.js`) shows
on every page except Home until a profile/quiz exists, since the quiz entry
point wasn't discoverable enough from pages other than Home.

## Profile switcher

The top nav (top-right) has a profile pill showing the active profile's
initial + name. Clicking it opens a dropdown listing every saved profile
(`store.js` already supported multiple profiles — this just exposes it in the
UI), lets you switch between them, delete one, or start a new one. Switching
redirects to the dashboard for the newly active profile.

## Progress Log (local-only photos)

`progress.html` lets you log a photo + optional note over time, tied to the
day of the weekly routine it was taken on. Photos are stored in **IndexedDB**
(`progress-store.js`), not `localStorage` — chosen because localStorage's
~5–10MB per-origin quota fills up fast with photos, while IndexedDB
comfortably handles much larger blobs. Photos are resized client-side
(longest side capped at 1280px, JPEG ~82% quality) before storing, to keep
things reasonable.

**Privacy:** photos never leave the browser. They are never uploaded
anywhere, never sent to Tiny AI, and are wiped if the user clears their
browser's site data. Multiple profiles' entries are kept separate.

## Daily message limit (Tiny AI)

Tiny AI is capped at **10 messages per day**, enforced in two layers:

1. **Client-side** (`tiny-ai.js`) — tracked in `localStorage`, resets at
   midnight local time. This is what users actually see: a live "N messages
   left today" indicator, and the send button disables at 0 with a clear
   in-chat message once the limit is hit.
2. **Server-side safety net** (`api/chat.js`) — a coarse in-memory per-IP
   rate limiter (10 requests / 24h / IP) on top, so the limit can't be
   trivially bypassed by clearing localStorage. It resets whenever Vercel
   cold-starts a fresh function instance, so it isn't a hard global
   guarantee — for that you'd want Vercel KV/Upstash — but it's a reasonable
   zero-cost layer for a personal project.

## Retry & richer context (Tiny AI)

- Transient failures (network errors, or a 502/503 from the proxy — usually
  a momentary Groq hiccup) are retried with short backoff (up to 2 retries)
  before falling back to the maintenance message. A 429 (rate limited) or any
  other 4xx is **not** retried, since retrying a permanent failure just wastes
  attempts.
- The system prompt now includes skin issues, hair type, and preferences
  (not just skin type) when that profile data and its lookup tables are
  available on the current page, for sharper answers. It degrades gracefully
  (omits what it can't resolve) on pages that don't load those lookup files.

## SEO / AI discoverability

- `robots.txt` + `sitemap.xml` — standard search-engine discoverability.
- `llms.txt` — a plain-text site summary for AI crawlers/agents, following
  the emerging [llms.txt](https://llmstxt.org) convention.
- `og-image.png` — a generated 1200×630 social preview image matching the
  brand. Lives at the repo root so `https://selfcare.wondermayank.in/og-image.png`
  resolves, matching what every page's `<meta property="og:image">` already
  points to.

## Offline support (PWA)

`manifest.json` + `sw.js` make the app installable ("Add to Home Screen")
and usable offline once visited. The service worker precaches the full app
shell (pages, CSS, JS, product databases) but **explicitly never caches
`/api/chat`** — that endpoint always needs a live round-trip to Groq, so
offline visitors correctly see the maintenance message for the AI chat while
everything else (quiz, routine, product library, progress log) keeps
working. Bump `CACHE_VERSION` in `sw.js` whenever cached file contents
change, so returning visitors get the update instead of a stale cache.

## Hosting on Vercel (required for the AI chat)

Tiny Skincare AI calls a same-origin endpoint, `/api/chat`, instead of calling
Groq directly from the browser. That endpoint is a Vercel serverless function
(`api/chat.js`) that holds the Groq key **server-side** — the key is never
sent to the browser, never appears in page source, and never gets committed
to the repo. This is more secure than embedding a key in static HTML.

**Setup:**

1. Import this repo into Vercel ([vercel.com/new](https://vercel.com/new)) —
   no build command needed, it's a static site with one API route.
2. In the Vercel project → **Settings → Environment Variables**, add:
   - `GROQ_API_KEY` — your Groq API key (required)
   - `GROQ_MODEL` *(optional)* — defaults to `llama-3.3-70b-versatile`
3. Deploy (or redeploy if you added the env vars after the first deploy —
   env var changes don't apply retroactively to already-built deployments).

That's it — no secrets ever touch the static HTML/JS files.

**If no key is configured, or a request fails for any reason**, the widget
shows a single notice instead of a normal reply:

> Tiny AI is currently under maintenance. Please check back soon!

Chat history is kept per-tab in `sessionStorage` (cleared on tab close, or via
the "Clear chat" link in the widget) and is sent to `/api/chat` as
conversation context for the current session only — `api/chat.js` forwards
it to Groq and discards it; nothing is persisted server-side.

### Running the API locally

```bash
npm i -g vercel
vercel dev
```

This serves the static files **and** runs `api/chat.js` locally, reading
`GROQ_API_KEY` from a `.env` file (`vercel env pull` after step 2 above, or
create `.env` manually with `GROQ_API_KEY=...`).

### If you deploy on GitHub Pages instead

GitHub Pages only serves static files — there's no server to run
`api/chat.js`. The widget will correctly show the maintenance message in that
case (the `/api/chat` request will 404, which the widget treats the same as
any other failure). `.github/workflows/deploy.yml` is still here for a
chat-free static mirror if you want one.

## Favicon

`favicon.svg` lives at the repo root so it resolves at
`https://selfcare.wondermayank.in/favicon.svg` (shared across the wondermayank
network of sites) — a light-blue droplet on the Thunder gradient, matching
this app's `#6699FB` accent.

## Accessibility

The FAQ accordion (`ingredients.html`) and quiz (`quiz.js`) have proper ARIA
wiring: `aria-expanded`/`aria-controls`/`aria-hidden` on the FAQ, and
`role="radiogroup"`/`role="radio"`/`aria-checked` for single-select quiz
questions vs `role="group"`/`aria-pressed` for multi-select ones, plus a
labelled `role="progressbar"` for the quiz's step indicator. This isn't a
full accessibility audit — just the two components that were flagged as
having the largest gaps — but the pattern here (real ARIA state kept in sync
with the visual state on every interaction, not just decorative attributes)
is the one to extend to other interactive components over time.

## Design system

Built on the shared Thunder design system (light-blue palette variant):
Inter font, pill-radius buttons, hairline-bordered cards, light/dark mode with
`localStorage` persistence, and parchment/light/dark section rotation. All new
pages (`ingredients.html`, `colors.html`) and components (ingredient cards,
FAQ accordion, Tiny AI widget, colour swatches) extend the same `style.css`
tokens — no new design language was introduced.

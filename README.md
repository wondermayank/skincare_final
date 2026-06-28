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
`https://wondermayank.github.io/favicon.svg` (shared across the wondermayank
network of sites) — a light-blue droplet on the Thunder gradient, matching
this app's `#6699FB` accent.

## Design system

Built on the shared Thunder design system (light-blue palette variant):
Inter font, pill-radius buttons, hairline-bordered cards, light/dark mode with
`localStorage` persistence, and parchment/light/dark section rotation. All new
pages (`ingredients.html`, `colors.html`) and components (ingredient cards,
FAQ accordion, Tiny AI widget, colour swatches) extend the same `style.css`
tokens — no new design language was introduced.

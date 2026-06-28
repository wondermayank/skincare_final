# Care Helper

A free, no-login skincare, haircare, makeup, and personal-care planner — plus
**Tiny Skincare AI** (a floating chat widget), a searchable ingredient-science
guide, and a bonus outfit colour finder. Everything runs client-side; all
profile data is stored in the browser's `localStorage`. Nothing is sent to a
server except chat messages, which go straight to Groq's API.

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

Tiny Skincare AI (`tiny-ai.js` + matching CSS in `style.css`) is injected on
**every page** as a floating launcher bubble in the bottom-right corner —
click it to open the chat panel.

## Tiny Skincare AI setup (Groq-only)

The widget calls the Groq API directly from the browser — **there is no local
fallback**. If no key is configured, or a request fails for any reason, the
chat shows a single notice instead of a normal reply:

> Tiny AI is currently under maintenance. Please check back soon!

The API key is **never committed to the repo** — it's injected at deploy time
by GitHub Actions, the same pattern used in the Luna app.

1. In your repo settings → **Secrets and variables → Actions**, add:
   - `GROQ_API_KEY` — your Groq API key
   - `GROQ_MODEL` *(optional)* — defaults to `llama-3.3-70b-versatile`
2. Push to `main`. The workflow at `.github/workflows/deploy.yml` replaces the
   `__GROQ_API_KEY__` / `__GROQ_MODEL__` placeholders in the `<meta>` tags of
   every page, then publishes the result to the `gh-pages` branch.
3. Point GitHub Pages at the `gh-pages` branch (Settings → Pages).

Chat history is kept per-tab in `sessionStorage` (cleared on tab close, or via
the "Clear chat" link in the widget) — it is never sent anywhere except to
Groq as conversation context for the current session.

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

# Care Helper

A free, no-login skincare, haircare, makeup, and personal-care planner — plus an
AI ritual chat, a searchable ingredient-science guide, and a bonus outfit colour
finder. Everything runs client-side; all profile data is stored in the browser's
`localStorage`. Nothing is sent to a server except chat messages, which go
straight to Groq's API.

This project merges three previously separate builds:

- **Care Helper (multi-page app)** — the 7-question skin/hair/makeup/bath quiz,
  weekly routine engine, product library, and rank/level styling. Kept as the
  structural skeleton.
- **SkinCare Ritual** — contributed the AI ritual chat (`ai.js`) and the
  ingredient-science database (`db-ingredients.js`, `ingredients.html`).
- **ToneWise** — contributed the bonus Outfit Colour Finder
  (`db-colors.js`, `colors.html`): skin-tone + undertone → seasonal palette,
  outfit pairings, and styling tips.

## Pages

| File               | Purpose                                              |
|---------------------|-------------------------------------------------------|
| `home.html`         | Landing page + 7-question quiz                       |
| `dashboard.html` / `index.html` | Personalised weekly plan + Ritual AI chat (identical content; `index.html` doubles as the GitHub Pages root) |
| `products.html`     | Full product library with search/filter              |
| `ingredients.html`  | Searchable ingredient-science guide + FAQ             |
| `colors.html`       | Bonus: outfit colour finder + undertone quiz          |

## Ritual AI chat setup

The chat in `dashboard.html` / `index.html` calls the Groq API directly from
the browser. The API key is **never committed to the repo** — it's injected at
deploy time by GitHub Actions, the same pattern used in the Luna app.

1. In your repo settings → **Secrets and variables → Actions**, add:
   - `GROQ_API_KEY` — your Groq API key
   - `GROQ_MODEL` *(optional)* — defaults to `llama-3.3-70b-versatile`
2. Push to `main`. The workflow at `.github/workflows/deploy.yml` replaces the
   `__GROQ_API_KEY__` / `__GROQ_MODEL__` placeholders in the `<meta>` tags of
   `index.html` and `dashboard.html`, then publishes the result to the
   `gh-pages` branch.
3. Point GitHub Pages at the `gh-pages` branch (Settings → Pages).

If no key is present (e.g. running `index.html` locally, or the request
fails), the chat falls back to a local, rule-based reply bank — it always
works, online or not.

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
FAQ accordion, AI chat box, colour swatches) extend the same `style.css`
tokens — no new design language was introduced.

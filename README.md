# 28-11

Personal portfolio and live GitHub repository showcase for **Haoyi (`@WHY-0318`)**, built with zero-dependency HTML, CSS, and JavaScript.

## Features

- **Live GitHub Sync**: Fetches profile details, public repositories, language breakdown, and recent public events for `WHY-0318` via the GitHub REST API, with graceful cached fallback.
- **Interactive Repository Explorer**: Search by name/description/topic, filter by language, sort by recent updates or stars, and inspect any repository's `README.md` directly in a modal.
- **Light & Dark Themes**: Persists theme preference in `localStorage` and respects system color scheme.
- **GitHub Pages Ready**: Includes `.nojekyll` and `.github/workflows/pages.yml` for automatic deployment on push to `main`.

## Files

- `index.html` — Page structure and semantic sections
- `styles.css` — Responsive Swiss-editorial styling and dark/light theme tokens
- `app.js` — `SITE_CONFIG`, GitHub REST API client, filtering/sorting, and README inspector
- `.github/workflows/pages.yml` — GitHub Actions workflow for GitHub Pages

## Local Preview

Serve the repository folder with any static HTTP server, for example:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Enable GitHub Pages

1. Push to `main`.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Your site will be published at `https://why-0318.github.io/28-11/`.

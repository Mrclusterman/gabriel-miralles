# Gabriel Miralles: portfolio

Source code of my personal site: **[mrclusterman.github.io/gabriel-miralles](https://mrclusterman.github.io/gabriel-miralles/)**

![First screen of the site](.github/portfolio.jpg)

A single static page built with [Next.js](https://nextjs.org), React and TypeScript, with plain CSS and no UI library.

## How the project list works

"Selected work" builds itself from GitHub at build time ([`src/data/github.ts`](src/data/github.ts)). A public repo of
mine shows up when it has these two files:

- `.github/portfolio.json`: `kind`, `description`, `technologies` and `imageAlt`; `title` and `year` are optional.
- `.github/portfolio.jpg`: a 960×720 screenshot. It is downloaded during the build and served from this site.

The link comes from the repo's homepage field. Private projects go by hand in [`src/data/projects.ts`](src/data/projects.ts).

## Running it

Needs Node 24.

```bash
npm ci
npm run dev         # http://localhost:3000/gabriel-miralles
npm test            # unit tests
npm run verificar   # build, then check the page in a real browser at 320, 375, 768 and 1280 px
```

The build calls the GitHub API: set `GITHUB_TOKEN` to avoid its rate limit. The browser check needs Chromium
(`npx playwright install chromium`) and leaves its screenshots in `verificacion/`.

## Deployment

GitHub Actions builds the site, runs the browser check and publishes it to GitHub Pages on every push to `master`, and
once a day to pick up project changes ([`nextjs.yml`](.github/workflows/nextjs.yml)). If a check fails, the previous
version stays online.

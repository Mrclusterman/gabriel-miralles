# For coding agents

Short on purpose: what can be checked automatically is checked in code and CI, not described here.

- **Static Next.js site** exported to `out/` and served by GitHub Pages under `/gabriel-miralles`. The project list is
  built from public GitHub repos that carry a `.github/portfolio.json` manifest (`src/data/github.ts`).
- **Before saying a change is done:** `npm run verificar` (build + browser check at 320, 375, 768 and 1280 px), then
  look at the screenshots in `verificacion/<width>/inicio.png`. It fails on overflow, text sticking out, tap targets
  under 44 px, broken section links, images that do not load and console errors. CI runs it before every deploy.
- **When a correction could happen again,** turn it into a check in `e2e/verificar.spec.ts` instead of a line here.
- **Deploying:** every push to `master` deploys. Push only when the owner asks for it.

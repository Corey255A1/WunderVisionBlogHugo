# WunderVision Blog (Hugo)

Personal software engineering blog and project showcase for [wundervisionengineering.com](https://www.wundervisionengineering.com), built with custom Hugo templates and Hugo Pipes.

## Local Development

Requires **Hugo Extended** (`v0.140.2` or newer).

```bash
# Start local dev server with drafts enabled
hugo server -D

# Production build (outputs to public/)
hugo --minify --gc
```

## Authoring Content

Create a new page-bundle blog post:

```bash
hugo new posts/YYYY-MM-DD-my-post-slug/index.md
```

Place post images alongside `index.md` and reference the thumbnail filename in frontmatter (`thumbnail: "thumb.jpg"`).

### Adding a Browser Tool

Single-page browser tools live as Hugo leaf page bundles under `content/tools/<slug>/`:

```bash
hugo new tools/<slug>/index.md
```

Place the compiled `app.js` and `app.css` alongside `index.md` (and any optional standalone offline HTML file in `static/tools/<slug>/` referenced by `offline_url`). Hugo wraps the tool in the standard WunderVision layout and fingerprints its assets automatically.

## Deployment

Pushes to `main` automatically build with Hugo Extended and deploy to Azure Static Web Apps via [.github/workflows/azure-static-web-apps-salmon-mud-0b90ca30f.yml](.github/workflows/azure-static-web-apps-salmon-mud-0b90ca30f.yml).

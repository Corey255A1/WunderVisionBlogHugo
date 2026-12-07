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

## Deployment

Pushes to `main` automatically build with Hugo Extended and deploy to Azure Static Web Apps via [.github/workflows/azure-static-web-apps-salmon-mud-0b90ca30f.yml](.github/workflows/azure-static-web-apps-salmon-mud-0b90ca30f.yml).

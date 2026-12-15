# Yukemuri Tabi

[English](README.md) | [日本語](README.ja.md)

A quiet, cinematic landing page for Japanese onsen travel. Snow, steam, water reflections, and warm lights bring the opening scene to life, while a responsive editorial layout introduces onsen towns, seasonal scenery, and regional destinations.

The website interface is in Japanese. Project documentation is available in English and Japanese.

## Screenshots

These screenshots show the current local preview, not a verified production deployment. The scenery is illustrative artwork, not photography of a real hot spring, inn, or travel destination.

### Desktop

![Desktop preview of the Yukemuri Tabi landing page](docs/screenshots/desktop.webp)

### Mobile

<img src="docs/screenshots/mobile.webp" alt="Mobile preview of the Yukemuri Tabi landing page" width="320">

## Features

- Dedicated landscape and portrait compositions for desktop and mobile screens.
- Layered water, steam, snowfall, and light effects without video playback.
- Pause/resume controls, reduced-motion support, and animation suspension when the scene is offscreen or the browser tab is hidden.
- A mobile navigation menu with keyboard support.
- A complete static page when JavaScript is disabled.
- Same-origin WebP images and system fonts, with no external runtime packages, analytics, APIs, or database.
- Static asset delivery and response headers configured for Cloudflare Workers.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Japanese landing page and its content |
| `styles.css` | Responsive layout, typography, and layered scene effects |
| `app.js` | Navigation, motion controls, and visibility handling |
| `images/` | Bundled scenic WebP artwork |
| `robots.txt` | Crawler instructions |
| `wrangler.jsonc` | Cloudflare Workers static asset configuration |
| `.assetsignore` | Explicit allowlist of assets served by the website |
| `_headers` | Cache policy and security response headers |
| `docs/screenshots/` | Screenshots used only by the repository documentation |
| `README.ja.md` | Japanese documentation |

## Local preview

No application build step is required. Open `index.html` directly in a browser for a static preview.

To check the actual Cloudflare asset allowlist and response headers, install Node.js and npm, then run the following from the repository root:

```sh
npx wrangler@4.173.1 dev --config ./wrangler.jsonc --ip 127.0.0.1 --port 8788
```

Open <http://127.0.0.1:8788/>. Stop the server with `Ctrl+C` when finished.

To validate packaging without uploading or deploying:

```sh
npx wrangler@4.173.1 deploy --dry-run --config ./wrangler.jsonc
```

## Publishing a regional article

Regional articles use `onsen/<slug>/index.html`, where `<slug>` contains lowercase ASCII letters, numbers, and hyphens.

1. Create the article file. Shared files can be referenced as `../../styles.css` and `../../index.html`.
2. Extend `.assetsignore` to permit the parent directory once:

   ```gitignore
   !/onsen/
   /onsen/*
   ```

3. Allow each article explicitly, replacing `<slug>` with the actual directory name:

   ```gitignore
   !/onsen/<slug>/
   /onsen/<slug>/*
   !/onsen/<slug>/index.html
   ```

   Additional images or other article assets must also be allowed individually.
4. Test the direct `/onsen/<slug>/` URL and its link back to the landing page. Add a landing-page link only when the article is available, and update the relevant regional description.

## Hosting configuration

The configuration names the Worker `yukemuri-tabi` and the custom hostname `spa.darkdragon.xwx.me`. These are configuration values, not a claim that this revision is deployed. The configuration disables `workers.dev` and versioned preview URLs for the deployment target.

Only allowlisted website assets are served. The README files and documentation screenshots remain repository content; `_headers` is processed as configuration rather than exposed as a downloadable file.

Before pushing to a repository connected to Workers Builds, check the connected Cloudflare account, Worker, production branch, and deploy command. A push to `main` may trigger deployment. Before a manual deployment, also check the target account, active zone, existing Worker, and hostname bindings.

## License and visual content

- Code: MIT License.
- Editorial text, scenic artwork, and screenshots: all rights reserved.

The bundled scenic images were created with generative tools for this project's visual presentation. They are not evidence of a real location, accommodation, or on-site visit. Generative tools were also used during development.

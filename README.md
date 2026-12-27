# fliksOS showcase

The website of [fliksOS](https://github.com/fliks-app/fliks-os), the Fliks TV system: [os.fliks.media](https://os.fliks.media/). One static page, in English
(`/`) and French (`/fr/`), without dependencies.

```bash
node build.mjs
python3 -m http.server -d dist 4300
```

- Texts: `src/en.json` and `src/fr.json`. The build stops when one lacks a key.
- Page and styles: `src/index.html`, `src/style.css`.
- Screenshots: `public/img/<language>/`, 1600x900.
- Address of the site, for link previews and search engines: `SITE_URL`, whose default is in `build.mjs`.

Pushing to `main` deploys to GitHub Pages.

// Fills src/index.html with each language's texts: English at the root, French in fr/.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const site = process.env.SITE_URL ?? 'https://fliks-app.github.io/fliks-os-showcase/';
const read = (file) => readFileSync(new URL(`src/${file}`, import.meta.url), 'utf8');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const template = read('index.html');
const texts = { en: JSON.parse(read('en.json')), fr: JSON.parse(read('fr.json')) };
const wanted = new Set([...template.matchAll(/{{t\.(\w+)}}/g)].map((m) => m[1]));

const dist = new URL('dist/', import.meta.url);
rmSync(dist, { recursive: true, force: true });
cpSync(new URL('public/', import.meta.url), dist, { recursive: true });
cpSync(new URL('src/style.css', import.meta.url), new URL('style.css', dist));

for (const [lang, own] of Object.entries(texts)) {
  const unused = Object.keys(own).filter((key) => !wanted.has(key));
  const missing = [...wanted].filter((key) => !own[key]);
  if (unused.length || missing.length) throw new Error(`${lang}.json: missing [${missing}], unused [${unused}]`);

  const french = lang === 'fr';
  const page = {
    lang,
    site,
    url: french ? `${site}fr/` : site,
    root: french ? '../' : './',
    other: french ? 'en' : 'fr',
    otherHref: french ? '../' : 'fr/',
    otherName: french ? 'English' : 'Français',
  };
  const html = template.replace(/{{(t\.)?(\w+)}}/g, (hole, text, key) => {
    const value = text ? own[key] : page[key];
    if (value === undefined) throw new Error(`unknown ${hole}`);
    return escape(value);
  });
  const folder = new URL(french ? 'fr/' : './', dist);
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL('index.html', folder), html);
}

const alternates = `<xhtml:link rel="alternate" hreflang="en" href="${site}"/><xhtml:link rel="alternate" hreflang="fr" href="${site}fr/"/>`;
writeFileSync(
  new URL('sitemap.xml', dist),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    [site, `${site}fr/`].map((url) => `<url><loc>${url}</loc>${alternates}</url>\n`).join('') +
    '</urlset>\n',
);
writeFileSync(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);

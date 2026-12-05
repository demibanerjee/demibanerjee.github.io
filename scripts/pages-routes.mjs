// Publish HTML entry points for static routes on GitHub Pages.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const entry = readFileSync('dist/index.html', 'utf8');
const canonical = 'https://demibanerjee.github.io/';
const routes = ['research', 'cv', 'lab-notes', 'time-art', 'portfolio', 'achievements', 'blog'];
for (const route of routes) {
  mkdirSync(`dist/${route}`, { recursive: true });
  writeFileSync(`dist/${route}/index.html`,
    entry.replace(`href="${canonical}"`, `href="${canonical}${route}/"`));
}
// Individual Lab Notes are loaded by the React router.
writeFileSync('dist/404.html', entry.replace(/\s*<link rel="canonical"[^>]*>/, ''));

import { mkdir, readFile, writeFile } from 'node:fs/promises';

const OUTPUT = new URL('data/preview.html', import.meta.url);

async function toDataUri(path) {
  const svg = await readFile(new URL(`../${path}`, import.meta.url));
  return `data:image/svg+xml;base64,${svg.toString('base64')}`;
}

// GitHub picks the theme from the visitor's settings; the preview needs a button instead.
async function buildTheme(cards, theme) {
  const pictures = await Promise.all(
    cards.map(async (card) => {
      const path = card.path.replace('-light.svg', `-${theme}.svg`);
      const image = `<img src="${await toDataUri(path)}" width="${card.width}" alt="${card.alt}">`;
      return card.url ? `<a href="${card.url}" target="_blank" rel="noopener">${image}</a>` : image;
    }),
  );
  return `<section class="${theme}">${pictures.join('\n')}</section>`;
}

const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
const pattern = /(?:<a href="([^"]+)">)?<picture>.*?<img src="([^"]+)" width="([^"]+)" alt="([^"]*)"><\/picture>/g;
const cards = [...readme.matchAll(pattern)].map(([, url, path, width, alt]) => ({ url, path, width, alt }));

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aperçu du profil GitHub</title>
<style>
body{margin:0;font-family:system-ui,sans-serif;background:#0d1117}
section{max-width:846px;margin:auto;padding:16px;text-align:center}
img{max-width:100%;vertical-align:bottom;margin-bottom:8px}
button{display:block;margin:16px auto 0;padding:10px 18px;font:inherit;cursor:pointer}
.light{display:none}
body.is-light{background:#fff}
body.is-light .light{display:block}
body.is-light .dark{display:none}
</style>
</head>
<body>
<button type="button" onclick="document.body.classList.toggle('is-light')">Mode clair / sombre</button>
${await buildTheme(cards, 'dark')}
${await buildTheme(cards, 'light')}
</body>
</html>
`;

await mkdir(new URL('.', OUTPUT), { recursive: true });
await writeFile(OUTPUT, html);
console.log('Aperçu : profile/data/preview.html');

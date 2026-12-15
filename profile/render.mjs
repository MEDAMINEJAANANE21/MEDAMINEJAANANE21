import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { aboutCard } from './src/cards/about.mjs';
import { footerCard } from './src/cards/footer.mjs';
import { headerCard } from './src/cards/header.mjs';
import { languagesCard } from './src/cards/languages.mjs';
import { linkCard } from './src/cards/links.mjs';
import { projectCard, projectsHeadingCard } from './src/cards/projects.mjs';
import { stackCard } from './src/cards/stack.mjs';
import { statsCard } from './src/cards/stats.mjs';
import { streakCard } from './src/cards/streak.mjs';
import { loadData } from './src/data.mjs';
import { readPortrait } from './src/portrait.mjs';
import { buildReadme } from './src/readme.mjs';
import { renderCard } from './src/svg.mjs';
import { THEMES } from './src/theme.mjs';

const CARDS_FOLDER = new URL('cards/', import.meta.url);

const readText = (path) => readFile(new URL(path, import.meta.url), 'utf8');

// Each card is an interchangeable function (context, theme) => drawing: Strategy pattern.
function listCards(config) {
  return [
    { draw: headerCard, width: '100%' },
    { draw: aboutCard, width: '100%' },
    { draw: stackCard, width: '100%' },
    { draw: statsCard, width: '49%' },
    { draw: languagesCard, width: '49%' },
    { draw: streakCard, width: '100%' },
    { draw: projectsHeadingCard, width: '100%' },
    ...config.projects.map((project) => ({ draw: projectCard(project), width: '49%', url: project.url })),
    ...config.links.map((link) => ({ draw: linkCard(link), width: '23%', url: link.url })),
    { draw: footerCard, width: '100%' },
  ];
}

async function writeCard(draw, context) {
  const drawings = await Promise.all(
    THEMES.map(async (theme) => {
      const card = draw(context, theme);
      await writeFile(new URL(`${card.name}-${theme.name}.svg`, CARDS_FOLDER), await renderCard(card, theme));
      return card;
    }),
  );
  return drawings[0];
}

const config = JSON.parse(await readText('config.json'));
const context = {
  config,
  data: await loadData(new URL('data/github.json', import.meta.url)),
  portrait: await readPortrait(fileURLToPath(new URL(config.avatar.file, import.meta.url)), config.avatar.crop),
};

await rm(CARDS_FOLDER, { recursive: true, force: true });
await mkdir(CARDS_FOLDER, { recursive: true });

const entries = [];
for (const { draw, width, url } of listCards(config)) {
  entries.push({ card: await writeCard(draw, context), width, url });
}

const readme = buildReadme({ config, details: await readText('details.md'), entries });
await writeFile(new URL('../README.md', import.meta.url), readme);
console.log(`${entries.length} cartes générées en clair et en sombre.`);

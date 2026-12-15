import { escapeXml } from './svg.mjs';

function picture({ card, width, url }) {
  const image =
    `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${card.name}-dark.svg">` +
    `<img src="profile/cards/${card.name}-light.svg" width="${width}" alt="${escapeXml(card.label)}"></picture>`;
  return url ? `<a href="${escapeXml(url)}">${image}</a>` : image;
}

const block = (pictures) => `<div align="center">\n${pictures.map(picture).join('\n')}\n</div>`;

const demoLinks = (projects) => projects.map(({ name, demo }) => `[${name}](${demo})`).join(' · ');

export function buildReadme({ config, details, entries }) {
  const [header, ...others] = entries;
  return [
    '<!-- Fichier généré par profile/render.mjs : modifier profile/config.json ou profile/details.md. -->',
    block([header]),
    `<div align="center">\n\n${config.intro}\n\n</div>`,
    block(others),
    `**Démos en ligne** : ${demoLinks(config.projects)}`,
    '> Hébergement gratuit : si une démo est en veille, le premier chargement prend environ une minute.',
    details.trim(),
    '',
  ].join('\n\n').trimEnd() + '\n';
}

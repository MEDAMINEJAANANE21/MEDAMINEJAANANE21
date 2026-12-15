import { languageColor } from '../languages.mjs';
import { FULL_WIDTH, HALF_WIDTH, PADDING, animated, cardTitle, square, text, textWidth } from '../svg.mjs';

const CARD_HEIGHT = 216;
const DESCRIPTION_SIZE = 20;
const META_SIZE = 18;
const META_Y = CARD_HEIGHT - 38;

export const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function wrap(value, maxWidth, size) {
  return value.split(' ').reduce((lines, word) => {
    const candidate = lines.length ? `${lines.at(-1)} ${word}` : word;
    const fits = lines.length > 0 && textWidth(candidate, size) <= maxWidth;
    return fits ? [...lines.slice(0, -1), candidate] : [...lines, word];
  }, []);
}

function drawTags(tags, startX, theme) {
  const padding = 12;
  let x = startX;
  return tags.map((tag, index) => {
    const width = textWidth(tag, META_SIZE) + 2 * padding;
    const drawing =
      `<rect x="${x}" y="${META_Y - 22}" width="${width}" height="32" rx="6" fill="${theme.tile}" stroke="${theme.border}" stroke-width="1.5"/>` +
      text(tag, { x: x + padding, y: META_Y, size: META_SIZE, fill: theme.text });
    x += width + 10;
    return animated('flip', 1 + index * 0.15, drawing);
  });
}

export function projectsHeadingCard({ config }, theme) {
  return {
    name: 'projects',
    width: FULL_WIDTH,
    height: 86,
    label: `Projets : ${config.projects.map(({ name }) => name).join(', ')}.`,
    body:
      cardTitle('projets', `git branch --list  ${config.projects.length}`, theme) +
      theme.squares
        .map((fill, index) =>
          animated('pop', 0.2 + index * 0.15, square({ x: FULL_WIDTH - PADDING - (5 - index) * 24, y: 34, size: 19, fill })),
        )
        .join(''),
  };
}

export function projectCard(project) {
  return (_, theme) => {
    const { name, description, language, tags } = project;
    const lines = wrap(description, HALF_WIDTH - 2 * PADDING, DESCRIPTION_SIZE);
    const tagsX = PADDING + 28 + textWidth(language, META_SIZE) + 22;
    return {
      name: `project-${slugify(name)}`,
      width: HALF_WIDTH,
      height: CARD_HEIGHT,
      label: `${name} : ${description}. ${[language, ...tags].join(', ')}.`,
      body:
        animated('pop', 0.1, square({ x: PADDING, y: 38, size: 18, fill: theme.accent })) +
        animated('fade', 0.25, text(name, { x: PADDING + 30, y: 56, size: 26, fill: theme.text, bold: true })) +
        lines
          .map((line, index) =>
            animated('fade', 0.5 + index * 0.2, text(line, { x: PADDING, y: 98 + index * 28, size: DESCRIPTION_SIZE, fill: theme.muted })),
          )
          .join('') +
        animated(
          'fade',
          0.8,
          square({ x: PADDING, y: META_Y - 14, size: 16, fill: languageColor(language) }) +
            text(language, { x: PADDING + 26, y: META_Y, size: META_SIZE, fill: theme.text }),
        ) +
        drawTags(tags, tagsX, theme).join(''),
    };
  };
}

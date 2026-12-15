import { languageShares } from '../languages.mjs';
import { HALF_WIDTH, PADDING, animated, cardTitle, sampleLabel, square, text } from '../svg.mjs';

const HEIGHT = 420;
const TOP = 86;
const GRID = 10;
const PITCH = 29;
const LEGEND_X = PADDING + GRID * PITCH + 34;
const LEGEND_LIMIT = 6;

export function languagesCard({ config, data }, theme) {
  const shares = languageShares(data.languages, config.excludedLanguages, LEGEND_LIMIT);
  const colors = shares.flatMap(({ color, percent }) => Array(percent).fill(color));
  const squares = colors.map((fill, index) => {
    const x = PADDING + (index % GRID) * PITCH;
    const y = TOP + Math.floor(index / GRID) * PITCH;
    return animated('pop', 0.2 + index * 0.022, square({ x, y, size: PITCH - 5, fill }));
  });
  const legend = shares.map(({ name, percent, color }, index) => {
    const y = TOP + 18 + index * 38;
    return animated(
      'fade',
      0.5 + index * 0.25,
      square({ x: LEGEND_X, y: y - 15, size: 16, fill: color }) +
        text(name, { x: LEGEND_X + 28, y, size: 20, fill: theme.text }) +
        text(`${percent}%`, { x: HALF_WIDTH - PADDING, y, size: 20, fill: theme.muted, anchor: 'end' }),
    );
  });
  const note = config.excludedLanguages.length ? `hors ${config.excludedLanguages.slice(0, 2).join(' / ')}` : '';
  return {
    name: 'languages',
    width: HALF_WIDTH,
    height: HEIGHT,
    label: `Langages (${note}) : ${shares.map(({ name, percent }) => `${name} ${percent} %`).join(', ')}.`,
    body:
      cardTitle('langages', note, theme) +
      sampleLabel(data.isSample, HALF_WIDTH, theme) +
      squares.join('') +
      legend.join('') +
      text('1 carré = 1 % du code', { x: LEGEND_X, y: TOP + GRID * PITCH - 10, size: 16, fill: theme.muted }),
  };
}

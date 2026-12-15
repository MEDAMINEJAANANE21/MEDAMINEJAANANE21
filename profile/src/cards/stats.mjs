import { summarize } from '../calendar.mjs';
import { HALF_WIDTH, PADDING, animated, cardTitle, sampleLabel, text } from '../svg.mjs';

const HEIGHT = 420;
const MAX_BLOCKS = 12;
const BLOCK_WIDTH = 72;
const BLOCK_HEIGHT = 14;
const BLOCK_GAP = 4;
const BASELINE = 336;

const countLanguages = ({ languages }, { excludedLanguages }) =>
  Object.keys(languages).filter((name) => !excludedLanguages.includes(name)).length;

const METRICS = {
  commits: { label: ['commits', '12 mois'], read: ({ commits }) => commits },
  pullRequests: { label: ['pull', 'requests'], read: ({ pullRequests }) => pullRequests },
  issues: { label: ['issues'], read: ({ issues }) => issues },
  stars: { label: ['étoiles'], read: ({ stars }) => stars },
  repos: { label: ['dépôts', 'publics'], read: ({ repos }) => repos },
  languages: { label: ['langages', 'utilisés'], read: countLanguages },
  activeDays: { label: ['jours', 'actifs'], read: ({ days }) => summarize(days).activeDays },
};

// Log scale, otherwise one large number would flatten every other tower.
function blockCount(value, highest) {
  if (value === 0) return 0;
  return Math.max(1, Math.round((Math.log1p(value) / Math.log1p(highest)) * MAX_BLOCKS));
}

function blockColor(index, count, theme) {
  if (index === count - 1) return theme.squares[4];
  return theme.squares[index < count / 3 ? 2 : 3];
}

function drawTower({ label, value }, index, highest, columnWidth, theme) {
  const center = PADDING + columnWidth * (index + 0.5);
  const count = blockCount(value, highest);
  const step = BLOCK_HEIGHT + BLOCK_GAP;
  const blocks = Array.from({ length: count }, (_, level) => {
    const y = BASELINE - BLOCK_HEIGHT - level * step;
    const rect = `<rect x="${center - BLOCK_WIDTH / 2}" y="${y}" width="${BLOCK_WIDTH}" height="${BLOCK_HEIGHT}" rx="3" fill="${blockColor(level, count, theme)}"/>`;
    return animated('drop', 0.2 + index * 0.15 + level * 0.12, rect);
  });
  const numberY = BASELINE - count * step - 10;
  const labels = label.map((line, row) =>
    text(line, { x: center, y: BASELINE + 28 + row * 22, size: 18, fill: theme.muted, anchor: 'middle' }),
  );
  return (
    blocks.join('') +
    animated(
      'fade',
      0.4 + index * 0.15 + count * 0.12,
      text(value, { x: center, y: numberY, size: 28, fill: theme.text, bold: true, anchor: 'middle' }),
    ) +
    labels.join('')
  );
}

export function statsCard({ config, data }, theme) {
  const towers = config.stats.map((key) => ({ label: METRICS[key].label, value: METRICS[key].read(data, config) }));
  const highest = Math.max(...towers.map(({ value }) => value), 1);
  const columnWidth = (HALF_WIDTH - 2 * PADDING) / towers.length;
  return {
    name: 'stats',
    width: HALF_WIDTH,
    height: HEIGHT,
    label: `Statistiques GitHub : ${towers.map(({ label, value }) => `${value} ${label.join(' ')}`).join(', ')}.`,
    body:
      cardTitle('stats', 'git shortlog -sn', theme) +
      sampleLabel(data.isSample, HALF_WIDTH, theme) +
      `<rect x="${PADDING}" y="${BASELINE + 2}" width="${HALF_WIDTH - 2 * PADDING}" height="2" fill="${theme.border}"/>` +
      towers.map((tower, index) => drawTower(tower, index, highest, columnWidth, theme)).join(''),
  };
}

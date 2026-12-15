import { drawIcon } from '../icons.mjs';
import { FULL_WIDTH, PADDING, animated, cardTitle, text, textWidth } from '../svg.mjs';

const TILES_PER_ROW = 8;
const GAP = 14;
const TILE_SIZE = (FULL_WIDTH - 2 * PADDING - (TILES_PER_ROW - 1) * GAP) / TILES_PER_ROW;
const TOP = 84;
const ICON_SIZE = 52;
const LABEL_SIZE = 18;

const labelSize = (name) => Math.min(LABEL_SIZE, Math.floor((TILE_SIZE - 10) / textWidth(name, 1)));

function drawTile({ name, icon }, index, theme) {
  const x = PADDING + (index % TILES_PER_ROW) * (TILE_SIZE + GAP);
  const y = TOP + Math.floor(index / TILES_PER_ROW) * (TILE_SIZE + GAP);
  const center = x + TILE_SIZE / 2;
  return animated(
    'flip',
    0.2 + index * 0.12,
    `<rect x="${x}" y="${y}" width="${TILE_SIZE}" height="${TILE_SIZE}" rx="12" fill="${theme.tile}" stroke="${theme.border}" stroke-width="2"/>` +
      drawIcon(icon, { x: center - ICON_SIZE / 2, y: y + 26, size: ICON_SIZE, theme }) +
      text(name, { x: center, y: y + TILE_SIZE - 22, size: labelSize(name), fill: theme.text, anchor: 'middle' }),
  );
}

export function stackCard({ config }, theme) {
  const rows = Math.ceil(config.stack.length / TILES_PER_ROW);
  return {
    name: 'stack',
    width: FULL_WIDTH,
    height: TOP + rows * (TILE_SIZE + GAP) - GAP + PADDING,
    label: `Technologies : ${config.stack.map(({ name }) => name).join(', ')}.`,
    body:
      cardTitle('stack', `ls ~/stack | wc -l  ${config.stack.length}`, theme) +
      config.stack.map((tool, index) => drawTile(tool, index, theme)).join(''),
  };
}

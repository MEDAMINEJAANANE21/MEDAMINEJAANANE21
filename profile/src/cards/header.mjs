import { GLYPH_HEIGHT, lineWidth, litCells } from '../pixel-font.mjs';
import { createRandom } from '../random.mjs';
import { FULL_WIDTH, PADDING, animated, loop, square, squaresPath, text } from '../svg.mjs';
import { portraitShades } from '../theme.mjs';
import { PORTRAIT_GRID, PORTRAIT_SHADES } from '../portrait.mjs';

const HEIGHT = 452;
const PORTRAIT_PITCH = 9;
const NAME_X = PADDING + PORTRAIT_GRID * PORTRAIT_PITCH + 44;
const NAME_WIDTH = FULL_WIDTH - PADDING - NAME_X;
const NAME_START_SECONDS = 1.6;

const STYLES = `
.noise{opacity:0;${loop('noise')}}
.shine{opacity:0;${loop('shine')}}
@keyframes noise{0%{opacity:0}2%,11%{opacity:1}24%,100%{opacity:0}}
@keyframes shine{0%,33%{opacity:0;transform:translateX(-260px)}35%{opacity:.75}52%{opacity:.75}54%,100%{opacity:0;transform:translateX(${NAME_WIDTH + 60}px)}}
`;

const groupBy = (items, key) => Object.entries(Object.groupBy(items, key));

function drawPortrait(cells, theme) {
  const shades = portraitShades(theme, PORTRAIT_SHADES);
  const size = PORTRAIT_PITCH - 1.4;
  const placed = cells.map((cell) => ({
    ...cell,
    x: PADDING + cell.column * PORTRAIT_PITCH,
    y: PADDING + cell.row * PORTRAIT_PITCH,
  }));
  const background = placed.filter((cell) => cell.shade === null);
  const face = placed.filter((cell) => cell.shade !== null);
  const diagonals = groupBy(face, (cell) => Math.floor((cell.column + cell.row) / 2));
  return (
    squaresPath(background, size, theme.squares[0]) +
    diagonals
      .map(([diagonal, diagonalCells]) => {
        const paths = groupBy(diagonalCells, (cell) => cell.shade).map(([shade, shadeCells]) =>
          squaresPath(shadeCells, size, shades[shade]),
        );
        return animated('fade', diagonal * 0.045, paths.join(''));
      })
      .join('')
  );
}

function layoutName(lines) {
  const columns = Math.max(...lines.map(lineWidth)) + 2;
  const rows = lines.length * (GLYPH_HEIGHT + 1) + 1;
  const pitch = NAME_WIDTH / columns;
  const toPoint = ({ column, row }) => ({ column, row, x: NAME_X + column * pitch, y: PADDING + row * pitch });
  const lit = lines.flatMap((line, index) =>
    litCells(line).map(({ column, row }) =>
      toPoint({ column: column + 1, row: row + 1 + index * (GLYPH_HEIGHT + 1) }),
    ),
  );
  const grid = Array.from({ length: columns * rows }, (_, index) =>
    toPoint({ column: index % columns, row: Math.floor(index / columns) }),
  );
  return { lit, grid, size: pitch * 0.82, bottom: PADDING + rows * pitch };
}

function drawName({ lit, grid, size, bottom }, theme) {
  const random = createRandom(42);
  const noise = groupBy(
    grid.filter(() => random() < 0.5),
    () => 1 + Math.floor(random() * 4),
  );
  const clip = squaresPath(lit, size, '#000');
  const shineY = PADDING - 10;
  return (
    squaresPath(grid, size, theme.squares[0]) +
    `<g class="noise">${noise.map(([level, cells]) => squaresPath(cells, size, theme.squares[level])).join('')}</g>` +
    lit
      .map((cell) => {
        const fill = theme.squares[random() < 0.7 ? 3 : 4];
        const delay = NAME_START_SECONDS + cell.column * 0.035 + random() * 0.15;
        return animated('pop', delay, square({ ...cell, size, fill }));
      })
      .join('') +
    `<defs><clipPath id="name">${clip}</clipPath><linearGradient id="light"><stop offset="0" stop-color="${theme.shine}" stop-opacity="0"/><stop offset=".5" stop-color="${theme.shine}"/><stop offset="1" stop-color="${theme.shine}" stop-opacity="0"/></linearGradient></defs>` +
    `<g clip-path="url(#name)"><rect class="shine" x="${NAME_X}" y="${shineY}" width="200" height="${bottom - shineY}" fill="url(#light)"/></g>`
  );
}

export function headerCard({ config, portrait }, theme) {
  const name = layoutName(config.headerLines);
  const roleY = name.bottom + 38;
  return {
    name: 'header',
    width: FULL_WIDTH,
    height: HEIGHT,
    label: `${config.fullName}. ${config.role}. ${config.location}.`,
    styles: STYLES,
    body:
      drawPortrait(portrait, theme) +
      drawName(name, theme) +
      animated('fade', 2.6, text(config.role, { x: NAME_X, y: roleY, size: 24, fill: theme.text, bold: true })) +
      animated(
        'fade',
        2.9,
        square({ x: NAME_X, y: roleY + 18, size: 13, fill: theme.accent }) +
          text(config.location, { x: NAME_X + 24, y: roleY + 31, size: 20, fill: theme.muted }),
      ),
  };
}

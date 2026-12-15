import { drawIcon } from '../icons.mjs';
import { animated, text, textWidth } from '../svg.mjs';
import { slugify } from './projects.mjs';

const WIDTH = 300;
const HEIGHT = 92;
const ICON_SIZE = 32;
const TEXT_SIZE = 24;
const GAP = 14;

export function linkCard({ name, icon }) {
  return (_, theme) => {
    const x = (WIDTH - ICON_SIZE - GAP - textWidth(name, TEXT_SIZE)) / 2;
    return {
      name: `link-${slugify(name)}`,
      width: WIDTH,
      height: HEIGHT,
      label: name,
      body:
        animated('pop', 0.2, drawIcon(icon, { x, y: (HEIGHT - ICON_SIZE) / 2, size: ICON_SIZE, theme, monochrome: true })) +
        animated('fade', 0.5, text(name, { x: x + ICON_SIZE + GAP, y: 54, size: TEXT_SIZE, fill: theme.text, bold: true })),
    };
  };
}

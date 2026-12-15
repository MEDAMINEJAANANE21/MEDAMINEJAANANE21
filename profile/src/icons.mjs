import * as simpleIcons from 'simple-icons';
import { luminance } from './theme.mjs';

const ICON_SIZE = 24;
const MINIMUM_CONTRAST = 0.22;

const LINE_ICONS = {
  csharp: '<path d="M12 2l8.7 5v10L12 22l-8.7-5V7zM13 9.3a3.5 3.5 0 1 0 0 5.4M15.5 9.5v5M17.7 9.5v5M14.5 11h4.2M14.5 13h4.2"/>',
  globe: '<path d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM2.5 12h19M12 2.5c5 5 5 14 0 19M12 2.5c-5 5-5 14 0 19"/>',
  briefcase: '<path d="M3 8h18v12H3zM8.5 8V4.5h7V8M3 13h18M12 11.5v3"/>',
  mail: '<path d="M2.5 5h19v14h-19zM2.5 6l9.5 7.5L21.5 6"/>',
};

const findBrandIcon = (slug) => simpleIcons[`si${slug[0].toUpperCase()}${slug.slice(1)}`];

function readableColor(hex, theme) {
  const contrast = Math.abs(luminance(hex) - luminance(theme.card));
  return contrast < MINIMUM_CONTRAST ? theme.text : hex;
}

export function drawIcon(slug, { x, y, size, theme, monochrome = false }) {
  const transform = `translate(${x} ${y}) scale(${size / ICON_SIZE})`;
  if (LINE_ICONS[slug]) {
    const stroke = monochrome ? theme.text : theme.accent;
    return `<g transform="${transform}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${LINE_ICONS[slug]}</g>`;
  }
  const icon = findBrandIcon(slug);
  if (!icon) throw new Error(`Icône inconnue : ${slug}`);
  const fill = monochrome ? theme.text : readableColor(`#${icon.hex}`, theme);
  return `<path transform="${transform}" fill="${fill}" d="${icon.path}"/>`;
}

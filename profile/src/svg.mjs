import { embedFont } from './font.mjs';

export const FULL_WIDTH = 1280;
export const HALF_WIDTH = 630;
export const PADDING = 40;

const CYCLE_SECONDS = 13;
const CHARACTER_RATIO = 0.6;

const BASE_STYLES = `
text{font-family:'JetBrains Mono',monospace;font-variant-ligatures:none;white-space:pre}
.b{font-weight:700}
.pop,.fade,.flip,.drop{animation:${CYCLE_SECONDS}s infinite both;transform-box:fill-box;transform-origin:center}
.pop{animation-name:pop}.fade{animation-name:fade}.flip{animation-name:flip}.drop{animation-name:drop}
@keyframes pop{0%,100%{opacity:0;transform:scale(0)}3%,92%{opacity:1;transform:scale(1)}95%{opacity:0;transform:scale(0)}}
@keyframes fade{0%,100%{opacity:0}4%,92%{opacity:1}95%{opacity:0}}
@keyframes flip{0%,100%{opacity:0;transform:scaleX(0)}4%,92%{opacity:1;transform:scaleX(1)}95%{opacity:0;transform:scaleX(0)}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-60px)}3%,92%{opacity:1;transform:translateY(0)}95%{opacity:0;transform:translateY(0)}}
`;

// Comes last so that the finished card is what people with reduced motion see.
const REDUCED_MOTION = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';

export const escapeXml = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const round = (value) => Math.round(value * 100) / 100;

export const textWidth = (value, size) => [...String(value)].length * size * CHARACTER_RATIO;

export const loop = (name) => `animation:${name} ${CYCLE_SECONDS}s infinite both`;

export function animated(kind, delay, content) {
  return `<g class="${kind}" style="animation-delay:${round(delay)}s">${content}</g>`;
}

export function text(value, { x, y, size = 20, fill, bold = false, anchor = 'start' }) {
  const weight = bold ? ' class="b"' : '';
  const alignment = anchor === 'start' ? '' : ` text-anchor="${anchor}"`;
  return `<text x="${round(x)}" y="${round(y)}" font-size="${size}" fill="${fill}"${weight}${alignment}>${escapeXml(value)}</text>`;
}

export function square({ x, y, size, fill, radius = size * 0.2 }) {
  return `<rect x="${round(x)}" y="${round(y)}" width="${round(size)}" height="${round(size)}" rx="${round(radius)}" fill="${fill}"/>`;
}

export function squaresPath(cells, size, fill) {
  const radius = round(size * 0.2);
  const side = round(size - 2 * radius);
  const outline =
    `h${side}q${radius} 0 ${radius} ${radius}v${side}q0 ${radius} ${-radius} ${radius}` +
    `h${-side}q${-radius} 0 ${-radius} ${-radius}v${-side}q0 ${-radius} ${radius} ${-radius}z`;
  const path = cells.map(({ x, y }) => `M${round(x + radius)} ${round(y)}${outline}`).join('');
  return `<path d="${path}" fill="${fill}"/>`;
}

export function cardTitle(title, command, theme) {
  const x = PADDING + 26;
  return (
    square({ x: PADDING, y: 36, size: 15, fill: theme.accent }) +
    text(title, { x, y: 51, size: 22, fill: theme.text, bold: true }) +
    text(command, { x: x + textWidth(title, 22) + 18, y: 51, size: 18, fill: theme.muted })
  );
}

export function sampleLabel(isSample, width, theme) {
  if (!isSample) return '';
  return text("Données d'exemple", { x: width - PADDING, y: 51, size: 16, fill: theme.accent, anchor: 'end' });
}

export async function renderCard({ width, height, label, styles = '', body }, theme) {
  const fontFaces = await embedFont(body);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(label)}">` +
    `<style>${fontFaces}${BASE_STYLES}${styles}${REDUCED_MOTION}</style>` +
    `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>` +
    `${body}</svg>\n`
  );
}

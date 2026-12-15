import { createHash } from 'node:crypto';
import { FULL_WIDTH, PADDING, animated, cardTitle, loop, square, text, textWidth } from '../svg.mjs';

const FIRST_LINE_Y = 100;
const LINE_HEIGHT = 44;
const TEXT_SIZE = 20;
const NODE_SIZE = 16;
const HASH_X = PADDING + 42;
const MESSAGE_X = HASH_X + textWidth('1234567 ', TEXT_SIZE);
const HEAD_LABEL = '(HEAD -> main) ';
const LINE_DELAY = 0.3;

const STYLES = `
.branch{transform-box:fill-box;transform-origin:top;${loop('branch')}}
@keyframes branch{0%{transform:scaleY(0)}17%,92%{transform:scaleY(1);opacity:1}95%{transform:scaleY(1);opacity:0}100%{transform:scaleY(0);opacity:0}}
`;

const shortHash = (message) => createHash('sha1').update(message).digest('hex').slice(0, 7);

function drawCommit({ message, date }, index, theme) {
  const y = FIRST_LINE_Y + index * LINE_HEIGHT;
  const isHead = index === 0;
  const messageX = MESSAGE_X + (isHead ? textWidth(HEAD_LABEL, TEXT_SIZE) : 0);
  const node = square({ x: PADDING, y, size: NODE_SIZE, fill: isHead ? theme.accent : theme.squares[3] });
  const hollow = isHead ? square({ x: PADDING + 4, y: y + 4, size: NODE_SIZE - 8, fill: theme.card }) : '';
  const baseline = y + 15;
  const line = [
    text(shortHash(message), { x: HASH_X, y: baseline, size: TEXT_SIZE, fill: theme.muted }),
    isHead ? text(HEAD_LABEL, { x: MESSAGE_X, y: baseline, size: TEXT_SIZE, fill: theme.accent, bold: true }) : '',
    text(message, { x: messageX, y: baseline, size: TEXT_SIZE, fill: theme.text, bold: isHead }),
    text(date, { x: FULL_WIDTH - PADDING, y: baseline, size: 18, fill: theme.muted, anchor: 'end' }),
  ].join('');
  const delay = 0.2 + index * LINE_DELAY;
  return animated('pop', delay, node + hollow) + animated('fade', delay + 0.1, line);
}

export function aboutCard({ config }, theme) {
  const branchHeight = (config.about.length - 1) * LINE_HEIGHT;
  const branch = `<rect class="branch" x="${PADDING + NODE_SIZE / 2 - 1.5}" y="${FIRST_LINE_Y + NODE_SIZE / 2}" width="3" height="${branchHeight}" fill="${theme.squares[2]}"/>`;
  return {
    name: 'about',
    width: FULL_WIDTH,
    height: FIRST_LINE_Y + branchHeight + NODE_SIZE + PADDING - 4,
    label: `À propos : ${config.about.map(({ message, date }) => `${message} (${date})`).join(' ; ')}.`,
    styles: STYLES,
    body:
      cardTitle('parcours', 'git log --graph', theme) +
      branch +
      config.about.map((commit, index) => drawCommit(commit, index, theme)).join(''),
  };
}

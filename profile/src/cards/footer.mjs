import { FULL_WIDTH, PADDING, animated, square, text, textWidth } from '../svg.mjs';

const HEIGHT = 108;
const COMMAND = '$ git push origin main';
const RESULT = 'Everything up-to-date';
const TEXT_SIZE = 22;
const SQUARE_COUNT = 24;
const BASELINE = 62;

export function footerCard(_, theme) {
  const barStart = PADDING + textWidth(COMMAND, TEXT_SIZE) + 36;
  const barEnd = FULL_WIDTH - PADDING - textWidth(RESULT, TEXT_SIZE) - 36;
  const pitch = (barEnd - barStart) / SQUARE_COUNT;
  const squares = Array.from({ length: SQUARE_COUNT }, (_, index) => {
    const position = { x: barStart + index * pitch, y: BASELINE - pitch * 0.62, size: pitch * 0.8 };
    const level = 1 + Math.floor((index / SQUARE_COUNT) * 4);
    return (
      square({ ...position, fill: theme.squares[0] }) +
      animated('pop', 0.8 + index * 0.09, square({ ...position, fill: theme.squares[level] }))
    );
  });
  return {
    name: 'footer',
    width: FULL_WIDTH,
    height: HEIGHT,
    label: 'git push origin main : Everything up-to-date',
    body:
      animated('fade', 0.1, text(COMMAND, { x: PADDING, y: BASELINE, size: TEXT_SIZE, fill: theme.text, bold: true })) +
      squares.join('') +
      animated('fade', 3.2, text(RESULT, { x: FULL_WIDTH - PADDING, y: BASELINE, size: TEXT_SIZE, fill: theme.accent, anchor: 'end' })),
  };
}

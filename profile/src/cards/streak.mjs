import { contributionLevels, formatDay, formatMonth, summarize, weekday } from '../calendar.mjs';
import { FULL_WIDTH, PADDING, animated, cardTitle, sampleLabel, square, squaresPath, text } from '../svg.mjs';

const TOP = 112;
const PITCH = 16.6;
const SIZE = PITCH - 3;
const PANEL_X = 970;
const HEIGHT = 268;
const STREAK_START_SECONDS = 2.4;

function placeDays(days) {
  const offset = weekday(days[0].date);
  const levels = contributionLevels(days);
  return days.map((day, index) => {
    const week = Math.floor((index + offset) / 7);
    return {
      ...day,
      week,
      level: levels[index],
      x: PADDING + week * PITCH,
      y: TOP + ((index + offset) % 7) * PITCH,
    };
  });
}

function drawWeeks(cells, theme) {
  return Object.entries(Object.groupBy(cells, (cell) => cell.week))
    .map(([week, weekCells]) => {
      const paths = Object.entries(Object.groupBy(weekCells, (cell) => cell.level)).map(([level, levelCells]) =>
        squaresPath(levelCells, SIZE, theme.squares[level]),
      );
      return animated('fade', 0.1 + week * 0.035, paths.join(''));
    })
    .join('');
}

function drawMonths(cells, theme) {
  return cells
    .filter((cell) => cell.date.endsWith('-01') && cell.week < 51)
    .map((cell) => text(formatMonth(cell.date), { x: cell.x, y: TOP - 14, size: 16, fill: theme.muted }))
    .join('');
}

function drawLongestStreak(cells, { start, end }, theme) {
  return cells
    .slice(Math.max(start, 0), end + 1)
    .map((cell, index) => {
      const ring = `<rect x="${cell.x - 2}" y="${cell.y - 2}" width="${SIZE + 4}" height="${SIZE + 4}" rx="4.5" fill="none" stroke="${theme.text}" stroke-width="2"/>`;
      return animated('pop', STREAK_START_SECONDS + index * 0.25, square({ ...cell, size: SIZE, fill: theme.squares[4] }) + ring);
    })
    .join('');
}

const plural = (count) => `${count} jour${count > 1 ? 's' : ''}`;

function streakDates(days, { start, end, length }) {
  if (length === 0) return 'à relancer';
  return `${formatDay(days[start].date)} – ${formatDay(days[end].date)}`;
}

function drawFigure({ value, caption }, index, theme) {
  const y = 92 + index * 56;
  return animated(
    'fade',
    1.6 + index * 0.4,
    text(value, { x: PANEL_X, y, size: 26, fill: theme.text, bold: true }) +
      text(caption, { x: PANEL_X, y: y + 22, size: 16, fill: theme.muted }),
  );
}

export function streakCard({ data }, theme) {
  const { total, current, longest } = summarize(data.days);
  const cells = placeDays(data.days);
  const figures = [
    { value: `${total} contributions`, caption: '12 derniers mois' },
    { value: plural(longest.length), caption: `record : ${streakDates(data.days, longest)}` },
    { value: plural(current.length), caption: `en cours : ${streakDates(data.days, current)}` },
  ];
  return {
    name: 'streak',
    width: FULL_WIDTH,
    height: HEIGHT,
    label: `Contributions GitHub : ${figures.map(({ value, caption }) => `${value} (${caption})`).join(', ')}.`,
    body:
      cardTitle('contributions', 'git log --since="1 year ago"', theme) +
      sampleLabel(data.isSample, FULL_WIDTH, theme) +
      drawMonths(cells, theme) +
      drawWeeks(cells, theme) +
      drawLongestStreak(cells, longest, theme) +
      figures.map((figure, index) => drawFigure(figure, index, theme)).join(''),
  };
}

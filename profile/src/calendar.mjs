const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const MONTH_FORMAT = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' });

const toDate = (isoDate) => new Date(`${isoDate}T00:00:00Z`);

export const formatDay = (isoDate) => DATE_FORMAT.format(toDate(isoDate));

export const formatMonth = (isoDate) => MONTH_FORMAT.format(toDate(isoDate));

export const weekday = (isoDate) => toDate(isoDate).getUTCDay();

function findStreaks(days) {
  const streaks = [];
  let start = null;
  days.forEach((day, index) => {
    if (day.count > 0 && start === null) start = index;
    const isLast = index === days.length - 1;
    if (start !== null && (day.count === 0 || isLast)) {
      const end = day.count === 0 ? index - 1 : index;
      streaks.push({ start, end, length: end - start + 1 });
      start = null;
    }
  });
  return streaks;
}

export function summarize(days) {
  const streaks = findStreaks(days);
  const none = { start: -1, end: -1, length: 0 };
  const longest = streaks.reduce((best, streak) => (streak.length >= best.length ? streak : best), none);
  // Today may still be empty: the streak only breaks once the day is over.
  const current = streaks.findLast((streak) => streak.end >= days.length - 2) ?? none;
  return {
    total: days.reduce((sum, day) => sum + day.count, 0),
    activeDays: days.filter((day) => day.count > 0).length,
    longest,
    current,
  };
}

export function contributionLevels(days) {
  const counts = days.flatMap(({ count }) => (count > 0 ? [count] : [])).sort((a, b) => a - b);
  const thresholds = [0.25, 0.5, 0.75].map((ratio) => counts[Math.floor(counts.length * ratio)]);
  return days.map(({ count }) =>
    count === 0 ? 0 : 1 + thresholds.filter((threshold) => count >= threshold).length,
  );
}

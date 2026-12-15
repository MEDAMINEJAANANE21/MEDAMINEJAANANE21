const COLORS = {
  Java: '#B07219',
  Kotlin: '#A97BFF',
  TypeScript: '#3178C6',
  JavaScript: '#E8D44D',
  Python: '#3572A5',
  'C#': '#178600',
  XSLT: '#EB8CEB',
  Shell: '#89E051',
  Dockerfile: '#384D54',
};

const FALLBACK_COLOR = '#8B7B78';
const OTHER = 'Autres';

export const languageColor = (name) => COLORS[name] ?? FALLBACK_COLOR;

function roundToHundred(entries) {
  const total = entries.reduce((sum, entry) => sum + entry.size, 0);
  const shares = entries.map(({ name, size }) => {
    const exact = (size / total) * 100;
    return { name, percent: Math.floor(exact), remainder: exact % 1 };
  });
  const missing = 100 - shares.reduce((sum, share) => sum + share.percent, 0);
  const byRemainder = [...shares].sort((a, b) => b.remainder - a.remainder);
  byRemainder.slice(0, missing).forEach((share) => (share.percent += 1));
  return shares.map(({ name, percent }) => ({ name, percent }));
}

export function languageShares(languages, excluded, limit) {
  const sorted = Object.entries(languages)
    .filter(([name]) => !excluded.includes(name))
    .map(([name, size]) => ({ name, size }))
    .sort((a, b) => b.size - a.size);
  const others = sorted.slice(limit).reduce((sum, entry) => sum + entry.size, 0);
  const entries = others ? [...sorted.slice(0, limit), { name: OTHER, size: others }] : sorted;
  return roundToHundred(entries)
    .filter((share) => share.percent > 0)
    .map((share) => ({ ...share, color: languageColor(share.name) }));
}

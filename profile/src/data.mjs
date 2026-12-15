import { readFile } from 'node:fs/promises';
import { createRandom } from './random.mjs';

const DAYS_IN_YEAR = 365;
const DAY_IN_MILLISECONDS = 86_400_000;

function createSampleData() {
  const random = createRandom(7);
  const lastDay = Date.UTC(2026, 11, 15);
  const days = Array.from({ length: DAYS_IN_YEAR }, (_, index) => ({
    date: new Date(lastDay - (DAYS_IN_YEAR - 1 - index) * DAY_IN_MILLISECONDS).toISOString().slice(0, 10),
    count: random() < 0.45 ? Math.ceil(random() * 9) : 0,
  }));
  return {
    isSample: true,
    commits: 320,
    pullRequests: 18,
    issues: 9,
    stars: 12,
    repos: 14,
    followers: 10,
    languages: { Java: 50, TypeScript: 25, Kotlin: 15, Python: 10 },
    days,
  };
}

export async function loadData(url) {
  try {
    return { isSample: false, ...JSON.parse(await readFile(url, 'utf8')) };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return createSampleData();
  }
}

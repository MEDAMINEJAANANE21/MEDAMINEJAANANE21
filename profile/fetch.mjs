import { mkdir, readFile, writeFile } from 'node:fs/promises';

const API_URL = 'https://api.github.com/graphql';

const QUERY = `
  query ($login: String!) {
    user(login: $login) {
      followers { totalCount }
      pullRequests { totalCount }
      issues { totalCount }
      contributionsCollection {
        totalCommitContributions
        contributionCalendar {
          weeks { contributionDays { date contributionCount } }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC) {
        totalCount
        nodes {
          name
          isFork
          stargazerCount
          languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
            edges { size node { name } }
          }
        }
      }
    }
  }
`;

async function queryUser(login, token) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  if (!response.ok) {
    throw new Error(`GitHub API responded ${response.status}`);
  }
  const { data, errors } = await response.json();
  if (errors?.length || !data?.user) {
    throw new Error(errors?.map((error) => error.message).join('; ') ?? `User ${login} not found`);
  }
  return data.user;
}

function sumLanguages(repositories) {
  const totals = {};
  for (const { node, size } of repositories.flatMap((repository) => repository.languages.edges)) {
    totals[node.name] = (totals[node.name] ?? 0) + size;
  }
  return totals;
}

function toProfileData(user, login) {
  const ownRepositories = user.repositories.nodes.filter((repository) => !repository.isFork);
  // The card generator itself would otherwise inflate the JavaScript share.
  const projects = ownRepositories.filter((repository) => repository.name.toLowerCase() !== login.toLowerCase());
  const { totalCommitContributions, contributionCalendar } = user.contributionsCollection;
  return {
    commits: totalCommitContributions,
    pullRequests: user.pullRequests.totalCount,
    issues: user.issues.totalCount,
    stars: ownRepositories.reduce((total, repository) => total + repository.stargazerCount, 0),
    repos: user.repositories.totalCount,
    followers: user.followers.totalCount,
    languages: sumLanguages(projects),
    days: contributionCalendar.weeks
      .flatMap((week) => week.contributionDays)
      .map((day) => ({ date: day.date, count: day.contributionCount })),
  };
}

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('GITHUB_TOKEN absent : aucune donnée récupérée.');
  process.exit(0);
}

const config = JSON.parse(await readFile(new URL('config.json', import.meta.url), 'utf8'));
const data = toProfileData(await queryUser(config.username, token), config.username);
await mkdir(new URL('data/', import.meta.url), { recursive: true });
await writeFile(new URL('data/github.json', import.meta.url), JSON.stringify(data, null, 2));
console.log(`Données de ${config.username} enregistrées.`);

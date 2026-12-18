import { execFileSync } from 'node:child_process';
import { globSync, readFileSync, writeFileSync } from 'node:fs';

const repo = 'sveltejs/vite-devtools-svelte';

/** @param {string} path */
async function github(path) {
  const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
  });
  if (!response.ok) throw new Error(`GitHub responded ${response.status} for ${path}`);
  return response.json();
}

// `pnpm version -r` copies each summary into the changelog as written, so the
// pull request, commit and author links have to be in the summary beforehand.
await Promise.all(
  globSync('.changeset/*.md').map(async file => {
    const changeset = readFileSync(file, 'utf8');
    const sha = execFileSync('git', ['log', '-1', '--diff-filter=A', '--format=%H', '--', file], {
      encoding: 'utf8',
    }).trim();
    if (!sha || !changeset.startsWith('---\n')) return;

    const [pr] = await github(`commits/${sha}/pulls`);
    const user = pr?.user.login ?? (await github(`commits/${sha}`)).author?.login;
    const links = [
      pr && `[#${pr.number}](${pr.html_url})`,
      `[\`${sha.slice(0, 7)}\`](https://github.com/${repo}/commit/${sha})`,
      user && `Thanks [@${user}](https://github.com/${user})!`,
    ].filter(Boolean);

    writeFileSync(file, changeset.replace(/^(---\n[^]*?\n---\n\s*)/, `$1${links.join(' ')} - `));
  }),
);

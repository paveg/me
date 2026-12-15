import yaml from '@rollup/plugin-yaml';
import { defineConfig } from 'vite';

// BUILD_MONTH=YYYY-MM で経歴の「現在」を固定できる（目盛りの重なりを月ごとに確かめるため）
const buildMonth =
  process.env.BUILD_MONTH ??
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
  }).format(new Date());

type Repo = { html_url: string; description: string | null; fork: boolean };

// 英語版の制作物の説明は、ビルドのたびにGitHubのリポジトリ説明から取る。取れなければYAMLの文のまま
const fetchRepoDescriptions = async (): Promise<Record<string, string>> => {
  try {
    const token = process.env.GITHUB_TOKEN;
    const response = await fetch('https://api.github.com/users/paveg/repos?per_page=100', {
      headers: {
        accept: 'application/vnd.github+json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);
    const repos = (await response.json()) as Repo[];
    return Object.fromEntries(
      repos
        .filter((repo) => !repo.fork && repo.description?.trim())
        .map((repo) => [repo.html_url, repo.description!.trim()]),
    );
  } catch (error) {
    console.warn(`Repository descriptions not fetched, using profile.en.yml: ${String(error)}`);
    return {};
  }
};

export default defineConfig(async ({ command }) => ({
  plugins: [yaml()],
  define: {
    __BUILD_MONTH__: JSON.stringify(buildMonth),
    __REPO_DESCRIPTIONS__: JSON.stringify(command === 'build' ? await fetchRepoDescriptions() : {}),
  },
}));

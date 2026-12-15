import { expect, test } from 'vitest';
import type { Project } from '../../src/data/types';
import { withRepoDescriptions } from '../../src/lib/repo';

const project = (name: string, repository?: string): Project => ({
  name,
  type: 'oss',
  period: { start: '2026-01', end: null },
  description: `${name} from yaml`,
  techStack: [],
  repository,
});

test('リポジトリの説明があればそれを使い、なければYAMLの文を残す', () => {
  const projects = [
    project('a', 'https://github.com/paveg/a'),
    project('b', 'https://github.com/paveg/b'),
    project('Tuck'),
  ];
  const result = withRepoDescriptions(projects, { 'https://github.com/paveg/a': 'From GitHub.' });
  expect(result.map((p) => p.description)).toEqual([
    'From GitHub.',
    'b from yaml',
    'Tuck from yaml',
  ]);
});

test('テストとdevではGitHubに取りに行かない', () => {
  expect(__REPO_DESCRIPTIONS__).toEqual({});
});

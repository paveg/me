import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { expect, test } from 'vitest';
import { App } from '../../src/App';

const ja = renderToString(<App locale="ja" />);
const en = renderToString(<App locale="en" />);

test('節が設計どおりの順に並ぶ', () => {
  const order = [
    'class="hero"',
    'class="trace"',
    'id="offers"',
    'id="work"',
    'id="writing"',
    'id="contact"',
    '<footer',
  ];
  const positions = order.map((marker) => ja.indexOf(marker));
  expect(positions.every((p) => p >= 0)).toBe(true);
  expect([...positions].sort((a, b) => a - b)).toEqual(positions);
});

test('トレースは10行の<details>で、期間を文字でも出す', () => {
  expect(ja.match(/<details class="trace-row/g)).toHaveLength(10);
  expect(ja).toContain('2019.07 – 2022.06');
});

test('価値提案と連絡先', () => {
  expect(ja).toContain('成長するSaaSを10年以上、');
  expect(ja).toContain('href="mailto:pavegy@gmail.com"');
  expect(ja).toContain('href="https://www.linkedin.com/in/xpav"');
});

test('Writingの記事と、funailogへの案内', () => {
  expect(ja).toContain('グローバルチーム開発での経験とその取り組み');
  expect(ja).toContain('funailogで記事をもっと読む');
});

test('アイコンは名前より前にあり、alt=""', () => {
  expect(ja.indexOf('class="avatar"')).toBeLessThan(ja.indexOf('class="name"'));
  expect(ja).toMatch(/<img[^>]*class="avatar"[^>]*alt=""/);
});

test('隠す指定をHTMLに書かない', () => {
  expect(ja).not.toMatch(/opacity:\s*0|visibility:\s*hidden/);
});

test('英語版は英語の価値提案を出す', () => {
  expect(en).toContain('From product design to the platform it runs on.');
});

test('トレースの節に見出しを出し、節の名前にする', () => {
  expect(ja).toMatch(
    /<section id="career" class="trace" aria-labelledby="trace-heading"[^>]*><h2 id="trace-heading">経歴<\/h2><p class="trace-hint"/,
  );
  expect(en).toMatch(
    /<section id="career" class="trace" aria-labelledby="trace-heading"[^>]*><h2 id="trace-heading">Career<\/h2><p class="trace-hint"/,
  );
});

test('印刷用のスタイルが閉じた<details>の中身を出す', () => {
  const css = readFileSync('src/styles.css', 'utf8');
  expect(css).toContain('@media print');
  expect(css).toContain('::details-content');
});

test('会社の行は開始順に並ぶ', () => {
  expect(ja.indexOf('class="trace-row other"')).toBeLessThan(
    ja.indexOf('class="trace-row parent"'),
  );
  expect(ja.lastIndexOf('class="trace-row other"')).toBeGreaterThan(
    ja.lastIndexOf('class="trace-row child"'),
  );
});

test('各行にspanの長さを書き、支援技術には読ませない', () => {
  expect(ja).toContain('<span class="duration" aria-hidden="true"');
  expect(ja).toMatch(/class="duration"[^>]*>3y 8m</);
  expect(en).toMatch(/class="duration"[^>]*>3y 8m</);
});

test('「現在」の線の位置と文言', () => {
  expect(ja).toMatch(/<section id="career" class="trace"[^>]*style="--now:\d+(\.\d+)?%;/);
  expect(ja).toMatch(/class="now-label"[^>]*>現在</);
  expect(en).toMatch(/class="now-label"[^>]*>Now</);
});

test('目盛り線の間隔を軸と刻みから計算して書く', () => {
  expect(ja).toMatch(/<section id="career" class="trace"[^>]*style="[^"]*--grid-step:16\.67%/);
});

test('モバイルで隠す目盛りは2017・2021・2025だけ', () => {
  const minorYears = [...ja.matchAll(/class="tick minor"[^>]*>(\d{4})</g)].map((m) => m[1]);
  expect(minorYears).toEqual(['2017', '2021', '2025']);
  expect(ja.match(/class="tick"/g)).toHaveLength(3);
});

test('軸は支援技術に読ませない', () => {
  expect(ja).toContain('<div class="axis" aria-hidden="true">');
});

test('ヒーローのGitHub・X・LinkedInのリンクはアイコンだけで、名前はaria-labelで伝える', () => {
  const expected = [
    ['GitHub', 'https://github.com/paveg'],
    ['X', 'https://x.com/paveg_'],
    ['LinkedIn', 'https://www.linkedin.com/in/xpav'],
  ];
  for (const html of [ja, en]) {
    const heroStart = html.indexOf('class="hero"');
    const hero = html.slice(heroStart, html.indexOf('</header>', heroStart));
    const links = [
      ...hero.matchAll(/<a class="icon-link" href="([^"]+)" aria-label="([^"]+)">([\s\S]*?)<\/a>/g),
    ];
    expect(links.map(([, href, label]) => [label, href])).toEqual(expected);
    expect(links.map(([, , , body]) => body?.replace(/<svg[\s\S]*?<\/svg>/g, ''))).toEqual([
      '',
      '',
      '',
    ]);
  }
});

test('フッターのソースへのリンクはGitHubのアイコンとリポジトリのパスを出す', () => {
  for (const html of [ja, en]) {
    const footer = html.slice(html.indexOf('<footer'));
    expect(footer).toContain(
      '<a class="social" href="https://github.com/paveg/me"><svg class="icon" aria-hidden="true"><use href="#i-github"></use></svg>paveg/me</a>',
    );
  }
  expect(ja).not.toContain('ソースコード');
  expect(en).not.toContain('Source code');
});

test('WorkはOSSとプロダクトに分け、各項目に技術を添える', () => {
  const work = ja.slice(ja.indexOf('id="work"'), ja.indexOf('id="writing"'));
  const oss = work.indexOf('<h3>OSS</h3>');
  const products = work.indexOf('<h3>個人開発</h3>');
  expect(oss).toBeGreaterThan(0);
  expect(products).toBeGreaterThan(oss);
  expect(work.indexOf('hono-idempotency')).toBeGreaterThan(oss);
  expect(work.indexOf('hono-idempotency')).toBeLessThan(products);
  expect(work.indexOf('DailyDose')).toBeGreaterThan(products);
  expect(work).toContain('Rust · axum · TypeScript');
  expect(en).toContain('<h3>Open source</h3>');
  expect(en).toContain('<h3>Side projects</h3>');
});

test('肩書きは役割の途中で折り返さない', () => {
  expect(ja).toContain('<span>Platform Engineer</span>');
});

test('ヒーローの下に、各節へ飛ぶナビがある', () => {
  const nav = ja.slice(
    ja.indexOf('<nav class="sections"'),
    ja.indexOf('</nav>', ja.indexOf('<nav class="sections"')),
  );
  for (const id of ['career', 'offers', 'work', 'writing', 'contact']) {
    expect(nav).toContain(`href="#${id}"`);
    expect(ja).toContain(`id="${id}"`);
  }
  expect(nav.indexOf('href="#career"')).toBeLessThan(nav.indexOf('href="#contact"'));
});

test('経歴の詳細は、短い箇条書きで成果を示す', () => {
  expect(ja).toContain('<ul class="highlights">');
  expect(ja).toContain('<li>1,000名の税理士が使うサービスへ拡大。</li>');
  expect(ja).not.toContain('<dt>状況</dt>');
  expect(en).toContain('Grew it into a service used by 1,000 tax accountants.');
});

test('ヒーローは名前・肩書き・一文・連絡先だけのミニマルな構成にする', () => {
  expect(ja).not.toContain('class="facts"');
  expect(ja).not.toContain('devcard');
  expect(en).not.toContain('devcard');
});

test('Workは主な3件を先に大きく出し、サイトとGitHubのリンクを分ける', () => {
  const work = ja.slice(ja.indexOf('id="work"'), ja.indexOf('id="writing"'));
  const featured = work.slice(
    work.indexOf('class="featured"'),
    work.indexOf('</ul>', work.indexOf('class="featured"')),
  );
  for (const name of ['hono-problem-details', 'Tuck', 'enginebay'])
    expect(featured).toContain(`>${name}<`);
  expect(work.match(/>Tuck</g)).toHaveLength(1);
  expect(work).toContain('href="https://enginebay.pavegy.workers.dev/ja/"');
  expect(work).toContain('href="https://github.com/paveg/enginebay"');
});

test('Contactの冒頭に、相談を促す一文とメールのボタンがある', () => {
  const contact = ja.slice(ja.indexOf('id="contact"'));
  expect(contact.indexOf('class="button"')).toBeGreaterThan(0);
  expect(contact.indexOf('class="button"')).toBeLessThan(contact.indexOf('<dl'));
});

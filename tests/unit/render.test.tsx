import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { expect, test } from 'vitest';
import { App } from '../../src/App';
import { contributions } from '../../src/data/contributions';

const rawJa = renderToString(<App locale="ja" />);
const ja = rawJa.replaceAll('<wbr/>', '');
const en = renderToString(<App locale="en" />).replaceAll('<wbr/>', '');

test('日本語の文は文節の切れ目にだけ改行の候補を置く', () => {
  expect(rawJa).toContain(
    '<p class="statement">プロダクトの<wbr/>設計から、<wbr/>それを<wbr/>動かす<wbr/>基盤まで。</p>',
  );
  const css = readFileSync('src/styles.css', 'utf8');
  expect(css).toMatch(/p,\nli,\nh2,\nh3,\nh4 \{\n  word-break: keep-all;/);
});

test('ヒーローの肩書きの横にアイコンを置き、alt=""にする', () => {
  expect(ja).toContain('<div class="who"><img class="avatar" src="/profile.jpg" alt=""');
});

test('主な制作物の説明は1文、短すぎる1文には次の1文を添える', () => {
  expect(ja).toContain('<p>Read it laterアプリ。AIを使ったセマンティック検索');
});

test('節が設計どおりの順に並ぶ', () => {
  const order = [
    'class="topbar"',
    'class="hero"',
    'id="career"',
    'id="work"',
    'id="offers"',
    'id="writing"',
    'id="contact"',
    '<footer',
  ];
  const positions = order.map((marker) => ja.indexOf(marker));
  expect(positions.every((p) => p >= 0)).toBe(true);
  expect([...positions].sort((a, b) => a - b)).toEqual(positions);
});

test('経歴は会社ごとにまとめ、freeeの下に役割を新しい順に並べる', () => {
  const career = ja.slice(
    ja.indexOf('<ol class="companies">'),
    ja.indexOf('</section>', ja.indexOf('id="career"')),
  );
  const companies = [...career.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
  expect(companies).toEqual(['freee', 'ACALL', 'エクストップテクノロジー']);
  expect(career).toMatch(
    /<div class="company-head"><span class="head"><h3>freee<\/h3><span class="when">2015\.11 – 現在<\/span>/,
  );
  const roles = career.slice(career.indexOf('<ol class="timeline">'), career.indexOf('</ol>'));
  const periods = [...roles.matchAll(/<span class="when">([^<]+)</g)].map((m) => m[1]);
  expect(periods).toHaveLength(7);
  expect(periods[0]).toBe('2026.06 – 現在');
  expect(periods.at(-1)).toBe('2015.11 – 2019.06');
  expect(career.match(/<li class="now"><details open="">/g)).toHaveLength(1);
  expect(career.match(/<details>/g)).toHaveLength(8);
  expect(career).toContain('<span class="when">2015.04 – 2015.10</span>');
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

test('名前は上のバーの見出しで、ページの先頭へのリンク', () => {
  expect(ja).toContain('<h1 class="topbar-name"><a href="#top">Ryota Ikezawa</a></h1>');
  expect(ja).toContain('id="top" class="hero"');
});

test('隠す指定をHTMLに書かない', () => {
  expect(ja).not.toMatch(/opacity:\s*0|visibility:\s*hidden/);
});

test('英語版は英語の価値提案を出す', () => {
  expect(en).toContain('From product design to the platform it runs on.');
});

test('経歴の節に見出しを出し、節の名前にする', () => {
  expect(ja).toContain(
    '<section id="career" class="career" aria-labelledby="career-heading"><h2 id="career-heading">経歴</h2>',
  );
  expect(en).toContain('<h2 id="career-heading">Career</h2>');
});

test('印刷用のスタイルで固定バーとナビを外す', () => {
  const css = readFileSync('src/styles.css', 'utf8');
  const print = css.slice(css.indexOf('@media print'));
  expect(print).toContain('.sections');
  expect(print).toContain('position: static');
});

test('ヒーローとContactはメールのボタンと、GitHub・X・LinkedInのアイコンのリンクを並べる', () => {
  for (const html of [ja, en]) {
    for (const marker of ['class="hero"', 'id="contact"']) {
      const start = html.indexOf(marker);
      const part = html.slice(start, html.indexOf('</section>', start));
      expect(part).toContain('class="button" href="mailto:pavegy@gmail.com"');
      const links = [
        ...part.matchAll(/<a class="icon-link" href="([^"]+)" aria-label="([^"]+)">/g),
      ].map(([, href, label]) => [label, href]);
      expect(links).toEqual([
        ['GitHub', 'https://github.com/paveg'],
        ['X', 'https://x.com/paveg_'],
        ['LinkedIn', 'https://www.linkedin.com/in/xpav'],
      ]);
    }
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

test('Workは主な3件を名前のリンクと種類と1文で出し、残りは横にスワイプするカードに並べる', () => {
  const work = ja.slice(ja.indexOf('id="work"'), ja.indexOf('id="offers"'));
  expect(work).toContain(
    '<h3><a href="https://github.com/paveg/hono-problem-details">hono-problem-details</a><span class="kind">OSS</span></h3><p>RFC 9457 Problem Details準拠のHono向けエラーレスポンスミドルウェア。</p>',
  );
  expect(work).toContain(
    '<a class="icon-link" href="https://github.com/paveg/enginebay" aria-label="enginebay GitHub">',
  );
  expect(work).not.toContain('app.onError');
  expect(work).toContain('<h3 class="shelf-heading">ほかの制作物</h3><ul class="shelf">');
  const start = work.indexOf('<ul class="shelf">');
  const shelf = work.slice(start, work.indexOf('</ul>', start));
  expect(shelf).toContain(
    '<li><a class="shelf-name" href="https://github.com/paveg/dotfiles">dotfiles</a><span class="kind">',
  );
  expect(shelf.match(/<li>/g)).toHaveLength(11);
  expect(shelf).not.toContain('>Tuck<');
  expect(en).toContain('<h3 class="shelf-heading">More work</h3>');
  const css = readFileSync('src/styles.css', 'utf8');
  expect(css).toMatch(/\.shelf \{[^}]*scroll-snap-type: x mandatory;/);
});

for (const [locale, html, heading] of [
  ['ja', ja, '主なOSSへの貢献'],
  ['en', en, 'Selected OSS contributions'],
] as const) {
  test(`${locale}: WorkにOSSへの貢献を5件、PRへのリンクと説明付きで出す`, () => {
    const work = html.slice(html.indexOf('id="work"'), html.indexOf('id="offers"'));
    expect(work).toContain(
      `</ul><h3 class="shelf-heading">${heading}</h3><ul class="contributions">`,
    );
    const start = work.indexOf('<ul class="contributions">');
    const list = work.slice(start, work.indexOf('</ul>', start));
    expect(list.match(/<li>/g)).toHaveLength(5);
    const links = [
      ...list.matchAll(/href="(https:\/\/github\.com\/[\w-]+\/[\w.-]+\/pull\/[1-9]\d*)"/g),
    ];
    expect(new Set(links.map((match) => match[1])).size).toBe(5);
    for (const { repo, number, summary } of contributions) {
      expect(summary[locale].trim()).not.toBe('');
      expect(list).toContain(
        `<li><a href="https://github.com/${repo}/pull/${number}">${repo}#${number}</a><p>${summary[locale]}</p></li>`,
      );
    }
  });
}

test('肩書きは役割ごとに1行ずつ並べる', () => {
  expect(ja).toContain(
    '<ul class="roles"><li>Site Reliability Engineer</li><li>Platform Engineer</li><li>Tech Lead</li></ul>',
  );
});

test('経歴の各項目は役割と期間を1行目、内容を2行目に置く', () => {
  expect(ja).toMatch(
    /<summary><span class="head"><h4>SRE \/ Tech Lead<\/h4><span class="when">2026\.06 – 現在<\/span><\/span><span class="sub">開発基盤と/,
  );
});

test('上のバーに、各節へ飛ぶナビと言語の切り替えがある', () => {
  const nav = ja.slice(
    ja.indexOf('<nav class="sections"'),
    ja.indexOf('</nav>', ja.indexOf('<nav class="sections"')),
  );
  for (const id of ['career', 'work', 'offers', 'contact']) {
    expect(nav).toContain(`href="#${id}"`);
    expect(ja).toContain(`id="${id}"`);
  }
  expect(ja).toContain('<a class="lang" lang="en" hrefLang="en" href="/en/">English</a>');
  expect(en).toContain('<a class="lang" lang="ja" hrefLang="ja" href="/">日本語</a>');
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

test('Contactは相談を促す一文、メールのボタン、アドレスの順に出す', () => {
  const contact = ja.slice(ja.indexOf('id="contact"'));
  expect(contact.indexOf('class="contact-lead"')).toBeLessThan(contact.indexOf('class="button"'));
  expect(contact.indexOf('class="button"')).toBeLessThan(contact.indexOf('class="mail-address"'));
});

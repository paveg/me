import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test('JS無効でも全節の本文と経歴が見える', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/');
  for (const text of [
    'Ryota Ikezawa',
    '経歴',
    '頼めること',
    'Work',
    'Writing & Talks',
    'Contact',
  ]) {
    await expect(page.getByText(text, { exact: true }).first()).toBeVisible();
  }
  await expect(page.locator('.career .when')).toHaveCount(10);
  await expect(page.locator('.timeline .highlights').first()).toBeVisible();
});

test('ブラウザに送るJSがない', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(r.url());
  });
  await page.goto('/');
  expect(scripts).toEqual([]);
});

test('コンソールにエラーが出ない', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/');
  await page.goto('/en/');
  expect(errors).toEqual([]);
});

for (const path of ['/', '/en/']) {
  test(`${path}: スマホとPCで制作物から各PRへTabキーで移動できる`, async ({ page }) => {
    await page.goto(path);
    const links = page.locator('.contributions a');
    await expect(links).toHaveCount(5);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await page.locator('.shelf a').last().focus();
      for (const link of await links.all()) {
        await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport({ ratio: 1 });
      }
    }
  });

  test(`${path}: axeの違反がゼロ`, async ({ page }) => {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

const listSmallTapTargets = (page: Page) =>
  page
    .locator('a, button, summary')
    .evaluateAll((els) =>
      els
        .filter((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().height < 44)
        .map((el) => el.textContent),
    );

// 幅が40remを超えても、指で操作する端末ではタップ領域を44px以上にする
for (const [name, viewport] of [
  ['iPhoneの横向き', { width: 844, height: 390 }],
  ['iPad miniの縦向き', { width: 768, height: 1024 }],
] as const) {
  test(`${name}でもリンクとボタンのタップ領域が44px以上`, async ({ browser }) => {
    const page = await (await browser.newContext({ viewport, hasTouch: true })).newPage();
    await page.goto('/');
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
    expect(await listSmallTapTargets(page)).toEqual([]);
  });
}

test('モバイルでリンクとボタンのタップ領域が44px以上、文字は13px以上', async ({ browser }) => {
  const page = await (
    await browser.newContext({ viewport: { width: 390, height: 844 } })
  ).newPage();
  await page.goto('/');
  expect(await listSmallTapTargets(page)).toEqual([]);
  const tinyText = await page
    .locator('body *')
    .evaluateAll((els) =>
      els
        .filter(
          (el) =>
            el.childNodes[0]?.nodeType === 3 && parseFloat(getComputedStyle(el).fontSize) < 13,
        )
        .map((el) => el.textContent),
    );
  expect(tinyText).toEqual([]);
});

test('ヒーローのリンクにフォーカスが当たると、本文色の線が出て、角の丸みは変わらない', async ({
  page,
}) => {
  await page.goto('/');
  const inkColor = await page.evaluate(() => getComputedStyle(document.body).color);
  const links = page.locator('.hero a');
  for (let index = 0; index < (await links.count()); index++) {
    const link = links.nth(index);
    const radiusBefore = await link.evaluate((el) => getComputedStyle(el).borderRadius);
    await link.focus();
    const focused = await link.evaluate((el) => {
      const { outlineStyle, outlineColor, borderRadius } = getComputedStyle(el);
      return {
        outlineStyle,
        outlineColor,
        borderRadius,
        isFocusVisible: el.matches(':focus-visible'),
      };
    });
    expect(focused).toEqual({
      outlineStyle: 'solid',
      outlineColor: inkColor,
      borderRadius: radiusBefore,
      isFocusVisible: true,
    });
  }
});

test('横スクロールが出ない', async ({ browser }) => {
  const page = await (
    await browser.newContext({ viewport: { width: 360, height: 800 } })
  ).newPage();
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

// ブラウザの文字サイズ「大」(20px) と「特大」(24px) を、ルートの文字サイズで再現する
const ROOT_FONT_SIZES = ['100%', '125%', '150%'];

for (const path of ['/', '/en/']) {
  test(`${path}: 狭い画面や大きい文字でも横にはみ出さず、経歴の点が縦の線に乗る`, async ({
    browser,
  }) => {
    const page = await (await browser.newContext()).newPage();
    await page.goto(path);
    for (const fontSize of ROOT_FONT_SIZES) {
      const style = await page.addStyleTag({ content: `html { font-size: ${fontSize} }` });
      for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const layout = await page.evaluate(() => {
          const offsets = [...document.querySelectorAll('.timeline > li')].map((li) => {
            const dot = getComputedStyle(li, '::before');
            const line = getComputedStyle(li, '::after');
            const dotCenter = parseFloat(dot.left) + parseFloat(dot.width) / 2;
            const lineCenter = parseFloat(line.left) + parseFloat(line.width) / 2;
            return Math.abs(dotCenter - lineCenter);
          });
          return {
            scrollWidth: document.documentElement.scrollWidth,
            misaligned: offsets.filter((off) => off > 0.5).length,
          };
        });
        expect(layout, `font ${fontSize}, width ${width}`).toEqual({
          scrollWidth: width,
          misaligned: 0,
        });
      }
      await style.evaluate((el) => (el as HTMLElement).remove());
    }
  });
}

test('存在しないURLでは、サイトの見た目の404ページを返す', async ({ browser }) => {
  const page = await (
    await browser.newContext({ colorScheme: 'dark', viewport: { width: 390, height: 844 } })
  ).newPage();
  const response = await page.goto('/en/no-such-page');
  expect(response?.status()).toBe(404);
  const look = await page.evaluate(() => ({
    background: getComputedStyle(document.body).backgroundColor,
    font: getComputedStyle(document.body).fontFamily,
  }));
  expect(look.background).not.toBe('rgba(0, 0, 0, 0)');
  expect(look.font).toContain('LINE Seed JP');
  await expect(page.getByRole('link', { name: 'トップへ戻る' })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: /English/ })).toHaveAttribute('href', '/en/');
  expect(await listSmallTapTargets(page)).toEqual([]);
});

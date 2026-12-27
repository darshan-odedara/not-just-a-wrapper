import { expect, test } from '@playwright/test';

test('short no-install route works by touch and keeps progress separate', async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 320, height: 760 },
    reducedMotion: 'reduce',
  });
  await page.goto('/primer/');
  await expect(page.locator('.study-entry')).toHaveCount(22);
  await page.getByText('Give me a hint', { exact: true }).tap();
  await expect(page.locator('main details[open]')).toContainText('look up');
  await page.getByText('Start with an example').tap();
  await expect(page).toHaveURL(/asking-a-question/);
  await page.locator('.study-route [data-primer]').tap();
  await page.locator('#attempts').press('Home');
  await expect(page.locator('output[for=attempts]')).toContainText('100%');
  await page.getByText('Reset attempts').tap();
  await expect(page.locator('output[for=attempts]')).toContainText('80%');
  await page.locator('.study-route [data-primer]').tap();
  await expect(page).toHaveURL(/chance/);
  await page.getByText('Start the first lesson', { exact: false }).tap();
  await expect(page.locator('#starting-point')).toContainText('parcel');
  expect(await page.evaluate(async () => (await (await fetch('/search.json')).json()).length)).toBe(
    88,
  );
  await page.close();
});

test('changed basket and disclosure feedback work from the keyboard', async ({ page }) => {
  await page.goto('/primer/dot-product/');
  const slider = page.getByRole('slider');
  await slider.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island:not([ssr]) input[type=range]')).toBeVisible();
  await slider.press('ArrowRight');
  await expect(page.getByLabel('Basket calculator')).toContainText('₹15');
  await page.getByText('Reset price').click();
  await expect(slider).toHaveValue('2');
  await page.getByText('Show the answer', { exact: true }).press('Enter');
  await expect(page.locator('.study-check details[open]')).toContainText('50');
});

test('search basics, return to lesson or code, disallow external return URLs', async ({ page }) => {
  const first = '/learn/m01/model-landscape-and-lifecycle/';
  await page.goto(first);
  await page.locator('#starting-point summary').click();
  await page.locator('#starting-point a[href*="/chance/"]').click();
  await page.locator('.study-related summary').first().click();
  await page.locator('.study-related [data-primer]').first().click();
  await page.locator('[data-back]').first().click();
  await expect(page).toHaveURL(first + '#starting-point');
  await page.locator('#code-guide a').click();
  await page.locator('[data-back]').first().click();
  await expect(page).toHaveURL(first + '#code-guide');
  await page.goto('/primer/vectors/?from=https://example.com/');
  await expect(page.locator('[data-back]:visible')).toHaveCount(0);
  await page.locator('.search-trigger').click();
  const field = page.getByRole('textbox', { name: 'Search lessons' });
  await field.fill('length of a vector');
  await expect(page.locator('[role=search] a').first()).toHaveAttribute('href', '/primer/vectors/');
  await field.fill('dot product');
  await expect(page.locator('[role=search] a').first()).toHaveAttribute(
    'href',
    '/primer/dot-product/',
  );
  await field.press('Enter');
  await expect(page).toHaveURL(/dot-product/);
});

test('primer study pages fit narrow screens, enlarged text and both themes', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/primer/');
  const paths = await page
    .locator('.study-entry')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
  for (const [i, path] of ['/primer/', ...paths].entries()) {
    await page.goto(path);
    for (const width of [320, 360, 390, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(
        ({ dark, large }) => {
          document.documentElement.dataset.theme = dark ? 'dark' : 'light';
          document.documentElement.style.fontSize = large ? '200%' : '';
        },
        { dark: (i + width) % 3 === 0, large: width === 1024 },
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + ' at ' + width,
      ).toBeLessThanOrEqual(width);
    }
  }
});

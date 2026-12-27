import { expect, test } from '@playwright/test';

test('each empty review section offers one working next step', async ({ page }) => {
  await page.goto('/review/');
  for (const name of ['Due for review', 'Bookmarks and notes']) {
    const section = page.locator('section').filter({ has: page.getByRole('heading', { name }) });
    await expect(section.getByRole('img', { name: 'Boxel sleeping' })).toHaveCount(1);
    const link = section.getByRole('link');
    await expect(link).toHaveCount(1);
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^\/learn\//);
    expect((await page.request.get(href!)).ok()).toBeTruthy();
  }
});

test('glossary stays in the phone viewport and diagram text stays legible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/learn/m12/experiment-design-and-release-gates/');
  const word = page.locator('.term-word').first();
  for (const edge of ['left', 'right']) {
    await word.evaluate((el, side) => {
      const parent = el.parentElement!;
      Object.assign(parent.style, {
        position: 'fixed',
        top: '40%',
        left: '',
        right: '',
        [side]: '2px',
      });
    }, edge);
    await word.focus();
    const tip = page.locator('.term-tip').first();
    await expect(tip).toHaveCSS('opacity', '1');
    const bounds = (await tip.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
    await word.blur();
  }
  await page.setViewportSize({ width: 360, height: 760 });
  const diagram = page.locator('.wt-tall').first();
  await expect(diagram).toBeVisible();
  const sizes = await diagram
    .locator('text')
    .evaluateAll((nodes) =>
      nodes.map(
        (node) =>
          parseFloat(getComputedStyle(node).fontSize) * (node as SVGTextElement).getScreenCTM()!.a,
      ),
    );
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(13);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

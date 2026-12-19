import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';

const root = 'src/content/curriculum';
const lessons = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.mdx'))
  .map((file) => {
    const source = readFileSync(root + '/' + file, 'utf8');
    const field = (name: string) =>
      JSON.parse(source.match(new RegExp('^' + name + ': (.*)$', 'm'))![1]);
    return {
      url: '/learn/' + field('domainId').toLowerCase() + '/' + field('slug') + '/',
      id: field('lessonId'),
      quiz: field('quiz'),
      kinds: field('visualizationIds'),
    };
  });
test('each lesson renders a working exercise, solution, answer key and citations at phone width', async ({
  page,
}) => {
  test.setTimeout(600000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 800 });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  expect(lessons).toHaveLength(88);
  for (const lesson of lessons) {
    await page.goto(lesson.url);
    await expect(page.getByLabel('Your notes')).toBeEnabled();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      lesson.id,
    ).toBeLessThanOrEqual(360);
    await expect(page.locator('#simulation h2')).toHaveCount(lesson.kinds.length);
    expect(await page.locator('#references a[href^="https://"]').count()).toBeGreaterThan(0);
    if (lesson.kinds.includes('case')) {
      const lab = page.locator('[data-case]');
      const toggle = lab.getByRole('checkbox');
      if (await toggle.count()) {
        await toggle.first().check();
        const next = lab.getByRole('button', { name: 'Next event' });
        for (let i = 0; i < 5 && (await next.isEnabled()); i++) await next.click();
        await expect(next).toBeDisabled();
      } else {
        const slider = lab.getByRole('slider').first();
        const start = await slider.inputValue();
        await slider.press(start === (await slider.getAttribute('max')) ? 'Home' : 'End');
        expect(await slider.inputValue()).not.toBe(start);
      }
      await lab.getByRole('button', { name: 'Reset case' }).click();
    }
    const practice = page.locator('section[aria-labelledby=practice]');
    for (const [i, q] of lesson.quiz.entries()) {
      await practice
        .locator('fieldset')
        .nth(i)
        .getByRole('radio', { name: q.options[q.answer], exact: true })
        .check();
    }
    await practice.getByRole('button', { name: 'Check answers' }).click();
    await expect(practice.getByRole('status')).toContainText('100%');
    await page.getByText('Reveal solution approach').click();
    await expect(page.locator('main details[open] p')).toBeVisible();
    expect(errors, lesson.id).toEqual([]);
  }
});

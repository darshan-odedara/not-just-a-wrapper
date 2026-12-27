import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';

const assignments: Record<string, string> = JSON.parse(
  readFileSync('src/data/lesson-labs.json', 'utf8'),
);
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
    await expect(page.locator('section.lab')).toHaveCount(lesson.kinds.length);
    expect(await page.locator('#references a[href^="https://"]').count()).toBeGreaterThan(0);
    const id = assignments[lesson.id];
    if (id) {
      const lab = page.locator('[data-lab="' + id + '"]');
      const visual = lab.locator('.simulation');
      await expect(visual).toBeVisible();
      const diagramState = () =>
        visual.evaluate((node: HTMLElement) => ({
          text: node.innerText,
          current: Array.from(node.querySelectorAll('[aria-current=step]'), (el) => el.textContent),
          bars: Array.from(node.querySelectorAll<HTMLElement>('.plot-track span'), (bar) => [
            bar.style.marginLeft,
            bar.style.width,
          ]),
        }));
      const before = await diagramState();
      const toggles = lab.getByRole('checkbox');
      if (await toggles.count()) {
        await toggles.first().check();
        await toggles.last().check();
        const next = lab.getByRole('button', { name: 'Next event' });
        for (let i = 0; i < 5 && (await next.isEnabled()); i++) await next.click();
        await expect(next).toBeDisabled();
        await expect(visual.locator('[aria-current=step]').first()).toBeVisible();
      } else {
        for (const slider of await lab.getByRole('slider').all()) {
          const start = await slider.inputValue();
          await slider.press(start === (await slider.getAttribute('max')) ? 'Home' : 'End');
          expect(await slider.inputValue()).not.toBe(start);
        }
      }
      expect(await diagramState(), id).not.toEqual(before);
      expect(
        await visual.evaluate((el) => el.scrollWidth - el.clientWidth),
        id,
      ).toBeLessThanOrEqual(1);
      await lab.getByRole('button', { name: 'Reset lab' }).click();
      await expect.poll(diagramState).toEqual(before);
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

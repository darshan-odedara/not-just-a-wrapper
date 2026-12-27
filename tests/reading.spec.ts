import { expect, test, type Page } from '@playwright/test';
import { emptyRecord, type LearningRecord } from '../src/lib/storage/schema';
import manifest from '../src/data/curriculum.json' with { type: 'json' };

const lesson = '/learn/m01/tokenization/';
const protocol = '/learn/m06/protocol-foundations/';

async function openLesson(page: Page, url = lesson) {
  await page.goto(url);
  await expect(page.getByLabel('Your notes')).toBeEnabled();
}
async function stored(page: Page, id = 'D1.02') {
  return page.evaluate(
    (key) =>
      new Promise<LearningRecord>((resolve, reject) => {
        const op = indexedDB.open('not-just-a-wrapper');
        op.onerror = () => reject(op.error);
        op.onsuccess = () => {
          const db = op.result;
          const req = db.transaction('learning').objectStore('learning').get(key);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
          db.close();
        };
      }),
    id,
  );
}

test('every display number follows the manifest and either ID finds the same lesson', async ({
  page,
  request,
}) => {
  const ids = manifest.flatMap((m) =>
    m.lessons.map((l, i) => ({
      id: l.id,
      displayId: m.id + '.' + String(i + 1).padStart(2, '0'),
      url: '/learn/' + m.id.toLowerCase() + '/' + l.slug + '/',
    })),
  );
  const index = await (await request.get('/search.json')).json();
  expect(index).toHaveLength(ids.length);
  for (const item of ids) expect(index).toContainEqual(expect.objectContaining(item));
  await page.goto('/roadmap/');
  await expect(page.locator('.module-section .lesson-row .id')).toHaveText(
    ids.map((i) => i.displayId),
  );
  await page.getByRole('button', { name: /Search/ }).click();
  const search = page.getByRole('search');
  for (const query of ['D6.01', 'm06.02']) {
    await search.getByRole('textbox').fill(query);
    const found = search.getByRole('link').first();
    await expect(found).toHaveAttribute('href', protocol);
    await expect(found).toContainText('M06.02');
  }
  await openLesson(page, protocol);
  await expect(page.locator('.crumbs .id')).toHaveText('M06.02');
  await expect(page.locator('.sidebar a[aria-current=page] .id')).toHaveText('M06.02');
  await expect(page.locator('.next-card')).toContainText('M06.03');
  await page.goto('/playground/');
  const labIds = await page.locator('.lab-lessons .id, .case-row-head .id').allTextContents();
  expect(labIds.length).toBeGreaterThanOrEqual(89);
  expect(labIds.every((id) => ids.some((entry) => entry.displayId === id))).toBe(true);
});

test('a brief visit leaves Today unchanged and scrolling 30 percent starts reading', async ({
  page,
}) => {
  await openLesson(page);
  expect((await stored(page)).status).toBe('not_started');
  await page.goto('/');
  await expect(page.locator('.today .id')).toHaveText('M01.01');
  await expect(page.getByText('Your first lesson is ready.')).toBeVisible();
  await openLesson(page);
  const scrollTo = (fraction: number) =>
    page.locator('[data-reading]').evaluate((article, f) => {
      const rect = article.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + rect.top + rect.height * f, behavior: 'instant' });
    }, fraction);
  await scrollTo(0.2);
  expect((await stored(page)).status).toBe('not_started');
  await scrollTo(0.32);
  await expect.poll(async () => (await stored(page)).status).toBe('in_progress');
  await openLesson(page, protocol);
  await page.goto('/');
  await expect(page.locator('.today .id')).toHaveText('M01.02');
});

test('one minute of visible reading starts progress even without scrolling', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T08:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-01T08:01:00Z'));
  await openLesson(page);
  await page.clock.fastForward(59000);
  expect((await stored(page)).status).toBe('not_started');
  await page.clock.fastForward(1100);
  await expect.poll(async () => (await stored(page)).status).toBe('in_progress');
});

test('interacting with a lab or quiz starts progress without a scroll', async ({ page }) => {
  await openLesson(page);
  const step = page
    .locator('[data-lab="tokenizer"]')
    .getByRole('button', { name: 'Step', exact: true });
  await expect(step).toBeEnabled();
  await step.dispatchEvent('click');
  await expect.poll(async () => (await stored(page)).status).toBe('in_progress');
  await openLesson(page, protocol);
  await page.locator('.practice input').first().dispatchEvent('click');
  await expect.poll(async () => (await stored(page, 'D6.01')).status).toBe('in_progress');
});

test('older completions show updates across views until dismissed or completed again', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/settings/');
  const records = ['D1.02', 'D6.01'].map((id) => ({
    ...emptyRecord(id, 2),
    updatedAt: undefined,
    status: 'completed',
    notes: 'Retained from version 2',
  }));
  await page.getByLabel('Import backup').setInputFiles({
    name: 'old.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, records })),
  });
  await expect(page.getByRole('status')).toContainText('Backup imported');
  await page.goto('/roadmap/');
  await expect(page.locator('.update-chip:visible')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.goto('/learn/m01/');
  await expect(page.locator('.path-node[href="' + lesson + '"]')).toContainText(
    'Updated since you finished',
  );
  await openLesson(page);
  await expect(page.getByLabel('Your notes')).toHaveValue('Retained from version 2');
  await expect(page.locator('.lesson-head .update-chip')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await expect(page.locator('.update-chip')).toHaveCount(0);
  expect(await stored(page)).toMatchObject({
    status: 'completed',
    completedVersion: 2,
    dismissedVersion: 4,
  });
  await openLesson(page, protocol);
  await page.getByRole('button', { name: 'Mark version 4 complete' }).click();
  await expect(page.getByRole('button', { name: 'Completed, undo' })).toBeVisible();
  expect(await stored(page, 'D6.01')).toMatchObject({ status: 'completed', completedVersion: 4 });
  await page.goto('/learn/m06/');
  await expect(page.getByRole('status')).toContainText('1 of');
  await expect(page.locator('.update-chip')).toHaveCount(0);
  await openLesson(page);
  await expect(page.locator('.lesson-head .update-chip')).toHaveCount(0);
});

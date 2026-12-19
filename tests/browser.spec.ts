import { test, expect } from '@playwright/test';

test('published pages and core navigation', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Understand the systems behind intelligent software.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Start learning →' }).first().click();
  await expect(
    page.getByRole('heading', { name: 'Model landscape and lifecycle', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Step', exact: true }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByRole('button', { name: 'Search' }).click();
  await page
    .getByRole('searchbox')
    .or(page.getByRole('textbox', { name: 'Search lessons' }))
    .fill('causal mask');
  await expect(page.getByRole('link', { name: /Transformer and attention/ }).first()).toBeVisible();
  expect(errors).toEqual([]);
});
test('progress and notes persist after reload', async ({ page }) => {
  await page.goto('/learn/m01/tokenization/');
  await page.getByRole('textbox', { name: 'Your notes' }).fill('Token IDs depend on tokenizer.');
  await page.getByRole('button', { name: 'Save notes' }).click();
  await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.getByRole('button', { name: 'Completed · undo' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toBeEnabled();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue(
    'Token IDs depend on tokenizer.',
  );
  await expect(page.getByRole('button', { name: 'Bookmarked' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Completed · undo' })).toBeVisible();
  await page.goto('/settings/');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export backup' }).click();
  const backup = await download;
  expect(backup.suggestedFilename()).toBe('njaw-learning.json');
  const backupPath = await backup.path();
  expect(backupPath).toBeTruthy();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Reset learning data' }).click();
  await expect(page.getByRole('status')).toContainText('Learning data reset');
  await page.getByLabel('Import backup').setInputFiles(backupPath!);
  await expect(page.getByRole('status')).toContainText('Backup imported');
  await page.goto('/learn/m01/tokenization/');
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue(
    'Token IDs depend on tokenizer.',
  );
});
test('mobile curriculum and theme', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/m01/transformer-and-attention/');
  await page.getByRole('button', { name: 'Browse curriculum' }).click();
  await expect(page.getByRole('complementary', { name: 'Curriculum' })).toBeVisible();
  await page.getByRole('button', { name: 'Browse curriculum' }).click();
  const current = await page.locator('html').getAttribute('data-theme');
  await page.getByRole('button', { name: /Use (light|dark) theme/ }).click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-theme',
    current === 'dark' ? 'light' : 'dark',
  );
});

test('every curriculum route and search entry exists', async ({ request }) => {
  const response = await request.get('/search.json');
  expect(response.ok()).toBeTruthy();
  const items: Array<{ title: string; url: string }> = await response.json();
  expect(items).toHaveLength(88);
  expect(new Set(items.map((item) => item.url)).size).toBe(88);
  for (const item of items) {
    const lesson = await request.get(item.url);
    expect(lesson.ok(), item.url).toBeTruthy();
    const body = await lesson.text();
    expect(body).toContain('Retrieval practice');
    expect(body).toContain('Engineering lab');
  }
});
test('quiz, lab and crash recovery simulation', async ({ page }) => {
  await page.goto('/learn/m08/durable-orchestration/');
  const section = page.getByText('Crash recovery and remote effects').locator('..');
  await section.getByLabel('Remote service supports idempotency key').uncheck();
  await section.getByLabel('Recover by operation-key lookup').uncheck();
  const next = section.getByRole('button', { name: 'Next event' });
  while (await next.isEnabled()) await next.click();
  await expect(section.getByRole('status')).toHaveText(/2 remote ticket/);
  await section.getByRole('button', { name: 'Reset' }).click();
  await section.getByLabel('Remote service supports idempotency key').check();
  while (await next.isEnabled()) await next.click();
  await expect(section.getByRole('status')).toHaveText(/1 remote ticket/);
  await page
    .getByRole('radio', { name: 'The remote operation is outside the transaction' })
    .check();
  await page.getByRole('radio', { name: 'Reconcile using operation key' }).check();
  await page.getByRole('radio', { name: 'Re-executing completed side effects' }).check();
  await page.getByRole('button', { name: 'Check answers' }).click();
  await expect(page.getByText('Score: 100%')).toBeVisible();
  await page.getByRole('checkbox', { name: 'I have met the acceptance criteria' }).click();
  await expect(
    page.getByRole('checkbox', { name: 'I have met the acceptance criteria' }),
  ).toBeChecked();
  await expect(page.getByText('Mastery: Achieved')).toBeVisible();
  await page.getByRole('button', { name: 'Retry quiz' }).click();
  await expect(page.locator('input[type=radio]:checked')).toHaveCount(0);
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.getByRole('button', { name: /Completed/ })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Next review/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Continue learning/ })).not.toHaveAttribute(
    'href',
    '/learn/m08/durable-orchestration/',
  );
});

test('search exposes every match and restores keyboard focus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: /Search/ });
  await trigger.click();
  const search = page.getByRole('textbox', { name: 'Search lessons' });
  await search.fill('model');
  await expect.poll(() => page.getByRole('search').getByRole('link').count()).toBeGreaterThan(12);
  await search.fill('D1.01');
  await expect(
    page.getByRole('search').getByRole('link', { name: /Model landscape/ }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

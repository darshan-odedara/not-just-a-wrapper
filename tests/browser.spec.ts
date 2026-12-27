import { test, expect } from '@playwright/test';

test('published pages and core navigation', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Understand the systems behind intelligent software.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Start learning' }).first().click();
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
  await expect(page.getByRole('button', { name: 'Completed, undo' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toBeEnabled();
  await expect(page.getByRole('textbox', { name: 'Your notes' })).toHaveValue(
    'Token IDs depend on tokenizer.',
  );
  await expect(page.getByRole('button', { name: 'Bookmarked' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Completed, undo' })).toBeVisible();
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
  await page.getByRole('button', { name: 'All lessons' }).click();
  const sheet = page.getByRole('complementary', { name: 'Curriculum' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('link', { name: 'Transformer and attention' })).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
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
  const section = page.locator('[data-lab="durable"]');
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

test('workflow can finish exactly on budget and replay skips duplicates', async ({ page }) => {
  await page.goto('/learn/m07/agent-loop-and-react/');
  const next = page.getByRole('button', { name: 'Next state' });
  for (let i = 0; i < 5; i++) await next.click();
  await expect(page.getByRole('status')).toHaveText('Generate final response');
  await expect(next).toBeDisabled();
  await page.goto('/learn/m09/state-consistency-and-replay/');
  const delivery = page.getByRole('button', { name: 'Next delivery' });
  for (let i = 0; i < 4; i++) await delivery.click();
  await expect(page.getByRole('status')).toContainText('Event 3 skipped, now at v3');
  await delivery.click();
  await expect(page.getByRole('status')).toContainText('now at v4 (Completed), 0 new remote calls');
});

test('retrieval scoring excludes empty matches and unauthorized evidence', async ({ page }) => {
  await page.goto('/learn/m05/retrieval-architecture/');
  const query = page.getByRole('textbox', { name: 'Query', exact: true });
  await query.fill('nonsense');
  await expect(page.getByText(/Precision@3: 0.00/)).toBeVisible();
  await query.fill('final');
  await expect(page.getByText(/1. B: final sale/)).toBeVisible();
  await page.getByLabel(/Allow access to document B/).uncheck();
  await expect(page.getByText('No matching records')).toBeVisible();
  await page.goto('/learn/m04/sparse-retrieval/');
  const before = await page.getByText(/Doc 4:/).innerText();
  const occurrences = page.getByRole('slider', { name: /Occurrences/ });
  await expect(occurrences).toBeEnabled();
  await occurrences.press('ArrowRight');
  await expect(page.getByText(/Doc 4:/)).not.toHaveText(before);
});

test('mobile labs fit and all playground sliders start with valid values', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 720 });
  for (const route of [
    '/',
    '/learn/m01/transformer-and-attention/',
    '/playground/',
    '/settings/',
    '/resources/',
    '/roadmap/',
  ]) {
    await page.goto(route);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(320);
    if (route === '/playground/') {
      await expect(page.locator('.lab-card')).toHaveCount(89);
    }
  }
  expect(errors).toEqual([]);
});

test('every playground lab page fits a phone and starts with valid controls', async ({ page }) => {
  test.setTimeout(300000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/playground/');
  const links = await page
    .locator('.lab-card h3 a')
    .evaluateAll((nodes) => nodes.map((n) => (n as HTMLAnchorElement).getAttribute('href')!));
  expect(links).toHaveLength(89);
  for (const href of links) {
    await page.goto(href);
    await expect(page.locator('.lab-stage section.lab fieldset').first()).toBeEnabled();
    const visual = page.locator('.lab-stage .simulation');
    if (await visual.count()) {
      expect(await visual.evaluate((el) => el.scrollWidth - el.clientWidth), href).toBeLessThanOrEqual(1);
      const activeNode = visual.locator('.sim-path [aria-current=step]');
      if (await activeNode.count()) {
        const fills = await activeNode.evaluate((node) => {
          const background = (el:Element) => getComputedStyle(el).backgroundColor;
          return [background(node),background(node.nextElementSibling!)];
        });
        expect(fills[0], href).not.toEqual(fills[1]);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth), href).toBeLessThanOrEqual(320);
    const invalid = await page
      .locator('input[type=range]')
      .evaluateAll((nodes) =>
        nodes
          .filter(
            (node) =>
              node instanceof HTMLInputElement &&
              (!node.validity.valid || Number(node.value) !== Number(node.defaultValue)),
          )
          .map((n) => n.outerHTML),
      );
    expect(invalid, href).toEqual([]);
    await expect(page.locator('details.lab-about[open]')).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('playground filter shows one group at a time', async ({ page }) => {
  await page.goto('/playground/');
  await page.getByRole('button', { name: 'Knowledge', exact: true }).click();
  await expect(page.locator('.lab-group:not([hidden])')).toHaveCount(1);
  await expect(page.locator('.lab-group[data-group="knowledge"]')).toBeVisible();
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.lab-group[hidden]')).toHaveCount(0);
});

test('protocol lessons use separate wire and task exercises', async ({ page }) => {
  await page.goto('/learn/m06/protocol-foundations/');
  await page.getByLabel('Inject unrelated response ID').check();
  await expect(page.getByRole('status')).toContainText('remains pending');
  await page.getByLabel('Method registered').uncheck();
  await page.getByLabel(/Send a notification/).check();
  await expect(page.getByRole('status')).toContainText('No JSON-RPC reply');
  await page.goto('/learn/m06/a2a-and-agent-interoperability/');
  const streaming = page.getByLabel('Agent Card advertises streaming');
  await streaming.uncheck();
  await expect(page.getByRole('button', { name: 'Send message M1' })).toBeDisabled();
  await streaming.check();
  for (const name of [
    'Send message M1',
    'Request clarification',
    'Send clarification M2',
    'Finish report',
    'Repeat status',
  ]) {
    await page.getByRole('button', { name }).click();
  }
  await expect(page.getByText('Artifacts: A-2 (report)')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Cancel task' })).toBeDisabled();
});

test('walkthrough steps through a diagram and glossary terms explain themselves', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/learn/m01/tokenization/');
  const walk = page.getByRole('region', { name: 'From text to IDs' });
  await expect(walk.getByText('Step 1 of 8')).toBeVisible();
  await expect(walk.getByRole('button', { name: 'Back' })).toBeDisabled();
  await walk.getByRole('button', { name: 'Next' }).click();
  await expect(walk.getByText('Step 2 of 8')).toBeVisible();
  await walk.getByRole('button', { name: /Go to step 8/ }).click();
  await expect(walk.getByText('Step 8 of 8')).toBeVisible();
  await expect(walk.getByRole('button', { name: 'Next' })).toBeDisabled();
  await walk.getByRole('button', { name: 'Back' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(walk.getByText('Step 7 of 8')).toBeVisible();
  const term = page.getByRole('button', { name: 'BPE', exact: true });
  await term.focus();
  await expect(page.getByRole('tooltip').filter({ hasText: 'Byte-pair encoding' })).toBeVisible();
  for (const url of ['/learn/m05/retrieval-architecture/', '/learn/m07/agent-loop-and-react/']) {
    await page.goto(url);
    await expect(page.locator('.walkthrough')).toHaveCount(1);
    await expect(page.locator('.key-ideas li')).toHaveCount(3);
    await expect(page.locator('.cheatsheet dt').first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

import { test, expect, type BrowserContext } from '@playwright/test';
import { createHash } from 'node:crypto';
import { generateKeyPair, SignJWT, exportJWK } from 'jose';
import { Miniflare, convertV4MiniflareOptions, Response as WorkerResponse } from 'miniflare';
import { emptyBackup } from '../src/lib/storage/schema';

const origin = 'https://notjustawrapper.darshanodedara.workers.dev';
const issuer = 'https://team.example.test';
const owner = 'student@example.test';
const endpoint = origin + '/api/progress';
const audience = 'local-test';
let runtime: Miniflare;
let jwt: string;
let sign: (email: string, audience?: string, expires?: string) => Promise<string>;

test.beforeAll(async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const key = { ...(await exportJWK(publicKey)), alg: 'RS256', kid: 'local' };
  sign = (email, aud = audience, expires = '10m') =>
    new SignJWT({ email })
      .setProtectedHeader({ alg: 'RS256', kid: 'local' })
      .setSubject('test')
      .setIssuer(issuer)
      .setAudience(aud)
      .setExpirationTime(expires)
      .sign(privateKey);
  jwt = await sign(owner);
  runtime = new Miniflare(
    convertV4MiniflareOptions({
      cf: false,
      modules: true,
      scriptPath: '.cloudflare/output/v1/workers/default/bundle/index.js',
      compatibilityDate: '2026-12-16',
      bindings: {
        ISSUER: issuer,
        AUDIENCE: audience,
        OWNER_DIGEST: createHash('sha256').update(owner).digest('hex'),
      },
      durableObjects: { PROGRESS: { className: 'Progress', useSQLite: true } },
      outboundService: async (request) => {
        if (request.url !== issuer + '/cdn-cgi/access/certs')
          return new WorkerResponse(null, { status: 403 });
        return WorkerResponse.json({ keys: [key] });
      },
    }),
  );
});
test.afterAll(async () => {
  await runtime?.dispose();
});

function invoke(token: string, body?: string, source = origin) {
  return runtime.dispatchFetch(endpoint, {
    method: body ? 'PUT' : 'GET',
    headers: {
      'Cf-Access-Jwt-Assertion': token,
      'Content-Type': 'application/json',
      Origin: source,
    },
    body,
  });
}

test('sync validates signed identity, request origin, schema and atomic revisions', async () => {
  for (const token of [
    '',
    await sign('other@example.test'),
    await sign(owner, 'other'),
    await sign(owner, audience, '-5m'),
    'invalid',
  ]) {
    expect((await invoke(token)).status).toBe(401);
  }
  const initial = await invoke(jwt);
  expect(initial.status).toBe(200);
  expect(initial.headers.get('Cache-Control')).toContain('no-store');
  const { revision } = (await initial.json()) as { revision: number };
  const body = JSON.stringify({ revision, backup: emptyBackup() });
  expect((await invoke(jwt, body, 'https://other.example')).status).toBe(403);
  expect((await invoke(jwt, '{}')).status).toBe(400);
  expect((await invoke(jwt, 'x'.repeat(1024 * 1024 + 1))).status).toBe(413);
  const both = await Promise.all([invoke(jwt, body), invoke(jwt, body)]);
  expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
});

async function device(context: BrowserContext) {
  // Intercept all traffic. Serve pages from Astro preview and run the actual
  // Worker locally with an isolated test signing key and SQLite namespace.
  await context.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/api/progress') {
      const response = await invoke(jwt, req.postData() ?? undefined);
      return route.fulfill({
        status: response.status,
        contentType: 'application/json',
        body: await response.text(),
      });
    }
    const response = await context.request.get('http://127.0.0.1:4323' + url.pathname);
    return route.fulfill({ response });
  });
  const page = await context.newPage();
  await page.goto(origin + '/settings/');
  await expect(page.getByText('Synced at', { exact: false })).toBeVisible();
  await expect(page.getByText(owner)).toBeVisible();
  return page;
}

test('two devices sync progress and retain both notes after an offline edit', async ({
  browser,
}) => {
  test.setTimeout(90000);
  const first = await browser.newContext(),
    second = await browser.newContext();
  try {
    const laptop = await device(first);
    const lesson = origin + '/learn/m01/tokenization/';
    const note = (page: typeof laptop) => page.getByRole('textbox', { name: 'Your notes' });
    await laptop.goto(lesson);
    await note(laptop).fill('Shared original');
    await laptop.getByText('Save notes', { exact: true }).click();
    await laptop.getByText('Mark lesson complete', { exact: true }).click();
    await expect(laptop.getByText('Completed, undo')).toBeVisible();
    await laptop.goto(origin + '/settings/');
    await expect(laptop.getByText(/Synced at/)).toBeVisible();
    const phone = await device(second);
    await phone.goto(lesson);
    await expect(note(phone)).toHaveValue('Shared original');
    await expect(phone.getByText('Completed, undo')).toBeVisible();
    await second.setOffline(true);
    await note(phone).fill('Phone offline');
    await phone.getByText('Save notes', { exact: true }).click();
    await expect(phone.getByText('Save notes', { exact: true })).toBeDisabled();
    await laptop.goto(lesson);
    await note(laptop).fill('Laptop revision');
    await laptop.getByText('Save notes', { exact: true }).click();
    await laptop.getByText('Bookmark', { exact: true }).click();
    await expect(laptop.getByText('Bookmarked', { exact: true })).toBeVisible();
    await laptop.goto(origin + '/settings/');
    await expect(laptop.getByText(/Synced at/)).toBeVisible();
    await second.setOffline(false);
    await expect(note(phone)).toHaveValue(/Laptop revision/);
    await expect(note(phone)).toHaveValue(/Phone offline/);
    await expect(phone.getByText('Bookmarked', { exact: true })).toBeVisible();
    await expect.poll(async () => (await invoke(jwt)).text()).toContain('Phone offline');
    await laptop.goto(lesson);
    await expect(note(laptop)).toHaveValue(/Phone offline/);
    await expect(note(laptop)).toHaveValue(/Laptop revision/);
  } finally {
    await first.close();
    await second.close();
  }
});

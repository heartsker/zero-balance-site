import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { load } from 'cheerio';
import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../worker/index';
import { APP_RETURN_DIALOG_ID, APP_RETURN_PATH } from '../src/lib/appReturn';
import { appReturnCopy } from '../src/i18n/appReturn';

const require = createRequire(import.meta.url);
const { createHandler } = require('../serverless/yandex-agent-router/function/index.js') as {
  createHandler(options: { appReturnConfig: string }):
    (event: Record<string, unknown>) => Promise<{ statusCode: number; body: string }>;
};

const googleConfig = {
  url: 'https://script.google.com/macros/s/test-deployment/exec',
  token: 'test-token-for-the-app-return-notification',
};
const encodedConfig = JSON.stringify(googleConfig);
const sample = { email: 'person+tag@example.com', lang: 'ru' };
const jsonHeaders = { 'Content-Type': 'application/json' };

afterEach(() => vi.unstubAllGlobals());

async function viaCloudflare(body: string, appReturnConfig = encodedConfig, headers = jsonHeaders) {
  const request = new Request(`https://zerobalance.pro${APP_RETURN_PATH}`, { method: 'POST', headers, body });
  const result = await worker.fetch(request, {
    APP_RETURN_SHEETS_CONFIG: appReturnConfig,
    ASSETS: { fetch: async () => { throw new Error('Signup went to static assets'); } },
  });
  return { statusCode: result.status, body: await result.text() };
}

function viaYandex(body: string, appReturnConfig = encodedConfig, headers = jsonHeaders) {
  return createHandler({ appReturnConfig })({
    httpMethod: 'POST',
    path: APP_RETURN_PATH,
    headers,
    body: Buffer.from(body).toString('base64'),
    isBase64Encoded: true,
  });
}

describe.each([
  { name: 'Cloudflare', submit: viaCloudflare },
  { name: 'Yandex', submit: viaYandex },
])('$name app return signup', ({ submit }) => {
  it('passes validated data to Google and confirms the write', async () => {
    const fetch = vi.fn(async () => Response.json({ ok: true }));
    vi.stubGlobal('fetch', fetch);

    const result = await submit(JSON.stringify({ ...sample, email: ` ${sample.email} ` }));

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({ ok: true });
    const [url, options] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(googleConfig.url);
    expect(options.method).toBe('POST');
    expect(JSON.parse(String(options.body))).toEqual({ ...sample, token: googleConfig.token });
  });

  it.each([
    { email: 'invalid', lang: 'ru' },
    { email: '.user@example.com', lang: 'ru' },
    { email: 'user@example.com', lang: 'unexpected locale' },
  ])('rejects invalid input without calling Google', async (input) => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect((await submit(JSON.stringify(input))).statusCode).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('requires JSON and bounds the request', async () => {
    expect((await submit(JSON.stringify(sample), encodedConfig, { 'Content-Type': 'text/plain' })).statusCode).toBe(415);
    expect((await submit(JSON.stringify({ email: 'x'.repeat(2048), lang: 'en' }))).statusCode).toBe(413);
  });

  it('returns an error when the secret is missing', async () => {
    expect((await submit(JSON.stringify(sample), '')).statusCode).toBe(503);
  });

  it.each([
    () => Response.json({ ok: false }),
    () => new Response('<html>Google sign-in</html>'),
    () => new Response('', { status: 503 }),
  ])('returns an error when Google does not acknowledge the write', async (response) => {
    vi.stubGlobal('fetch', vi.fn(async () => response()));
    const result = await submit(JSON.stringify(sample));
    expect(result.statusCode).toBe(502);
    expect(JSON.parse(result.body)).toEqual({ ok: false });
  });
});

describe('Google Apps Script write', () => {
  it('requires authorization and saves a duplicate address only once', async () => {
    const source = await readFile('serverless/app-return-google-sheets/Code.gs', 'utf8');
    const addresses: string[] = [];
    const lock = { tryLock: () => true, releaseLock: vi.fn() };
    const sheet = {
      getLastRow: () => addresses.length + 1,
      appendRow: vi.fn((row: [Date, string, string]) => addresses.push(row[1].slice(1))),
      getRange: () => ({
        createTextFinder: (email: string) => ({
          matchEntireCell: () => ({
            matchCase: () => ({
              findNext: () => addresses.some((address) => address.toLowerCase() === email.toLowerCase()),
            }),
          }),
        }),
      }),
    };
    const run = runInNewContext(`${source}\n(e) => doPost(e)`, {
      PropertiesService: {
        getScriptProperties: () => ({
          getProperty: (key: string) => key === 'INGEST_TOKEN' ? googleConfig.token : 'test-sheet-id',
        }),
      },
      LockService: { getScriptLock: () => lock },
      SpreadsheetApp: { openById: () => ({ getSheetByName: () => sheet }), flush: vi.fn() },
      ContentService: {
        createTextOutput: (text: string) => ({ setMimeType: () => JSON.parse(text) }),
        MimeType: { JSON: 'application/json' },
      },
    });
    const event = (email: string, token: string) => ({
      postData: { contents: JSON.stringify({ email, lang: 'ru', token }) },
    });

    expect(run(event(sample.email, 'wrong-token'))).toEqual({ ok: false });
    expect(run(event('=tag@example.com', googleConfig.token))).toEqual({ ok: true });
    expect(run(event('=TAG@example.com', googleConfig.token))).toEqual({ ok: true });
    expect(sheet.appendRow).toHaveBeenCalledExactlyOnceWith([expect.anything(), "'=tag@example.com", 'ru']);
    expect(lock.releaseLock).toHaveBeenCalledTimes(2);
  });
});

describe('Built app return pages', () => {
  it.each(Object.keys(appReturnCopy) as (keyof typeof appReturnCopy)[])(
    'renders the localized notice and modal in %s',
    async (lang) => {
      const $ = load(await readFile(`dist/${lang}/index.html`, 'utf8'));
      expect($('[data-app-return-banner] .banner-title').text()).toBe(appReturnCopy[lang].title);
      expect($(`dialog#${APP_RETURN_DIALOG_ID} h2`).text()).toBe(appReturnCopy[lang].title);
      expect($(`dialog#${APP_RETURN_DIALOG_ID}`).attr('open')).toBeUndefined();
      expect($(`dialog#${APP_RETURN_DIALOG_ID} a[href$="/privacy/"]`).length).toBe(0);
      expect($('footer a[href$="/privacy/"]').length).toBeGreaterThan(0);
      expect($('[data-app-return-form]').attr('action')).toBe(APP_RETURN_PATH);
      expect($('[data-app-return-form]').attr('data-astro-reload')).toBeDefined();
      const email = $('[data-app-return-form] input[type="email"]');
      expect(email.length).toBe(1);
      expect(email.attr('autofocus')).toBeUndefined();
      const pattern = new RegExp(`^${email.attr('pattern')}$`);
      expect(pattern.test('user@example')).toBe(false);
      expect(pattern.test('user@example.com')).toBe(true);
      expect($('header [href*="apps.apple.com"], [data-sticky-cta], [data-qr-floater], [name="apple-itunes-app"]').length).toBe(0);
    },
  );

  it('includes the form on both the Russian mirror home and article pages', async () => {
    const home = load(await readFile('dist-test-ru/index.html', 'utf8'));
    const article = load(await readFile('dist-test-ru/blog/app-store-russia-usa/index.html', 'utf8'));
    for (const $ of [home, article]) {
      expect($(`dialog#${APP_RETURN_DIALOG_ID} form`).attr('data-lang')).toBe('ru');
      expect($(`dialog#${APP_RETURN_DIALOG_ID} a[href="/privacy/"]`).length).toBe(0);
      expect($('footer a[href="/privacy/"]').length).toBeGreaterThan(0);
      expect($('[data-app-return-banner]').attr('aria-controls')).toBe(APP_RETURN_DIALOG_ID);
    }
  });
});

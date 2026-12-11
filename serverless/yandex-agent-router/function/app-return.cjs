'use strict';

const APP_RETURN_ACTIVE = true;
const APP_RETURN_PATH = '/api/app-return-notification';
const MAX_BODY_BYTES = 2048;

function json(ok, status, headers = {}) {
  return Response.json({ ok }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

function readConfig(raw) {
  try {
    const { url, token } = JSON.parse(raw);
    if (typeof url === 'string' &&
        /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) &&
        typeof token === 'string' && token.length >= 32) {
      return { url, token };
    }
  } catch {
    // The form must report unavailable until this runtime is configured.
  }
  return null;
}

function readSignup(body) {
  try {
    const { email, lang } = JSON.parse(body);
    if (typeof email !== 'string' || typeof lang !== 'string' || !/^[a-z]{2}(?:-[A-Z]{2})?$/.test(lang)) {
      return null;
    }
    const normalizedEmail = email.trim();
    const [local, domain, extra] = normalizedEmail.split('@');
    if (normalizedEmail.length > 254 || !domain || extra !== undefined ||
        !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}$/.test(local) ||
        local.startsWith('.') || local.endsWith('.') || local.includes('..') ||
        !/^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(domain)) {
      return null;
    }
    return { email: normalizedEmail, lang };
  } catch {
    return null;
  }
}

async function handleAppReturn({ method, contentType, contentLength, readBody, rawConfig }) {
  if (!APP_RETURN_ACTIVE) return json(false, 404);
  if (method !== 'POST') return json(false, 405, { Allow: 'POST' });
  if (contentType?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json(false, 415);
  }
  if (Number(contentLength) > MAX_BODY_BYTES) return json(false, 413);

  let body;
  try {
    body = await readBody();
  } catch {
    return json(false, 400);
  }
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return json(false, 413);

  const signup = readSignup(body);
  if (!signup) return json(false, 400);

  const config = readConfig(rawConfig);
  if (!config) return json(false, 503);

  try {
    const response = await fetch(config.url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...signup, token: config.token }),
      signal: AbortSignal.timeout(8_000),
    });
    if (response.ok && (await response.json()).ok === true) return json(true, 200);
  } catch {
    // Response bodies and errors from the provider may include private data.
  }

  return json(false, 502);
}

module.exports = { APP_RETURN_ACTIVE, APP_RETURN_PATH, handleAppReturn };

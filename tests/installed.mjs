// Called only by scripts/smoke_install.py with a disposable loopback Core instance.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { stdin } from 'node:process';

let raw = '';
for await (const data of stdin) raw += data;
const fixture = JSON.parse(raw);
const origin = new URL(fixture.origin);
assert.equal(origin.hostname, '127.0.0.1');
assert.equal(origin.protocol, 'http:');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
  page.setDefaultTimeout(30000);
  const issues = [];
  const assets = new Set();
  page.on('pageerror', (err) => issues.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.text().includes('Atlas ')) console.log(msg.text().slice(0, 160));
  });
  page.on('response', (response) => {
    const url = new URL(response.url());
    const asset = url.searchParams.get('asset');
    if (asset && response.ok()) assets.add(asset.startsWith('planet/') ? 'vector tile' : asset.split('/')[0]);
    if (!response.ok()) issues.push(response.status() + ' ' + url.pathname + ' ' + (asset || ''));
  });
  // A tiny host page supplies only the HA frontend methods the actual bundle consumes.
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin.origin) {
      issues.push('External browser request');
      return route.abort();
    }
    return route.continue();
  });
  await page.goto(origin.origin + '/fixture-dashboard');
  await page.evaluate(async ({ token, cardUrl }) => {
    const socket = new WebSocket('ws://' + location.host + '/api/websocket');
    const pending = new Map();
    let id = 0;
    await new Promise((resolve, reject) => {
      socket.onmessage = ({ data }) => {
        const msg = JSON.parse(data);
        if (msg.type === 'auth_required') socket.send(JSON.stringify({ type: 'auth', access_token: token }));
        else if (msg.type === 'auth_ok') resolve();
        else if (msg.type === 'auth_invalid') reject(new Error('Fixture authentication failed'));
        else if (pending.has(msg.id)) {
          const { done, fail } = pending.get(msg.id);
          pending.delete(msg.id);
          if (msg.success) done(msg.result);
          else fail(msg.error);
        }
      };
      socket.onerror = () => reject(new Error('Fixture socket failed'));
    });
    const hass = {
      user: { id: 'fixture', is_admin: true },
      locale: { language: 'en' },
      config: { time_zone: 'UTC' },
      callWS(message) {
        return new Promise((done, fail) => {
          pending.set(++id, { done, fail });
          socket.send(JSON.stringify({ ...message, id }));
        });
      },
      fetchWithAuth(path, options) {
        if (!path.startsWith('/api/photo_atlas/')) throw Error('Unexpected API path');
        return fetch(path, { ...options, headers: { Authorization: 'Bearer ' + token }, redirect: 'error' });
      },
    };
    await import(cardUrl);
    const card = document.createElement('photo-atlas-card');
    card.setConfig({});
    card.hass = hass;
    document.body.append(card);
    window.addEventListener('location-changed', () => {
      const panel = document.createElement('photo-atlas-panel');
      panel.hass = hass;
      document.body.replaceChildren(panel);
    });
  }, fixture);
  await page.getByText('Start frame').click();
  await page.locator('.frame .slide').waitFor();
  await page.keyboard.press('Enter');
  await page.locator('.stage img').waitFor();
  await page.locator('.jump').click();
  await page.locator('.photo[data-linked] img[src]').waitFor();
  await page.getByRole('button', { name: 'Show on frame' }).click();
  const editor = page.locator('dialog.preferences');
  await editor.locator('[name=label]').fill('Synthetic collection');
  await editor.locator('.include').click();
  await editor.locator('[name=default]').check();
  await editor.locator('.save').click();
  await editor.waitFor({ state: 'detached' });
  await page.getByRole('button', { name: 'Show on frame' }).click();
  await editor.locator('select[name=collection]').selectOption({ label: 'Synthetic collection' });
  assert.equal(await editor.locator('.choices input').first().isChecked(), true);
  await editor.locator('header button').click();
  if (fixture.maps) {
    await page.locator('.map-choice').waitFor();
    await page.waitForLoadState('networkidle');
    async function checkCredits(selector) {
      for (const name of ['OpenFreeMap', 'OpenMapTiles', 'OpenStreetMap']) {
        await page.locator(selector).getByText(name, { exact: true }).first().waitFor();
      }
    }
    await checkCredits('.map-wrap');
    await page.locator('.map-wrap .map-choice').click();
    await page.locator('dialog.preferences [name=map_colour]').selectOption('Dark');
    await page.locator('dialog.preferences [name=map_preset]').selectOption('Minimal');
    await page.locator('dialog.preferences .save').click();
    await page.locator('.photo[data-linked]').click();
    await page.locator('.location-caption').click();
    await page.locator('.viewer-map-panel .map-choice').waitFor();
    await checkCredits('.viewer-map-panel');
    assert.equal(
      await page.locator('.viewer-map-panel .map-choice').getAttribute('aria-label'),
      'Map preferences · Dark · Minimal',
    );
    console.log('Both maps show provider credits and share the browser override');
    console.log('Relay asset types', [...assets].sort());
    for (const kind of ['planet', 'vector tile', 'styles', 'sprites', 'fonts'])
      assert(assets.has(kind), 'Missing ' + kind);
  } else {
    assert.equal(assets.size, 0);
    assert.equal(await page.locator('[data-mode="map"]').isVisible(), false);
  }
  assert.deepEqual(issues, []);
  console.log(
    'Installed card, photo, deep link and authenticated panel passed' +
      (fixture.maps ? ' with live maps' : ' with no map requests'),
  );
} finally {
  await browser.close();
}

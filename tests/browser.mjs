import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from '../preview/server.mjs';
const { server, url } = await preview();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
try {
  await mkdir('test-results', { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  page.setDefaultTimeout(6500);
  page.on('pageerror', (err) => {
    errors.push(err.message);
    console.log('Page error', err.message);
  });
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) console.log(message.text().slice(0, 180));
  });
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === url) return route.continue();
    errors.push('External traffic: ' + route.request().url());
    return route.abort();
  });
  const panel = page.locator('#mount photo-atlas-panel');
  const waitForPhotos = () =>
    page.waitForFunction(() =>
      [...document.querySelector('photo-atlas-panel').shadowRoot.querySelectorAll('.photo img')]
        .filter((img) => img.getBoundingClientRect().top < innerHeight)
        .every((img) => img.naturalWidth > 0),
    );
  const first = panel.locator('.photo').first();
  const dialog = page.locator('dialog[data-photo-atlas]');
  await page.goto(url + '/photo-atlas');
  await first.waitFor();
  assert.equal(await panel.locator('.photo').count(), 36);
  assert.equal(await panel.locator('[data-mode="map"]').isVisible(), false);
  await waitForPhotos();
  await page.screenshot({ path: 'test-results/library.png' });
  await first.tap();
  await panel.locator('.stage img').waitFor();
  await panel.locator('.hearts').tap();
  await panel.getByText('♥ 1', { exact: true }).waitFor();
  await page.keyboard.press('ArrowRight');
  await panel.locator('.stage img').waitFor();
  await panel.locator('.stage').dblclick();
  await page.waitForFunction(() => document.querySelector('photo-atlas-panel')._panzoom?.getScale() === 4);
  await page.keyboard.press('Escape');
  await panel.locator('[name="query"]').fill('reflections');
  await panel.locator('.photo').nth(6).waitFor({ state: 'hidden' });
  assert.equal(await panel.locator('.photo').count(), 6);
  await panel.locator('[data-action="clear"]').tap();
  await panel.locator('[name="trip"]').selectOption({ index: 1 });
  await panel.locator('[name="day"]').selectOption({ index: 1 });
  await panel.locator('.photo').nth(6).waitFor({ state: 'hidden' });
  assert.equal(await panel.locator('.photo').count(), 6);
  console.log('Grid, metadata, hearts, zoom, search and trips passed');
  for (const [width, height] of [
    [430, 900],
    [800, 1280],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url + '/photo-atlas?dark');
    await first.waitFor();
    await waitForPhotos();
    await page.screenshot({ path: 'test-results/library-' + width + '.png' });
    assert.equal(await panel.locator('.app').evaluate((el) => el.scrollWidth <= el.clientWidth), true);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url + '/dashboard?fast');
  await page.getByText('Start frame').tap();
  await dialog.locator('.slide').waitFor();
  await dialog
    .locator('.slide')
    .evaluate(async (el) => await Promise.all(el.getAnimations().map((a) => a.finished)));
  await page.screenshot({ path: 'test-results/frame.png' });
  const heap = await page.evaluate(() => performance.memory?.usedJSHeapSize);
  if (heap) console.log('Synthetic dashboard frame JS heap bytes', heap);
  await page.mouse.move(600, 400);
  await page.mouse.down();
  await page.waitForTimeout(1050);
  await page.mouse.up();
  await dialog.locator('.viewer .stage img').waitFor();
  await dialog.locator('.stage img').evaluate((img) => img.decode());
  await dialog
    .locator('.viewer')
    .evaluate(async (el) => await Promise.all(el.getAnimations().map((a) => a.finished)));
  await page.screenshot({ path: 'test-results/detail.png' });
  await dialog.locator('.jump').click();
  await first.waitFor();
  assert.match(page.url(), /photo=[a-f0-9]{32}$/);
  assert.equal(await panel.locator('.photo[data-linked]').count(), 1);
  await panel.locator('[data-action="home"]').click();
  await page.getByText('Start frame').waitFor();
  await page.waitForTimeout(1200);
  assert.equal(await dialog.count(), 0);
  await page.locator('input[type=checkbox]').check();
  await dialog.locator('.slide').waitFor();
  await dialog.locator('.frame').evaluate((el) => {
    if (el.getRootNode().activeElement !== el) throw Error('Frame has no keyboard focus');
  });
  await page.keyboard.press('Enter');
  await dialog.locator('.viewer .stage img').waitFor();
  await page.mouse.move(650, 410);
  await page.mouse.down();
  await page.waitForTimeout(2200);
  assert(await dialog.locator('.viewer').isVisible(), 'Holding a photo must suspend idle return');
  await page.mouse.up();
  await dialog.locator('.viewer').waitFor({ state: 'hidden' });
  await dialog.locator('.slide').waitFor();
  await page.mouse.dblclick(640, 400);
  await dialog.waitFor({ state: 'detached' });
  await page.locator('input[type=checkbox]').uncheck();
  const picker = page.getByLabel('Frame collection');
  await picker.selectOption('highlands');
  const other = await browser.newPage();
  await other.goto(url + '/dashboard');
  await other.getByLabel('Frame collection').waitFor();
  assert.equal(await other.getByLabel('Frame collection').inputValue(), '');
  await other.close();
  await page.reload();
  await picker.waitFor();
  assert.equal(await picker.inputValue(), 'highlands');
  await page.getByText('Start frame').click();
  await dialog
    .locator('.frame .caption span')
    .filter({ hasText: /Highlands/ })
    .waitFor();
  await page.keyboard.press('Escape');
  await picker.selectOption('');
  await page.goto(url + '/photo-atlas?empty');
  await panel.locator('.empty').waitFor();
  await panel.locator('[data-action="frame"]').click();
  await dialog.getByText(/Playback paused/).waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await page.goto(url + '/photo-atlas');
  await first.waitFor();
  await panel.locator('[data-action="frame"]').click();
  await dialog.locator('.slide').waitFor();
  await page.keyboard.press('ArrowRight');
  await dialog.locator('.slide:not(.outgoing)[alt^="Over the pass"]').waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await first.waitFor();
  console.log('Responsive layouts, frame, photo link, return and browser opt-in passed');
  await page.goto(url + '/photo-atlas?maps');
  await first.waitFor();
  await panel.locator('[data-mode="map"]').tap();
  await panel.locator('.map-choice').waitFor();
  await panel.locator('.map-choice').tap();
  const prefs = panel.locator('dialog.preferences');
  await prefs.locator('[name=map_colour]').selectOption('Dark');
  await prefs.locator('[name=map_preset]').selectOption('Custom');
  await prefs.locator('summary').click();
  await prefs.getByLabel('Cafés').check();
  await prefs.locator('.save').click();
  await panel.getByRole('button', { name: 'Map preferences · Dark · Custom' }).click();
  await prefs.locator('.reset').click();
  await panel.getByRole('button', { name: 'Map preferences · Classic · Standard' }).waitFor();
  await panel.locator('[name="trip"]').selectOption({ index: 1 });
  await panel.locator('[data-action="itinerary-toggle"]').tap();
  await panel.locator('[data-action="itinerary-play"]').tap();
  await page.waitForFunction(() => document.querySelector('photo-atlas-panel')._itineraryProgress > 0.01);
  await first.tap();
  await panel.locator('.location-caption').tap();
  await panel.locator('.viewer-map-panel .map-choice').waitFor();
  await panel.locator('[data-action="map-expand"]').tap();
  await panel.locator('[data-action="map-close"]').tap();
  await page.goto(url + '/photo-atlas?maps&offline');
  await first.waitFor();
  await panel.locator('[data-mode="map"]').tap();
  await panel.locator('.map-error').waitFor();
  await panel.locator('[data-mode="grid"]').tap();
  await first.tap();
  await panel.locator('.stage img').waitFor();
  assert.deepEqual(errors, []);
  console.log('Local Atlas rendering, itinerary, viewer map and offline recovery passed');
} finally {
  await browser.close();
  server.close();
}

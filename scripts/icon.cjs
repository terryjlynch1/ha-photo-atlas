const { chromium } = require('playwright');
const { readFile } = require('node:fs/promises');
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 256, height: 256 } });
    await page.setContent('<style>body{margin:0}</style>' + (await readFile('docs/icon.svg', 'utf8')));
    await page.screenshot({ path: 'custom_components/photo_atlas/brand/icon.png', omitBackground: true });
  } finally {
    await browser.close();
  }
})();

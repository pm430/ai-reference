// Integration smoke test of the generated site (requires Playwright + Chromium).
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(process.argv[2] || '_site');
const base = '/ai-reference/';
const mime = { '.html': 'text/html', '.json': 'application/json',
  '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith(base)) { res.writeHead(404).end(); return; }
  let file = path.resolve(root, decodeURIComponent(url.pathname.slice(base.length)));
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  try {
    if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  } catch (_) { res.writeHead(404).end(); }
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  let browser;
  let passed = 0;
  async function test(name, fn) { await fn(); console.log('PASS ' + name); passed++; }
  try {
    browser = await chromium.launch(process.env.CHROMIUM_PATH ? {
      executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox']
    } : {});
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.route('**/*', route => route.request().url().startsWith(origin + '/') ?
      route.continue() : route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(origin + base);
    const input = page.locator('#modalSearchInput');
    const results = page.locator('#modalSearchResults a');
    const status = page.locator('#searchStatus');

    await test('desktop search opens and ranks exact glossary title', async () => {
      await page.locator('#searchTrigger').click();
      await input.fill('MCP (Model Context Protocol) (모델 컨텍스트 프로토콜)');
      await page.waitForFunction(() => document.querySelector('#modalSearchResults a'));
      assert.match(await results.first().getAttribute('href'), /glossary\/#mcp$/);
      assert.match(await status.textContent(), /검색 결과/);
    });
    await test('multi-field query across title and category', async () => {
      await input.fill('MCP 용어 사전');
      await page.waitForFunction(() => document.querySelector('#modalSearchResults a'));
      assert.match(await results.first().getAttribute('href'), /glossary\/#mcp$/);
    });
    await test('keyboard selection and IME composition', async () => {
      await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
      assert(await page.locator('#searchModal').isVisible());
      await input.press('ArrowDown');
      assert(await results.first().evaluate(el => el.classList.contains('active')));
      await input.press('Enter');
      await page.waitForURL('**/pages/glossary/#mcp');
      await page.waitForSelector('#mcp.glossary-card--highlight');
    });
    await test('same-page glossary result clears filter and closes modal', async () => {
      await page.locator('#glossarySearch').fill('no-such-term');
      await page.locator('#searchTrigger').click();
      await input.fill('harness engineering 용어 사전');
      await page.waitForFunction(() => document.querySelector('#modalSearchResults a'));
      await results.first().click();
      await page.waitForURL('**/pages/glossary/#harness-engineering');
      await page.waitForSelector('#harness-engineering.glossary-card--highlight');
      assert(!(await page.locator('#searchModal').isVisible()));
      assert.equal(await page.locator('#glossarySearch').inputValue(), '');
    });
    await test('no results, Escape and return of focus', async () => {
      await page.locator('#searchTrigger').click();
      await input.fill('zxq-no-result');
      await page.waitForFunction(() => document.querySelector('#searchStatus').textContent.includes('결과를 찾을 수 없습니다'));
      assert.equal(await results.count(), 0);
      await input.press('Escape');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'searchTrigger');
    });
    await test('index HTTP failure is distinct and next open retries', async () => {
      const fail = route => route.fulfill({ status: 503, body: 'unavailable' });
      await page.route('**/search.json', fail);
      await page.reload();
      await page.locator('#searchTrigger').click();
      await input.fill('MCP');
      await page.waitForFunction(() => document.querySelector('#searchStatus').textContent.includes('불러오지 못했습니다'));
      await page.locator('#searchClose').click();
      await page.unroute('**/search.json', fail);
      await page.locator('#searchTrigger').click();
      await page.waitForFunction(() => document.querySelector('#modalSearchResults a'));
      assert(await results.count() > 0);
      await input.press('Escape');
    });
    await test('search result markup treated as text', async () => {
      const malicious = { title: '<img src=x onerror=alert(1)>', date: '', category: 'test',
        tags: 'markup', excerpt: '', url: base, kind: 'article' };
      await page.route('**/search.json', route => route.fulfill({ json: [malicious] }));
      await page.reload();
      await page.locator('#searchTrigger').click();
      await input.fill('markup');
      await page.waitForFunction(() => document.querySelector('#modalSearchResults a'));
      assert.equal(await results.first().locator('img').count(), 0);
      assert.match(await results.first().textContent(), /<img/);
      await input.press('Escape');
      await page.unroute('**/search.json');
    });
    await test('no desktop script errors', async () => assert.deepEqual(errors, []));
    await context.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true });
    await mobile.route('**/*', route => route.request().url().startsWith(origin + '/') ?
      route.continue() : route.abort());
    await mobile.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage disabled'); } });
    });
    const phone = await mobile.newPage();
    await phone.goto(origin + base);
    await test('mobile search works with blocked browser storage', async () => {
      await phone.locator('#mobileSearchBtn').click();
      await phone.locator('#modalSearchInput').fill('MCP');
      await phone.waitForFunction(() => document.querySelector('#modalSearchResults a'));
      assert(await phone.locator('#modalSearchResults a').count() > 0);
      await phone.locator('#searchClose').click();
      assert.equal(await phone.evaluate(() => document.activeElement.id), 'mobileSearchBtn');
    });
    await mobile.close();
    console.log(passed + ' browser tests passed');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

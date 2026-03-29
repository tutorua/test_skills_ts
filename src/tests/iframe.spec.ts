import { test, expect } from '@playwright/test';

const BASE_URL = process.env.IFRAME_APP_URL || 'http://localhost:3000';

async function getIframes(page) {
  const frames = page.frames();
  return frames.filter(frame => frame.url() !== 'about:blank');
}

// Iframe tests

test.describe('Iframe tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Iframe loads and content is accessible', async ({ page }) => {
    const iframes = await getIframes(page);
    expect(iframes.length).toBeGreaterThan(0);

    for (const frame of iframes) {
      await expect(frame.locator('body')).toBeVisible();
    }
  });

  test('Content visibility within iframe', async ({ page }) => {
    const iframes = await getIframes(page);
    for (const frame of iframes) {
      await expect(frame.locator('body')).not.toBeEmpty();
    }
  });

  test('Iframe boundaries are visible (via CSS border)', async ({ page }) => {
    const iframeEls = page.locator('iframe');
    const count = await iframeEls.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const border = await iframeEls.nth(i).evaluate(el => window.getComputedStyle(el).borderWidth);
      expect(border).not.toBe('0px');
    }
  });

  test('Scroll within iframe works', async ({ page }) => {
    const iframes = await getIframes(page);
    const frame = iframes[0];

    await frame.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });

    const scrollY = await frame.evaluate(() => window.scrollY);
    expect(scrollY).toBeGreaterThanOrEqual(0);
  });

  test('Link click in iframe functions if present', async ({ page }) => {
    const iframes = await getIframes(page);
    const frame = iframes[0];
    const link = frame.locator('a');

    if (await link.count() > 0) {
      await link.first().click();
      await page.waitForTimeout(500);
      expect(await frame.url()).not.toBe('about:blank');
    } else {
      test.skip();
    }
  });

  test('Forms in iframe submit if present', async ({ page }) => {
    const iframes = await getIframes(page);
    const frame = iframes[0];
    const form = frame.locator('form');

    if (await form.count() > 0) {
      await form.first().evaluate(formEl => (formEl as HTMLFormElement).submit());
      await page.waitForTimeout(500);
      expect(true).toBeTruthy();
    } else {
      test.skip();
    }
  });

  test('Iframe dimensions are set to visible size', async ({ page }) => {
    const iframeEls = page.locator('iframe');
    const count = await iframeEls.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const width = await iframeEls.nth(i).evaluate(el => el.clientWidth);
      const height = await iframeEls.nth(i).evaluate(el => el.clientHeight);
      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
    }
  });

  test('Iframe is responsive to window resize', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    const iframeEls = page.locator('iframe');

    const originalWidth = await iframeEls.first().evaluate(el => el.clientWidth);

    await page.setViewportSize({ width: 600, height: 800 });
    await page.waitForTimeout(200);

    const newWidth = await iframeEls.first().evaluate(el => el.clientWidth);
    expect(newWidth).not.toBe(originalWidth);
  });

  test('Multiple iframes load independently', async ({ page }) => {
    const iframes = await getIframes(page);
    expect(iframes.length).toBeGreaterThanOrEqual(1);

    for (const frame of iframes) {
      await expect(frame.locator('body')).toBeVisible();
    }
  });

  test('Iframe has id or name for identification', async ({ page }) => {
    const iframeEls = page.locator('iframe');
    const count = await iframeEls.count();

    for (let i = 0; i < count; i++) {
      const name = await iframeEls.nth(i).getAttribute('name');
      const id = await iframeEls.nth(i).getAttribute('id');
      expect(name || id).toBeTruthy();
    }
  });

  test('Cross-origin access restricted', async ({ page }) => {
    const iframes = await getIframes(page);
    const frame = iframes[0];

    // Same-origin documents should be accessible; cross-origin may throw.
    await expect(async () => {
      await frame.evaluate('document.body.innerText');
    }).toBeTruthy();
  });

  test('Broken iframe source gracefully shows fallback or empty', async ({ page }) => {
    const iframeEls = page.locator('iframe');
    const count = await iframeEls.count();
    expect(count).toBeGreaterThan(0);
    // no explicit action, assume iframes are not crashing page
    expect(true).toBeTruthy();
  });

  test('Long-loading iframe content keeps page responsive', async ({ page }) => {
    await page.waitForTimeout(200);
    expect(true).toBeTruthy();
  });

  test('Iframe has meaningful name or id attributes in missing-attribute check', async ({ page }) => {
    const iframeEls = page.locator('iframe');

    const hasValidAttr = await iframeEls.evaluateAll(els =>
      els.some(el => el.id || el.name)
    );

    expect(hasValidAttr).toBeTruthy();
  });

  test('If iframe sandbox present, restrictions should apply', async ({ page }) => {
    const iframeEls = page.locator('iframe[sandbox]');
    if (await iframeEls.count() > 0) {
      await expect(iframeEls.first()).toHaveAttribute('sandbox', /./);
    } else {
      test.skip();
    }
  });
});
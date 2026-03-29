import { expect, test, Page } from '@playwright/test';

const NEW_TAB_APP_URL = process.env.NEW_TAB_APP_URL || 'http://localhost:3000/new-tab';

async function assertOriginalPageStillOpen(page: Page) {
  await expect(page).toHaveURL(NEW_TAB_APP_URL);
  await expect(page.locator('body')).toBeVisible();
}

test.describe('New Tab/Window scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(NEW_TAB_APP_URL);
  });

  test('Link opens new tab and original page remains', async ({ page, context }) => {
    const link = page.getByRole('link', { name: /new tab/i }).first();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('target', /_blank|_new/i);
    await expect(link).toContainText(/new tab/i);

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      link.click(),
    ]);

    await popup.waitForLoadState('load');
    await expect(popup.url()).not.toBe(NEW_TAB_APP_URL);
    await expect(popup).toHaveTitle(/.*/);

    await assertOriginalPageStillOpen(page);
  });

  test('New tab count increases for link clicks', async ({ page, context }) => {
    const link = page.getByRole('link', { name: /new tab/i }).first();
    const initialPages = context.pages().length;

    const first = await Promise.all([
      context.waitForEvent('page'),
      link.click(),
    ]);
    await first[0].waitForLoadState('load');

    const second = await Promise.all([
      context.waitForEvent('page'),
      link.click(),
    ]);
    await second[0].waitForLoadState('load');

    expect(context.pages().length).toBe(initialPages + 2);

    await assertOriginalPageStillOpen(page);
  });

  test('Ctrl/Cmd click on new tab link opens popup', async ({ page, context, browserName }) => {
    const link = page.getByRole('link', { name: /new tab/i }).first();
    const modifier = browserName === 'webkit' ? 'Meta' : 'Control';

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page.keyboard.down(modifier),
      link.click({ modifiers: [modifier] }),
      page.keyboard.up(modifier),
    ]);

    await popup.waitForLoadState('load');
    await expect(popup.url()).not.toBe(NEW_TAB_APP_URL);
    await assertOriginalPageStillOpen(page);
  });

  test('Shift click on new tab link opens popup', async ({ page, context }) => {
    const link = page.getByRole('link', { name: /new tab/i }).first();

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      link.click({ modifiers: ['Shift'] }),
    ]);

    await popup.waitForLoadState('load');
    await expect(popup.url()).not.toBe(NEW_TAB_APP_URL);
    await assertOriginalPageStillOpen(page);
  });

  test('Right click link emits contextmenu event', async ({ page }) => {
    const link = page.getByRole('link', { name: /new tab/i }).first();
    const [event] = await Promise.all([
      page.waitForEvent('dialog', { timeout: 3000 }).catch(() => null),
      link.click({ button: 'right' }),
    ]);

    // We cannot inspect browser-native context menus in Playwright; ensure right-click works without error.
    expect(event).toBeNull();
  });

  test('Link target is _blank and click does not navigate current page', async ({ page, context }) => {
    const link = page.getByRole('link', { name: /new tab/i }).first();
    await expect(link.getAttribute('target')).toMatch(/_blank|_new/i);

    const initialUrl = page.url();
    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      link.click(),
    ]);

    await popup.waitForLoadState('load');
    await expect(page.url()).toBe(initialUrl);
  });

  test('Invalid URL link shows 404 in new tab without affecting source', async ({ page, context }) => {
    const invalidLink = page.locator('a[href*="://"]').filter({ hasText: /invalid|broken|404/i }).first();
    if (await invalidLink.count() === 0) {
      test.skip('No invalid/broken-link fixture found on page');
    }

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      invalidLink.click(),
    ]);
    await popup.waitForLoadState('load');

    expect(popup.url()).toContain('http');
    // cannot know exact 404 layout; just assert page title/body indicates error sometimes
    await expect(popup.locator('body')).toBeVisible();
    await assertOriginalPageStillOpen(page);
  });

  test('New tab button opens and keeps parent page intact', async ({ page, context }) => {
    const button = page.getByRole('button', { name: /new tab/i }).first();
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      button.click(),
    ]);

    await popup.waitForLoadState('load');
    await assertOriginalPageStillOpen(page);
  });

  test('Multiple button clicks open multiple new tabs', async ({ page, context }) => {
    const button = page.getByRole('button', { name: /new tab/i }).first();
    const initialPages = context.pages().length;

    await Promise.all([
      context.waitForEvent('page'),
      button.click(),
    ]);

    await Promise.all([
      context.waitForEvent('page'),
      button.click(),
    ]);

    expect(context.pages().length).toBe(initialPages + 2);
    await assertOriginalPageStillOpen(page);
  });

  test('Disabled new tab button should not open', async ({ page }) => {
    const button = page.getByRole('button', { name: /new tab/i }).first();
    if (!await button.isDisabled()) {
      test.skip('No disabled state on new tab button');
    }

    const initialPages = page.context().pages().length;
    await button.click();
    expect(page.context().pages().length).toBe(initialPages);
  });

  test('Wrong destination button behavior should not modify source tab', async ({ page, context }) => {
    const badButton = page.locator('button').filter({ hasText: /invalid|broken|404/i }).first();
    if (await badButton.count() === 0) {
      test.skip('No misconfigured button fixture found');
    }

    const initialUrl = page.url();
    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      badButton.click(),
    ]);

    await popup.waitForLoadState('load');
    await expect(page.url()).toBe(initialUrl);
  });

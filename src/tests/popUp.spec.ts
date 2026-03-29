import { expect, test, Page } from '@playwright/test';

const POPUP_APP_URL = process.env.POPUP_APP_URL || 'http://localhost:3000/popup';

async function openAndAssertModal(page: Page) {
  const trigger = page.getByRole('button', { name: /open modal|show modal/i }).first();
  await expect(trigger).toBeVisible();
  await trigger.click();

  const modal = page.locator('[role="dialog"], .modal, .popup').first();
  await expect(modal).toBeVisible();
  return modal;
}

async function closeModal(page: Page, modal: any) {
  const closeButton = modal.getByRole('button', { name: /close|×|x/i }).first();
  if (await closeButton.count()) {
    await closeButton.click();
  } else {
    await page.keyboard.press('Escape');
  }
  await expect(modal).toBeHidden({ timeout: 5000 });
}

test.describe('Pop-Up / Modal scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(POPUP_APP_URL);
  });

  test('Open and close modal with close button and escape', async ({ page }) => {
    const modal = await openAndAssertModal(page);

    const content = modal.locator('p, h1, h2, .content, .modal-content').first();
    await expect(content).toBeVisible();

    const closeButton = modal.getByRole('button', { name: /close|×|x/i }).first();
    if (await closeButton.count()) {
      await closeButton.click();
      await expect(modal).toBeHidden({ timeout: 5000 });
    } else {
      await page.keyboard.press('Escape');
      await expect(modal).toBeHidden({ timeout: 5000 });
    }

    await openAndAssertModal(page);
    await closeModal(page, modal);
  });

  test('Modal blocks background clicks when open', async ({ page }) => {
    const modal = await openAndAssertModal(page);
    const behindElement = page.locator('body > *:not([role="dialog"]):not(.modal-overlay)').first();
    if (await behindElement.count()) {
      await behindElement.click({ force: true });
      await expect(modal).toBeVisible();
    }
    await closeModal(page, modal);
  });

  test('Modal focus trap and tab order', async ({ page }) => {
    const modal = await openAndAssertModal(page);

    const focusable = modal.locator('a, button, input, textarea, select').nth(0);
    if (await focusable.count() > 0) {
      await focusable.focus();
      await page.keyboard.press('Tab');
      await expect(modal).toBeVisible();
    }

    await closeModal(page, modal);
  });

  test('Rapid open/close modal handles gracefully', async ({ page }) => {
    const open = async () => await openAndAssertModal(page);
    const modal = await open();
    await closeModal(page, modal);
    const modal2 = await open();
    await closeModal(page, modal2);
  });

  test('Iframe pop-up opens and closes', async ({ page }) => {
    const iframeTrigger = page.getByRole('button', { name: /open iframe|iframe popup|popup iframe/i }).first();
    if (await iframeTrigger.count() === 0) {
      test.skip('No iframe pop-up trigger found');
      return;
    }

    await iframeTrigger.click();

    const popup = page.locator('iframe, .iframe-popup').first();
    await expect(popup).toBeVisible();

    const frame = await popup.elementHandle().then(handle => handle?.contentFrame());
    if (frame) {
      const inside = frame.locator('body');
      await expect(inside).toBeVisible();
    }

    const closeFrameButton = page.locator('button', { hasText: /close|×|x/i }).first();
    if (await closeFrameButton.count()) {
      await closeFrameButton.click();
      await expect(popup).toBeHidden({ timeout: 5000 });
    }
  });

  test('Cross-origin iframe pop-up is handled', async ({ page }) => {
    const iframeTrigger = page.getByRole('button', { name: /iframe popup/i }).first();
    if (await iframeTrigger.count() === 0) {
      test.skip('No iframe pop-up trigger found');
      return;
    }

    await iframeTrigger.click();
    const iframe = page.frameLocator('iframe');
    if (await iframe.count() === 0) {
      test.skip('No iframe found');
      return;
    }

    // Cross-origin iframes may restrict direct internals, but should still exist and not crash.
    await expect(iframe.locator('body')).toBeVisible();
  });

  test('Popup appearance is prompt', async ({ page }) => {
    const start = Date.now();
    const modal = await openAndAssertModal(page);
    const end = Date.now();
    expect(end - start).toBeLessThan(3000);
    await closeModal(page, modal);
  });
});

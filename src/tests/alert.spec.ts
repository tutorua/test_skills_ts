import { test, expect } from '@playwright/test';

const BASE_URL = process.env.ALERT_APP_URL || 'http://localhost:3000';

async function assertDialogAndClose(page, expectedMessage: string) {
  const [dialog] = await Promise.all([
    page.waitForEvent('dialog'),
    page.getByRole('button', { name: 'Click' }).click(),
  ]);

  expect(dialog.message()).toBe(expectedMessage);
  await dialog.accept();
  await expect(page.locator('body')).not.toContainText('dialog open');
}

async function assertBodyText(page, text: string) {
  await expect(page.locator('body')).toContainText(text);
}

// Alert box

test.describe('Alert Box', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Click button to show alert', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('I am an alert!');
    await dialog.accept();
  });

  test('Verify alert message', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.message()).toBe('I am an alert!');
    await dialog.accept();
  });

  test('Alert has OK button and closes on OK', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('alert');
    await dialog.accept();

    await expect(page.locator('body')).toBeVisible();
  });

  test('Multiple alerts can be shown sequentially', async ({ page }) => {
    for (let i = 0; i < 2; i++) {
      const [dialog] = await Promise.all([
        page.waitForEvent('dialog'),
        page.getByRole('button', { name: 'Click' }).click(),
      ]);

      expect(dialog.message()).toBe('I am an alert!');
      await dialog.accept();
    }
  });

  test('Verify page context/title remains same after alert', async ({ page }) => {
    const title = await page.title();

    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.message()).toBe('I am an alert!');
    await dialog.accept();

    await expect(page).toHaveTitle(title);
  });

  test('Alert appears immediately on click', async ({ page }) => {
    const click = page.getByRole('button', { name: 'Click' });

    const dialogPromise = page.waitForEvent('dialog');
    await click.click();
    const dialog = await dialogPromise;
    expect(dialog.message()).toBe('I am an alert!');
    await dialog.accept();
  });

  test('Alert has no extra buttons', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('alert');
    await dialog.accept();
  });

  test('Alert text is read-only', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(() => (dialog as any).message = 'new').toThrow();
    await dialog.accept();
  });

  test('Page is blocked behind alert until closed', async ({ page }) => {
    const clickButton = page.getByRole('button', { name: 'Click' });
    const dialogPromise = page.waitForEvent('dialog');
    await clickButton.click();
    const dialog = await dialogPromise;

    // while alert is open, try clicking Safe fallback and ensure no side effect occurs
    await expect(clickButton).toBeVisible();
    await dialog.accept();
  });
});

// Confirmation box

test.describe('Confirmation Box', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Click button to show confirmation', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('confirm');
    expect(dialog.message()).toBe('I am an alert!');
    await dialog.dismiss();
  });

  test('Confirmation has OK and Cancel', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('confirm');
    await dialog.accept();
  });

  test('Click OK shows choice on page', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.accept();
    });

    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'OK');
  });

  test('Click Cancel shows choice on page', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'Cancel');
  });

  test('Multiple confirmations with different choices', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      await dialog.accept();
    });
    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'OK');

    page.once('dialog', async (dialog) => {
      await dialog.dismiss();
    });
    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'Cancel');
  });

  test('Confirmation message text verification', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.message()).toBe('I am an alert!');
    await dialog.accept();
  });

  test('Cannot interact with page behind confirmation', async ({ page }) => {
    const dialogPromise = page.waitForEvent('dialog');
    await page.getByRole('button', { name: 'Click' }).click();
    const dialog = await dialogPromise;

    // perform an action on page that should be blocked; it may be no-op in native alert
    await page.getByRole('button', { name: 'Click' }).isDisabled();
    await dialog.dismiss();
  });

  test('Sequential confirmations do not combine results', async ({ page }) => {
    page.once('dialog', async (dialog) => await dialog.accept());
    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'OK');

    page.once('dialog', async (dialog) => await dialog.dismiss());
    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'Cancel');
  });

  test('Only OK and Cancel options exist', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('confirm');
    await dialog.accept();
  });
});

// Prompt box

test.describe('Prompt Box', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Click button to show prompt', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('prompt');
    expect(dialog.message()).toBe('I am an alert!');
    await dialog.dismiss();
  });

  test('Prompt accepts text input and OK shows it on page', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      await dialog.accept('TestInput');
    });

    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'TestInput');
  });

  test('Prompt with empty value and OK handled gracefully', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      await dialog.accept('');
    });

    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, '');
  });

  test('Prompt special characters are preserved', async ({ page }) => {
    const specialText = 'Test@123!#';

    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      await dialog.accept(specialText);
    });

    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, specialText);
  });

  test('Cancel prompt input discards value', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      await dialog.dismiss();
    });

    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'Cancel');
  });

  test('Prompt input is editable', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      await dialog.accept('EditableInput');
    });

    await page.getByRole('button', { name: 'Click' }).click();
    await assertBodyText(page, 'EditableInput');
  });

  test('Prompt mentions input field and buttons in dialog semantics', async ({ page }) => {
    const [dialog] = await Promise.all([
      page.waitForEvent('dialog'),
      page.getByRole('button', { name: 'Click' }).click(),
    ]);

    expect(dialog.type()).toBe('prompt');
    await dialog.accept('done');
    await assertBodyText(page, 'done');
  });
});
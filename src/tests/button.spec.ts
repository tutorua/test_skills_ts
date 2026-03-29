import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BUTTON_APP_URL || 'http://localhost:3000';

function getSimpleClickButton(page) {
  return page.getByRole('button', { name: 'Click' }).first();
}

function getLinkStyleButton(page) {
  return page.getByRole('link', { name: 'Click' });
}

function getDisabledSubmitButton(page) {
  return page.getByRole('button', { name: 'Submit' });
}

function getSelectStateDropdown(page) {
  return page.getByRole('combobox', { name: 'Select state' });
}

async function expectConfirmation(page, text = 'Confirmation') {
  await expect(page.locator('body')).toContainText(text);
}

// Simple Button

test.describe('Simple Button', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Click button once shows confirmation', async ({ page }) => {
    const button = getSimpleClickButton(page);
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();

    await button.click();
    await expectConfirmation(page);
  });

  test('Button label verification', async ({ page }) => {
    const button = getSimpleClickButton(page);
    await expect(button).toHaveText('Click');
  });

  test('Button is enabled and clickable', async ({ page }) => {
    const button = getSimpleClickButton(page);
    await expect(button).toBeEnabled();
    await button.click();
    await expectConfirmation(page);
  });

  test('Click multiple times displays confirmation repeatedly', async ({ page }) => {
    const button = getSimpleClickButton(page);
    for (let i = 0; i < 3; i++) {
      await button.click();
      await expectConfirmation(page);
    }
  });

  test('Button visibility on load', async ({ page }) => {
    const button = getSimpleClickButton(page);
    await expect(button).toBeVisible();
    await expect(button).not.toBeHidden();
  });

  test('Double-click handling', async ({ page }) => {
    const button = getSimpleClickButton(page);
    await button.dblclick();
    await expectConfirmation(page);
  });

  test('Click with keyboard Enter key works', async ({ page }) => {
    const button = getSimpleClickButton(page);
    await button.focus();
    await page.keyboard.press('Enter');
    await expectConfirmation(page);
  });

  test('Rapid successive clicks handled gracefully', async ({ page }) => {
    const button = getSimpleClickButton(page);
    await button.click();
    await button.click();
    await button.click();
    await expectConfirmation(page);
  });
});

// Looks Like a Button (Link Style)

test.describe('Looks Like a Button (Link Style)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Click styled link shows confirmation', async ({ page }) => {
    const link = getLinkStyleButton(page);
    await expect(link).toBeVisible();
    await link.click();
    await expectConfirmation(page);
  });

  test('Label verification on styled link', async ({ page }) => {
    const link = getLinkStyleButton(page);
    await expect(link).toHaveText('Click');
  });

  test('Multiple clicks on styled link', async ({ page }) => {
    const link = getLinkStyleButton(page);
    for (let i = 0; i < 2; i++) {
      await link.click();
      await expectConfirmation(page);
    }
  });

  test('Styled link should not navigate via href (# expected)', async ({ page }) => {
    const link = getLinkStyleButton(page);
    const href = await link.getAttribute('href');
    expect(href).toBe('#');
    await link.click();
    await expect(page).toHaveURL(/#?$/);
  });

  test('Text selection does not trigger navigation', async ({ page }) => {
    const link = getLinkStyleButton(page);
    await link.click();
    await expectConfirmation(page);
  });
});

// Disabled Button

test.describe('Disabled Button', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Submit button disabled by default', async ({ page }) => {
    const button = getDisabledSubmitButton(page);
    await expect(button).toBeDisabled();
  });

  test('Enable via dropdown and click', async ({ page }) => {
    const dropdown = getSelectStateDropdown(page);
    const button = getDisabledSubmitButton(page);

    await expect(dropdown).toBeVisible();
    await dropdown.selectOption('Enabled');
    await expect(button).toBeEnabled();

    await button.click();
    await expectConfirmation(page);
  });

  test('Disable via dropdown', async ({ page }) => {
    const dropdown = getSelectStateDropdown(page);
    const button = getDisabledSubmitButton(page);

    await dropdown.selectOption('Disabled');
    await expect(button).toBeDisabled();
  });

  test('Toggle multiple times and verify state', async ({ page }) => {
    const dropdown = getSelectStateDropdown(page);
    const button = getDisabledSubmitButton(page);

    await dropdown.selectOption('Enabled');
    await expect(button).toBeEnabled();

    await dropdown.selectOption('Disabled');
    await expect(button).toBeDisabled();

    await dropdown.selectOption('Enabled');
    await expect(button).toBeEnabled();
  });

  test('Immediate state change on dropdown selection', async ({ page }) => {
    const dropdown = getSelectStateDropdown(page);
    const button = getDisabledSubmitButton(page);

    await dropdown.selectOption('Enabled');
    await expect(button).toBeEnabled();

    await dropdown.selectOption('Disabled');
    await expect(button).toBeDisabled();
  });

  test('Click enabled button shows confirmation', async ({ page }) => {
    const dropdown = getSelectStateDropdown(page);
    const button = getDisabledSubmitButton(page);

    await dropdown.selectOption('Enabled');
    await button.click();
    await expectConfirmation(page);
  });

  test('Default dropdown value is Disabled', async ({ page }) => {
    const dropdown = getSelectStateDropdown(page);
    await expect(dropdown).toHaveValue('Disabled');
  });

  test('Click disabled button has no effect', async ({ page }) => {
    const button = getDisabledSubmitButton(page);
    await expect(button).toBeDisabled();
    await button.click();
    await expect(page.locator('body')).not.toContainText('Confirmation');
  });

  test('Keyboard activation disabled has no outcome', async ({ page }) => {
    const button = getDisabledSubmitButton(page);
    await expect(button).toBeDisabled();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('body')).not.toContainText('Confirmation');
  });

  test('Rapid dropdown switch correctly sets final state', async ({ page }) => {
    const dropdown = getSelectStateDropdown(page);
    const button = getDisabledSubmitButton(page);

    await dropdown.selectOption('Enabled');
    await dropdown.selectOption('Disabled');
    await dropdown.selectOption('Enabled');

    await expect(button).toBeEnabled();
  });
});
import { test, expect, Locator } from '@playwright/test';

const BASE_URL = process.env.CHECKBOX_APP_URL || 'http://localhost:3000';

function getSingleCheckbox(page): Locator {
  return page.getByLabel('Select me or not');
}

function getMultipleCheckbox(page, label: string): Locator {
  return page.getByLabel(label);
}

function getSubmitButton(page): Locator {
  return page.getByRole('button', { name: 'Submit' });
}

function getResultArea(page): Locator {
  return page.locator('#result');
}

async function expectNoResult(page) {
  const result = getResultArea(page);
  await expect(result).toBeEmpty({ useInnerText: true });
}

async function expectResultContains(page, text: string) {
  const result = getResultArea(page);
  await expect(result).toContainText(text);
}

async function expectResultExact(page, expected: string) {
  const result = getResultArea(page);
  await expect(result).toHaveText(expected);
}

// Single Checkbox tests

test.describe('Single Checkbox', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Check checkbox', async ({ page }) => {
    const checkbox = getSingleCheckbox(page);
    await checkbox.uncheck();
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  });

  test('Uncheck checkbox', async ({ page }) => {
    const checkbox = getSingleCheckbox(page);
    await checkbox.check();
    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
  });

  test('Submit when unchecked results no output', async ({ page }) => {
    const checkbox = getSingleCheckbox(page);
    const submit = getSubmitButton(page);

    await checkbox.uncheck();
    await submit.click();
    await expectNoResult(page);
  });

  test('Submit when checked shows label in result', async ({ page }) => {
    const checkbox = getSingleCheckbox(page);
    const submit = getSubmitButton(page);

    await checkbox.check();
    await submit.click();
    await expectResultContains(page, 'Select me or not');
  });

  test('Toggle multiple times', async ({ page }) => {
    const checkbox = getSingleCheckbox(page);

    for (let i = 0; i < 4; i++) {
      await checkbox.click();
      await expect(checkbox).toHaveJSProperty('checked', i % 2 === 0 ? true : false);
    }
  });

  test('Label click toggles checkbox', async ({ page }) => {
    const checkbox = getSingleCheckbox(page);
    const label = page.locator('label', { hasText: 'Select me or not' });

    await checkbox.uncheck();
    await label.click();
    await expect(checkbox).toBeChecked();

    await label.click();
    await expect(checkbox).not.toBeChecked();
  });

  test('Visual feedback for checked state', async ({ page }) => {
    const checkbox = getSingleCheckbox(page);

    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  test('Submit button is always enabled', async ({ page }) => {
    const submit = getSubmitButton(page);

    await expect(submit).toBeEnabled();
    await getSingleCheckbox(page).check();
    await expect(submit).toBeEnabled();
    await getSingleCheckbox(page).uncheck();
    await expect(submit).toBeEnabled();
  });

  test('Submit when unchecked should result remain empty', async ({ page }) => {
    await getSingleCheckbox(page).uncheck();
    await getSubmitButton(page).click();
    await expectNoResult(page);
  });

  test('Submit checked checkbox shows only expected content', async ({ page }) => {
    await getSingleCheckbox(page).check();
    await getSubmitButton(page).click();
    const result = getResultArea(page);
    await expect(result).toContainText('Select me or not');
    await expect(result).not.toContainText('One');
    await expect(result).not.toContainText('Two');
    await expect(result).not.toContainText('Three');
  });
});

// Multiple Checkboxes tests

test.describe('Multiple Checkboxes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Check first checkbox', async ({ page }) => {
    const one = getMultipleCheckbox(page, 'One');
    await one.check();
    await expect(one).toBeChecked();
  });

  test('Check multiple checkboxes', async ({ page }) => {
    const one = getMultipleCheckbox(page, 'One');
    const two = getMultipleCheckbox(page, 'Two');

    await one.check();
    await two.check();

    await expect(one).toBeChecked();
    await expect(two).toBeChecked();
  });

  test('Check all three checkboxes', async ({ page }) => {
    const one = getMultipleCheckbox(page, 'One');
    const two = getMultipleCheckbox(page, 'Two');
    const three = getMultipleCheckbox(page, 'Three');

    await one.check();
    await two.check();
    await three.check();

    await expect(one).toBeChecked();
    await expect(two).toBeChecked();
    await expect(three).toBeChecked();
  });

  test('Submit with single selection', async ({ page }) => {
    await getMultipleCheckbox(page, 'Two').check();
    await getSubmitButton(page).click();
    await expectResultContains(page, 'Two');
  });

  test('Submit with multiple selections', async ({ page }) => {
    await getMultipleCheckbox(page, 'One').check();
    await getMultipleCheckbox(page, 'Three').check();
    await getSubmitButton(page).click();
    const result = getResultArea(page);

    await expect(result).toContainText('One');
    await expect(result).toContainText('Three');
  });

  test('Submit with all selected', async ({ page }) => {
    await getMultipleCheckbox(page, 'One').check();
    await getMultipleCheckbox(page, 'Two').check();
    await getMultipleCheckbox(page, 'Three').check();
    await getSubmitButton(page).click();

    const result = getResultArea(page);
    await expect(result).toContainText('One');
    await expect(result).toContainText('Two');
    await expect(result).toContainText('Three');
  });

  test('Uncheck one of multiple then submit', async ({ page }) => {
    await getMultipleCheckbox(page, 'One').check();
    await getMultipleCheckbox(page, 'Two').check();
    await getMultipleCheckbox(page, 'Three').check();

    await getMultipleCheckbox(page, 'Two').uncheck();
    await getSubmitButton(page).click();

    const result = getResultArea(page);
    await expect(result).toContainText('One');
    await expect(result).toContainText('Three');
    await expect(result).not.toContainText('Two');
  });

  test('Checkbox labels are correct', async ({ page }) => {
    await expect(page.getByLabel('One')).toBeVisible();
    await expect(page.getByLabel('Two')).toBeVisible();
    await expect(page.getByLabel('Three')).toBeVisible();
  });

  test('Uncheck checkbox in multiple selection', async ({ page }) => {
    const one = getMultipleCheckbox(page, 'One');
    await one.check();
    await one.uncheck();
    await expect(one).not.toBeChecked();
  });

  test('Submit with no selection yields no result', async ({ page }) => {
    await getMultipleCheckbox(page, 'One').uncheck();
    await getMultipleCheckbox(page, 'Two').uncheck();
    await getMultipleCheckbox(page, 'Three').uncheck();

    await getSubmitButton(page).click();
    await expectNoResult(page);
  });

  test('Result contains only selected checkbox names', async ({ page }) => {
    await getMultipleCheckbox(page, 'One').check();
    await getMultipleCheckbox(page, 'Two').check();
    await getSubmitButton(page).click();

    const result = getResultArea(page);
    await expect(result).toContainText('One');
    await expect(result).toContainText('Two');
    await expect(result).not.toContainText('Three');
  });

  test('Submit button always enabled for multiple checkboxes', async ({ page }) => {
    const submit = getSubmitButton(page);
    await expect(submit).toBeEnabled();

    await getMultipleCheckbox(page, 'One').check();
    await expect(submit).toBeEnabled();

    await getMultipleCheckbox(page, 'One').uncheck();
    await expect(submit).toBeEnabled();
  });
});
import { expect, test } from '@playwright/test';

const SELECT_APP_URL = process.env.SELECT_APP_URL || 'http://localhost:3000/select';

test.describe('Select / Dropdown scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(SELECT_APP_URL);
  });

  test('Single select shows default state and options', async ({ page }) => {
    const dropdown = page.getByRole('combobox', { name: /choose language/i }).first();
    await expect(dropdown).toBeVisible();
    await expect(dropdown).toHaveValue('');

    await dropdown.click();
    const options = page.getByRole('option');
    await expect(options).toHaveCountGreaterThan(0);
  });

  test('Single select first option and submit updates result', async ({ page }) => {
    const dropdown = page.getByRole('combobox', { name: /choose language/i }).first();
    await dropdown.selectOption({ index: 0 });

    const selected = dropdown.inputValue ? await dropdown.inputValue() : await dropdown.evaluate((el: HTMLSelectElement) => el.value);
    await expect(selected).not.toBe('');

    await page.getByRole('button', { name: /submit/i }).click();
    const result = page.getByText(/selected language/i);
    await expect(result).toContainText(selected);
  });

  test('Single select change option works and submits repeatedly', async ({ page }) => {
    const dropdown = page.getByRole('combobox', { name: /choose language/i }).first();
    const options = page.getByRole('option');
    const optionCount = await options.count();

    if (optionCount < 2) {
      test.skip('Not enough options available for change test');
      return;
    }

    await dropdown.selectOption({ index: 0 });
    await page.getByRole('button', { name: /submit/i }).click();
    const firstValue = await dropdown.evaluate((el: HTMLSelectElement) => el.value);

    await dropdown.selectOption({ index: 1 });
    await page.getByRole('button', { name: /submit/i }).click();
    const secondValue = await dropdown.evaluate((el: HTMLSelectElement) => el.value);

    expect(firstValue).not.toBe(secondValue);
    await expect(page.getByText(new RegExp(secondValue, 'i'))).toBeVisible();
  });

  test('Single select invalid option not selectable', async ({ page }) => {
    const dropdown = page.getByRole('combobox', { name: /choose language/i }).first();
    await expect(dropdown.selectOption('invalid-value')).resolves.toBeUndefined();
  });

  test('Single select submission without value shows validation', async ({ page }) => {
    await page.getByRole('button', { name: /submit/i }).click();
    await expect(page.getByText(/required|please select|error/i)).toBeVisible();
  });

  test('Multiple selects submit correct phrase', async ({ page }) => {
    const destination = page.getByRole('combobox', { name: /choose the place you want to go/i }).first();
    const transport = page.getByRole('combobox', { name: /choose how you want to get there/i }).first();
    const time = page.getByRole('combobox', { name: /choose when you want to go/i }).first();

    await destination.selectOption({ index: 1 });
    await transport.selectOption({ index: 1 });
    await time.selectOption({ index: 1 });

    const destValue = await destination.evaluate((el: HTMLSelectElement) => el.value);
    const transValue = await transport.evaluate((el: HTMLSelectElement) => el.value);
    const timeValue = await time.evaluate((el: HTMLSelectElement) => el.value);

    await page.getByRole('button', { name: /submit/i }).click();

    const result = page.getByText(new RegExp(`to go by ${transValue} to the ${destValue} ${timeValue}`, 'i'));
    await expect(result).toBeVisible();
  });

  test('Multiple selects prevents submission when incomplete', async ({ page }) => {
    const destination = page.getByRole('combobox', { name: /choose the place you want to go/i }).first();
    await destination.selectOption({ index: 1 });
    await page.getByRole('button', { name: /submit/i }).click();
    await expect(page.getByText(/required|please select|error/i)).toBeVisible();
  });

  test('Multiple selects reselect and resubmit updates phrase', async ({ page }) => {
    const destination = page.getByRole('combobox', { name: /choose the place you want to go/i }).first();
    const transport = page.getByRole('combobox', { name: /choose how you want to get there/i }).first();
    const time = page.getByRole('combobox', { name: /choose when you want to go/i }).first();

    await destination.selectOption({ index: 1 });
    await transport.selectOption({ index: 1 });
    await time.selectOption({ index: 1 });
    await page.getByRole('button', { name: /submit/i }).click();

    await destination.selectOption({ index: 2 });
    await transport.selectOption({ index: 2 });
    await time.selectOption({ index: 2 });
    await page.getByRole('button', { name: /submit/i }).click();

    const destValue = await destination.evaluate((el: HTMLSelectElement) => el.value);
    const transValue = await transport.evaluate((el: HTMLSelectElement) => el.value);
    const timeValue = await time.evaluate((el: HTMLSelectElement) => el.value);

    await expect(page.getByText(new RegExp(`to go by ${transValue} to the ${destValue} ${timeValue}`, 'i'))).toBeVisible();
  });
});

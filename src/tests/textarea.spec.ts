import { expect, test } from '@playwright/test';

const TEXTAREA_APP_URL = process.env.TEXTAREA_APP_URL || 'http://localhost:3000/textarea';

test.describe('Textarea scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(TEXTAREA_APP_URL);
  });

  test('Single textarea accept simple text and display', async ({ page }) => {
    const textarea = page.getByLabel('Text area').first();
    await expect(textarea).toBeVisible();

    await textarea.fill('Hello World');
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText('Hello World')).toBeVisible();
  });

  test('Single textarea multiline and special chars preserved', async ({ page }) => {
    const textarea = page.getByLabel('Text area').first();
    const multiline = 'Line1\nLine2\nLine3';
    const payload = `Test@123!#$ ${multiline}`;

    await textarea.fill(payload);
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText(/Test@123!#\$/)).toBeVisible();
    await expect(page.getByText(/Line2/)).toBeVisible();
  });

  test('Single textarea empty submission shows validation', async ({ page }) => {
    await page.getByRole('button', { name: /submit/i }).click();
    await expect(page.getByText(/required|cannot be empty|please enter/i)).toBeVisible();
  });

  test('Single textarea whitespace submission validation', async ({ page }) => {
    const textarea = page.getByLabel('Text area').first();
    await textarea.fill('   ');
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText(/required|cannot be empty|please enter/i)).toBeVisible();
  });

  test('Multiple textarea required and optional behaviour', async ({ page }) => {
    const first = page.getByLabel('First chapter').first();
    const second = page.getByLabel('Second chapter').first();
    const third = page.getByLabel('Third chapter').first();

    await first.fill('First content');
    await second.fill('Second content');
    await third.fill('Third content');

    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText('First content')).toBeVisible();
    await expect(page.getByText('Second content')).toBeVisible();
    await expect(page.getByText('Third content')).toBeVisible();
  });

  test('Multiple textarea required only works when non-empty', async ({ page }) => {
    const first = page.getByLabel('First chapter').first();
    await first.fill('First only');
    await page.getByRole('button', { name: /submit/i }).click();
    await expect(page.getByText('First only')).toBeVisible();
  });

  test('Multiple textarea missing first chapter fails validation', async ({ page }) => {
    await page.getByLabel('Second chapter').fill('Second');
    await page.getByLabel('Third chapter').fill('Third');
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText(/required|first chapter/i)).toBeVisible();
  });

  test('Multiple textarea very long input is handled', async ({ page }) => {
    const first = page.getByLabel('First chapter').first();
    const longText = 'A'.repeat(5000);
    await first.fill(longText);
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText(longText.slice(0, 100))).toBeVisible();
  });

  test('Multiple textarea unicode content preserved', async ({ page }) => {
    const first = page.getByLabel('First chapter').first();
    const unicodeText = 'Emoji 😊 Accents éüç';

    await first.fill(unicodeText);
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText(unicodeText)).toBeVisible();
  });
});

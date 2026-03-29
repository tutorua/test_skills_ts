import { test, expect } from '@playwright/test';

const BASE_URL = process.env.INPUT_APP_URL || 'http://localhost:3000';

function getTextInput(page) {
  return page.getByPlaceholder('Text string').first().isVisible().then(() => page.getByPlaceholder('Text string')).catch(() => page.locator('input[name="text"], input#text'));
}

function getEmailInput(page) {
  return page.locator('input[type="email"], input[name="email"], input#email');
}

function getPasswordInput(page) {
  return page.locator('input[type="password"], input[name="password"], input#password');
}

function getSubmitButton(page) {
  return page.getByRole('button', { name: 'Submit' });
}

async function expectSubmittedText(page, text: string) {
  await expect(page.locator('body')).toContainText(text);
}

async function submitField(page, value: string, inputLocator) {
  const submit = getSubmitButton(page);
  await inputLocator.fill('');
  await inputLocator.type(value);
  await submit.click();
}

// Input tests

test.describe('Text Input', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Valid text with letters should display', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('TestName');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'TestName');
  });

  test('Valid text with numbers should display', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('Test123');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'Test123');
  });

  test('Valid text with underscore should display', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('Test_Name');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'Test_Name');
  });

  test('Valid text with hyphen should display', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('Test-Name');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'Test-Name');
  });

  test('Minimum length (2 chars)', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('AB');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'AB');
  });

  test('Maximum length (25 chars)', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('ABCDEFGHIJKLMNOPQRSTUVWXY');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'ABCDEFGHIJKLMNOPQRSTUVWXY');
  });

  test('Submit via Enter key', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('TestName');
    await input.press('Enter');
    await expectSubmittedText(page, 'TestName');
  });

  test('Submit via Submit button', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('TestName');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'TestName');
  });

  test('Below minimum length triggers error or rejection', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('A');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('A');
  });

  test('Above maximum length triggers error or rejection', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('ABCDEFGHIJKLMNOPQRSTUVWXYZA');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('ABCDEFGHIJKLMNOPQRSTUVWXYZA');
  });

  test('Invalid characters spaces triggers error', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('Test Name');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('Test Name');
  });

  test('Invalid special characters triggers error', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('Test@Name#');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('Test@Name#');
  });

  test('Empty submission triggers required error', async ({ page }) => {
    const input = await getTextInput(page);
    await input.fill('');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('');
  });
});

test.describe('Email Field', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Standard email format displays', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('user@example.com');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'user@example.com');
  });

  test('Email with numbers displays', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('user123@example.com');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'user123@example.com');
  });

  test('Email with dots in local part displays', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('first.last@example.com');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'first.last@example.com');
  });

  test('Localhost domain displays', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('user@localhost');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'user@localhost');
  });

  test('Multiple subdomains displays', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('user@mail.example.co.uk');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'user@mail.example.co.uk');
  });

  test('Missing @ symbol triggers validation', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('userexample.com');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('userexample.com');
  });

  test('Missing local part triggers validation', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('@example.com');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('@example.com');
  });

  test('Missing domain triggers validation', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('user@');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('user@');
  });

  test('Invalid characters in email triggers validation', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('user#name@example.com');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('user#name@example.com');
  });

  test('Space in email triggers validation', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('user @example.com');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('user @example.com');
  });

  test('Empty email submission triggers validation', async ({ page }) => {
    const input = getEmailInput(page);
    await input.fill('');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('');
  });
});

test.describe('Password Field', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('All requirements met displays password', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('StrongPass1!');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'StrongPass1!');
  });

  test('Minimum valid password displays', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('Aaa1@bbb');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'Aaa1@bbb');
  });

  test('Complex password displays', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('MySecureP@ss2024');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'MySecureP@ss2024');
  });

  test('Multiple special chars password displays', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('Pass@word!#$%');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'Pass@word!#$%');
  });

  test('Uppercase + digit + special displays', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('STRONG1!');
    await getSubmitButton(page).click();
    await expectSubmittedText(page, 'STRONG1!');
  });

  test('Missing uppercase triggers complexity error', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('lowercase1@pass');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('lowercase1@pass');
  });

  test('Missing lowercase triggers complexity error', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('UPPERCASE1@PASS');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('UPPERCASE1@PASS');
  });

  test('Missing digit triggers complexity error', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('NoDigit@Password');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('NoDigit@Password');
  });

  test('Missing special char triggers complexity error', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('StrongPass123');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('StrongPass123');
  });

  test('Below minimum length triggers complexity error', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('Short1@');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('Short1@');
  });

  test('Only special characters triggers complexity error', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('@#$%^&*!');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('@#$%^&*!');
  });

  test('Empty password submission triggers required field error', async ({ page }) => {
    const input = getPasswordInput(page);
    await input.fill('');
    await getSubmitButton(page).click();
    await expect(page.locator('body')).not.toContainText('');
  });
});
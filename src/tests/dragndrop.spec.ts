import { test, expect, Locator } from '@playwright/test';

const BASE_URL = process.env.DRAGNDROP_APP_URL || 'http://localhost:3000';

async function getSquares(page): Promise<Locator[]> {
  const byTest = page.locator('[data-testid="box"], [data-testid="square"]');
  if (await byTest.count() >= 2) {
    return [byTest.nth(0), byTest.nth(1)];
  }
  const byClass = page.locator('.box, .square');
  if (await byClass.count() >= 2) {
    return [byClass.nth(0), byClass.nth(1)];
  }
  const allDivs = page.locator('div');
  return [allDivs.nth(0), allDivs.nth(1)];
}

async function getSmiley(page): Promise<Locator> {
  const byTest = page.locator('[data-testid="smiley"]');
  if (await byTest.count() > 0) return byTest.first();

  const image = page.locator('img[alt*="smile" i], img[src*="smile" i]');
  if (await image.count() > 0) return image.first();

  return page.locator('img').first();
}

async function expectDroppedText(square: Locator) {
  await expect(square).toContainText('Dropped!');
}

async function expectNotDroppedText(square: Locator) {
  await expect(square).not.toContainText('Dropped!');
}

// Boxes

test.describe('Drag and Drop - Boxes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Identify draggable bottom square', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    await expect(bottom).toBeVisible();
    await expect(bottom).toHaveAttribute('draggable', /true|1/);
  });

  test('Drag bottom square to top square and drop shows text', async ({ page }) => {
    const [top, bottom] = await getSquares(page);

    await bottom.dragTo(top);
    await expectDroppedText(top);
  });

  test('Verify drop completion text appears in top square', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    await bottom.dragTo(top);
    await expectDroppedText(top);
  });

  test('Verify bottom square state after drop (used/disabled)', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    await bottom.dragTo(top);

    const isDisabled = (await bottom.getAttribute('draggable')) === 'false' || await bottom.getAttribute('aria-disabled') === 'true';
    const isHidden = !(await bottom.isVisible());
    expect(isDisabled || isHidden).toBeTruthy();
  });

  test('No second drag allowed after first drop (one-time use)', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    await bottom.dragTo(top);
    await expectDroppedText(top);

    // attempt second drag
    await bottom.dragTo(top);

    // top should still be dropped once
    await expectDroppedText(top);
  });

  test('Refresh and retry preserves single-drop constraint', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    await bottom.dragTo(top);
    await expectDroppedText(top);

    await page.reload();
    const [top2, bottom2] = await getSquares(page);
    await bottom2.dragTo(top2);
    await expectDroppedText(top2);
  });

  test('Drag to wrong location does not trigger dropped', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    const outside = page.locator('body');

    await bottom.dragTo(outside);
    await expectNotDroppedText(top);
  });

  test('Drag without release does not complete drop', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    await bottom.hover();
    await page.mouse.down();
    await page.mouse.move(100, 100);
    // Intentionally not mouse.up()
    await expectNotDroppedText(top);
    await page.mouse.up();
  });

  test('Top square is not draggable', async ({ page }) => {
    const [top] = await getSquares(page);
    const draggable = await top.getAttribute('draggable');
    expect(draggable).not.toBe('true');
  });
});

// Images

test.describe('Drag and Drop - Images', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Identify smiley element in bottom square', async ({ page }) => {
    const smiley = await getSmiley(page);
    await expect(smiley).toBeVisible();
  });

  test('Drag smiley to top square and show dropped', async ({ page }) => {
    const [top] = await getSquares(page);
    const smiley = await getSmiley(page);

    await smiley.dragTo(top);
    await expectDroppedText(top);
  });

  test('Smiley moves with drag and new location reflects drop', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    const smiley = await getSmiley(page);

    await smiley.dragTo(top);
    await expect(top.locator('img')).toBeVisible();

    await top.locator('img').dragTo(bottom);
    await expect(bottom.locator('img')).toBeVisible();
  });

  test('Multiple drag cycles between squares works', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    const smiley = await getSmiley(page);

    await smiley.dragTo(top);
    await expect(top.locator('img')).toBeVisible();
    await top.locator('img').dragTo(bottom);
    await expect(bottom.locator('img')).toBeVisible();
  });

  test('Empty square is empty after moving smiley', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    const smiley = await getSmiley(page);

    await smiley.dragTo(top);
    await expect(bottom.locator('img')).not.toBeVisible();
  });

  test('Verify bottom square initially has smiley', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    const initialSmiley = bottom.locator('img[alt*="smile" i], img[src*="smile" i]');

    await expect(initialSmiley).toBeVisible();
  });

  test('Drag smiley to wrong location (outside) returns it', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    const smiley = await getSmiley(page);

    await smiley.dragTo(page.locator('body'));
    await expect(bottom.locator('img')).toBeVisible();
  });

  test('Drag incomplete drop returns to original position', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    const smiley = await getSmiley(page);

    await smiley.hover();
    await page.mouse.down();
    await page.mouse.move(50, 50);
    await page.mouse.up();

    await expect(bottom.locator('img')).toBeVisible();
  });

  test('Cannot drag empty top square', async ({ page }) => {
    const [top] = await getSquares(page);
    await expect(top.locator('img')).not.toBeEnabled();
  });

  test('Only one smiley exists', async ({ page }) => {
    await expect(page.locator('img[alt*="smile" i], img[src*="smile" i]')).toHaveCount(1);
  });

  test('Rapid successive drags handle gracefully', async ({ page }) => {
    const [top, bottom] = await getSquares(page);
    let smiley = await getSmiley(page);

    for (let i = 0; i < 3; i++) {
      await smiley.dragTo(top);
      await expectDroppedText(top);
      await top.locator('img').dragTo(bottom);
      smiley = await getSmiley(page);
      await expect(bottom.locator('img')).toBeVisible();
    }
  });
});
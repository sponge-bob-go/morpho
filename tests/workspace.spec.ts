import { test, expect } from '@playwright/test';

test.describe('workspace app', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('navigates with the keyboard, the command palette and the agent composer', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/app.html');
    await expect(page.getByRole('option', { selected: true })).toContainText('FERN');

    await page.keyboard.press('j');
    await expect(page.getByRole('option', { selected: true })).toContainText('LICHEN');

    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Поиск и команды' });
    await expect(palette).toBeVisible();
    await page.keyboard.type('рост объёма fern');
    await page.keyboard.press('Enter');
    await expect(palette).toBeHidden();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(
      'Рост объёма FERN отражает новый спрос',
    );

    await page.keyboard.press('Control+l');
    await expect(page.getByLabel('Сообщение агенту')).toBeFocused();
    await page.getByLabel('Сообщение агенту').fill('Что изменилось?');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Это демонстрационный ответ', { exact: false })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('collapses into a single column on a phone', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto('/app.html');
    await page.locator('[data-row="SIG-141"]').tap();
    await expect(page.getByRole('heading', { level: 2 })).toContainText('Активность');
    await page.getByRole('button', { name: 'Назад к списку' }).tap();
    await expect(page.locator('[data-row="SIG-141"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await context.close();
  });
});

test.describe('workspace botany', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('grows the signal meadow and the thesis vine', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/app.html');
    await expect(page.getByRole('option', { selected: true })).toContainText('FERN');

    await page.keyboard.press('v');
    const meadow = page.getByRole('listbox', { name: 'Луг сигналов' });
    await expect(meadow.getByRole('option')).toHaveCount(5);
    await meadow.getByRole('option', { name: /GROVE/ }).click();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(
      'Ликвидность выросла, объём остался прежним',
    );
    await expect(page.getByText('Бабочка сидит на растении')).toContainText('FERN');

    await page.keyboard.press('v');
    await expect(page.getByRole('listbox', { name: 'Сигналы' })).toBeVisible();

    await page.keyboard.press('g');
    await page.keyboard.press('t');
    await expect(page.getByRole('img', { name: /Лоза гипотезы: 7 событий/ })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

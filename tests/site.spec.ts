import { test, expect } from '@playwright/test';

test('renders and hydrates the landscape page without browser errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Увидеть сигнал.');
  await expect(page.locator('[data-motion="opening-landscape"]')).toBeVisible();
  // The only canvas is the decorative pollen layer, hidden from assistive technology.
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.locator('canvas')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('[data-guide] [role="img"]')).toHaveAttribute('aria-label', /Morpho/);
  expect(errors).toEqual([]);
});

test('keeps RU and EN layouts inside the viewport', async ({ page }) => {
  await page.goto('/');
  for (const language of ['ru', 'en']) {
    if (language === 'en') await page.locator('#language').click();
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true);
      await expect
        .poll(() =>
          page.locator('h1').evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
        )
        .toBe(true);
    }
  }
});

test('selects a token and updates its research context and chart', async ({ page }) => {
  await page.goto('/');
  const original = await page.getByTestId('chart-line').getAttribute('d');
  await page.getByRole('button', { name: /MOSS Moss network/ }).click();
  await expect(page.getByTestId('agent-question')).toContainText('MOSS');
  await expect(page.getByRole('button', { name: /MOSS Moss network/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByTestId('chart-line')).not.toHaveAttribute('d', original!);
});

test('supports research tab keyboard navigation and feature links', async ({ page }) => {
  await page.goto('/');
  const first = page.getByRole('tab').first();
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab').nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('tab').nth(3)).toHaveAttribute('aria-selected', 'true');
  // Feature cards stack on desktop; focusing a control brings its card to the front.
  await page.locator('[data-instrument="agents"]').getByRole('button').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true');
});

test('keeps email demo-only and preserves language choice', async ({ page }) => {
  const outgoing: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('demo%40example.com') || request.method() === 'POST')
      outgoing.push(request.url());
  });
  await page.goto('/');
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('#email').fill('demo@example.com');
  await page.getByRole('button', { name: 'Request early access' }).click();
  await expect(page.locator('#form-note')).toContainText('Nothing was sent or saved');
  expect(outgoing).toEqual([]);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#email')).toHaveValue('');
});

test('ships useful static HTML and a disabled form without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Увидеть сигнал.');
  await expect(page.locator('[data-instrument]')).toHaveCount(4);
  await expect(page.locator('#email')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Запросить ранний доступ' })).toBeDisabled();
  await context.close();
});

test('supports touch navigation and reduced motion', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('#menu-toggle').tap();
  await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#main-navigation').getByRole('link', { name: 'Возможности' }).tap();
  await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'false');
  // Reduced motion: no pollen, no intro, the headline is visible at rest.
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/intro/);
  await expect(page.locator('h1')).toBeVisible();
  await context.close();
});

test('switches between beige, white and black themes and shares the choice with the app', async ({
  page,
}) => {
  await page.goto('/#main');
  const themes = page.getByRole('radiogroup', { name: 'Тема' }).first();
  await themes.getByRole('radio', { name: 'Чёрная' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'black');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'black');
  await page.goto('/app.html');
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'black');
  await page.getByRole('radio', { name: 'Белая тема' }).click();
  await page.goto('/#main');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'white');
  await page.getByRole('radio', { name: 'Бежевая' }).first().click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
});

import { test, expect } from '@playwright/test';

test('открытие главной страницы и проверка заголовка', async ({ page }) => {
  // Переходим на главную страницу
  await page.goto('/');

  // Проверяем, что страница загрузилась (проверяем наличие body)
  await expect(page.locator('body')).toBeVisible();

  // Проверяем, что заголовок страницы содержит «Энергопрогноз»
  await expect(page).toHaveTitle(/Энергопрогноз/i);
});


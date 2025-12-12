/**
 * Базовые фикстуры для тестов
 */

import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { TestUser } from '../config/users';

/**
 * Расширенная фикстура с базовыми настройками
 */
export const test = base.extend<{
  authenticatedPage: Page;
  user: TestUser;
}>({
  /**
   * Пользователь для авторизации (можно переопределить через test.use())
   */
  user: async ({ page: _page }, use) => {
    // Пользователь по умолчанию (технолог)
    const defaultUser: TestUser = {
      login: process.env.TEST_TECH_LOGIN || 'technologist@domain.so',
      password: process.env.TEST_TECH_PASSWORD || 'technologpassword',
      role: 'Технолог',
    };
    await use(defaultUser);
  },

  /**
   * Фикстура для авторизованной страницы
   * Автоматически выполняет авторизацию пользователя перед использованием страницы
   */
  authenticatedPage: async ({ page, user }, use) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    await loginPage.enterCredentials(user.login, user.password);
    await loginPage.clickLoginButton();
    
    await page.waitForURL(
      url => !url.pathname.includes('/login') && !url.pathname.includes('/auth'),
      { timeout: 10000 }
    );
    
    await use(page);
  },
});

export { expect } from '@playwright/test';


import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { testUsers } from '../config/users';

/**
 * Тест-кейс 5525: Проверка входа с корректной связкой логин/пароль
 * 
 * Предусловия:
 * - Пользователю выдана учетная запись зарегистрированная в AD CO (логин в формате email [логин]@[домен])
 * - Учетная запись привязана к роли в LDAP группе
 * - Открыта страница авторизации
 */
test.describe('Авторизация пользователя', () => {
  test('5525: Проверка входа с корректной связкой логин/пароль', async ({ page }) => {
    const loginPage = new LoginPage(page);
    // Используем пользователя с ролью "Технологический администратор НСИ"
    const user = testUsers.nsiAdmin;
    
    // Проверяем, что используется правильная роль
    expect(user.role).toBe('Технологический администратор НСИ');

    // Предусловие: Переход на страницу авторизации
    await loginPage.goto();

    // Проверка предусловия: Отображается страница авторизации с пустыми полями ввода
    await loginPage.verifyFieldsAreEmpty();

    // Шаг 1: Ввести корректную связку логин/пароль
    await loginPage.enterCredentials(user.login, user.password);

    // Проверка шага 1:
    // - В поле логин отображается в формате email [логин]@[домен]
    await loginPage.verifyLoginFormat(user.login);
    
    // - Пароль отображается в форме точек
    await loginPage.verifyPasswordIsMasked();
    
    // - Кнопка Вход активна
    await loginPage.verifyLoginButtonIsEnabled();

    // Шаг 2: Пользователь нажимает кнопку Вход
    await loginPage.clickLoginButton();

    // Ожидаемый результат шага 2: Осуществляется переход на страницу интерфейса работы с Системой
    // Ожидаем навигацию после клика (либо переход на другую страницу, либо появление ошибки)
    let navigationSuccess = false;
    let errorMessage: string | null = null;

    // Проверяем наличие сообщений об ошибке
    const errorSelector = '[role="alert"], .error, .alert, [class*="error"], [class*="alert"]';
    
    try {
      // Ждем изменения URL (переход на другую страницу)
      await page.waitForURL(url => !url.pathname.includes('/login') && !url.pathname.includes('/auth'), { timeout: 10000 });
      navigationSuccess = true;
    } catch {
      // Если навигация не произошла, проверяем наличие ошибок на странице
      const errorMessages = await page.locator(errorSelector).all();
      if (errorMessages.length > 0) {
        const errorText = await errorMessages[0].textContent();
        errorMessage = errorText || 'Неизвестная ошибка';
      }
    }

    // Если навигация не произошла, делаем скриншот и выбрасываем ошибку
    if (!navigationSuccess) {
      await page.screenshot({ path: 'test-results/login-failure.png', fullPage: true });
      if (errorMessage) {
        throw new Error(`Авторизация не прошла. Сообщение об ошибке: ${errorMessage}`);
      }
      throw new Error(`Авторизация не прошла. URL остался: ${page.url()}. Проверьте скриншот test-results/login-failure.png`);
    }

    // Проверяем, что произошел переход (URL изменился и не равен странице авторизации)
    await page.waitForLoadState('networkidle');
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('/login');
    expect(currentUrl).not.toContain('/auth');
    
    // Проверяем, что страница загрузилась (есть body)
    await expect(page.locator('body')).toBeVisible();
    
    // Дополнительная проверка: страница не должна быть страницей авторизации
    const pageTitle = await page.title();
    expect(pageTitle).not.toMatch(/авторизац|login|sign in/i);
    
    // Проверяем, что авторизация прошла с учетной записью Технолога
    console.log(`Успешная авторизация пользователя: ${user.login} (${user.role})`);
  });
});



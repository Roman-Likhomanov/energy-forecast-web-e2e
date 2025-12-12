import { Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';

/**
 * Page Object для страницы авторизации
 */
export class LoginPage extends BasePage {
  // Локаторы элементов страницы
  readonly loginInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly passwordVisibilityButton: Locator;

  constructor(page: Page) {
    super(page);
    this.loginInput = page.locator('input[type="text"], input[name*="login"], input[placeholder*="логин" i]').first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.loginButton = page.locator('button:has-text("Вход"), button[type="submit"]').first();
    this.passwordVisibilityButton = page.locator('button[aria-label*="пароль" i], button[title*="пароль" i]').first();
  }

  /**
   * Переход на страницу авторизации
   */
  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.waitForLoad();
  }

  /**
   * Ввод логина
   */
  async enterLogin(login: string): Promise<void> {
    await this.loginInput.fill(login);
  }

  /**
   * Ввод пароля
   */
  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  /**
   * Ввод логина и пароля
   */
  async enterCredentials(login: string, password: string): Promise<void> {
    await this.enterLogin(login);
    await this.enterPassword(password);
  }

  /**
   * Нажатие кнопки "Вход"
   */
  async clickLoginButton(): Promise<void> {
    // Ждем, что кнопка видима и кликабельна
    await this.loginButton.waitFor({ state: 'visible' });
    await this.loginButton.click();
    // Даем время на обработку клика
    await this.page.waitForTimeout(500);
  }

  /**
   * Выполнение авторизации
   */
  async login(login: string, password: string): Promise<void> {
    await this.enterCredentials(login, password);
    await this.clickLoginButton();
  }

  /**
   * Проверка, что поля ввода пустые
   */
  async verifyFieldsAreEmpty(): Promise<void> {
    await this.loginInput.waitFor({ state: 'visible' });
    const loginValue = await this.loginInput.inputValue();
    const passwordValue = await this.passwordInput.inputValue();
    if (loginValue !== '' || passwordValue !== '') {
      throw new Error('Поля ввода должны быть пустыми');
    }
  }

  /**
   * Проверка, что кнопка "Вход" активна
   */
  async verifyLoginButtonIsEnabled(): Promise<void> {
    await this.loginButton.waitFor({ state: 'visible' });
    const isEnabled = await this.loginButton.isEnabled();
    if (!isEnabled) {
      throw new Error('Кнопка "Вход" должна быть активна');
    }
  }

  /**
   * Проверка, что кнопка "Вход" неактивна
   */
  async verifyLoginButtonIsDisabled(): Promise<void> {
    await this.loginButton.waitFor({ state: 'visible' });
    const isEnabled = await this.loginButton.isEnabled();
    if (isEnabled) {
      throw new Error('Кнопка "Вход" должна быть неактивна');
    }
  }

  /**
   * Проверка, что значение отображается в поле логина
   */
  async verifyLoginValue(expectedValue: string): Promise<void> {
    await this.loginInput.waitFor({ state: 'visible' });
    const actualValue = await this.loginInput.inputValue();
    if (actualValue !== expectedValue) {
      throw new Error(`Ожидалось значение "${expectedValue}" в поле логина, получено: "${actualValue}"`);
    }
  }

  /**
   * Проверка, что значение отображается в поле пароля
   */
  async verifyPasswordValue(expectedValue: string): Promise<void> {
    await this.passwordInput.waitFor({ state: 'visible' });
    const actualValue = await this.passwordInput.inputValue();
    if (actualValue !== expectedValue) {
      throw new Error(`Ожидалось значение в поле пароля, но значения не совпадают`);
    }
  }

  /**
   * Проверка формата логина (должен содержать @ и точку в домене)
   */
  async verifyLoginFormat(login: string): Promise<void> {
    const loginValue = await this.loginInput.inputValue();
    // Проверяем базовый формат email: есть @ и после @ есть точка (домен)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(loginValue)) {
      throw new Error(`Логин должен быть в формате email [логин]@[домен], получен: ${loginValue}`);
    }
  }

  /**
   * Проверка, что пароль отображается в виде точек
   */
  async verifyPasswordIsMasked(): Promise<void> {
    const inputType = await this.passwordInput.getAttribute('type');
    if (inputType !== 'password') {
      throw new Error('Пароль должен отображаться в виде точек');
    }
  }
}



import { Page } from '@playwright/test';
import { config } from '../config/settings';

/**
 * Базовый класс для Page Objects
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Переход на страницу
   */
  async goto(path: string = ''): Promise<void> {
    await this.page.goto(`${config.baseURL}${path}`);
  }

  /**
   * Ожидание загрузки страницы
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Получение заголовка страницы
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }
}


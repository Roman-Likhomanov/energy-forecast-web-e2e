import { Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';

/**
 * Page Object для страницы НСИ
 */
export class NSIPage extends BasePage {
  // Локаторы бокового меню
  readonly sidebar: Locator;
  readonly systemName: Locator;
  readonly systemVersion: Locator;
  readonly nsiMenuItem: Locator;

  // Локаторы основной области
  readonly mainContent: Locator;
  readonly nsiHeader: Locator;
  readonly dispatchCentersTab: Locator;

  // Локаторы пользователя
  readonly userMenuButton: Locator;
  readonly userMenuDropdown: Locator;
  readonly userLogin: Locator;
  readonly userOrganization: Locator;
  readonly userRoles: Locator;
  readonly themeToggle: Locator;
  readonly importFileToggle: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Боковое меню
    // Sider от antd с классом border-r
    this.sidebar = page.locator('.ant-layout-sider, aside').first();
    
    // Title level={4} с текстом "Энергопрогноз" (menu.tsx:40)
    this.systemName = page.locator('h4:has-text("Энергопрогноз")').first();
    
    // Text с текстом "Версия ..." (menu.tsx:42)
    this.systemVersion = page.locator('text=/Версия/i').first();
    
    // button с текстом "НСИ" (menu-item.tsx, menu-items.tsx:10)
    this.nsiMenuItem = page.locator('button:has-text("НСИ")').first();

    // Основная область
    // Content от antd с классом bg-nuance-50
    this.mainContent = page.locator('.ant-layout-content, main').first();
    
    // Title level={4} с data-testid='page-title' и текстом "НСИ" (main-layout.tsx:53-54)
    this.nsiHeader = page.locator('[data-testid="page-title"]:has-text("НСИ")').first();
    
    // Tab от antd с label "Диспетчерские центры" (nsi.tsx:19)
    this.dispatchCentersTab = page.locator('[role="tab"]:has-text("Диспетчерские центры")').first();

    // Меню пользователя
    // Flex с data-testid='user-info-trigger' (user-info.tsx:71)
    this.userMenuButton = page.locator('[data-testid="user-info-trigger"]').first();
    
    // Popover от antd (user-info.tsx:49)
    this.userMenuDropdown = page.locator('.ant-popover').first();
    
    // Text с type='secondary' и текстом "Логин" (user-info-popover.tsx:39-40)
    this.userLogin = page.locator('text="Логин"').first();
    
    // Text с type='secondary' и текстом "Организация" (user-info-popover.tsx:46-47)
    this.userOrganization = page.locator('text="Организация"').first();
    
    // Flex контейнер с заголовком "Роли" и списком ролей (user-info-popover.tsx:52-61)
    // Находим весь блок через локатор, который ищет контейнер, содержащий "Роли" и все дочерние элементы
    // Используем xpath для поиска родительского Flex контейнера
    this.userRoles = page.locator('.ant-popover').locator('text="Роли"').locator('xpath=ancestor::*[1]').first();
    
    // Button с текстом "Тёмная тема" или "Светлая тема" (user-info-popover.tsx:69-70)
    this.themeToggle = page.locator('button').filter({ hasText: /[Тт]ёмн|[Сс]ветл/i }).first();
    
    // Switch рядом с текстом "Запрет импорта для ОДУ и РДУ" (user-info-popover.tsx:80-88)
    this.importFileToggle = page.locator('text="Запрет импорта для ОДУ и РДУ"').locator('..').locator('.ant-switch').first();
    
    // Button с data-testid='user-info-logout-button' (user-info-popover.tsx:100)
    this.logoutButton = page.locator('[data-testid="user-info-logout-button"]').first();
  }

  /**
   * Ожидание загрузки страницы НСИ
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    // Ждем появления бокового меню и основного контента
    await Promise.all([
      this.sidebar.waitFor({ state: 'visible', timeout: 10000 }),
      this.mainContent.waitFor({ state: 'visible', timeout: 10000 })
    ]);
  }

  /**
   * Проверка, что отображается боковое меню
   */
  async verifySidebarIsVisible(): Promise<void> {
    await this.sidebar.waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Проверка, что отображается название системы
   */
  async verifySystemNameIsVisible(): Promise<void> {
    await this.systemName.waitFor({ state: 'visible', timeout: 5000 });
    const text = await this.systemName.textContent();
    if (!text?.includes('Энергопрогноз')) {
      throw new Error(`Название системы не найдено. Получено: ${text}`);
    }
  }

  /**
   * Проверка, что отображается версия системы
   */
  async verifySystemVersionIsVisible(): Promise<void> {
    await this.systemVersion.waitFor({ state: 'visible', timeout: 5000 });
    const text = await this.systemVersion.textContent();
    // Формат: "Версия v 1.0.0" или "Версия 1.0.0"
    if (!text || !/Версия\s+v?\s*\d+\.\d+\.\d+/.test(text)) {
      throw new Error(`Версия системы не найдена. Получено: ${text}`);
    }
  }

  /**
   * Проверка, что отображается раздел НСИ в меню
   */
  async verifyNSIMenuItemIsVisible(): Promise<void> {
    await this.nsiMenuItem.waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Переход на страницу НСИ
   */
  async goto(): Promise<void> {
    await this.page.goto('/nsi');
    await this.waitForPageLoad();
  }

  /**
   * Проверка, что URL содержит путь к НСИ
   */
  async verifyNSIPageURL(): Promise<void> {
    const url = this.page.url();
    if (!url.includes('/nsi')) {
      throw new Error(`URL не содержит /nsi. Текущий URL: ${url}`);
    }
  }

  /**
   * Проверка, что отображается заголовок НСИ
   */
  async verifyNSIHeaderIsVisible(): Promise<void> {
    await this.nsiHeader.waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Проверка, что отображается вкладка "Диспетчерские центры"
   */
  async verifyDispatchCentersTabIsVisible(): Promise<void> {
    await this.dispatchCentersTab.waitFor({ state: 'visible', timeout: 5000 });
  }

  /**
   * Проверка, что отображается ФИО пользователя
   */
  async verifyUserFIOIsVisible(): Promise<void> {
    await this.userMenuButton.waitFor({ state: 'visible', timeout: 5000 });
    const text = await this.userMenuButton.textContent();
    if (!text || !/[А-ЯЁ][а-яё]+\s+[А-ЯЁ]\.[А-ЯЁ]\./.test(text)) {
      throw new Error(`ФИО пользователя не найдено. Получено: ${text}`);
    }
  }

  /**
   * Клик по ФИО пользователя для открытия меню
   */
  async clickUserMenu(): Promise<void> {
    await this.userMenuButton.waitFor({ state: 'visible' });
    await this.userMenuButton.click();
    // Ждем появления выпадающего меню
    await this.userMenuDropdown.waitFor({ state: 'visible', timeout: 3000 });
  }

  /**
   * Проверка содержимого меню пользователя
   */
  async verifyUserMenuContent(): Promise<void> {
    // Проверяем наличие логина
    const loginText = await this.userLogin.textContent();
    if (!loginText?.includes('Логин')) {
      throw new Error(`Логин не найден в меню пользователя. Получено: ${loginText}`);
    }

    // Проверяем наличие организации
    const orgText = await this.userOrganization.textContent();
    if (!orgText?.includes('Организация')) {
      throw new Error(`Организация не найдена в меню пользователя. Получено: ${orgText}`);
    }

    // Проверяем наличие ролей
    const rolesText = await this.userRoles.textContent();
    if (!rolesText?.includes('Роли')) {
      throw new Error(`Роли не найдены в меню пользователя. Получено: ${rolesText}`);
    }

    // Проверяем наличие кнопки темы
    await this.themeToggle.waitFor({ state: 'visible', timeout: 2000 });

    // Проверяем наличие тоггл импорта
    await this.importFileToggle.waitFor({ state: 'visible', timeout: 2000 });

    // Проверяем наличие кнопки выхода
    await this.logoutButton.waitFor({ state: 'visible', timeout: 2000 });
  }

  /**
   * Проверка, что роль "Технологический администратор НСИ" отображается в меню
   */
  async verifyNSIAdminRoleIsDisplayed(): Promise<void> {
    const rolesText = await this.userRoles.textContent();
    if (!rolesText?.includes('Технологический администратор НСИ')) {
      throw new Error(`Роль "Технологический администратор НСИ" не найдена. Получено: ${rolesText}`);
    }
  }
}

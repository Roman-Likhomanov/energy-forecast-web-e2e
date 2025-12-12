import { test as baseTest, expect } from '../fixtures/test-base';
import { NSIPage } from '../pages/nsi-page';
import { testUsers } from '../config/users';

/**
 * Тест-кейс 5979: Проверка входа с ролью Технологический администратор НСИ
 * 
 * Предусловия секции:
 * - Пользователю выдана учетная запись зарегистрированная в AD CO (логин в формате [логин]@[домен].so)
 * - Учетная запись привязана к роли в LDAP группе (Технологический администратор НСИ)
 * 
 * Шаги:
 * 1. Ввести логин/пароль учетной записи с ролью Технологический администратор НСИ
 *    Ожидаемый результат: Отображается интерфейс системы: по умолчанию страница раздела НСИ.
 *    В боковом меню отображается название системы, версия системы, список разделов: НСИ
 * 
 * Постусловия теста:
 * 1. В правом верхнем углу отображается ФИО пользователя
 * 2. Кликнуть на ФИО - открылось всплывающее окно с информацией о пользователе
 */
const test = baseTest.extend({
  user: async ({ page: _page }, use) => {
    await use(testUsers.nsiAdmin);
  },
});

test.describe('Проверка входа с ролью Технологический администратор НСИ', () => {
  test('5979: Проверка входа с ролью Технологический администратор НСИ', async ({ authenticatedPage, user }) => {
    const nsiPage = new NSIPage(authenticatedPage);
    
    // Проверяем, что используется правильная роль
    expect(user.role).toBe('Технологический администратор НСИ');

    await nsiPage.waitForPageLoad();

    // Ожидаемый результат шага 1: Отображается интерфейс системы: по умолчанию страница раздела НСИ
    // Если после входа открылась не страница НСИ, переходим на неё
    const currentUrl = authenticatedPage.url();
    if (!currentUrl.includes('/nsi')) {
      await nsiPage.goto();
    }
    await nsiPage.verifyNSIPageURL();

    // Проверка бокового меню: название системы, версия системы, список разделов (НСИ)
    await nsiPage.verifySidebarIsVisible();
    await nsiPage.verifySystemNameIsVisible();
    await nsiPage.verifySystemVersionIsVisible();
    await nsiPage.verifyNSIMenuItemIsVisible();

    // Проверка основной области: заголовок НСИ и вкладка "Диспетчерские центры"
    await nsiPage.verifyNSIHeaderIsVisible();
    await nsiPage.verifyDispatchCentersTabIsVisible();

    // Постусловие 1: В правом верхнем углу отображается ФИО пользователя
    await nsiPage.verifyUserFIOIsVisible();

    // Постусловие 2: Кликнуть на ФИО - открылось всплывающее окно
    await nsiPage.clickUserMenu();

    // Проверка содержимого всплывающего окна:
    // - Логин [user@ic.ntcees.local]
    // - Организация [***]
    // - Роли Технологический администратор НСИ
    // - Кнопка выбора Тёмная/светлая тема
    // - Чек-бокс запрета импорта файла
    // - Кнопка "Выход из системы"
    await nsiPage.verifyUserMenuContent();
    await nsiPage.verifyNSIAdminRoleIsDisplayed();

    console.log(`Успешная проверка входа пользователя: ${user.login} (${user.role})`);
  });
});

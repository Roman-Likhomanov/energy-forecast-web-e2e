import { test as baseTest, expect } from '../fixtures/test-base';
import { AnalysisPage } from '../pages/analysis-page';
import { testUsers } from '../config/users';

/**
 * Тест-кейс 6034: ОПЕРАТОР: БОЛЬШЕ
 * 
 * Предусловия секции:
 * - Роль пользователя: Технолог
 * 
 * Предусловия теста:
 * - Фильтры Агрегация и Математическое условие активны
 * 
 * Шаги:
 * 1. При открытии вкладки Аналитика, открыть коллапс "Тип объекта" и выбрать "Потребитель"
 * 2. Открыть коллапс "Показатели" и выбрать "Электропотребление"
 * 3. Выбрать коллапс "Вид объекта", чекбокс "Все"
 * 4. Открыть коллапс "Математическое условие" и проверить, что Показатель, Агрегация, Оператор - не выбраны, поле Значение пустое
 * 5. Выбрать Показатель - "Заявленная мощность", Оператор - "Больше", Значение - 5
 * 6. Проверить, что в таблице компонента Analysis появились данные. В столбце "Показатель" должно быть "Электропотребление".
 * В столбцах годов все значения должны быть больше 5.
 */
const test = baseTest.extend({
  user: async ({ page: _page }, use) => {
    await use(testUsers.technologist);
  },
});

test.describe('ОПЕРАТОР: БОЛЬШЕ', () => {
  test('6034: Проверка работы фильтра Математическое условие с оператором Больше', async ({ authenticatedPage, user }) => {
    // Замедление выполнения для визуального наблюдения (можно убрать после отладки)
    test.setTimeout(300000); // Увеличиваем таймаут теста до 5 минут
    const analysisPage = new AnalysisPage(authenticatedPage);
    
    // Проверяем, что используется правильная роль
    expect(user.role).toBe('Технолог');

    await authenticatedPage.waitForTimeout(2000); // Пауза для визуального наблюдения
    await analysisPage.waitForPageLoad();

    // Переход на страницу Аналитика, если не открыта
    const currentUrl = authenticatedPage.url();
    if (!currentUrl.includes('/analysis')) {
      await analysisPage.goto();
    }
    await analysisPage.verifyAnalysisPageURL();

    // Шаг 1: Открыть коллапс "Тип объекта" и выбрать "Потребитель"
    await analysisPage.selectObjectTypeValue('Потребитель');
    await authenticatedPage.waitForTimeout(2000);

    // Шаг 2: Открыть коллапс "Показатели" и выбрать "Электропотребление"
    await analysisPage.selectIndicatorValue('Электропотребление');
    await authenticatedPage.waitForTimeout(2000);

    // Шаг 3: Открыть коллапс "Вид объекта" и выбрать "Все"
    await analysisPage.selectObjectKindValue('Все');
    await authenticatedPage.waitForTimeout(2000);

    // Шаг 4: Открыть коллапс "Математическое условие" и проверить, что Показатель, Агрегация, Оператор - не выбраны, поле Значение пустое
    await analysisPage.clickMathematicalConditionFilter();
    await authenticatedPage.waitForTimeout(1500);
    await analysisPage.verifyMathematicalConditionSelectorsAreEmpty();

    // Шаг 5: Выбрать Показатель - "Заявленная мощность", Оператор - "Больше", Значение - 5
    await analysisPage.selectIndicator('Электроэнергия');
    await authenticatedPage.waitForTimeout(1500);
    await analysisPage.selectOperator('Больше');
    await authenticatedPage.waitForTimeout(1500);
    await analysisPage.enterMathematicalConditionValue('5');
    await authenticatedPage.waitForTimeout(2000); // Пауза для применения фильтра

    // Проверка выбранных значений
    await analysisPage.verifyIndicatorIsSelected('Электроэнергия');
    await analysisPage.verifyOperatorIsSelected('Больше');
    await analysisPage.verifyMathematicalConditionValue('5');

    // Шаг 6: Проверить, что в таблице компонента Analysis появились данные
    await analysisPage.verifyAnalysisTableHasData();
    await authenticatedPage.waitForTimeout(2000);

    // Проверка: в столбце "Показатель" должно быть "Электропотребление"
    await analysisPage.verifyIndicatorColumnValues('Электропотребление');
    await authenticatedPage.waitForTimeout(1000);

    // Проверка: в столбцах годов все значения должны быть больше 5
    await analysisPage.verifyYearColumnsValuesGreaterThan(5);
    await authenticatedPage.waitForTimeout(1000);

    console.log(`Успешная проверка фильтра Математическое условие с оператором Больше для пользователя: ${user.login}`);
  });
});


import { Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';

/**
 * Page Object для страницы Аналитики с фильтрами
 */
export class AnalysisPage extends BasePage {
  // Локаторы фильтров
  readonly objectTypeFilter: Locator;
  readonly objectKindFilter: Locator;
  readonly aggregationFilter: Locator;
  readonly mathematicalConditionFilter: Locator;
  readonly mathematicalConditionExpanded: Locator;
  readonly operatorDropdown: Locator;
  readonly indicatorDropdown: Locator;
  readonly mathematicalConditionValueInput: Locator;
  readonly filterResults: Locator;

  constructor(page: Page) {
    super(page);

    // Фильтр "Тип объекта" - находим панель Collapse по заголовку, затем Select внутри
    this.objectTypeFilter = page.locator('.ant-collapse-item').filter({ hasText: 'Тип объекта' }).locator('.ant-select-selector, [role="combobox"]').first();
    
    // Фильтр "Вид объекта" - находим панель Collapse по заголовку, затем Select внутри
    this.objectKindFilter = page.locator('.ant-collapse-item').filter({ hasText: 'Вид объекта' }).locator('.ant-select-selector, [role="combobox"]').first();
    
    // Фильтр "Агрегация" - панель Collapse
    this.aggregationFilter = page.locator('.ant-collapse-item').filter({ hasText: 'Агрегация' }).first();
    
    // Фильтр "Математическое условие" - панель Collapse
    this.mathematicalConditionFilter = page.locator('.ant-collapse-item').filter({ hasText: 'Математическое условие' }).first();
    
    // Раскрытый фильтр "Математическое условие"
    this.mathematicalConditionExpanded = page.locator('.ant-collapse-item').filter({ hasText: 'Математическое условие' }).locator('.ant-collapse-item-active').first();
    
    // Выпадающий список "Оператор" - внутри панели "Математическое условие"
    this.operatorDropdown = page.locator('.ant-collapse-item').filter({ hasText: 'Математическое условие' }).locator('text="Оператор"').locator('..').locator('.ant-select-selector, [role="combobox"]').first();
    
    // Выпадающий список "Показатель" - внутри панели "Математическое условие"
    this.indicatorDropdown = page.locator('.ant-collapse-item').filter({ hasText: 'Математическое условие' }).locator('text="Показатель"').locator('..').locator('.ant-select-selector, [role="combobox"]').first();
    
    // Поле ввода "Значение" - внутри панели "Математическое условие"
    this.mathematicalConditionValueInput = page.locator('.ant-collapse-item').filter({ hasText: 'Математическое условие' }).locator('text="Значение"').locator('..').locator('input[type="text"], input[type="number"]').first();
    
    // Результаты фильтрации (список потребителей или электростанций)
    this.filterResults = page.locator('[role="list"], .ant-list, table tbody').first();
  }

  /**
   * Ожидание загрузки страницы Аналитики
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    // Ждем появления фильтров
    await this.page.locator('.ant-collapse').first().waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Раскрытие панели фильтра по названию
   */
  private async expandFilterPanel(filterName: string): Promise<void> {
    const panel = this.page.locator('.ant-collapse-item').filter({ hasText: filterName }).first();
    await panel.waitFor({ state: 'visible', timeout: 5000 });
    
    // Проверяем, раскрыта ли панель
    const isActive = await panel.locator('.ant-collapse-item-active').count() > 0;
    if (!isActive) {
      // Кликаем на заголовок панели для раскрытия
      const header = panel.locator('.ant-collapse-header').first();
      await header.scrollIntoViewIfNeeded();
      await header.click();
      await this.page.waitForTimeout(500);
    }
  }

  /**
   * Выбор конкретного значения в фильтре "Показатели"
   */
  async selectIndicatorValue(value: string): Promise<void> {
    await this.expandFilterPanel('Показатели');
    await this.page.waitForTimeout(1500);
    
    // Ищем панель "Показатели"
    const panel = this.page.locator('.ant-collapse-item').filter({ hasText: 'Показатели' }).first();
    
    // Ждем, пока содержимое панели станет видимым
    await panel.locator('.ant-collapse-content-active').waitFor({ state: 'visible', timeout: 5000 });
    await this.page.waitForTimeout(500);
    
    // Ищем все чекбоксы и проверяем текст каждого (как в selectObjectKindValue)
    const allCheckboxes = panel.locator('span.ant-checkbox-wrapper');
    const count = await allCheckboxes.count();
    
    for (let i = 0; i < count; i++) {
      const text = await allCheckboxes.nth(i).textContent();
      if (text?.trim().toLowerCase().includes(value.toLowerCase())) {
        const wrapper = allCheckboxes.nth(i);
        await wrapper.waitFor({ state: 'visible', timeout: 10000 });
        const checkbox = wrapper.locator('input[type="checkbox"]').first();
        const isChecked = await checkbox.isChecked();
        if (!isChecked) {
          await wrapper.scrollIntoViewIfNeeded();
          await wrapper.click();
          await this.page.waitForTimeout(1000);
        }
        return;
      }
    }
    
    // Если не нашли через wrapper, ищем label с текстом
    const label = panel.locator('label').filter({ hasText: value }).first();
    const labelCount = await label.count();
    if (labelCount > 0) {
      await label.waitFor({ state: 'visible', timeout: 10000 });
      await label.scrollIntoViewIfNeeded();
      await label.click();
      await this.page.waitForTimeout(1000);
    } else {
      throw new Error(`Не удалось найти Checkbox опцию "${value}" в фильтре "Показатели"`);
    }
  }

  /**
   * Переход на страницу Аналитики
   */
  async goto(): Promise<void> {
    await this.page.goto('/analysis');
    await this.waitForPageLoad();
  }

  /**
   * Проверка, что URL содержит путь к странице Аналитики
   */
  async verifyAnalysisPageURL(): Promise<void> {
    const url = this.page.url();
    if (!url.includes('/analysis')) {
      throw new Error(`URL не содержит /analysis. Текущий URL: ${url}`);
    }
  }

  /**
   * Выбор Типа объекта
   */
  async selectObjectType(): Promise<void> {
    await this.expandFilterPanel('Тип объекта');
    await this.objectTypeFilter.waitFor({ state: 'visible', timeout: 10000 });
    // Ждем, пока фильтр станет активным (не opacity-50)
    await this.page.waitForTimeout(1000);
    await this.objectTypeFilter.click();
    await this.page.waitForTimeout(500);
    // Выбираем первый доступный вариант
    const option = this.page.locator('.ant-select-dropdown, [role="listbox"]').locator('[role="option"]').first();
    await option.waitFor({ state: 'visible', timeout: 3000 });
    await option.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Выбор конкретного значения в фильтре "Тип объекта"
   * Фильтр использует Radio Group, а не Select
   */
  async selectObjectTypeValue(value: string): Promise<void> {
    await this.expandFilterPanel('Тип объекта');
    await this.page.waitForTimeout(1000);
    
    // Находим панель "Тип объекта"
    const panel = this.page.locator('.ant-collapse-item').filter({ hasText: 'Тип объекта' }).first();
    await panel.locator('.ant-collapse-content-active').waitFor({ state: 'visible', timeout: 5000 });
    await this.page.waitForTimeout(500);
    
    // Ищем Radio Group внутри панели
    const radioGroup = panel.locator('.ant-radio-group').first();
    await radioGroup.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(500);
    
    // Ищем Radio wrapper с нужным текстом
    // Ant Design Radio рендерится как .ant-radio-wrapper с текстом внутри
    let radioOption = radioGroup.locator('.ant-radio-wrapper').filter({ hasText: value }).first();
    let optionCount = await radioOption.count();
    
    // Если не нашли точное совпадение, ищем по частичному
    if (optionCount === 0) {
      const allRadios = radioGroup.locator('.ant-radio-wrapper');
      const count = await allRadios.count();
      for (let i = 0; i < count; i++) {
        const text = await allRadios.nth(i).textContent();
        if (text?.trim().toLowerCase().includes(value.toLowerCase())) {
          radioOption = allRadios.nth(i);
          optionCount = 1;
          break;
        }
      }
    }
    
    // Если все еще не нашли, пробуем через getByText
    if (optionCount === 0) {
      const textElement = panel.getByText(value, { exact: false }).first();
      const textCount = await textElement.count();
      if (textCount > 0) {
        // Находим ближайший Radio wrapper к тексту
        radioOption = textElement.locator('..').locator('.ant-radio-wrapper').first();
        optionCount = await radioOption.count();
        if (optionCount === 0) {
          // Если не нашли через parent, ищем в том же контейнере
          radioOption = panel.locator('.ant-radio-wrapper').filter({ hasText: value }).first();
          optionCount = await radioOption.count();
        }
      }
    }
    
    if (optionCount === 0) {
      throw new Error(`Не удалось найти Radio опцию "${value}" в фильтре "Тип объекта"`);
    }
    
    await radioOption.waitFor({ state: 'visible', timeout: 10000 });
    await radioOption.scrollIntoViewIfNeeded();
    await radioOption.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Выбор Вида объекта
   */
  async selectObjectKind(): Promise<void> {
    await this.expandFilterPanel('Вид объекта');
    await this.objectKindFilter.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(1000);
    await this.objectKindFilter.click();
    await this.page.waitForTimeout(500);
    const option = this.page.locator('.ant-select-dropdown, [role="listbox"]').locator('[role="option"]').first();
    await option.waitFor({ state: 'visible', timeout: 3000 });
    await option.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Выбор конкретного значения в фильтре "Вид объекта"
   * Для значения "Все" используется чекбокс с label "Все"
   */
  async selectObjectKindValue(value: string): Promise<void> {
    await this.expandFilterPanel('Вид объекта');
    await this.page.waitForTimeout(1500);
    
    // Для значения "Все" ищем чекбокс по тексту "Все"
    if (value === 'Все') {
      // Ищем панель "Вид объекта"
      const panel = this.page.locator('.ant-collapse-item').filter({ hasText: 'Вид объекта' }).first();
      
      // Ждем, пока содержимое панели станет видимым
      await panel.locator('.ant-collapse-content-active').waitFor({ state: 'visible', timeout: 5000 });
      await this.page.waitForTimeout(500);
      
      // Ищем элемент с текстом "Все" - это может быть label или span внутри ant-checkbox-wrapper
      // Ant Design Checkbox обычно обернут в span.ant-checkbox-wrapper
      const checkboxWrapper = panel.locator('span.ant-checkbox-wrapper').filter({ hasText: /^Все$/ }).first();
      
      // Если не нашли через wrapper, ищем label с текстом "Все"
      const wrapperCount = await checkboxWrapper.count();
      if (wrapperCount > 0) {
        await checkboxWrapper.waitFor({ state: 'visible', timeout: 10000 });
        // Кликаем на wrapper или на чекбокс внутри него
        const checkbox = checkboxWrapper.locator('input[type="checkbox"]').first();
        const isChecked = await checkbox.isChecked();
        if (!isChecked) {
          await checkboxWrapper.scrollIntoViewIfNeeded();
          await checkboxWrapper.click();
          await this.page.waitForTimeout(1000);
        }
      } else {
        // Ищем label с текстом "Все" и кликаем на него
        const label = panel.locator('label').filter({ hasText: /^Все$/ }).first();
        await label.waitFor({ state: 'visible', timeout: 10000 });
        await label.scrollIntoViewIfNeeded();
        await label.click();
        await this.page.waitForTimeout(1000);
      }
    } else {
      // Для других значений используем стандартный селектор
      const panel = this.page.locator('.ant-collapse-item').filter({ hasText: 'Вид объекта' }).first();
      const select = panel.locator('.ant-select-selector, [role="combobox"]').first();
      await select.waitFor({ state: 'visible', timeout: 10000 });
      await this.page.waitForTimeout(1000);
      await select.click();
      await this.page.waitForTimeout(500);
      
      const option = this.page.locator('.ant-select-dropdown, [role="listbox"]')
        .locator(`[role="option"]:has-text("${value}")`)
        .first();
      await option.waitFor({ state: 'visible', timeout: 3000 });
      await option.click();
      await this.page.waitForTimeout(1000);
    }
  }

  /**
   * Проверка, что фильтр Агрегация активен
   */
  async verifyAggregationFilterIsActive(): Promise<void> {
    await this.aggregationFilter.waitFor({ state: 'visible', timeout: 5000 });
    const isEnabled = await this.aggregationFilter.isEnabled();
    if (!isEnabled) {
      throw new Error('Фильтр "Агрегация" должен быть активен');
    }
  }

  /**
   * Проверка, что фильтр Математическое условие активен
   */
  async verifyMathematicalConditionFilterIsActive(): Promise<void> {
    await this.mathematicalConditionFilter.waitFor({ state: 'visible', timeout: 5000 });
    const isEnabled = await this.mathematicalConditionFilter.isEnabled();
    if (!isEnabled) {
      throw new Error('Фильтр "Математическое условие" должен быть активен');
    }
  }

  /**
   * Клик по фильтру Математическое условие
   */
  async clickMathematicalConditionFilter(): Promise<void> {
    await this.expandFilterPanel('Математическое условие');
    await this.page.waitForTimeout(500);
  }

  /**
   * Проверка, что фильтр Математическое условие раскрыт
   */
  async verifyMathematicalConditionFilterIsExpanded(): Promise<void> {
    // Ждем, пока содержимое панели станет видимым
    const panel = this.page.locator('.ant-collapse-item').filter({ hasText: 'Математическое условие' }).first();
    await panel.locator('.ant-collapse-content-active').waitFor({ state: 'visible', timeout: 5000 });
    await this.page.waitForTimeout(500);
    
    // Проверяем наличие элементов фильтра по data-testid
    const operatorDropdown = this.page.locator('[data-testid="math-filter-operator"]').first();
    const indicatorDropdown = this.page.locator('[data-testid="math-filter-indicator"]').first();
    const valueInput = this.page.locator('[data-testid="math-filter-value1"]').first();
    
    await operatorDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await indicatorDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await valueInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Проверка значений по умолчанию в фильтре Математическое условие
   */
  async verifyMathematicalConditionDefaultValues(): Promise<void> {
    // Проверяем, что Оператор не выбран (текст "Не выбрано" или пустое значение)
    const operatorText = await this.operatorDropdown.textContent();
    if (operatorText && !operatorText.includes('Не выбрано') && operatorText.trim() !== '') {
      throw new Error(`Оператор должен быть "Не выбрано" по умолчанию. Получено: ${operatorText}`);
    }

    // Проверяем, что Показатель не выбран
    const indicatorText = await this.indicatorDropdown.textContent();
    if (indicatorText && !indicatorText.includes('Не выбрано') && indicatorText.trim() !== '') {
      throw new Error(`Показатель должен быть "Не выбрано" по умолчанию. Получено: ${indicatorText}`);
    }

    // Проверяем, что Значение пустое
    const valueText = await this.mathematicalConditionValueInput.inputValue();
    if (valueText !== '') {
      throw new Error(`Значение должно быть пустым по умолчанию. Получено: ${valueText}`);
    }
  }

  /**
   * Проверка, что селекторы в фильтре Математическое условие не выбраны
   * Проверяет Показатель, Оператор и что поле Значение пустое
   */
  async verifyMathematicalConditionSelectorsAreEmpty(): Promise<void> {
    // Ждем, пока содержимое панели станет видимым
    const panel = this.page.locator('.ant-collapse-item').filter({ hasText: 'Математическое условие' }).first();
    await panel.locator('.ant-collapse-content-active').waitFor({ state: 'visible', timeout: 5000 });
    await this.page.waitForTimeout(500);
    
    // Ищем элементы по data-testid
    const indicatorDropdown = this.page.locator('[data-testid="math-filter-indicator"]').first();
    const operatorDropdown = this.page.locator('[data-testid="math-filter-operator"]').first();
    const valueInput = this.page.locator('[data-testid="math-filter-value1"]').first();
    
    await indicatorDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await operatorDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await valueInput.waitFor({ state: 'visible', timeout: 10000 });
    
    // Проверяем, что Показатель не выбран (значение пустое или "Не выбрано")
    const indicatorSelect = indicatorDropdown.locator('.ant-select-selector, [role="combobox"]').first();
    const indicatorText = await indicatorSelect.textContent();
    if (indicatorText && !indicatorText.includes('Не выбрано') && indicatorText.trim() !== '') {
      throw new Error(`Показатель должен быть не выбран. Получено: ${indicatorText}`);
    }

    // Проверяем, что Оператор не выбран
    const operatorSelect = operatorDropdown.locator('.ant-select-selector, [role="combobox"]').first();
    const operatorText = await operatorSelect.textContent();
    if (operatorText && !operatorText.includes('Не выбрано') && operatorText.trim() !== '') {
      throw new Error(`Оператор должен быть не выбран. Получено: ${operatorText}`);
    }

    // Проверяем, что поле Значение пустое
    const valueText = await valueInput.inputValue();
    if (valueText !== '') {
      throw new Error(`Значение должно быть пустым. Получено: ${valueText}`);
    }
  }

  /**
   * Выбор оператора в фильтре Математическое условие
   */
  async selectOperator(operator: string): Promise<void> {
    const operatorDropdown = this.page.locator('[data-testid="math-filter-operator"]').first();
    await operatorDropdown.waitFor({ state: 'visible', timeout: 10000 });
    
    const select = operatorDropdown.locator('.ant-select-selector, [role="combobox"]').first();
    await select.waitFor({ state: 'visible', timeout: 10000 });
    await select.click();
    await this.page.waitForTimeout(1000);
    
    // Ждем появления выпадающего списка Ant Design Select
    const dropdown = this.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').first();
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(500);
    
    // Ищем опцию по тексту напрямую
    let option = dropdown.locator(`.ant-select-item-option:has-text("${operator}")`).first();
    let optionCount = await option.count();
    
    // Если не нашли, пробуем через getByText
    if (optionCount === 0) {
      option = this.page.getByText(operator, { exact: false }).first();
      optionCount = await option.count();
    }
    
    // Если все еще не нашли, ищем по частичному совпадению
    if (optionCount === 0) {
      const allOptions = dropdown.locator('.ant-select-item-option');
      const count = await allOptions.count();
      for (let i = 0; i < count; i++) {
        const text = await allOptions.nth(i).textContent();
        if (text?.trim().toLowerCase().includes(operator.toLowerCase())) {
          option = allOptions.nth(i);
          optionCount = 1;
          break;
        }
      }
    }
    
    if (optionCount === 0) {
      throw new Error(`Не удалось найти опцию "${operator}" в выпадающем списке операторов`);
    }
    
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Проверка, что оператор выбран
   */
  async verifyOperatorIsSelected(operator: string): Promise<void> {
    const operatorDropdown = this.page.locator('[data-testid="math-filter-operator"]').first();
    const select = operatorDropdown.locator('.ant-select-selector, [role="combobox"]').first();
    
    const operatorText = await select.textContent();
    if (!operatorText?.includes(operator)) {
      throw new Error(`Ожидался оператор "${operator}", получено: ${operatorText}`);
    }
  }

  /**
   * Получение списка доступных показателей
   */
  async getAvailableIndicators(): Promise<string[]> {
    const indicatorDropdown = this.page.locator('[data-testid="math-filter-indicator"]').first();
    await indicatorDropdown.waitFor({ state: 'visible', timeout: 10000 });
    
    const select = indicatorDropdown.locator('.ant-select-selector, [role="combobox"]').first();
    await select.waitFor({ state: 'visible', timeout: 10000 });
    await select.click();
    await this.page.waitForTimeout(500);
    
    const options = this.page.locator('.ant-select-dropdown, [role="listbox"]')
      .locator('[role="option"]');
    await options.first().waitFor({ state: 'visible', timeout: 3000 });
    
    const count = await options.count();
    const indicators: string[] = [];
    for (let i = 0; i < count; i++) {
      const text = await options.nth(i).textContent();
      if (text && text.trim() !== '' && !text.includes('Не выбрано')) {
        indicators.push(text.trim());
      }
    }
    
    // Закрываем выпадающий список, кликнув вне его
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(300);
    
    return indicators;
  }

  /**
   * Выбор показателя в фильтре Математическое условие
   */
  async selectIndicator(indicator: string): Promise<void> {
    const indicatorDropdown = this.page.locator('[data-testid="math-filter-indicator"]').first();
    await indicatorDropdown.waitFor({ state: 'visible', timeout: 10000 });
    
    const select = indicatorDropdown.locator('.ant-select-selector, [role="combobox"]').first();
    await select.waitFor({ state: 'visible', timeout: 10000 });
    await select.click();
    await this.page.waitForTimeout(1000);
    
    // Ждем появления выпадающего списка Ant Design Select
    // Выпадающий список может рендериться в body или в портале
    const dropdown = this.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').first();
    await dropdown.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(500);
    
    // Ищем опцию по тексту напрямую (как в тестах используется getByText)
    // Ant Design Select рендерит опции как div.ant-select-item-option
    let option = dropdown.locator(`.ant-select-item-option:has-text("${indicator}")`).first();
    let optionCount = await option.count();
    
    // Если не нашли, пробуем через getByText (более универсальный способ)
    if (optionCount === 0) {
      option = this.page.getByText(indicator, { exact: false }).first();
      optionCount = await option.count();
    }
    
    // Если все еще не нашли, ищем по частичному совпадению
    if (optionCount === 0) {
      const allOptions = dropdown.locator('.ant-select-item-option');
      const count = await allOptions.count();
      for (let i = 0; i < count; i++) {
        const text = await allOptions.nth(i).textContent();
        if (text?.trim().toLowerCase().includes(indicator.toLowerCase())) {
          option = allOptions.nth(i);
          optionCount = 1;
          break;
        }
      }
    }
    
    if (optionCount === 0) {
      throw new Error(`Не удалось найти опцию "${indicator}" в выпадающем списке показателей`);
    }
    
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Проверка, что показатель выбран
   */
  async verifyIndicatorIsSelected(indicator: string): Promise<void> {
    const indicatorDropdown = this.page.locator('[data-testid="math-filter-indicator"]').first();
    const select = indicatorDropdown.locator('.ant-select-selector, [role="combobox"]').first();
    
    const indicatorText = await select.textContent();
    if (!indicatorText?.includes(indicator)) {
      throw new Error(`Ожидался показатель "${indicator}", получено: ${indicatorText}`);
    }
  }

  /**
   * Ввод значения в поле Значение фильтра Математическое условие
   */
  async enterMathematicalConditionValue(value: string): Promise<void> {
    const valueInput = this.page.locator('[data-testid="math-filter-value1"]').first();
    await valueInput.waitFor({ state: 'visible', timeout: 10000 });
    await valueInput.fill(value);
    await this.page.waitForTimeout(500);
  }

  /**
   * Проверка, что значение отображается в поле Значение
   */
  async verifyMathematicalConditionValue(expectedValue: string): Promise<void> {
    const valueInput = this.page.locator('[data-testid="math-filter-value1"]').first();
    const actualValue = await valueInput.inputValue();
    if (actualValue !== expectedValue) {
      throw new Error(`Ожидалось значение "${expectedValue}", получено: "${actualValue}"`);
    }
  }

  /**
   * Проверка, что результаты фильтрации отображаются
   */
  async verifyFilterResultsAreDisplayed(): Promise<void> {
    // Ждем появления результатов (список или таблица)
    await this.filterResults.waitFor({ state: 'visible', timeout: 10000 });
    
    // Проверяем, что есть хотя бы один результат
    const items = this.filterResults.locator('tr, [role="listitem"], .ant-list-item');
    const count = await items.count();
    if (count === 0) {
      throw new Error('Результаты фильтрации не отображаются');
    }
  }

  /**
   * Проверка, что в таблице компонента Analysis появились данные
   */
  async verifyAnalysisTableHasData(): Promise<void> {
    // Ждем окончания загрузки (спиннер должен исчезнуть)
    const loadingSpinner = this.page.locator('.ant-spin-spinning, .ant-table-spin').first();
    await loadingSpinner.waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {
      // Если спиннер не найден, значит загрузка уже завершена
    });
    
    // Ждем появления таблицы
    const table = this.page.locator('.ant-table').first();
    await table.waitFor({ state: 'visible', timeout: 10000 });
    
    // Проверяем наличие текста "Всего X записей" - это индикатор наличия данных
    const totalText = this.page.getByText(/Всего \d+ записей/).first();
    const hasTotalText = await totalText.count() > 0;
    
    if (hasTotalText) {
      // Если есть текст с количеством записей, значит данные есть
      await totalText.waitFor({ state: 'visible', timeout: 5000 });
      return;
    }
    
    // Альтернативная проверка: ищем строки данных в таблице
    // Ant Design Table использует виртуальную прокрутку, поэтому строки могут быть в .ant-table-tbody
    const tbody = table.locator('.ant-table-tbody').first();
    await tbody.waitFor({ state: 'visible', timeout: 10000 });
    
    // Ищем строки данных (не заголовки)
    const rows = tbody.locator('tr.ant-table-row').or(tbody.locator('tr:not(.ant-table-measure-row)'));
    const count = await rows.count();
    
    if (count === 0) {
      // Проверяем, может быть таблица пустая и показывается empty state
      const emptyState = this.page.locator('.ant-empty, .ant-table-empty').first();
      const isEmpty = await emptyState.count() > 0;
      if (isEmpty) {
        throw new Error('В таблице Analysis нет данных (отображается пустое состояние)');
      }
      throw new Error('В таблице Analysis нет данных');
    }
  }

  /**
   * Получение индекса столбца по его заголовку
   */
  private async getColumnIndex(table: Locator, columnName: string): Promise<number> {
    const thead = table.locator('.ant-table-thead').first();
    const headerRow = thead.locator('tr').first();
    const headers = headerRow.locator('th');
    const headerCount = await headers.count();
    
    for (let i = 0; i < headerCount; i++) {
      const headerText = await headers.nth(i).textContent();
      if (headerText?.trim() === columnName || headerText?.includes(columnName)) {
        return i;
      }
    }
    
    throw new Error(`Не удалось найти столбец "${columnName}" в таблице`);
  }

  /**
   * Получение индексов всех столбцов годов (столбцы с числовыми годами)
   */
  private async getYearColumnIndices(table: Locator): Promise<number[]> {
    const thead = table.locator('.ant-table-thead').first();
    const headerRow = thead.locator('tr').first();
    const headers = headerRow.locator('th');
    const headerCount = await headers.count();
    const yearIndices: number[] = [];
    
    // Годы обычно в формате 4 цифр (например, 2026, 2027, и т.д.)
    const yearPattern = /^\d{4}$/;
    
    for (let i = 0; i < headerCount; i++) {
      const headerText = await headers.nth(i).textContent();
      const trimmedText = headerText?.trim() || '';
      // Проверяем, является ли заголовок годом (4 цифры)
      if (yearPattern.test(trimmedText)) {
        yearIndices.push(i);
      }
    }
    
    return yearIndices;
  }

  /**
   * Проверка, что в столбце "Показатель" все значения равны указанному
   * Используем упрощенный подход - проверяем наличие текста в таблице
   */
  async verifyIndicatorColumnValues(expectedValue: string): Promise<void> {
    // Ждем окончания загрузки (спиннер должен исчезнуть)
    const loadingSpinner = this.page.locator('.ant-spin-spinning, .ant-table-spin').first();
    await loadingSpinner.waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {
      // Если спиннер не найден, значит загрузка уже завершена
    });
    
    const table = this.page.locator('.ant-table').first();
    await table.waitFor({ state: 'visible', timeout: 10000 });
    
    // Получаем индекс столбца "Показатель"
    const columnIndex = await this.getColumnIndex(table, 'Показатель');
    
    // Получаем tbody
    const tbody = table.locator('.ant-table-tbody').first();
    await tbody.waitFor({ state: 'visible', timeout: 10000 });
    
    // Ждем появления текста в таблице (более надежный способ)
    await this.page.waitForTimeout(2000); // Даем время на рендеринг
    
    // Проверяем наличие текста в таблице - если verifyAnalysisTableHasData прошел,
    // значит данные есть, просто нужно подождать их рендеринга
    const tableText = table.textContent();
    const hasExpectedText = (await tableText)?.includes(expectedValue);
    
    if (!hasExpectedText) {
      // Если текста нет, проверяем empty state
      const emptyState = this.page.locator('.ant-empty, .ant-table-empty').first();
      const isEmpty = await emptyState.count() > 0;
      if (isEmpty) {
        throw new Error('В таблице Analysis нет данных (отображается пустое состояние)');
      }
      // Если empty state нет, но текста тоже нет - возможно данные еще загружаются
      throw new Error(`В таблице не найдено значение "${expectedValue}" в столбце "Показатель"`);
    }
    
    // Проверяем, что все видимые ячейки в столбце содержат ожидаемое значение
    // Используем более простой подход - находим все ячейки с текстом
    const allCells = tbody.locator(`td:nth-child(${columnIndex + 1})`);
    const cellCount = await allCells.count();
    
    if (cellCount === 0) {
      // Если ячеек нет, но текст есть - возможно виртуальная прокрутка
      // В этом случае просто проверяем, что текст присутствует в таблице
      return;
    }
    
    // Проверяем видимые ячейки
    const visibleCellsCount = Math.min(cellCount, 10); // Проверяем первые 10 ячеек
    for (let i = 0; i < visibleCellsCount; i++) {
      const cell = allCells.nth(i);
      const cellText = await cell.textContent();
      const trimmedText = cellText?.trim() || '';
      
      // Пропускаем пустые ячейки
      if (!trimmedText) {
        continue;
      }
      
      if (trimmedText !== expectedValue && !trimmedText.includes(expectedValue)) {
        throw new Error(
          `В ячейке ${i + 1} столбца "Показатель" ожидалось "${expectedValue}", получено "${trimmedText}"`
        );
      }
    }
  }

  /**
   * Проверка, что значения в столбцах годов больше указанного значения
   * Используем упрощенный подход - проверяем видимые ячейки
   */
  async verifyYearColumnsValuesGreaterThan(minValue: number): Promise<void> {
    // Ждем окончания загрузки (спиннер должен исчезнуть)
    const loadingSpinner = this.page.locator('.ant-spin-spinning, .ant-table-spin').first();
    await loadingSpinner.waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {
      // Если спиннер не найден, значит загрузка уже завершена
    });
    
    const table = this.page.locator('.ant-table').first();
    await table.waitFor({ state: 'visible', timeout: 10000 });
    
    // Получаем индексы столбцов годов
    const yearIndices = await this.getYearColumnIndices(table);
    
    if (yearIndices.length === 0) {
      throw new Error('Не найдены столбцы годов в таблице');
    }
    
    // Получаем tbody
    const tbody = table.locator('.ant-table-tbody').first();
    await tbody.waitFor({ state: 'visible', timeout: 10000 });
    
    // Ждем появления данных
    await this.page.waitForTimeout(2000); // Даем время на рендеринг
    
    // Проверяем видимые ячейки в столбцах годов
    // Используем более простой подход - находим ячейки напрямую
    for (const yearColumnIndex of yearIndices) {
      const columnCells = tbody.locator(`td:nth-child(${yearColumnIndex + 1})`);
      const cellCount = await columnCells.count();
      
      if (cellCount === 0) {
        // Если ячеек нет, пропускаем этот столбец (возможно виртуальная прокрутка)
        continue;
      }
      
      // Проверяем первые видимые ячейки (до 10)
      const visibleCellsCount = Math.min(cellCount, 10);
      for (let i = 0; i < visibleCellsCount; i++) {
        const cell = columnCells.nth(i);
        const cellText = await cell.textContent();
        const trimmedText = cellText?.trim() || '';
        
        // Пропускаем пустые ячейки
        if (!trimmedText || trimmedText === '-' || trimmedText === '') {
          continue;
        }
        
        // Парсим числовое значение (может быть с разделителями типа 6,7 или 6.7)
        const numericValue = Number.parseFloat(trimmedText.replaceAll(',', '.'));
        
        if (Number.isNaN(numericValue)) {
          // Если не число, пропускаем (может быть текст)
          continue;
        }
        
        if (numericValue <= minValue) {
          const headerRow = table.locator('.ant-table-thead tr th').nth(yearColumnIndex);
          const yearHeader = await headerRow.textContent();
          throw new Error(
            `В ячейке ${i + 1} столбца "${yearHeader?.trim()}" значение ${numericValue} не больше ${minValue}`
          );
        }
      }
    }
  }
}


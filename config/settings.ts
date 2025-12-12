/**
 * Конфигурационные настройки для тестов
 */

export const config = {
  baseURL: process.env.BASE_URL || 'http://localhost:3030',
  // timeout: parseInt(process.env.TIMEOUT || '30000', 10),
  // navigationTimeout: parseInt(process.env.NAVIGATION_TIMEOUT || '60000', 10),
  // headless: process.env.HEADLESS !== 'false',
  // browser: process.env.BROWSER || 'chromium',
} as const;


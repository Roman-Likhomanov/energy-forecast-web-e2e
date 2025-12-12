/**
 * Тестовые учетные данные
 * ВНИМАНИЕ: Используйте только тестовые данные, не коммитьте реальные пароли!
 */

export interface TestUser {
  login: string;
  password: string;
  role: string;
}

/**
 * Тестовый пользователь для проверки входа
 * Логин в формате email [логин]@[домен]
 */
export const testUsers = {
  technologist: {
    login: process.env.TEST_TECH_LOGIN || 'technologist@domain.so',
    password: process.env.TEST_TECH_PASSWORD || 'technologpassword',
    role: 'Технолог',
  } as TestUser,
  
  administrator: {
    login: process.env.TEST_ADMIN_LOGIN || 'admin@domain.so',
    password: process.env.TEST_ADMIN_PASSWORD || 'adminpassword',
    role: 'Администратор',
  } as TestUser,
  
  nsiAdmin: {
    login: process.env.TEST_NSI_TECH_ADMIN_LOGIN || 'nsiuser@domain.so',
    password: process.env.TEST_NSI_TECH_ADMIN_PASSWORD || 'nsipassword',
    role: 'Технологический администратор НСИ',
  } as TestUser,
} as const;



# Настройка учетных данных для тестов

## Как записать логин и пароль

### Шаг 1: Создайте файл `.env`

Скопируйте файл `.env.example` в `.env`:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Linux/Mac:**
```bash
cp .env.example .env
```

### Шаг 2: Отредактируйте файл `.env`

Откройте файл `.env` в любом текстовом редакторе и укажите реальные учетные данные:

```env
# Базовый URL системы Энергопрогноз
BASE_URL=http://localhost:3030

# Тестовые учетные данные для авторизации
# Формат логина: [логин]@[домен].so

# Учетная запись Технолога
TEST_USER_LOGIN=ваш_логин@домен.so
TEST_USER_PASSWORD=ваш_пароль

# Учетная запись Администратора
TEST_ADMIN_LOGIN=admin@домен.so
TEST_ADMIN_PASSWORD=пароль_админа

# Учетная запись Технологического администратора НСИ
TEST_NSI_ADMIN_LOGIN=nsiuser@домен.so
TEST_NSI_ADMIN_PASSWORD=пароль_nsi
```

### Шаг 3: Убедитесь, что `.env` в `.gitignore`

Файл `.env` уже добавлен в `.gitignore`, поэтому ваши пароли не попадут в репозиторий.

## Использование в тестах

Учетные данные автоматически загружаются из переменных окружения в файле `config/users.ts`:

```typescript
import { testUsers } from '../config/users';

// Использование в тесте
const user = testUsers.technologist; // login и password берутся из .env
```

## Альтернативный способ (без .env файла)

Если вы не хотите использовать `.env` файл, можете установить переменные окружения напрямую:

**Windows (PowerShell):**
```powershell
$env:TEST_USER_LOGIN="ваш_логин@домен.so"
$env:TEST_USER_PASSWORD="ваш_пароль"
npm test
```

**Linux/Mac:**
```bash
export TEST_USER_LOGIN="ваш_логин@домен.so"
export TEST_USER_PASSWORD="ваш_пароль"
npm test
```

## Важно!

- ✅ Файл `.env` уже в `.gitignore` - ваши пароли не попадут в репозиторий
- ✅ Используйте только тестовые учетные записи
- ✅ Не коммитьте файл `.env` в репозиторий
- ✅ Если нужно поделиться примером, используйте `.env.example` (без реальных паролей)


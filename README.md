# MTL100 — Аренда и продажа строительной техники

Сайт компании ИП "Строй Не Сам" для продажи и аренды строительного оборудования с интеграцией Supabase и уведомлениями в Telegram.

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка переменных окружения

Скопируй `.env.example` в `.env.local`:

```bash
cp .env.example .env.local
```

Заполни значения Supabase:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

### 3. Запуск в режиме разработки

```bash
npm run dev
```

Открой http://localhost:5173

### 4. Сборка для продакшена

```bash
npm run build      # собрать проект
npm run preview    # просмотреть собранный результат
```

Папка `dist/` готова к загрузке на хостинг.

---

## Структура проекта

```
mtl100/
├── src/
│   ├── components/        # Vue компоненты (формы, карточки товаров)
│   ├── config/           # Конфиги (данные компании, константы)
│   ├── data/             # Статические данные (товары, категории)
│   ├── lib/              # Утилиты (инициализация Supabase)
│   ├── pages/            # Страницы сайта (Home, Legal, Checkout и т.д.)
│   └── services/         # API слой (contactService, formService)
├── public/               # Статические файлы (privacy-policy.md, images)
├── supabase/             # SQL схемы и справочная информация
├── dist/                 # Собранный проект (не коммитить)
├── .env.example          # Шаблон переменных окружения
├── package.json          # Зависимости и скрипты
└── README.md             # Этот файл
```

---

## Ключевые компоненты

### Формы и сервисы

- **`src/services/contactService.js`** — отправка заявок в таблицу `contacts`
  - Поля: `name`, `phone`, `comment`, `source: 'mlt100'`
  - Используется для раздела "Остались вопросы?"

- **`src/services/formService.js`** — отправка заказов в таблицу `orders`
  - Контакты: `submitContactForm()` — для полной формы контактов
  - Заказы: `submitOrderForm()` — для оформления заказа с товарами

- **`src/components/ContactFormExample.vue`** — готовая Vue компонента формы
  - Используется на главной странице в разделе консультаций

### Конфигурация компании

**`src/config/company.js`** — все данные компании в одном месте:

```javascript
export const C = {
  brand: "MTL100",
  site: "https://mtl100.ru",
  fio: "Строй Не Сам", // ФИО ИП
  phone: "+7 (949) 051-71-36", // Основной номер
  email: "stroy.ne.sam1@yandex.ru",
  address: "г. Донецк, ДНР",
  hours: "Ежедневно, 9:00–20:00",
  warrantyMonths: 12,
};
```

Данные автоматически подставляются в:

- Шапку и подвал сайта
- Политику конфиденциальности
- Пользовательское соглашение
- Публичную оферту
- Условия гарантии

---

## Интеграция Supabase

### Таблицы БД

Должны быть созданы вручную в Supabase:

#### `contacts` — заявки от посетителей

```sql
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  phone TEXT NOT NULL,
  email TEXT,
  comment TEXT,
  source TEXT DEFAULT 'mlt100.ru',
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Анонимные пользователи могут только добавлять
CREATE POLICY "anon_insert_contacts" ON contacts
  FOR INSERT TO anon WITH CHECK (true);

-- Авторизованные пользователи могут читать и обновлять
CREATE POLICY "auth_read_contacts" ON contacts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "auth_update_contacts" ON contacts
  FOR UPDATE TO authenticated USING (true);
```

#### `orders` — заказы с товарами

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT NOT NULL,
  comment TEXT,
  items JSONB,              -- массив товаров [{name, quantity, price}, ...]
  total INTEGER,            -- сумма заказа в рублях
  source TEXT DEFAULT 'mlt100.ru',
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Аналогичные RLS политики
CREATE POLICY "anon_insert_orders" ON orders
  FOR INSERT TO anon WITH CHECK (true);
```

### RLS политики

- **Анонимные пользователи** (`anon`) — могут только вставлять данные (INSERT)
- **Авторизованные пользователи** (`authenticated`) — могут читать и обновлять (SELECT, UPDATE)
- **Удаление** — запрещено для всех

---

## Telegram уведомления

### Edge Function

Edge Function `swift-function` в Supabase должна быть развёрнута вручную.

При INSERT в таблицы `contacts` или `orders` функция отправляет уведомление в Telegram чат.

### Настройка

**Supabase Dashboard → Edge Functions → Configuration:**

Добавь Secrets:

- `TELEGRAM_BOT_TOKEN` — токен бота от @BotFather
- `TELEGRAM_CHAT_ID` — ID чата, куда отправлять уведомления
- `WEBHOOK_SECRET` — секретный ключ для защиты (любое значение)

### Как работает

1. Пользователь заполняет форму на сайте
2. Данные отправляются через Supabase SDK (клиентская библиотека)
3. Данные вставляются в таблицу `contacts` или `orders`
4. Триггер БД срабатывает и вызывает Edge Function
5. Edge Function отправляет уведомление в Telegram

**Важно:** Telegram API вызывается только на сервере (Edge Function), не с фронтенда. Это безопаснее и надёжнее.

---

## Переменные окружения

### `.env.local` (локальная разработка)

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

### `.env.production` (для сборки production)

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

**⚠️ Важно:**

- `.env.local` и `.env.production` **не коммитятся** в Git (добавлены в `.gitignore`)
- Секреты Telegram хранятся только на сервере Supabase в Edge Function, не в фронтенде
- Публичный ключ (`VITE_SUPABASE_ANON_KEY`) можно оставить в коде — это безопасно

---

## Данные компании

Измени контактные данные и реквизиты в `src/config/company.js`:

```javascript
export const C = {
  brand: "MTL100",
  site: "https://mtl100.ru", // ← твой домен
  fio: "Строй Не Сам", // ← ФИО ИП (полностью)
  ogrnip: "", // ← ОГРНИП (если есть)
  inn: "", // ← ИНН (если есть)
  address: "г. Донецк, ДНР", // ← адрес компании
  email: "stroy.ne.sam1@yandex.ru", // ← email
  phone: "+7 (949) 051-71-36", // ← телефон (для отображения)
  phoneRaw: "+79490517136", // ← номер для tel: ссылки (без пробелов)
  hours: "Ежедневно, 9:00–20:00", // ← часы работы
  docsDate: "01.01.2026", // ← дата редакции документов
  warrantyMonths: 12, // ← срок гарантии в месяцах
};
```

---

## Политика конфиденциальности и документы

Все юридические документы находятся в `src/pages/Legal.jsx`:

- Политика конфиденциальности
- Согласие на обработку персональных данных
- Пользовательское соглашение
- Публичная оферта
- Гарантия и возврат

**Перед запуском:**

1. Прочитай комментарии в коде (там ещё есть `[в квадратных скобках]`)
2. Заполни свои данные компании
3. Согласуй текст с юристом
4. Убедись что всё соответствует действующему законодательству

---

## Хостинг

### Статика на CDN

Проект собирается в папку `dist/` — это статика, можно выложить на:

- Vercel
- Netlify
- GitHub Pages
- Любой статический хостинг

### Важно для SPA

Убедись что хостинг перенаправляет все неизвестные пути на `index.html`. Это нужно для работы маршрутизации Vue Router.

Например, для Netlify:

```toml
# netlify.toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## Скрипты

```bash
npm run dev              # Запуск dev сервера (http://localhost:5173)
npm run build            # Сборка для продакшена
npm run preview          # Просмотр собранного проекта локально
npm run lint             # Проверка кода (ESLint)
```

---

## Тестирование

### Локальное тестирование

1. Запусти `npm run dev`
2. Заполни форму на странице
3. Проверь что данные отправились в Supabase:
   - Supabase Dashboard → Table Editor → `contacts`
   - Должна быть новая строка с твоими данными

### Production тестирование

1. Запусти `npm run build && npm run preview`
2. Заполни форму
3. Проверь Supabase таблицу
4. Проверь Telegram чат — должно прийти уведомление

---

## Возможные проблемы

### Данные не попадают в Supabase

1. Проверь что Supabase URL и ключ правильные в `.env.local`
2. Проверь RLS политики:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'contacts';
   ```
3. Убедись что таблица создана

### Telegram не получает сообщения

1. Проверь что Edge Function развёрнута
2. Проверь Secrets в Supabase (правильны ли скопированы?)
3. Посмотри логи Edge Function в Dashboard
4. Убедись что бот добавлен в чат и имеет права на отправку

### Ошибки CORS

Это нормально при локальной разработке. Supabase автоматически обрабатывает CORS для фронтенда.

---

## Дополнительно

- **Лицензия:** MIT (или своя)
- **Язык:** JavaScript (Vue 3, React для некоторых страниц)
- **Сборщик:** Vite
- **БД:** Supabase (PostgreSQL)
- **Уведомления:** Telegram Bot API

---

## Контакты разработки

При вопросах по коду — смотри комментарии в исходниках, там есть пояснения по ключевым местам.

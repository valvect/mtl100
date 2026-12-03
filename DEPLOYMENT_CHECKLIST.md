# ✅ Чек-лист развёртывания

## Перед запуском в продакшене

### 1. Настройка БД в Supabase

Таблицы `contacts` и `orders` должны быть созданы вручную в Supabase:

- [ ] Таблица `contacts` с полями: id, name, phone, email, service, comment, source, status, created_at, updated_at
- [ ] Таблица `orders` с полями: id, name, phone, email, address, comment, items, total, source, status, created_at, updated_at
- [ ] RLS включен (Row Level Security)
- [ ] Политики: анонимные могут INSERT, авторизованные могут SELECT/UPDATE
- [ ] Индексы на phone, created_at, status

**Проверить в SQL Editor:**

```sql
SELECT * FROM information_schema.tables WHERE table_name IN ('contacts', 'orders');
```

---

### 2. Edge Function в Supabase

Edge Function `swift-function` должна быть развёрнута вручную:

- [ ] Функция `swift-function` развёрнута в Supabase
- [ ] Статус: "Deployed"
- [ ] Функция настроена на триггер БД (при INSERT в `contacts` или `orders`)

**Проверить:** Supabase Dashboard → Edge Functions → `swift-function`

---

### 3. Секреты (Secrets) для Edge Function

В Supabase Dashboard → Edge Functions → Configuration добавьте:

- [ ] `TELEGRAM_BOT_TOKEN` = `XXX` (ваш токен бота)
- [ ] `TELEGRAM_CHAT_ID` = `XXX` (ID чата, куда отправлять)
- [ ] `WEBHOOK_SECRET` = `XXX` (секретный ключ)

---

### 4. Переменные окружения в проекте

**В `.env.local`:**

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

**В `.env.production`:**

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

---

### 5. Компоненты и сервисы

- [ ] `src/services/contactService.js` отправляет в таблицу `contacts`
- [ ] `src/services/formService.js` отправляет в таблицу `orders`
- [ ] `src/components/ContactFormExample.vue` использует `submitContactForm()`
- [ ] Обработка ошибок реализована

---

### 6. Политика конфиденциальности

- [ ] Создана политика конфиденциальности (`public/privacy-policy.md`)
- [ ] Заполнены данные компании (см. `src/config/company.js`)
- [ ] На форме есть ссылка на политику

---

### 7. Тестирование

#### Тест локально (DEV режим)

```bash
npm run dev
```

- [ ] Заполните форму на странице
- [ ] Данные должны отправиться в Supabase (Edge Function может не срабатывать локально)

#### Тест в production режиме

```bash
npm run build
npm run preview
```

- [ ] Заполните форму
- [ ] Проверьте таблицу `contacts` в Supabase:

```sql
SELECT * FROM contacts ORDER BY created_at DESC LIMIT 1;
```

- [ ] Проверьте, что данные попали в БД
- [ ] Проверьте Telegram чат — должно прийти уведомление

---

### 8. Безопасность

- [ ] RLS политики включены для таблиц `contacts` и `orders`
- [ ] Анонимные пользователи могут только добавлять данные (INSERT)
- [ ] Webhook Secret защищает Edge Function
- [ ] Секреты Telegram хранятся только на сервере Supabase
- [ ] `.env.local` и `.env.production` не коммитятся в git

**Проверить `.gitignore`:**

```bash
cat .gitignore | grep env
```

---

### 9. Финальная проверка

```bash
# 1. Собрать проект
npm run build

# 2. Запустить preview
npm run preview

# 3. Заполнить тестовую форму

# 4. Проверить БД
# Supabase Dashboard → Table Editor → contacts

# 5. Проверить Telegram
# Должна быть новая заявка в чате
```

---

## 🚨 Если что-то не работает

### Данные не попадают в Supabase

1. Проверьте RLS политики:

```sql
SELECT * FROM pg_policies WHERE tablename = 'contacts';
```

2. Убедитесь, что таблица существует:

```sql
\dt contacts
```

3. Проверьте консоль браузера на ошибки

### Telegram не получает сообщения

1. Проверьте, что Edge Function развёрнута
2. Проверьте Secrets в Supabase
3. Посмотрите логи Edge Function в Supabase Dashboard
4. Убедитесь, что функция настроена на триггер БД

---

## ✨ После успешного запуска

- [ ] Добавить форму заявки на все страницы сайта
- [ ] Настроить админ панель для просмотра заявок
- [ ] Добавить уведомления по email
- [ ] Настроить автоматическое закрытие заявок

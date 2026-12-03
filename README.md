# MTL100 — сайт аренды и продажи техники

## Запуск

```bash
npm install
cp .env.example .env.local   # вставьте данные Supabase
npm run dev
```

Собрать для продакшена:

```bash
npm run build                # папка dist — загружается на хостинг
npm run preview              # локальный preview
```

## Что заполнить

1. **`src/config/company.js`** — данные компании (подставятся в футер и документы)
   - ФИО (для ИП)
   - Контакты (телефон, email)
   - Адрес
   - Домен сайта

2. **`public/img/`** — ваши фото товаров (если нужны)

3. **`public/privacy-policy.md`** — политика конфиденциальности

## Supabase + Telegram

Таблицы и Edge Function должны быть настроены вручную в Supabase:

1. **Таблицы** `contacts` и `orders` — создайте с нужными полями
2. **Edge Function** `swift-function` — развёрнута и настроена на триггер БД
3. **Secrets** в Edge Function:
   - `TELEGRAM_BOT_TOKEN` = `XXX`
   - `TELEGRAM_CHAT_ID` = `XXX`
   - `WEBHOOK_SECRET` = `XXX`

При INSERT в `contacts` или `orders` функция отправляет уведомление в Telegram.

## Переменные окружения

**`.env.local`:**

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

Не коммитьте `.env.local` в git (добавлена в `.gitignore`).

## Хостинг

Сайт — статика (папка `dist`). Убедитесь, что:

- Все пути перенаправляют на `index.html` (для SPA навигации)
- CORS настроен для Supabase API

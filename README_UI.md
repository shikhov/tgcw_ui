# Веб-интерфейс управления профилями и правилами

Веб-интерфейс для управления профилями и правилами Telegram Channel Watcher.

## Технологии

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript + MongoDB

## Установка

1. Установите зависимости:
```bash
npm install
```

2. Создайте файл `.env` на основе `.env.example`:
```bash
MONGODB_CONNECTION_STRING=mongodb://localhost:27017
DB_NAME=telegram_watcher
PORT=5000
```

3. Запустите приложение в режиме разработки:
```bash
npm run dev
```

Это запустит:
- Backend сервер на `http://localhost:5000`
- Frontend dev сервер на `http://localhost:3000`

## Использование

Откройте браузер и перейдите на `http://localhost:3000`

### Управление профилями

- **Просмотр**: На главной странице отображаются все профили с их каналами и правилами
- **Создание**: Нажмите "Создать профиль" и заполните форму
- **Редактирование**: Нажмите "Редактировать" на карточке профиля
- **Удаление**: Нажмите "Удалить" на карточке профиля

### Управление настройками

- Перейдите на страницу "Настройки"
- Заполните параметры подключения к Telegram API
- Настройте список активных профилей
- Установите период опроса каналов

## Структура проекта

```
├── server/           # Backend код
│   ├── index.ts      # Express сервер
│   └── routes/       # API роуты
├── src/              # Frontend код
│   ├── components/   # React компоненты
│   ├── pages/        # Страницы приложения
│   ├── api/          # API клиент
│   └── types/        # TypeScript типы
└── package.json      # Зависимости проекта
```

## API Endpoints

### Профили
- `GET /api/profiles` - Получить все профили
- `GET /api/profiles/:name` - Получить профиль по имени
- `POST /api/profiles` - Создать профиль
- `PUT /api/profiles/:name` - Обновить профиль
- `DELETE /api/profiles/:name` - Удалить профиль

### Настройки
- `GET /api/settings` - Получить настройки
- `PUT /api/settings` - Обновить настройки

## Сборка для продакшена

```bash
npm run build
```

Собранные файлы будут в папке `dist/`.


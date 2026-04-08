# TGCW UI

Веб-интерфейс для управления профилями и правилами для [Telegram Channel Watcher](https://github.com/shikhov/tg-channel-watcher)

<div align="center">
  <img class="logo" src="https://github.com/shikhov/tgcw_ui/raw/main/media/screenshot.png" width="822px"/>
</div>

## Запуск локально

1. Создайте файл `.env` на основе `.env.example`:
    - `MONGODB_CONNECTION_STRING` - строка соединения с MongoDB
    - `DB_NAME` - имя БД
    - `PORT` - порт сервера. Можно не указывать, по умолчанию 5000
    - `AUTH_USERNAME`, `AUTH_PASSWORD` - данные для аутентификации в веб-интерфейсе
    - `JWT_SECRET` - cгенерируйте длинную случайную строку (необходима для JWT)

2. Установите зависимости:
    ```bash
    npm install
    ```

3. Запустите приложение в режиме разработки:
    ```bash
    npm run dev
    ```

4. Откройте `http://localhost:3000`, используйте указанные ранее данные для аутентификации

## Запуск с помощью Docker

1. Заполните файл `.env` (см. локальный запуск)
2. Постройте образ Docker:
   ```sh
   docker build . -t tgcw_ui
   ```
4. Запустите контейнер из образа:
   ```sh
   docker run -d -p 127.0.0.1:5000:5000 --name tgcw_ui --restart=always --env-file=.env tgcw_ui
   ```
   ⚠️ Не открывайте http-порт (5000) наружу, используйте reverse-proxy и https.

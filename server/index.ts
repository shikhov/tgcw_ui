import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { profilesRouter } from './routes/profiles.js';
import { settingsRouter } from './routes/settings.js';
import { authRouter } from './routes/auth.js';
import { logsRouter } from './routes/logs.js';
import { authMiddleware } from './middleware/authMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Auth routes (before middleware)
app.use('/api/auth', authRouter);

// Apply auth middleware to all subsequent /api routes
app.use('/api', authMiddleware);

// MongoDB подключение
const mongoUri = process.env.MONGODB_CONNECTION_STRING || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'telegram_watcher';

let db: any = null;

MongoClient.connect(mongoUri)
  .then((client) => {
    db = client.db(dbName);
    console.log('✅ Подключено к MongoDB');

    // Передаем db в роутеры
    app.use('/api/profiles', profilesRouter(db));
    app.use('/api/settings', settingsRouter(db));
    app.use('/api/logs', logsRouter(db));

    // Раздача статических файлов фронтенда в продакшене
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const distPath = path.join(__dirname, '../dist');

    app.use(express.static(distPath));

    // Все остальные запросы направляем на index.html (для SPA)
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });

    app.listen(PORT, () => {
      console.log(`🚀 Сервер запущен на порту ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Ошибка подключения к MongoDB:', error);
    process.exit(1);
  });

export { db };


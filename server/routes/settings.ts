import { Router } from 'express';
import { Db, Int32, Long } from 'mongodb';

export function settingsRouter(db: Db) {
  const router = Router();

  // Получить настройки
  router.get('/', async (req, res) => {
    try {
      const settings = await db.collection('settings').findOne({ _id: 'settings' as any });
      if (!settings) {
        return res.json({
          _id: 'settings',
          profiles: [],
          sleeptimer: 300,
          logchatid: null,
          api_id: null,
          api_hash: null,
          session: null,
          telethon_loglevel: 20,
          debug: false
        });
      }
      if (settings.debug === undefined) {
        settings.debug = false;
      }
      if (settings.telethon_loglevel === undefined) {
        settings.telethon_loglevel = 20;
      }
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Обновить настройки
  router.put('/', async (req, res) => {
    try {
      const settings = req.body;
      settings._id = 'settings';

      // Преобразование числовых полей в Int32 для MongoDB
      if (typeof settings.sleeptimer === 'number') {
        settings.sleeptimer = new Int32(settings.sleeptimer);
      }
      if (typeof settings.logchatid === 'number') {
        // ID чатов Telegram могут быть 64-битными (особенно для супергрупп -100...)
        settings.logchatid = Long.fromNumber(settings.logchatid);
      }
      if (typeof settings.api_id === 'number') {
        settings.api_id = new Int32(settings.api_id);
      }
      if (typeof settings.telethon_loglevel === 'number') {
        settings.telethon_loglevel = new Int32(settings.telethon_loglevel);
      }

      const result = await db.collection('settings').updateOne(
        { _id: 'settings' as any },
        { $set: settings },
        { upsert: true }
      );
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}


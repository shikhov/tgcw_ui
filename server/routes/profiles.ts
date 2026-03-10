import { Router } from 'express';
import { Db, Long } from 'mongodb';

// Функция для преобразования числовых значений в Long (int64) перед сохранением в БД
function convertToLong(profile: any): any {
  const result = { ...profile };

  // Преобразование списка каналов
  if (result.channels && Array.isArray(result.channels)) {
    result.channels = result.channels.map((ch: any) => {
      if (typeof ch === 'number') {
        return Long.fromNumber(ch);
      }
      return ch;
    });
  }

  // Преобразование выходных каналов
  if (result.output && Array.isArray(result.output)) {
    result.output = result.output.map((output: any) => {
      if (output.output_channel && typeof output.output_channel === 'number') {
        return {
          ...output,
          output_channel: Long.fromNumber(output.output_channel),
        };
      }
      return output;
    });
  }

  return result;
}

// Функция для преобразования Long обратно в число при чтении из БД
function convertFromLong(profile: any): any {
  const result = { ...profile };

  // Преобразование списка каналов
  if (result.channels && Array.isArray(result.channels)) {
    result.channels = result.channels.map((ch: any) => {
      if (Long.isLong(ch)) {
        return ch.toNumber();
      }
      return ch;
    });
  }

  // Преобразование выходных каналов
  if (result.output && Array.isArray(result.output)) {
    result.output = result.output.map((output: any) => {
      if (output.output_channel && Long.isLong(output.output_channel)) {
        return {
          ...output,
          output_channel: output.output_channel.toNumber(),
        };
      }
      return output;
    });
  }

  return result;
}

export function profilesRouter(db: Db) {
  const router = Router();

  // Получить все профили
  router.get('/', async (req, res) => {
    try {
      const profiles = await db.collection('profiles').aggregate([
        {
          $lookup: {
            from: 'counters',
            localField: '_id',
            foreignField: 'profile_id',
            as: 'counter'
          }
        },
        {
          $addFields: {
            lastupdate: { $arrayElemAt: ['$counter.lastupdate', 0] }
          }
        },
        {
          $project: {
            counter: 0
          }
        },
        {
          $sort: {
            enable: -1,
            name: 1
          }
        }
      ]).toArray();
      const convertedProfiles = profiles.map(convertFromLong);
      res.json(convertedProfiles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Получить профиль по имени
  router.get('/:name', async (req, res) => {
    try {
      const profile = await db.collection('profiles').aggregate([
        { $match: { name: req.params.name } },
        {
          $lookup: {
            from: 'counters',
            localField: '_id',
            foreignField: 'profile_id',
            as: 'counter'
          }
        },
        {
          $addFields: {
            lastupdate: { $arrayElemAt: ['$counter.lastupdate', 0] }
          }
        },
        {
          $project: {
            counter: 0
          }
        }
      ]).next();

      if (!profile) {
        return res.status(404).json({ error: 'Профиль не найден' });
      }
      const convertedProfile = convertFromLong(profile);
      res.json(convertedProfile);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Создать новый профиль
  router.post('/', async (req, res) => {
    try {
      const profile = req.body;
      const convertedProfile = convertToLong(profile);
      const result = await db.collection('profiles').insertOne(convertedProfile);
      res.status(201).json({ ...profile, _id: result.insertedId });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Обновить профиль
  router.put('/:name', async (req, res) => {
    try {
      const { name } = req.params;
      const profile = req.body;

      // Remove immutable and read-only fields before update
      const { _id, lastupdate, ...updateData } = profile;

      const convertedProfile = convertToLong(updateData);
      const result = await db.collection('profiles').updateOne(
        { name },
        { $set: convertedProfile },
        { upsert: true }
      );
      res.json({ ...profile, name, _id: result.upsertedId || name });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Удалить профиль
  router.delete('/:name', async (req, res) => {
    try {
      const profile = await db.collection('profiles').findOne({ name: req.params.name });

      if (!profile) {
        return res.status(404).json({ error: 'Профиль не найден' });
      }

      const profileId = profile._id;

      // Удаляем сам профиль
      await db.collection('profiles').deleteOne({ _id: profileId });

      // Удаляем связанные счетчики
      await db.collection('counters').deleteOne({ profile_id: profileId });

      res.json({ message: 'Профиль удален' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}


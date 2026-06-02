import { Router } from 'express';
import { Db, ObjectId } from 'mongodb';

function parseLimit(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return 200;
  }

  return Math.min(Math.max(Math.trunc(parsed), 1), 500);
}

export function logsRouter(db: Db) {
  const router = Router();

  router.get('/', async (req, res) => {
    try {
      const limit = parseLimit(req.query.limit);
      const after = String(req.query.after || '');
      const query = after && ObjectId.isValid(after)
        ? { _id: { $gt: new ObjectId(after) } }
        : {};

      const logs = await db.collection('logs')
        .find(query)
        .sort({ _id: after ? 1 : -1 })
        .limit(limit)
        .toArray();

      res.json(after ? logs : logs.reverse());
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}

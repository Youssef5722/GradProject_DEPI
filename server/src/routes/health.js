import { Router } from 'express';
import { SCHEMA_VERSION } from '@pg/shared';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    schemaVersion: SCHEMA_VERSION,
    time: new Date().toISOString(),
  });
});

export default router;

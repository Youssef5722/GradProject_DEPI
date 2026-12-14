import { Router } from 'express';
import { SCHEMA_VERSION } from '@pg/shared';
import { STUB_MODE } from '../config/env.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    mode: STUB_MODE ? 'stub' : 'live',
    schemaVersion: SCHEMA_VERSION,
    stubMode: STUB_MODE,
    time: new Date().toISOString(),
  });
});

export default router;

import { extractPortfolioFromCv } from '../services/ai.service.js';

export async function handleExtractCv(req, res) {
  try {
    const result = await extractPortfolioFromCv(req.file, {
      stubFail: req.get('X-Stub-Fail'),
    });
    res.json(result);
  } finally {
    if (req.file) {
      req.file.buffer = null;
    }
  }
}

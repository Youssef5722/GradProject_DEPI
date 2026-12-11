import { generateAboutMe, optimizeProjectDescription } from '../services/ai.service.js';

export async function handleGenerateAbout(req, res) {
  const result = await generateAboutMe(req.validatedBody, {
    stubFail: req.get('X-Stub-Fail'),
  });
  res.json(result);
}

export async function handleOptimizeProjectDescription(req, res) {
  const result = await optimizeProjectDescription(req.validatedBody, {
    stubFail: req.get('X-Stub-Fail'),
  });
  res.json(result);
}

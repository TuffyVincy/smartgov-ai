import { recommendSchemes } from './recommendation.engine.js';

export function getSchemeRecommendations(req, res) {
  const result = recommendSchemes(req.body || {});
  return res.status(200).json({
    success: true,
    data: result,
  });
}

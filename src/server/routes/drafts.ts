import { Router } from 'express';
import { handleDraftAction, listDrafts } from '../../engine/server/drafts.js';
import { checkRateLimit, ok, route, str } from '../../engine/server/http.js';

const router = Router();

router.get('/', async (req, res) => {
  const result = await route(async () => {
    checkRateLimit(req, 'drafts:get', 60, 60_000);
    return ok({ drafts: await listDrafts(str(req.query.scope, 40) || 'sadewa') });
  });
  res.status(result.status).json(result.body);
});

router.post('/', async (req, res) => {
  const result = await route(async () => {
    checkRateLimit(req, 'drafts:post', 120, 60_000);
    return ok(await handleDraftAction(req.body || {}));
  });
  res.status(result.status).json(result.body);
});

export default router;

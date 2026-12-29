import { Router } from 'express';
import { ApiError, checkRateLimit, ok, route } from '../../engine/server/http.js';
import { prepareSubmission, submitReport, uploadPhoto, type SubmitData } from '../../engine/server/submitCore.js';

const router = Router();

router.post('/', async (req, res) => {
  const result = await route(async () => {
    checkRateLimit(req, 'sadewa:post', 180, 60_000);
    const { action, data = {} } = (req.body || {}) as { action?: string; data?: SubmitData };
    switch (action) {
      case 'generateReportId': checkRateLimit(req, 'sadewa:id', 30, 60_000); return ok(await prepareSubmission(data));
      case 'uploadFoto': checkRateLimit(req, 'sadewa:upload', 90, 60_000); return ok(await uploadPhoto(data));
      case 'submitLaporan': checkRateLimit(req, 'sadewa:submit', 20, 60_000); return ok(await submitReport(data));
      default: throw new ApiError(`Aksi tidak dikenal: ${action || '(kosong)'}`, 400, 'unknown_action');
    }
  });
  res.status(result.status).json(result.body);
});

export default router;

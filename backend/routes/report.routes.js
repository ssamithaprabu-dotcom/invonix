import Router from '../utils/Router.js';
import { getSummary } from '../controllers/report.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = new Router();

router.get('/api/reports/summary', protect, getSummary);

export default router;

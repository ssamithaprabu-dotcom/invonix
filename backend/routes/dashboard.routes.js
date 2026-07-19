import Router from '../utils/Router.js';
import { getDashboardStats } from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = new Router();

router.get('/api/dashboard/stats', protect, getDashboardStats);

export default router;

import express from 'express';
import { getStaffQueue, updateTokenStatus, getTodayStats } from '../controllers/staffController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('CENTRE_STAFF', 'ADMIN'));

router.get('/queue', getStaffQueue);
router.patch('/tokens/:id/status', updateTokenStatus);
router.get('/stats', getTodayStats);

export default router;

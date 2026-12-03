import express from 'express';
import { getSchedules, createSchedule } from '../controllers/scheduleController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSchedules);
router.post('/', protect, authorize('ADMIN'), createSchedule);

export default router;

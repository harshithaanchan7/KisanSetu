import express from 'express';
import { createProcurement, getProcurements } from '../controllers/procurementController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('CENTRE_STAFF', 'ADMIN'), createProcurement);
router.get('/', protect, getProcurements);

export default router;

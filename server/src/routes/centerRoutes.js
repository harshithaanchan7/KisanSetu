import express from 'express';
import { getCenters, getCenterById, createCenter, updateCenter } from '../controllers/centerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCenters);
router.get('/:id', getCenterById);

// Admin routes
router.post('/', protect, authorize('ADMIN'), createCenter);
router.put('/:id', protect, authorize('ADMIN'), updateCenter);

export default router;

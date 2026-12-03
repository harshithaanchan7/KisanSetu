import express from 'express';
import { getCrops, createCrop } from '../controllers/cropController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCrops);
router.post('/', protect, authorize('ADMIN'), createCrop);

export default router;

import express from 'express';
import { getMyPayments, getAllPayments, updatePaymentStatus } from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/my', protect, getMyPayments);
router.get('/', protect, authorize('ADMIN', 'CENTRE_STAFF'), getAllPayments);
router.patch('/:id', protect, authorize('ADMIN', 'CENTRE_STAFF'), updatePaymentStatus);

export default router;

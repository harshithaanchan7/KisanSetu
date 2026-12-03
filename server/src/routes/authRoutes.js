import express from 'express';
import { sendOTP, verifyOTP, demoLogin, getMe, updateLandDetails } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/demo-login', demoLogin);
router.get('/me', protect, getMe);
router.put('/me', protect, updateLandDetails);
router.put('/me/land-details', protect, updateLandDetails);

export default router;

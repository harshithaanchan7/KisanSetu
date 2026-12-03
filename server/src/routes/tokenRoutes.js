import express from 'express';
import { getRecommendation, bookToken, getMyTokens } from '../controllers/tokenController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/recommendation', getRecommendation);
router.post('/', protect, bookToken);
router.get('/my', protect, getMyTokens);

export default router;

import Token from '../models/Token.js';
import ProcurementCenter from '../models/ProcurementCenter.js';
import { createNotificationWithSMS } from '../services/notificationService.js';

// Get Recommendation Engine
export const getRecommendation = async (req, res) => {
  try {
    const { centerId, cropId } = req.query;
    
    const center = await ProcurementCenter.findById(centerId);
    if (!center) return res.status(404).json({ message: 'Centre not found' });
    
    // Transparent scoring/rule-based recommendation engine for MVP
    let recommendation = 'AVOID';
    let reasons = [];
    
    const estimatedWaitMinutes = center.currentQueueLength * center.averageProcessingTime;
    
    if (center.status === 'CLOSED') {
      reasons.push('Centre is currently closed');
    } else if (center.status === 'FULL') {
      reasons.push('Centre has reached daily capacity');
    } else if (!center.cropsAccepted.includes(cropId)) {
      reasons.push('Centre is not accepting your selected crop');
    } else {
      if (center.currentQueueLength < 10) {
        recommendation = 'GO';
        reasons.push('Centre is open');
        reasons.push('Queue is short/moderate');
        reasons.push('Your crop is accepted');
      } else {
        recommendation = 'WAIT';
        reasons.push('Centre is open');
        reasons.push('Queue is currently high');
        reasons.push('Capacity is still available');
      }
    }
    
    let score = recommendation === 'GO' ? 85 : recommendation === 'WAIT' ? 45 : 10;
    
    res.json({
      recommendation,
      estimatedWaitMinutes,
      score,
      reasons
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching recommendation', error: error.message });
  }
};

export const bookToken = async (req, res) => {
  try {
    const { center, crop, quantity, scheduledDate, scheduledTime } = req.body;
    
    // Generate token string
    const dateStr = new Date().getFullYear();
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const tokenNumber = `KS-${dateStr}-${randomNum}`;
    
    const c = await ProcurementCenter.findById(center);
    if (!c) return res.status(404).json({ message: 'Center not found' });
    
    const queuePosition = c.currentQueueLength + 1;
    const estimatedWaitMinutes = queuePosition * c.averageProcessingTime;
    
    const token = await Token.create({
      tokenNumber,
      farmer: req.user._id,
      center,
      crop,
      quantity,
      scheduledDate,
      scheduledTime,
      queuePosition,
      estimatedWaitMinutes,
      status: 'BOOKED'
    });
    
    // Update center queue length
    c.currentQueueLength = queuePosition;
    await c.save();
    
    // Send Notification & SMS
    await createNotificationWithSMS(
      req.user._id,
      'Token Booked Successfully',
      `Your token ${tokenNumber} has been booked at ${c.name}. Queue position: #${queuePosition}. Scheduled for ${scheduledDate} (${scheduledTime}).`,
      'TOKEN_BOOKED'
    );

    res.status(201).json(token);
  } catch (error) {
    res.status(400).json({ message: 'Error booking token', error: error.message });
  }
};

export const getMyTokens = async (req, res) => {
  try {
    const tokens = await Token.find({ farmer: req.user._id })
      .populate('center', 'name address')
      .populate('crop', 'name');
    res.json(tokens);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tokens', error: error.message });
  }
};

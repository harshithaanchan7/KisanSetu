import Procurement from '../models/Procurement.js';
import Payment from '../models/Payment.js';
import Token from '../models/Token.js';
import { createNotificationWithSMS } from '../services/notificationService.js';

export const createProcurement = async (req, res) => {
  try {
    const { token, acceptedQuantity, pricePerUnit } = req.body;
    
    const t = await Token.findById(token).populate('farmer').populate('center').populate('crop');
    if (!t) return res.status(404).json({ message: 'Token not found' });
    
    const totalAmount = acceptedQuantity * pricePerUnit;
    
    const procurement = await Procurement.create({
      token: t._id,
      farmer: t.farmer._id,
      center: t.center._id,
      crop: t.crop._id,
      submittedQuantity: t.quantity,
      acceptedQuantity,
      pricePerUnit,
      totalAmount,
      verificationStatus: 'APPROVED',
      procurementStatus: 'COMPLETED',
      verifiedBy: req.user._id,
      completedAt: new Date(),
    });
    
    // Create mock payment
    const payment = await Payment.create({
      procurement: procurement._id,
      farmer: t.farmer._id,
      amount: totalAmount,
      status: 'PROCESSING',
      expectedPaymentDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days later
    });
    
    // Update token status
    t.status = 'COMPLETED';
    await t.save();
    
    // Send Notification & SMS to Farmer
    await createNotificationWithSMS(
      t.farmer._id,
      'Procurement Verification Approved',
      `Your procurement for ${t.crop.name} at ${t.center.name} is completed! ${acceptedQuantity} kg accepted @ ₹${pricePerUnit}/kg. Total: ₹${totalAmount}. Payment processing expected by ${new Date(payment.expectedPaymentDate).toLocaleDateString('en-IN')}.`,
      'PROCUREMENT_COMPLETED'
    );

    res.status(201).json({ procurement, payment });
  } catch (error) {
    res.status(400).json({ message: 'Error completing procurement', error: error.message });
  }
};

export const getProcurements = async (req, res) => {
  try {
    let filters = {};
    if (req.user.role === 'FARMER') filters.farmer = req.user._id;
    if (req.query.center) filters.center = req.query.center;
    
    const procurements = await Procurement.find(filters)
      .populate('farmer', 'name phone')
      .populate('center', 'name')
      .populate('crop', 'name');
    res.json(procurements);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching procurements', error: error.message });
  }
};

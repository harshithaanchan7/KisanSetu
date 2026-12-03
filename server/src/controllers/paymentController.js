import Payment from '../models/Payment.js';
import { createNotificationWithSMS } from '../services/notificationService.js';

export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate('farmer', 'name phone')
      .populate('procurement')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePaymentStatus = async (req, res) => {
  try {
    const { status, transactionId, remarks } = req.body;
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      {
        status,
        ...(transactionId && { transactionId }),
        ...(remarks && { remarks }),
        ...(status === 'PAID' && { paidAt: new Date() }),
      },
      { new: true }
    );
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    if (payment.farmer) {
      const type = status === 'PAID' ? 'PAYMENT_COMPLETED' : 'PAYMENT_PROCESSING';
      const title = `Payment ${status}`;
      const msg = `Your payment of ₹${payment.amount?.toLocaleString('en-IN')} is now ${status}.${transactionId ? ` Txn ID: ${transactionId}` : ''}`;
      await createNotificationWithSMS(payment.farmer, title, msg, type);
    }

    res.json(payment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

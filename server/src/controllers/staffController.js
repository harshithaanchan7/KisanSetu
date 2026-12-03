import Token from '../models/Token.js';
import ProcurementCenter from '../models/ProcurementCenter.js';
import { createNotificationWithSMS } from '../services/notificationService.js';

const STATUS_NOTIFICATIONS = {
  WAITING: { title: 'Queue Update', message: 'Your token status has been updated to WAITING. Please stay nearby.', type: 'QUEUE_UPDATE' },
  CALLED: { title: 'Token Called', message: 'Your token has been called! Please proceed to the procurement counter.', type: 'TOKEN_CALLED' },
  IN_VERIFICATION: { title: 'Verification Started', message: 'Your crop quality verification is currently in progress.', type: 'CENTRE_STATUS_CHANGED' },
  IN_PROCUREMENT: { title: 'Verification Approved', message: 'Your crop verification passed! Procurement transaction initiated.', type: 'CENTRE_STATUS_CHANGED' },
  COMPLETED: { title: 'Procurement Completed', message: 'Procurement completed successfully.', type: 'PROCUREMENT_COMPLETED' },
  CANCELLED: { title: 'Token Cancelled', message: 'Your token has been cancelled by centre staff.', type: 'CENTRE_STATUS_CHANGED' },
  NO_SHOW: { title: 'Marked No-Show', message: 'Your token was marked as no-show by centre staff.', type: 'CENTRE_STATUS_CHANGED' },
};

export const getStaffQueue = async (req, res) => {
  try {
    // Find centre managed by this staff (for MVP, get first open centre or use query param)
    const centerId = req.query.centerId;
    const query = centerId ? { center: centerId } : {};

    const tokens = await Token.find({
      ...query,
      status: { $nin: ['CANCELLED', 'NO_SHOW', 'COMPLETED'] },
    })
      .populate('farmer', 'name phone village')
      .populate('crop', 'name')
      .populate('center', 'name')
      .sort({ queuePosition: 1 });

    res.json(tokens);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTokenStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const token = await Token.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('farmer', 'name phone').populate('crop', 'name').populate('center', 'name');

    if (!token) return res.status(404).json({ message: 'Token not found' });

    // If marking NO_SHOW or CANCELLED, reduce queue length
    if (['NO_SHOW', 'CANCELLED'].includes(status)) {
      await ProcurementCenter.findByIdAndUpdate(token.center._id, {
        $inc: { currentQueueLength: -1 }
      });
    }

    // Trigger Notification & SMS
    const notifInfo = STATUS_NOTIFICATIONS[status];
    if (notifInfo && token.farmer?._id) {
      const msg = `${notifInfo.message} (Token: ${token.tokenNumber})`;
      await createNotificationWithSMS(token.farmer._id, notifInfo.title, msg, notifInfo.type);
    }

    res.json(token);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getTodayStats = async (req, res) => {
  try {
    const centerId = req.query.centerId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const query = {
      createdAt: { $gte: today },
      ...(centerId && { center: centerId }),
    };

    const [total, waiting, inVerification, inProcurement, completed] = await Promise.all([
      Token.countDocuments(query),
      Token.countDocuments({ ...query, status: 'WAITING' }),
      Token.countDocuments({ ...query, status: 'IN_VERIFICATION' }),
      Token.countDocuments({ ...query, status: 'IN_PROCUREMENT' }),
      Token.countDocuments({ ...query, status: 'COMPLETED' }),
    ]);

    res.json({ total, waiting, inVerification, inProcurement, completed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

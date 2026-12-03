import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        'TOKEN_BOOKED',
        'QUEUE_UPDATE',
        'TOKEN_CALLED',
        'CENTRE_STATUS_CHANGED',
        'PROCUREMENT_COMPLETED',
        'PAYMENT_PROCESSING',
        'PAYMENT_COMPLETED',
        'SCHEDULE_CHANGED',
      ],
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    channel: {
      type: String,
      enum: ['IN_APP', 'SMS', 'WHATSAPP'],
      default: 'IN_APP',
    },
  },
  {
    timestamps: true,
  }
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;

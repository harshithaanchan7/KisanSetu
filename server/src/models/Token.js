import mongoose from 'mongoose';

const tokenSchema = new mongoose.Schema(
  {
    tokenNumber: {
      type: String,
      required: true,
      unique: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    center: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProcurementCenter',
      required: true,
    },
    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
    },
    quantity: {
      type: Number, // Expected quantity in quintals/kg
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    scheduledTime: String,
    queuePosition: Number,
    estimatedWaitMinutes: Number,
    status: {
      type: String,
      enum: [
        'BOOKED',
        'WAITING',
        'CALLED',
        'IN_VERIFICATION',
        'IN_PROCUREMENT',
        'COMPLETED',
        'CANCELLED',
        'NO_SHOW',
      ],
      default: 'BOOKED',
    },
  },
  {
    timestamps: true,
  }
);

const Token = mongoose.model('Token', tokenSchema);
export default Token;

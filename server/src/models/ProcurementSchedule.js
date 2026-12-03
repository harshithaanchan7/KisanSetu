import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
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
    date: {
      type: Date,
      required: true,
    },
    startTime: String,
    endTime: String,
    availableSlots: {
      type: Number,
      required: true,
    },
    bookedSlots: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'CANCELLED', 'COMPLETED'],
      default: 'ACTIVE',
    }
  },
  {
    timestamps: true,
  }
);

const ProcurementSchedule = mongoose.model('ProcurementSchedule', scheduleSchema);
export default ProcurementSchedule;

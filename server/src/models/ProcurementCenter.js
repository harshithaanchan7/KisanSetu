import mongoose from 'mongoose';

const centerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    address: String,
    village: String,
    district: String,
    state: String,
    latitude: Number,
    longitude: Number,
    cropsAccepted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Crop' }],
    openingTime: String,
    closingTime: String,
    dailyCapacity: Number,
    currentCapacity: Number,
    currentQueueLength: { type: Number, default: 0 },
    averageProcessingTime: { type: Number, default: 15 }, // in minutes
    status: {
      type: String,
      enum: ['OPEN', 'CLOSED', 'BUSY', 'FULL'],
      default: 'CLOSED',
    },
    staffCount: Number,
    contactPhone: String,
  },
  {
    timestamps: true,
  }
);

const ProcurementCenter = mongoose.model('ProcurementCenter', centerSchema);
export default ProcurementCenter;

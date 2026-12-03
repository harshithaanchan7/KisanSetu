import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ['FARMER', 'CENTRE_STAFF', 'ADMIN'],
      default: 'FARMER',
    },
    preferredLanguage: {
      type: String,
      default: 'en',
    },
    village: String,
    district: String,
    state: String,
    profileImage: String,
    isVerified: {
      type: Boolean,
      default: false,
    },
    landDetails: {
      landArea: Number,
      landAreaUnit: {
        type: String,
        default: 'Acres',
      },
      surveyNumber: String,
      village: String,
      taluk: String,
      district: String,
      state: String,
      landOwnership: {
        type: String,
        default: 'Owned',
      },
      irrigationType: {
        type: String,
        default: 'Borewell/Tube Well',
      },
      soilType: {
        type: String,
        default: 'Red',
      },
      landAddress: String,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);
export default User;

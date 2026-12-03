
import User from '../models/User.js';
import Otp from '../models/Otp.js';
import generateToken from '../utils/generateToken.js';

export const sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    const otp =
      process.env.OTP_MODE === 'mock'
        ? '1234'
        : Math.floor(1000 + Math.random() * 9000).toString();

    await Otp.findOneAndUpdate(
      { phone },
      {
        phone,
        otp,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (process.env.OTP_MODE === 'mock') {
      console.log(`[MOCK OTP] Phone: ${phone}, OTP: ${otp}`);
      return res.json({
        message: 'OTP sent successfully (Mock mode, use 1234)',
      });
    }

    console.log(`[SMS OTP] Phone: ${phone}, OTP: ${otp}`);

    return res.json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Send OTP error:', error);
    return res.status(500).json({ message: 'Failed to send OTP' });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required' });
    }

    const record = await Otp.findOne({ phone });

    if (!record) {
      return res.status(400).json({
        message: 'No OTP requested for this number',
      });
    }

    if (record.expiresAt < new Date()) {
      await Otp.deleteOne({ phone });
      return res.status(400).json({ message: 'OTP expired' });
    }

    if (String(record.otp) !== String(otp)) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    await Otp.deleteOne({ phone });

    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({
        phone,
        name: `User_${phone.slice(-4)}`,
        role: 'FARMER',
      });
    }

    return res.json({
      _id: user._id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      village: user.village,
      district: user.district,
      state: user.state,
      landDetails: user.landDetails,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return res.status(500).json({ message: 'OTP verification failed' });
  }
};

export const demoLogin = async (req, res) => {
  try {
    const { role } = req.body;

    const user = await User.findOne({ role });

    if (!user) {
      return res.status(404).json({
        message: `No demo user found for role ${role}. Please run seed script first.`,
      });
    }

    return res.json({
      _id: user._id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      village: user.village,
      district: user.district,
      state: user.state,
      landDetails: user.landDetails,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Demo login error:', error);
    return res.status(500).json({ message: 'Demo login failed' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      return res.json(user);
    }

    return res.status(404).json({ message: 'User not found' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user' });
  }
};

export const updateLandDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const landData = req.body.landDetails || req.body;

    const {
      landArea,
      landAreaUnit,
      surveyNumber,
      village,
      taluk,
      district,
      state,
      landOwnership,
      irrigationType,
      soilType,
      landAddress,
    } = landData;

    if (landArea !== undefined && landArea !== null && landArea !== '') {
      const numArea = Number(landArea);

      if (isNaN(numArea) || numArea <= 0) {
        return res.status(400).json({
          message: 'Land area must be a positive number',
        });
      }
    }

    const currentDetails = user.landDetails
      ? user.landDetails.toObject
        ? user.landDetails.toObject()
        : user.landDetails
      : {};

    user.landDetails = {
      ...currentDetails,
      landArea:
        landArea !== undefined && landArea !== ''
          ? Number(landArea)
          : currentDetails.landArea,
      landAreaUnit: landAreaUnit || currentDetails.landAreaUnit || 'Acres',
      surveyNumber:
        surveyNumber !== undefined
          ? surveyNumber
          : currentDetails.surveyNumber,
      village: village !== undefined ? village : currentDetails.village || user.village,
      taluk: taluk !== undefined ? taluk : currentDetails.taluk,
      district: district !== undefined ? district : currentDetails.district || user.district,
      state: state !== undefined ? state : currentDetails.state || user.state,
      landOwnership: landOwnership || currentDetails.landOwnership || 'Owned',
      irrigationType:
        irrigationType || currentDetails.irrigationType || 'Borewell/Tube Well',
      soilType: soilType || currentDetails.soilType || 'Red',
      landAddress:
        landAddress !== undefined
          ? landAddress
          : currentDetails.landAddress,
    };

    if (village) user.village = village;
    if (district) user.district = district;
    if (state) user.state = state;

    await user.save();

    return res.json(user);
  } catch (error) {
    console.error('Update land details error:', error);
    return res.status(500).json({
      message: 'Error updating land details',
      error: error.message,
    });
  }
};

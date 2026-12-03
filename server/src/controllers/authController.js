import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// Mock OTP store (in memory for MVP)
const otpStore = new Map();

export const sendOTP = async (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ message: 'Phone number is required' });
  }

  // Generate a 4-digit mock OTP
  const otp = process.env.OTP_MODE === 'mock' ? '1234' : Math.floor(1000 + Math.random() * 9000).toString();
  
  // Store OTP with 5 mins expiry
  otpStore.set(phone, { otp, expiresAt: Date.now() + 5 * 60 * 1000 });

  if (process.env.OTP_MODE === 'mock') {
    console.log(`[MOCK OTP] Phone: ${phone}, OTP: ${otp}`);
    return res.json({ message: 'OTP sent successfully (Mock mode, use 1234)' });
  } else {
    // Here you would integrate Twilio SMS
    console.log(`[SMS OTP] Phone: ${phone}, OTP: ${otp}`);
    return res.json({ message: 'OTP sent successfully' });
  }
};

export const verifyOTP = async (req, res) => {
  const { phone, otp } = req.body;

  const record = otpStore.get(phone);
  
  if (!record) {
    return res.status(400).json({ message: 'No OTP requested for this number' });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(phone);
    return res.status(400).json({ message: 'OTP expired' });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ message: 'Invalid OTP' });
  }

  otpStore.delete(phone);

  // Find or create user
  let user = await User.findOne({ phone });

  if (!user) {
    user = await User.create({
      phone,
      name: `User_${phone.slice(-4)}`, // default name
      role: 'FARMER'
    });
  }

  res.json({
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
};

export const demoLogin = async (req, res) => {
  const { role } = req.body;
  
  const user = await User.findOne({ role });
  
  if (!user) {
    return res.status(404).json({ message: `No demo user found for role ${role}. Please run seed script first.` });
  }

  res.json({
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
};

export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

export const updateLandDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Accepts either req.body.landDetails or req.body directly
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

    // Validate landArea if provided
    if (landArea !== undefined && landArea !== null && landArea !== '') {
      const numArea = Number(landArea);
      if (isNaN(numArea) || numArea <= 0) {
        return res.status(400).json({ message: 'Land area must be a positive number' });
      }
    }

    const currentDetails = user.landDetails ? (user.landDetails.toObject ? user.landDetails.toObject() : user.landDetails) : {};

    user.landDetails = {
      ...currentDetails,
      landArea: (landArea !== undefined && landArea !== '') ? Number(landArea) : currentDetails.landArea,
      landAreaUnit: landAreaUnit || currentDetails.landAreaUnit || 'Acres',
      surveyNumber: surveyNumber !== undefined ? surveyNumber : currentDetails.surveyNumber,
      village: village !== undefined ? village : (currentDetails.village || user.village),
      taluk: taluk !== undefined ? taluk : currentDetails.taluk,
      district: district !== undefined ? district : (currentDetails.district || user.district),
      state: state !== undefined ? state : (currentDetails.state || user.state),
      landOwnership: landOwnership || currentDetails.landOwnership || 'Owned',
      irrigationType: irrigationType || currentDetails.irrigationType || 'Borewell/Tube Well',
      soilType: soilType || currentDetails.soilType || 'Red',
      landAddress: landAddress !== undefined ? landAddress : currentDetails.landAddress,
    };

    // Keep top-level village, district, state in sync if provided
    if (village) user.village = village;
    if (district) user.district = district;
    if (state) user.state = state;

    await user.save();

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating land details', error: error.message });
  }
};

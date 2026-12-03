import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

import User from '../models/User.js';
import Crop from '../models/Crop.js';
import ProcurementCenter from '../models/ProcurementCenter.js';
import ProcurementSchedule from '../models/ProcurementSchedule.js';
import Token from '../models/Token.js';
import Procurement from '../models/Procurement.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Crop.deleteMany({}),
    ProcurementCenter.deleteMany({}),
    ProcurementSchedule.deleteMany({}),
    Token.deleteMany({}),
    Procurement.deleteMany({}),
    Payment.deleteMany({}),
    Notification.deleteMany({}),
  ]);
  console.log('🧹 Cleared existing data');

  // --- CROPS ---
  const crops = await Crop.insertMany([
    { name: 'Paddy', localName: 'Dhan', category: 'Cereal', season: 'Kharif', active: true },
    { name: 'Wheat', localName: 'Gehun', category: 'Cereal', season: 'Rabi', active: true },
    { name: 'Maize', localName: 'Makka', category: 'Cereal', season: 'Kharif', active: true },
    { name: 'Soybean', localName: 'Soya', category: 'Oilseed', season: 'Kharif', active: true },
    { name: 'Cotton', localName: 'Kapas', category: 'Fiber', season: 'Kharif', active: true },
  ]);
  console.log(`🌾 Seeded ${crops.length} crops`);

  // --- USERS ---
  const adminUser = await User.create({
    name: 'Rajesh Kumar (Admin)',
    phone: '9000000001',
    role: 'ADMIN',
    preferredLanguage: 'en',
    district: 'Bengaluru',
    state: 'Karnataka',
    isVerified: true,
  });

  const staffUser = await User.create({
    name: 'Priya Nair (Staff)',
    phone: '9000000002',
    role: 'CENTRE_STAFF',
    preferredLanguage: 'kn',
    district: 'Tumkur',
    state: 'Karnataka',
    isVerified: true,
  });

  const farmers = await User.insertMany([
    {
      name: 'Ramaiah Gowda',
      phone: '9000000003',
      role: 'FARMER',
      village: 'Doddaballapur',
      district: 'Bengaluru Rural',
      state: 'Karnataka',
      isVerified: true,
      landDetails: {
        landArea: 4.5,
        landAreaUnit: 'Acres',
        surveyNumber: '142/2A',
        village: 'Doddaballapur',
        taluk: 'Doddaballapur',
        district: 'Bengaluru Rural',
        state: 'Karnataka',
        landOwnership: 'Owned',
        irrigationType: 'Borewell/Tube Well',
        soilType: 'Red',
        landAddress: 'Survey 142/2A, Near Old Temple, Doddaballapur',
      },
    },
    {
      name: 'Lakshmi Devi',
      phone: '9000000004',
      role: 'FARMER',
      village: 'Kunigal',
      district: 'Tumkur',
      state: 'Karnataka',
      isVerified: true,
      landDetails: {
        landArea: 2.0,
        landAreaUnit: 'Acres',
        surveyNumber: '88/1',
        village: 'Kunigal',
        taluk: 'Kunigal',
        district: 'Tumkur',
        state: 'Karnataka',
        landOwnership: 'Owned',
        irrigationType: 'Canal',
        soilType: 'Black',
        landAddress: 'Plot 88, Kunigal Main Road',
      },
    },
    {
      name: 'Suresh Patil',
      phone: '9000000005',
      role: 'FARMER',
      village: 'Madhugiri',
      district: 'Tumkur',
      state: 'Karnataka',
      isVerified: true,
      landDetails: {
        landArea: 6.0,
        landAreaUnit: 'Acres',
        surveyNumber: '204/5',
        village: 'Madhugiri',
        taluk: 'Madhugiri',
        district: 'Tumkur',
        state: 'Karnataka',
        landOwnership: 'Owned',
        irrigationType: 'Drip/Sprinkler',
        soilType: 'Loamy',
        landAddress: 'Madhugiri Hill View Fields',
      },
    },
    {
      name: 'Anita Sharma',
      phone: '9000000006',
      role: 'FARMER',
      village: 'Pavagada',
      district: 'Tumkur',
      state: 'Karnataka',
      isVerified: true,
      landDetails: {
        landArea: 3.2,
        landAreaUnit: 'Acres',
        surveyNumber: '55/3',
        village: 'Pavagada',
        taluk: 'Pavagada',
        district: 'Tumkur',
        state: 'Karnataka',
        landOwnership: 'Leased',
        irrigationType: 'Rainfed',
        soilType: 'Sandy',
        landAddress: 'Sector 4, Pavagada',
      },
    },
  ]);
  console.log(`👤 Seeded admin, staff, and ${farmers.length} farmers`);

  // --- PROCUREMENT CENTRES ---
  const centres = await ProcurementCenter.insertMany([
    {
      name: 'Navanagar Procurement Centre',
      code: 'KS-KA-001',
      address: 'Near NH-48, Navanagar',
      village: 'Navanagar',
      district: 'Bengaluru Rural',
      state: 'Karnataka',
      latitude: 13.3379,
      longitude: 77.5260,
      cropsAccepted: [crops[0]._id, crops[1]._id, crops[2]._id],
      openingTime: '08:00',
      closingTime: '17:00',
      dailyCapacity: 100,
      currentCapacity: 78,
      currentQueueLength: 8,
      averageProcessingTime: 12,
      status: 'OPEN',
      staffCount: 5,
      contactPhone: '08112-234567',
    },
    {
      name: 'Tumkur Central Mandi',
      code: 'KS-KA-002',
      address: 'Sira Road, Tumkur',
      village: 'Tumkur',
      district: 'Tumkur',
      state: 'Karnataka',
      latitude: 13.3409,
      longitude: 77.1000,
      cropsAccepted: [crops[0]._id, crops[3]._id, crops[4]._id],
      openingTime: '09:00',
      closingTime: '16:00',
      dailyCapacity: 80,
      currentCapacity: 45,
      currentQueueLength: 22,
      averageProcessingTime: 15,
      status: 'BUSY',
      staffCount: 4,
      contactPhone: '0816-223344',
    },
    {
      name: 'Pavagada Agri Hub',
      code: 'KS-KA-003',
      address: 'Main Road, Pavagada',
      village: 'Pavagada',
      district: 'Tumkur',
      state: 'Karnataka',
      latitude: 14.0960,
      longitude: 77.2766,
      cropsAccepted: [crops[1]._id, crops[2]._id],
      openingTime: '08:30',
      closingTime: '16:30',
      dailyCapacity: 60,
      currentCapacity: 12,
      currentQueueLength: 3,
      averageProcessingTime: 10,
      status: 'OPEN',
      staffCount: 3,
      contactPhone: '08159-234890',
    },
  ]);
  console.log(`🏢 Seeded ${centres.length} procurement centres`);

  // --- SCHEDULES ---
  const today = new Date();
  await ProcurementSchedule.insertMany([
    { center: centres[0]._id, crop: crops[0]._id, date: today, startTime: '08:00', endTime: '13:00', availableSlots: 40, bookedSlots: 28, status: 'ACTIVE' },
    { center: centres[0]._id, crop: crops[1]._id, date: today, startTime: '13:00', endTime: '17:00', availableSlots: 30, bookedSlots: 15, status: 'ACTIVE' },
    { center: centres[1]._id, crop: crops[0]._id, date: today, startTime: '09:00', endTime: '16:00', availableSlots: 50, bookedSlots: 42, status: 'ACTIVE' },
  ]);
  console.log(`📅 Seeded procurement schedules`);

  // --- TOKENS (demo active tokens) ---
  const token1 = await Token.create({
    tokenNumber: 'KS-2026-00101',
    farmer: farmers[0]._id,
    center: centres[0]._id,
    crop: crops[0]._id,
    quantity: 850,
    scheduledDate: today,
    scheduledTime: '10:30',
    queuePosition: 7,
    estimatedWaitMinutes: 32,
    status: 'WAITING',
  });

  const token2 = await Token.create({
    tokenNumber: 'KS-2026-00102',
    farmer: farmers[1]._id,
    center: centres[0]._id,
    crop: crops[1]._id,
    quantity: 500,
    scheduledDate: today,
    scheduledTime: '11:00',
    queuePosition: 8,
    estimatedWaitMinutes: 44,
    status: 'BOOKED',
  });

  // A completed token to demo payment
  const completedToken = await Token.create({
    tokenNumber: 'KS-2026-00090',
    farmer: farmers[2]._id,
    center: centres[0]._id,
    crop: crops[0]._id,
    quantity: 1000,
    scheduledDate: new Date(Date.now() - 86400000),
    scheduledTime: '09:00',
    queuePosition: 1,
    estimatedWaitMinutes: 12,
    status: 'COMPLETED',
  });

  // --- PROCUREMENT ---
  const procurement = await Procurement.create({
    token: completedToken._id,
    farmer: farmers[2]._id,
    center: centres[0]._id,
    crop: crops[0]._id,
    submittedQuantity: 1000,
    acceptedQuantity: 980,
    pricePerUnit: 24,
    totalAmount: 23520,
    verificationStatus: 'APPROVED',
    procurementStatus: 'COMPLETED',
    verifiedBy: staffUser._id,
    procurementDate: new Date(Date.now() - 86400000),
    completedAt: new Date(Date.now() - 80000000),
  });

  // --- PAYMENT ---
  await Payment.create({
    procurement: procurement._id,
    farmer: farmers[2]._id,
    amount: 23520,
    paymentMethod: 'BANK_TRANSFER',
    transactionId: 'KS-PAY-982341',
    status: 'PROCESSING',
    expectedPaymentDate: new Date(Date.now() + 7 * 86400000),
  });

  // Completed procurement for Ramaiah Gowda (farmers[0])
  const completedTokenFarmer0 = await Token.create({
    tokenNumber: 'KS-2026-00088',
    farmer: farmers[0]._id,
    center: centres[0]._id,
    crop: crops[0]._id,
    quantity: 1200,
    scheduledDate: new Date(Date.now() - 172800000),
    scheduledTime: '09:30',
    queuePosition: 1,
    estimatedWaitMinutes: 10,
    status: 'COMPLETED',
  });

  const procFarmer0 = await Procurement.create({
    token: completedTokenFarmer0._id,
    farmer: farmers[0]._id,
    center: centres[0]._id,
    crop: crops[0]._id,
    submittedQuantity: 1200,
    acceptedQuantity: 1180,
    pricePerUnit: 2300,
    totalAmount: 2714000,
    verificationStatus: 'APPROVED',
    procurementStatus: 'COMPLETED',
    verifiedBy: staffUser._id,
    procurementDate: new Date(Date.now() - 172800000),
    completedAt: new Date(Date.now() - 160000000),
  });

  await Payment.create({
    procurement: procFarmer0._id,
    farmer: farmers[0]._id,
    amount: 2714000,
    paymentMethod: 'BANK_TRANSFER',
    transactionId: 'KS-PAY-771239',
    status: 'PROCESSING',
    expectedPaymentDate: new Date(Date.now() + 5 * 86400000),
  });

  // Seed sample notifications for farmers[0]
  await Notification.insertMany([
    {
      user: farmers[0]._id,
      title: 'Token Booked Successfully',
      message: 'Your token KS-2026-00101 has been booked at Navanagar Procurement Centre. Queue position: #7.',
      type: 'TOKEN_BOOKED',
      isRead: false,
    },
    {
      user: farmers[0]._id,
      title: 'Procurement Verification Approved',
      message: 'Your procurement for Paddy at Navanagar Procurement Centre is completed! 1180 kg accepted. Payment processing.',
      type: 'PROCUREMENT_COMPLETED',
      isRead: true,
    },
    {
      user: farmers[0]._id,
      title: 'Payment Processing',
      message: 'Your payment of ₹27,14,000 is currently processing. Expected by ' + new Date(Date.now() + 5 * 86400000).toLocaleDateString('en-IN') + '.',
      type: 'PAYMENT_PROCESSING',
      isRead: false,
    },
  ]);

  console.log(`🎫 Seeded tokens, procurements, payments & notifications for demo farmers`);

  console.log('\n✅ Seed completed successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Demo Login Credentials:');
  console.log('  Farmer   → phone: 9000000003  (OTP: 1234 in mock mode)');
  console.log('  Staff    → phone: 9000000002  (OTP: 1234 in mock mode)');
  console.log('  Admin    → phone: 9000000001  (OTP: 1234 in mock mode)');
  console.log('  Or use the "Quick Demo Access" buttons on the Login page.');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
};

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});

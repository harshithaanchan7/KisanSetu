/**
 * Notification Service — Creates in-app notifications and triggers SMS.
 * Central helper so all controllers use the same logic.
 */

import Notification from '../models/Notification.js';
import User from '../models/User.js';
import sendSMS from './smsService.js';

/**
 * Create an in-app notification for a user.
 * @param {string} userId - The user's ObjectId
 * @param {string} title - Short title
 * @param {string} message - Full message body
 * @param {string} type - Notification type enum value
 * @returns {Promise<Object>} The created notification document
 */
export const createNotification = async (userId, title, message, type) => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      channel: 'IN_APP',
    });
    return notification;
  } catch (error) {
    console.error('[NOTIFICATION ERROR] Failed to create notification:', error.message);
    return null;
  }
};

/**
 * Create an in-app notification AND send an SMS to the user.
 * SMS failure never blocks the caller — errors are only logged.
 * @param {string} userId - The user's ObjectId
 * @param {string} title - Short title
 * @param {string} message - Full message body (also used as SMS text)
 * @param {string} type - Notification type enum value
 */
export const createNotificationWithSMS = async (userId, title, message, type) => {
  // 1. Create in-app notification (never fails the caller)
  const notification = await createNotification(userId, title, message, type);

  // 2. Attempt SMS (fire-and-forget, never blocks or throws)
  try {
    const user = await User.findById(userId).select('phone');
    if (user?.phone) {
      await sendSMS(user.phone, message);
    }
  } catch (error) {
    console.error('[SMS TRIGGER ERROR]', error.message);
    // SMS failure must NEVER cause the parent operation to fail
  }

  return notification;
};

/**
 * SMS Service — Mock implementation for KisanSetu MVP.
 * Logs SMS to console. Replace with Twilio when credentials are available.
 */

const sendSMS = async (phoneNumber, message) => {
  try {
    const hasTwilio = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER;

    if (hasTwilio) {
      // Real Twilio integration (uncomment when ready)
      // const twilio = await import('twilio');
      // const client = twilio.default(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      // await client.messages.create({
      //   body: message,
      //   from: process.env.TWILIO_PHONE_NUMBER,
      //   to: `+91${phoneNumber}`,
      // });
      // console.log(`[SMS SENT] To: +91${phoneNumber}`);
      // For now, fall through to mock even if credentials exist (MVP safety)
    }

    // Mock SMS — always used in MVP
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[MOCK SMS]');
    console.log(`To: +91${phoneNumber}`);
    console.log(`Message: ${message}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    return { success: true, mock: true };
  } catch (error) {
    console.error(`[SMS ERROR] Failed to send SMS to ${phoneNumber}:`, error.message);
    return { success: false, error: error.message };
  }
};

export default sendSMS;

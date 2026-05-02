const twilio = require('twilio');

// Check if Twilio credentials are configured
const isTwilioConfigured = process.env.TWILIO_ACCOUNT_SID &&
                           process.env.TWILIO_AUTH_TOKEN &&
                           process.env.TWILIO_PHONE_NUMBER &&
                           process.env.TWILIO_ACCOUNT_SID.startsWith('AC');

// Initialize Twilio client only if configured
let client = null;
if (isTwilioConfigured) {
  client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

/**
 * Send OTP SMS to user
 * @param {string} phoneNumber - User's phone number (10 digits, Indian format)
 * @param {string} otp - 6-digit OTP code
 */
exports.sendOTPSMS = async (phoneNumber, otp) => {
  if (!isTwilioConfigured || !client) {
    console.log('Twilio not configured. Skipping SMS. Configure TWILIO credentials in .env to enable SMS.');
    return { success: false, message: 'SMS not configured' };
  }

  try {
    // Format phone number for Twilio (add +91 for India)
    const formattedPhone = `+91${phoneNumber}`;

    const message = await client.messages.create({
      body: `Your SPT Traders verification code is: ${otp}. Valid for 10 minutes. Do not share this code with anyone.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhone
    });

    console.log(`OTP SMS sent to ${formattedPhone}. Message SID: ${message.sid}`);
    return { success: true, messageId: message.sid };
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw new Error('Failed to send SMS');
  }
};

/**
 * Send welcome SMS after successful registration
 * @param {string} phoneNumber - User's phone number
 * @param {string} name - User's name
 */
exports.sendWelcomeSMS = async (phoneNumber, name) => {
  if (!isTwilioConfigured || !client) {
    console.log('Twilio not configured. Skipping SMS.');
    return { success: false, message: 'SMS not configured' };
  }

  try {
    // Format phone number for Twilio (add +91 for India)
    const formattedPhone = `+91${phoneNumber}`;

    const message = await client.messages.create({
      body: `Welcome to SPT Traders, ${name}! Your account has been successfully created. Start shopping now!`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhone
    });

    console.log(`Welcome SMS sent to ${formattedPhone}. Message SID: ${message.sid}`);
    return { success: true, messageId: message.sid };
  } catch (error) {
    console.error('Error sending welcome SMS:', error);
    // Don't throw error for welcome SMS - it's not critical
  }
};

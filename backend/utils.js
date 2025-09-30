const { google } = require('googleapis');
const twilio = require('twilio');

// Initialize Google OAuth2 client
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/settings/google-auth'
);

// Initialize Twilio client
const twilioClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

// Send WhatsApp message
async function sendWhatsAppMessage(recipient, template, parameters = []) {
  try {
    const message = await twilioClient.messages.create({
      from: `whatsapp:${process.env.TWILIO_PHONE}`,
      to: `whatsapp:${recipient}`,
      body: parameters.map(p => p.text).join(' ') || template,
    });
    return message;
  } catch (err) {
    throw new Error(`Failed to send WhatsApp message: ${err.message}`);
  }
}

module.exports = { oauth2Client, sendWhatsAppMessage };

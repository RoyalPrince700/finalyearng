const { sendContactEmail } = require('../mailtrap/mailer');

const EMAIL_PATTERN = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;

// @desc    Send a contact form message to ADMIN_MAIL
// @route   POST /api/contact
// @access  Public
const submitContact = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const message = String(req.body.message || '').trim();

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your name, email, and message'
      });
    }

    if (name.length > 120 || email.length > 254 || message.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'That message is too long'
      });
    }

    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    await sendContactEmail({ name, email, message });

    res.json({
      success: true,
      message: 'Message sent. We will reply to the email you entered.'
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not send your message',
      error: error.message
    });
  }
};

module.exports = {
  submitContact,
};

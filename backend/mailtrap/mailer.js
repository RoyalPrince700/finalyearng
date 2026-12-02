const { mailConfig, getTransporter } = require('./config');
const {
  welcomeTemplate,
  confirmEmailTemplate,
  forgotPasswordTemplate,
  contactTemplate,
} = require('./templates');

const sendMail = async ({ to, subject, html, text, replyTo }) => {
  const transporter = getTransporter();

  return transporter.sendMail({
    from: mailConfig.from,
    to,
    subject,
    html,
    text,
    replyTo,
  });
};

const sendWelcomeEmail = async ({ name, email }) => {
  const message = welcomeTemplate({ name });
  return sendMail({ to: email, ...message });
};

const sendConfirmEmail = async ({ name, email, confirmUrl }) => {
  const message = confirmEmailTemplate({ name, confirmUrl });
  return sendMail({ to: email, ...message });
};

const sendForgotPasswordEmail = async ({ name, email, resetUrl }) => {
  const message = forgotPasswordTemplate({ name, resetUrl });
  return sendMail({ to: email, ...message });
};

const sendContactEmail = async ({ name, email, message }) => {
  if (!mailConfig.adminMail) {
    throw new Error('Set ADMIN_MAIL to the inbox that should receive contact form messages.');
  }

  const mail = contactTemplate({ name, email, message });
  return sendMail({
    to: mailConfig.adminMail,
    replyTo: email,
    ...mail,
  });
};

module.exports = {
  sendWelcomeEmail,
  sendConfirmEmail,
  sendForgotPasswordEmail,
  sendContactEmail,
};

const nodemailer = require('nodemailer');

const getClientUrl = () => {
  const configured = (process.env.CLIENT_URL || '').trim().replace(/\/$/, '');

  if (configured) {
    return configured;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Set CLIENT_URL to the production frontend URL on Render.');
  }

  return 'http://localhost:5173';
};

const getFromAddress = () => {
  const address = (process.env.MAIL_FROM || '').trim();
  const name = (process.env.MAIL_FROM_NAME || '').trim();

  if (address && name && !address.includes('<')) {
    return `${name} <${address}>`;
  }

  return address || 'FinalYearNG <noreply@finalyearng.com>';
};

const mailConfig = {
  get host() {
    return process.env.MAILTRAP_HOST;
  },
  get port() {
    return Number(process.env.MAILTRAP_PORT) || 2525;
  },
  get user() {
    return process.env.MAILTRAP_USER;
  },
  get pass() {
    return process.env.MAILTRAP_PASS;
  },
  get from() {
    return getFromAddress();
  },
  get clientUrl() {
    return getClientUrl();
  },
  get adminMail() {
    return (process.env.ADMIN_MAIL || '').trim();
  },
  siteUrl: 'https://finalyearng.com',
  logoUrl: 'https://finalyearng.com/brand/logo-horizontal.png',
};

let transporter;

const getTransporter = () => {
  if (!mailConfig.host || !mailConfig.user || !mailConfig.pass) {
    throw new Error('Mailtrap is not configured. Set MAILTRAP_HOST, MAILTRAP_USER, and MAILTRAP_PASS.');
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: mailConfig.host,
      port: mailConfig.port,
      auth: {
        user: mailConfig.user,
        pass: mailConfig.pass,
      },
    });
  }

  return transporter;
};

module.exports = {
  mailConfig,
  getTransporter,
};

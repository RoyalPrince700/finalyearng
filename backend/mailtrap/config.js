const nodemailer = require('nodemailer');

const normalizeUrl = (value) => String(value || '').trim().replace(/\/$/, '');

const isLocalUrl = (value) => /localhost|127\.0\.0\.1/i.test(value);

// Every link in a mail template is built from APP_URL.
// CLIENT_URL stays the browser origin for CORS and can be localhost in development.
const getAppUrl = () => {
  const appUrl = normalizeUrl(process.env.APP_URL);
  const clientUrl = normalizeUrl(process.env.CLIENT_URL);
  const selected = appUrl || clientUrl;

  if (!selected) {
    throw new Error('Set APP_URL to the public site URL. Every link in mail is built from it.');
  }

  if (process.env.NODE_ENV === 'production' && isLocalUrl(selected)) {
    throw new Error('APP_URL points at localhost. Set APP_URL to the production site URL.');
  }

  return selected;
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
  get appUrl() {
    return getAppUrl();
  },
  get clientUrl() {
    return getAppUrl();
  },
  get siteUrl() {
    return getAppUrl();
  },
  get logoUrl() {
    return `${getAppUrl()}/brand/logo-horizontal.png`;
  },
  get adminMail() {
    return (process.env.ADMIN_MAIL || '').trim();
  },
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

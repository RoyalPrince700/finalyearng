const { mailConfig } = require('./config');

// Matches the site: Noto Sans body, Manrope wordmark, ink #0a0a0a,
// neutral page #fafafa, white card, pill button, accent green #059669.

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const firstName = (name = '') => {
  const trimmed = String(name).trim();
  return trimmed ? trimmed.split(/\s+/)[0] : 'there';
};

const layout = ({ preview, eyebrow, title, body, buttonLabel, buttonUrl, note }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#fafafa;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e8e8e8;border-radius:32px;">
          <tr>
            <td style="padding:36px 36px 0 36px;">
              <img src="${mailConfig.logoUrl}" alt="FinalYearNG" height="32" style="display:block;height:32px;width:auto;border:0;" />
              <div style="margin-top:20px;width:40px;height:4px;background:#059669;border-radius:4px;font-size:0;line-height:0;">&nbsp;</div>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 36px 0 36px;font-family:'Noto Sans','Segoe UI',system-ui,sans-serif;">
              <p style="margin:0;font-size:14px;line-height:20px;color:#5f5f5f;">${escapeHtml(eyebrow)}</p>
              <h1 style="margin:12px 0 0;font-family:Manrope,'Noto Sans','Segoe UI',system-ui,sans-serif;font-size:30px;line-height:36px;font-weight:500;letter-spacing:-0.03em;color:#0a0a0a;">${escapeHtml(title)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 36px 0 36px;font-family:'Noto Sans','Segoe UI',system-ui,sans-serif;font-size:16px;line-height:26px;color:#5f5f5f;">
              ${body}
            </td>
          </tr>
          ${buttonUrl ? `<tr>
            <td style="padding:28px 36px 0 36px;">
              <a href="${escapeHtml(buttonUrl)}" style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;font-family:'Noto Sans','Segoe UI',system-ui,sans-serif;font-size:16px;font-weight:500;line-height:24px;padding:12px 24px;border-radius:999px;">${escapeHtml(buttonLabel)}</a>
            </td>
          </tr>` : ''}
          <tr>
            <td style="padding:${buttonUrl ? '16px' : '28px'} 36px 36px 36px;font-family:'Noto Sans','Segoe UI',system-ui,sans-serif;font-size:13px;line-height:20px;color:#8a8a8a;">
              ${note}
            </td>
          </tr>
        </table>
        <p style="max-width:560px;margin:20px auto 0;font-family:'Noto Sans','Segoe UI',system-ui,sans-serif;font-size:12px;line-height:18px;color:#8a8a8a;text-align:center;">
          FinalYear<span style="color:#059669;">NG</span>
          &nbsp;&middot;&nbsp;
          <a href="${escapeHtml(mailConfig.appUrl)}" style="color:#059669;text-decoration:none;">${escapeHtml(siteLabel())}</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

const siteLabel = () => {
  try {
    return new URL(mailConfig.appUrl).host;
  } catch (error) {
    return mailConfig.appUrl;
  }
};

const paragraph = (text) =>
  `<p style="margin:0 0 12px;">${escapeHtml(text)}</p>`;

const welcomeTemplate = ({ name }) => {
  const greeting = firstName(name);
  const openUrl = mailConfig.appUrl;

  return {
    subject: 'Welcome to FinalYearNG',
    text: `Hello ${greeting},

Welcome to FinalYearNG.

FinalYearNG helps you plan a researchable topic, draft chapters, and export a project you can defend. Your account is ready.

Open FinalYearNG: ${openUrl}

— The FinalYearNG team
`,
    html: layout({
      preview: 'Your FinalYearNG account is ready.',
      eyebrow: 'Welcome',
      title: 'Your project workspace is ready.',
      body: [
        paragraph(`Hello ${greeting},`),
        paragraph('Welcome to FinalYearNG. This is the workspace for planning a researchable topic, drafting chapters, and exporting a project you can defend.'),
        paragraph('Sign in to pick up a topic, a chapter, or a supervisor comment. Your university, faculty, and department stay with this account.'),
      ].join(''),
      buttonLabel: 'Open FinalYearNG',
      buttonUrl: openUrl,
      note: 'You are receiving this because a FinalYearNG account was created with this email address.',
    }),
  };
};

const confirmEmailTemplate = ({ name, confirmUrl }) => {
  const greeting = firstName(name);

  return {
    subject: 'Confirm your FinalYearNG email',
    text: `Hello ${greeting},

Confirm your email to finish creating your FinalYearNG account. This link expires in 24 hours.

Confirm email: ${confirmUrl}

If you did not create an account, you can ignore this email.

— The FinalYearNG team
`,
    html: layout({
      preview: 'Confirm your email to finish signing up.',
      eyebrow: 'Sign up',
      title: 'Confirm your email address.',
      body: [
        paragraph(`Hello ${greeting},`),
        paragraph('Confirm this inbox so we know the FinalYearNG account belongs to you. The link expires in 24 hours.'),
      ].join(''),
      buttonLabel: 'Confirm email',
      buttonUrl: confirmUrl,
      note: `This link opens ${escapeHtml(confirmUrl)}. If you did not create a FinalYearNG account, you can ignore this email.`,
    }),
  };
};

const forgotPasswordTemplate = ({ name, resetUrl }) => {
  const greeting = firstName(name);

  return {
    subject: 'Reset your FinalYearNG password',
    text: `Hello ${greeting},

We received a request to reset the password for your FinalYearNG account. This link expires in 1 hour.

Reset password: ${resetUrl}

If you did not ask for a reset, you can ignore this email. Your password will stay the same.

— The FinalYearNG team
`,
    html: layout({
      preview: 'Reset your FinalYearNG password. This link expires in 1 hour.',
      eyebrow: 'Account',
      title: 'Reset your password.',
      body: [
        paragraph(`Hello ${greeting},`),
        paragraph('We received a request to reset the password for your FinalYearNG account. This link expires in 1 hour.'),
      ].join(''),
      buttonLabel: 'Reset password',
      buttonUrl: resetUrl,
      note: 'If you did not ask for a reset, you can ignore this email. Your password will stay the same.',
    }),
  };
};

const contactTemplate = ({ name, email, message }) => {
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  return {
    subject: `Contact form: ${name}`,
    text: `New message from the FinalYearNG contact form.

Name: ${name}
Email: ${email}

${message}
`,
    html: layout({
      preview: `New contact message from ${name}`,
      eyebrow: 'Contact form',
      title: 'New message from the site.',
      body: [
        paragraph(`${name} wrote from the contact form.`),
        `<p style="margin:0 0 12px;">Reply to <a href="mailto:${escapeHtml(email)}" style="color:#059669;text-decoration:none;">${escapeHtml(email)}</a></p>`,
        `<p style="margin:16px 0 0;padding:16px;background:#fafafa;border-radius:16px;color:#171717;">${safeMessage}</p>`,
      ].join(''),
      note: 'This message was sent from the FinalYearNG contact form.',
    }),
  };
};

module.exports = {
  welcomeTemplate,
  confirmEmailTemplate,
  forgotPasswordTemplate,
  contactTemplate,
};

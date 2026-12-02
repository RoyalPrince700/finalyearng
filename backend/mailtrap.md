# Mailtrap

Add these on the backend. Locally they go in `backend/.env`. On Render, set the same keys in the backend service environment. Production mail reads them at send time, so confirm, reset, and welcome links use the Render `CLIENT_URL`.

```env
# MAILTRAP
MAILTRAP_HOST=live.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_mailtrap_smtp_username
MAILTRAP_PASS=your_mailtrap_smtp_password
MAIL_FROM=noreply@your-verified-domain
MAIL_FROM_NAME=FinalYearNG

# Production frontend on Render. Confirm, reset, and welcome links use this value.
CLIENT_URL=https://finalyearng.com

# Inbox that receives the contact form.
ADMIN_MAIL=Finalyearng1@gmail.com
```

| Variable | Used for |
| --- | --- |
| `MAILTRAP_HOST` | SMTP host. Live sending uses `live.smtp.mailtrap.io`. |
| `MAILTRAP_PORT` | SMTP port. `2525` is the default when this is omitted. |
| `MAILTRAP_USER` | SMTP username. |
| `MAILTRAP_PASS` | SMTP password. |
| `MAIL_FROM` | From address. The domain must be verified in Mailtrap. |
| `MAIL_FROM_NAME` | Name shown with `MAIL_FROM`, for example `FinalYearNG <noreply@your-verified-domain>`. |
| `CLIENT_URL` | Public site URL. On Render set this to `https://finalyearng.com`. Welcome, confirm (`/confirm-email`), and reset (`/reset-password`) links are built from it. Production does not fall back to localhost. |
| `ADMIN_MAIL` | Inbox for the contact form at `/contact`. Replies go to the address the visitor entered. |

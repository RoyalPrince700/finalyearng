# Mailtrap

Add these on the backend. Locally they go in `backend/.env`. On Render, set the same keys in the backend service environment. Every link in a mail template is built from `APP_URL` at send time. `CLIENT_URL` is only the browser origin for CORS and can stay on localhost in development.

```env
# MAILTRAP
MAILTRAP_HOST=live.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_mailtrap_smtp_username
MAILTRAP_PASS=your_mailtrap_smtp_password
MAIL_FROM=noreply@finalyearng.com
MAIL_FROM_NAME=FinalYearNG

# Public site. Logo, footer, welcome, confirm, and reset links are built from this.
APP_URL=https://finalyearng.com

# Browser origin allowed by CORS. Local development uses the Vite origin.
CLIENT_URL=http://localhost:5173

# Inbox that receives the contact form.
ADMIN_MAIL=Finalyearng1@gmail.com
```

| Variable | Used for |
| --- | --- |
| `MAILTRAP_HOST` | SMTP host. Live sending uses `live.smtp.mailtrap.io`. |
| `MAILTRAP_PORT` | SMTP port. `2525` is the default when this is omitted. |
| `MAILTRAP_USER` | SMTP username. |
| `MAILTRAP_PASS` | SMTP password. |
| `MAIL_FROM` | From address on the verified domain `finalyearng.com`. An `@mailtrap.io` address is rejected and signup mail never goes out. |
| `MAIL_FROM_NAME` | Name shown with `MAIL_FROM`, for example `FinalYearNG <noreply@finalyearng.com>`. |
| `APP_URL` | Public site URL. Logo, footer, welcome, confirm (`/confirm-email`), and reset (`/reset-password`) links are built from it. On Render set this to `https://finalyearng.com`. Production refuses a localhost value. |
| `CLIENT_URL` | Browser origin for CORS. Local development can keep `http://localhost:5173`. Mail does not use this when `APP_URL` is set. |
| `ADMIN_MAIL` | Inbox for the contact form at `/contact`. Replies go to the address the visitor entered. |

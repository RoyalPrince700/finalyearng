# Mailtrap

Add these on the backend. Locally they go in `backend/.env`. On Render, set the same keys in the backend service environment. Logo, footer, and welcome links are built from `APP_URL`. Confirm and reset links use `CLIENT_URL` when `NODE_ENV` is not `production`, and `APP_URL` when it is. That way a local signup email opens localhost, and a production signup email opens the live site.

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
| `APP_URL` | Public site URL for the logo, footer, and welcome link. On Render set this to `https://finalyearng.com`. Production confirm and reset links use this too. Production refuses a localhost value. |
| `CLIENT_URL` | Browser origin for CORS. Local confirm and reset links use this when `NODE_ENV` is not `production`, so a local signup email points at `http://localhost:5173`. |
| `ADMIN_MAIL` | Inbox for the contact form at `/contact`. Replies go to the address the visitor entered. |

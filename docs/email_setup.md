# Email Confirmation Setup Guide

This guide will help you configure the SMTP settings for your barbershop scheduler so that customers receive confirmation emails after booking an appointment.

## Prerequisites
- An SMTP-enabled email account (e.g., Gmail, SendGrid, Mailgun).

## Configuration Steps

### 1. Using Gmail (Recommended for personal/demo tests)
1. Go to your [Google Account Settings](https://myaccount.google.com/).
2. Enable **2-Step Verification**.
3. Go to **App Passwords** and generate a new app password for "Mail".
4. Copy the 16-character password.

### 2. Update your `.env` file
Add the following lines to your `.env` file (located in the project root):

```env
# SMTP Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

> [!IMPORTANT]
> Change `your-email@gmail.com` to your literal email address and `your-app-password` to the 16-character code you just generated.

### 3. Restart the Server
Restart the dev server to apply the changes:
```bash
npm run dev
```

## Troubleshooting
- If you see `SMTP not configured` in the terminal logs, ensure the variable names in the `.env` file match exactly.
- If you get an authentication error, double-check your App Password.

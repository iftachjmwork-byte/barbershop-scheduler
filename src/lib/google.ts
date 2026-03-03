import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/calendar'];

const getAuthClient = () => {
    const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY;

    if (!clientEmail || !privateKey) {
        console.warn('Google Credentials missing (GOOGLE_CLIENT_EMAIL or GOOGLE_PRIVATE_KEY)');
        return null;
    }

    // Fix potential formatting issues with the private key (common with env vars)
    const formattedKey = privateKey.includes('\\n')
        ? privateKey.replace(/\\n/g, '\n')
        : privateKey;

    return new google.auth.GoogleAuth({
        credentials: {
            client_email: clientEmail,
            private_key: formattedKey,
        },
        scopes: SCOPES,
    });
};

const auth = getAuthClient();

export const calendar = google.calendar({
    version: 'v3',
    auth: auth || undefined,
});

export const getCalendarId = () => process.env.GOOGLE_CALENDAR_ID || 'primary';

import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function GET() {
    try {
        const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
        const privateKey = process.env.GOOGLE_PRIVATE_KEY;

        if (!clientEmail || !privateKey) {
            return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
        }

        const formattedKey = privateKey.includes('\\n')
            ? privateKey.replace(/\\n/g, '\n')
            : privateKey;

        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: clientEmail,
                private_key: formattedKey,
            },
            scopes: ['https://www.googleapis.com/auth/calendar'],
        });

        const calendar = google.calendar({ version: 'v3', auth });
        const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

        const res = await calendar.events.list({
            calendarId,
            timeMin: new Date().toISOString(),
            maxResults: 10,
            singleEvents: true,
            orderBy: 'startTime',
        });

        return NextResponse.json({
            success: true,
            eventsFound: res.data.items?.length,
            pk_has_actual_newline: privateKey.includes('\n'),
            pk_has_escaped_newline: privateKey.includes('\\n'),
            formatted_pk_has_actual_newline: formattedKey.includes('\n'),
            formatted_pk_has_escaped_newline: formattedKey.includes('\\n'),
        });
    } catch (e: any) {
        return NextResponse.json({
            error: e.message,
            stack: e.stack
        }, { status: 500 });
    }
}

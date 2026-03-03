import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calendar, getCalendarId } from '@/lib/google';
import { addMinutes, parseISO } from 'date-fns';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { serviceId, startDateTime, customerName, customerEmail, customerPhone } = body;

        if (!serviceId || !startDateTime || !customerName || !customerEmail) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const service = await prisma.service.findUnique({
            where: { id: serviceId },
        });

        if (!service) {
            return NextResponse.json({ error: 'Service not found' }, { status: 404 });
        }

        const startDate = parseISO(startDateTime);
        const endDate = addMinutes(startDate, service.durationMin);

        // 1. Triple check availability here to prevent race conditions
        const startOfSelectedDay = new Date(startDate);
        startOfSelectedDay.setHours(0, 0, 0, 0);
        const endOfSelectedDay = new Date(startDate);
        endOfSelectedDay.setHours(23, 59, 59, 999);

        // Get Busy Slots from DB
        const dbAppointments = await prisma.appointment.findMany({
            where: {
                startDateTime: {
                    gte: startOfSelectedDay,
                    lte: endOfSelectedDay,
                }
            }
        });

        const isBusyInDB = dbAppointments.some(busy => {
            return (
                (startDate >= busy.startDateTime && startDate < busy.endDateTime) ||
                (endDate > busy.startDateTime && endDate <= busy.endDateTime) ||
                (startDate <= busy.startDateTime && endDate >= busy.endDateTime)
            );
        });

        if (isBusyInDB) {
            return NextResponse.json({ error: 'This time slot is no longer available' }, { status: 409 });
        }

        // Get Busy Slots from Google Calendar (if configured)
        try {
            const calendarId = getCalendarId();
            const response = await calendar.events.list({
                calendarId,
                timeMin: startOfSelectedDay.toISOString(),
                timeMax: endOfSelectedDay.toISOString(),
                singleEvents: true,
                orderBy: 'startTime',
            });

            if (response.data.items) {
                const isBusyInGCal = response.data.items.some(event => {
                    const eventStart = new Date(event.start?.dateTime || event.start?.date || '');
                    const eventEnd = new Date(event.end?.dateTime || event.end?.date || '');
                    if (isNaN(eventStart.getTime())) return false;

                    return (
                        (startDate >= eventStart && startDate < eventEnd) ||
                        (endDate > eventStart && endDate <= eventEnd) ||
                        (startDate <= eventStart && endDate >= eventEnd)
                    );
                });

                if (isBusyInGCal) {
                    return NextResponse.json({ error: 'This time slot is no longer available (GCal conflict)' }, { status: 409 });
                }
            }
        } catch (error) {
            console.warn('GCal check failed during booking, proceeding with DB only', error);
        }

        // 2. Create Google Calendar Event
        let gCalEventId = null;
        try {
            const calendarId = getCalendarId();
            const event = await calendar.events.insert({
                calendarId,
                requestBody: {
                    summary: `${service.name} - ${customerName}`,
                    description: `Service: ${service.name}\nPhone: ${customerPhone || 'N/A'}\nEmail: ${customerEmail}`,
                    start: {
                        dateTime: startDate.toISOString(),
                        timeZone: 'Europe/London',
                    },
                    end: {
                        dateTime: endDate.toISOString(),
                        timeZone: 'Europe/London',
                    },
                },
            });
            gCalEventId = event.data.id;
        } catch (error) {
            console.error('Failed to create Google Calendar event', error);
        }

        // 3. Send Email Notification
        try {
            // We use a dynamic import so the module isn't strictly required if the env vars are missing
            const nodemailer = require('nodemailer');

            // Note: In production you would use a real SMTP service (SendGrid, Mailgun, AWS SES)
            // For this demo, we can just log that the email would be sent unless SMTP is configured
            if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
                const transporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST,
                    port: parseInt(process.env.SMTP_PORT || '587'),
                    secure: process.env.SMTP_SECURE === 'true',
                    auth: {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS,
                    },
                });

                await transporter.sendMail({
                    from: `"Gentleman's Cut" <${process.env.SMTP_USER}>`,
                    to: customerEmail,
                    subject: 'Appointment Confirmation',
                    html: `
                        <h1>Booking Confirmed!</h1>
                        <p>Hi ${customerName},</p>
                        <p>Your appointment for <strong>${service.name}</strong> has been successfully booked.</p>
                        <p><strong>Date & Time:</strong> ${startDate.toLocaleString('en-GB', { timeZone: 'Europe/London' })}</p>
                        <p>We look forward to seeing you!</p>
                    `,
                });
                console.log('Confirmation email sent to', customerEmail);
            } else {
                console.log('SMTP not configured. Skipping email to', customerEmail);
            }
        } catch (error) {
            console.error('Failed to send confirmation email', error);
        }

        // 2. Create DB Appointment
        // We assume single barber for now as per plan
        const barber = await prisma.barber.findFirst();
        if (!barber) {
            return NextResponse.json({ error: 'System error: No barber found' }, { status: 500 });
        }

        const appointment = await prisma.appointment.create({
            data: {
                startDateTime: startDate,
                endDateTime: endDate,
                customerName,
                customerEmail,
                customerPhone: customerPhone || '',
                serviceId: service.id,
                barberId: barber.id,
                gCalEventId: gCalEventId || undefined,
            },
        });

        return NextResponse.json({ success: true, appointment });

    } catch (error) {
        console.error('Booking error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

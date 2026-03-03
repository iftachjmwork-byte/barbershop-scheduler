import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calendar, getCalendarId } from '@/lib/google';
import { startOfDay, endOfDay, setHours, setMinutes, addMinutes, format, isBefore } from 'date-fns';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date');
    const serviceId = searchParams.get('serviceId');

    if (!dateStr || !serviceId) {
        return NextResponse.json({ error: 'Missing date or serviceId' }, { status: 400 });
    }

    const service = await prisma.service.findUnique({
        where: { id: serviceId },
    });

    if (!service) {
        return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const selectedDate = new Date(dateStr);
    const startOfSelectedDay = startOfDay(selectedDate);
    const endOfSelectedDay = endOfDay(selectedDate);

    // 1. Get Busy Slots from Google Calendar (if configured)
    let googleBusySlots: { start: Date; end: Date }[] = [];
    try {
        // NOTE: This will fail until env vars are set, so we wrap in try/catch to fallback
        const calendarId = getCalendarId();
        const response = await calendar.events.list({
            calendarId,
            timeMin: startOfSelectedDay.toISOString(),
            timeMax: endOfSelectedDay.toISOString(),
            singleEvents: true,
            orderBy: 'startTime',
        });

        if (response.data.items) {
            googleBusySlots = response.data.items.map(event => ({
                start: new Date(event.start?.dateTime || event.start?.date || ''),
                end: new Date(event.end?.dateTime || event.end?.date || ''),
            })).filter(slot => !isNaN(slot.start.getTime()));
        }
    } catch (error) {
        console.warn('Failed to fetch from Google Calendar, proceeding with DB only', error);
    }

    // 2. Get Busy Slots from DB
    const dbAppointments = await prisma.appointment.findMany({
        where: {
            startDateTime: {
                gte: startOfSelectedDay,
                lte: endOfSelectedDay,
            }
        }
    });

    const dbBusySlots = dbAppointments.map((app: { startDateTime: Date; endDateTime: Date; }) => ({
        start: app.startDateTime,
        end: app.endDateTime,
    }));

    const allBusySlots = [...googleBusySlots, ...dbBusySlots];

    // 3. Calculate Availability
    // Business Hours: 9 AM - 6 PM
    const businessStart = setHours(startOfSelectedDay, 9);
    const businessEnd = setHours(startOfSelectedDay, 18);

    const slots: string[] = [];
    let currentSlot = businessStart;

    // Filter slots based on current time if today
    const now = new Date();

    while (isBefore(currentSlot, businessEnd)) {
        const slotEnd = addMinutes(currentSlot, service.durationMin);

        // Ensure slot ends within business hours
        if (slotEnd <= businessEnd) {
            // Check if slot is in the past
            const isPast = isBefore(currentSlot, now);

            if (!isPast) {
                // Check collision
                const isBusy = allBusySlots.some(busy => {
                    return (
                        (currentSlot >= busy.start && currentSlot < busy.end) || // Slot start inside busy
                        (slotEnd > busy.start && slotEnd <= busy.end) || // Slot end inside busy
                        (currentSlot <= busy.start && slotEnd >= busy.end) // Busy inside slot
                    );
                });

                if (!isBusy) {
                    slots.push(format(currentSlot, 'HH:mm'));
                }
            }
        }

        currentSlot = addMinutes(currentSlot, 30); // 30 min increments
    }

    return NextResponse.json({ slots });
}

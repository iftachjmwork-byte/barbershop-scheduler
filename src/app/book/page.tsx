import { prisma } from '@/lib/prisma';
import BookingWizard from '@/components/booking/BookingWizard';

export const dynamic = 'force-dynamic';

export default async function BookingPage() {
    const services = await prisma.service.findMany({
        orderBy: { price: 'asc' },
    });

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 py-12 px-4 flex items-center justify-center">
            <div className="w-full">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2">Schedule Your Visit</h1>
                    <p className="text-zinc-400">Select a service and time that works for you.</p>
                </div>

                <BookingWizard services={services} />
            </div>
        </main>
    );
}

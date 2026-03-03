import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    // Create Main Barber
    const barber = await prisma.barber.create({
        data: {
            name: 'Main Barber',
            email: 'barber@example.com',
            calendarId: 'primary',
        },
    })

    // Create Services
    await prisma.service.createMany({
        data: [
            { name: 'Standard Haircut', price: 30.00, durationMin: 30 },
            { name: 'Beard Trim', price: 15.00, durationMin: 15 },
            { name: 'Full Service (Cut + Beard)', price: 40.00, durationMin: 45 },
            { name: 'Buzz Cut', price: 20.00, durationMin: 20 },
        ],
    })

    console.log('Seeding finished.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

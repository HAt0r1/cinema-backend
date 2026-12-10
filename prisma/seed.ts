import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
    // Roles
    await prisma.role.upsert({
        where: { name: "USER" },
        update: {},
        create: {
            name: "USER",
            description: "Зареєстрований користувач",
        },
    });

    await prisma.role.upsert({
        where: { name: "ADMIN" },
        update: {},
        create: {
            name: "ADMIN",
            description: "Адміністратор системи",
        },
    });

    // Seats: A1-A10, B1-B10, C1-C10
    const rows = ["A", "B", "C"];

    for (const rowLabel of rows) {
        for (let seatNumber = 1; seatNumber <= 10; seatNumber++) {
            await prisma.seat.upsert({
                where: {
                    rowLabel_seatNumber: {
                        rowLabel,
                        seatNumber,
                    },
                },
                update: {},
                create: {
                    rowLabel,
                    seatNumber,
                },
            });
        }
    }

    console.log("Database seeded successfully");
}

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
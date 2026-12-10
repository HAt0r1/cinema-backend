import prisma from "../db/prisma.js";

export const getSeatsByShowtime = async (showtimeId) => {
    const showtime = await prisma.showtime.findUnique({
        where: {
            id: showtimeId,
        },
    });

    if (!showtime) {
        const error = new Error("SHOWTIME_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    const seats = await prisma.seat.findMany({
        where: {
            isActive: true,
        },
        orderBy: [
            {
                rowLabel: "asc",
            },
            {
                seatNumber: "asc",
            },
        ],
    });

    const bookings = await prisma.booking.findMany({
        where: {
            showtimeId,
            status: {
                in: ["RESERVED", "CONFIRMED"],
            },
        },
        select: {
            seatId: true,
            status: true,
        },
    });

    const bookedSeatIds = new Map(
        bookings.map((booking) => [
            booking.seatId,
            booking.status,
        ]),
    );

    return {
        showtimeId,
        seats: seats.map((seat) => {
            const bookingStatus = bookedSeatIds.get(seat.id);

            return {
                id: seat.id,
                rowLabel: seat.rowLabel,
                seatNumber: seat.seatNumber,
                status: bookingStatus
                    ? "BOOKED"
                    : "AVAILABLE",
            };
        }),
    };
};
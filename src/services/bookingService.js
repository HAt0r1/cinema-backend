import prisma from "../db/prisma.js";

export const createBooking = async ({
                                        userId,
                                        showtimeId,
                                        seatId,
                                    }) => {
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

    if (showtime.startsAt <= new Date()) {
        const error = new Error("SHOWTIME_ALREADY_STARTED");
        error.statusCode = 400;
        throw error;
    }

    const seat = await prisma.seat.findUnique({
        where: {
            id: seatId,
        },
    });

    if (!seat || !seat.isActive) {
        const error = new Error("SEAT_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    const existingBooking = await prisma.booking.findUnique({
        where: {
            showtimeId_seatId: {
                showtimeId,
                seatId,
            },
        },
    });

    if (existingBooking) {
        const error = new Error("SEAT_ALREADY_BOOKED");
        error.statusCode = 409;
        throw error;
    }

    return prisma.booking.create({
        data: {
            userId,
            showtimeId,
            seatId,
            status: "RESERVED",
        },

        include: {
            showtime: {
                include: {
                    movie: {
                        select: {
                            id: true,
                            title: true,
                            posterUrl: true,
                        },
                    },
                },
            },

            seat: true,
        },
    });
};

export const getUserBookings = async (userId) => {
    return prisma.booking.findMany({
        where: {
            userId,
        },

        include: {
            showtime: {
                include: {
                    movie: {
                        select: {
                            id: true,
                            title: true,
                            posterUrl: true,
                        },
                    },
                },
            },

            seat: true,
        },

        orderBy: {
            createdAt: "desc",
        },
    });
};
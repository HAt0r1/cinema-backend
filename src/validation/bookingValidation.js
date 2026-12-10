import { z } from "zod";

export const createBookingSchema = z.object({
    showtimeId: z
        .number()
        .int()
        .positive("Showtime id must be a positive integer"),

    seatId: z
        .number()
        .int()
        .positive("Seat id must be a positive integer"),
});
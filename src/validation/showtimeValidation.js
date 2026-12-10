import { z } from "zod";

export const createShowtimeSchema = z.object({
    movieId: z
        .number()
        .int()
        .positive("Movie id must be a positive integer"),

    startsAt: z
        .string()
        .datetime("Invalid showtime date"),

    price: z
        .number()
        .positive("Price must be greater than 0"),
});

export const updateShowtimeSchema =
    createShowtimeSchema.partial();
import { z } from "zod";

export const createMovieSchema = z.object({
    title: z.string().min(1, "Title is required"),
    originalTitle: z.string().optional(),
    description: z.string().min(1, "Description is required"),
    genre: z.string().optional(),
    durationMinutes: z
        .number()
        .int()
        .positive("Duration must be greater than 0"),
    ageRating: z.string().optional(),
    releaseDate: z.string().datetime().optional(),
    posterUrl: z.string().url().optional(),
    trailerUrl: z.string().url().optional(),
});

export const updateMovieSchema = createMovieSchema.partial();
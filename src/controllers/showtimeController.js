import {
    createShowtimeSchema,
    updateShowtimeSchema,
} from "../validation/showtimeValidation.js";

import {
    getShowtimes,
    getMovieShowtimes,
    createShowtime,
    updateShowtime,
} from "../services/showtimeService.js";

export const getAllShowtimes = async (
    req,
    res,
    next,
) => {
    try {
        const showtimes = await getShowtimes();

        return res.status(200).json({
            showtimes,
        });
    } catch (error) {
        next(error);
    }
};

export const getShowtimesByMovie = async (
    req,
    res,
    next,
) => {
    try {
        const movieId = Number(req.params.id);

        if (!Number.isInteger(movieId)) {
            return res.status(400).json({
                message: "Invalid movie id",
            });
        }

        const showtimes =
            await getMovieShowtimes(movieId);

        return res.status(200).json({
            showtimes,
        });
    } catch (error) {
        next(error);
    }
};

export const createShowtimeController = async (
    req,
    res,
    next,
) => {
    try {
        const validationResult =
            createShowtimeSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid showtime data",
                errors:
                validationResult.error.flatten().fieldErrors,
            });
        }

        const showtime = await createShowtime(
            validationResult.data,
        );

        return res.status(201).json({
            message: "Showtime created successfully",
            showtime,
        });
    } catch (error) {
        next(error);
    }
};

export const updateShowtimeController = async (
    req,
    res,
    next,
) => {
    try {
        const showtimeId = Number(req.params.id);

        if (!Number.isInteger(showtimeId)) {
            return res.status(400).json({
                message: "Invalid showtime id",
            });
        }

        const validationResult =
            updateShowtimeSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid showtime data",
                errors:
                validationResult.error.flatten().fieldErrors,
            });
        }

        const showtime = await updateShowtime(
            showtimeId,
            validationResult.data,
        );

        return res.status(200).json({
            message: "Showtime updated successfully",
            showtime,
        });
    } catch (error) {
        next(error);
    }
};